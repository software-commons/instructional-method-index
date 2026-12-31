"""Offline checks for the first instructional method study."""

from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import unittest

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]
COVERAGE = ROOT / "registry/coverage"
COMMIT = "b93135383da3bcaa2e1290af0f06fb9949d77167"
SOURCES = {
    "live": ("17-live", "78613d24aec03d675907312623857847affc5cfa06bd1106ec233f847e03a97e"),
    "management": ("21-management", "eb506de43350d2d837a357c3e5a22973d59d88b49ec3d4caac5e9ff93df4b010"),
    "motivation": ("08-motivation", "5f25e9accb91df1f7c1c2c2953b13f75ff24473bfe54d0bb8a7a3ec99c3a5391"),
}
UNAIDED = "cd93a20bd99c494389909e75ad60d697"
CASES = {
    "live-2023-demo": ("4ef6e01b80f74e14b39cbc6ced730325", "preview-step-narrate-entry-review-output",
                       dict(stage="demonstration", actor="instructor", skill="entering-code",
                            display="projected-command-and-output"), ("live",)),
    "live-2023-practice": ("2c171a0d7bd04724a932492ba647f890", "type-along-and-signal-help-or-readiness",
                           dict(stage="guided-practice", actor="instructor-and-learners", skill="entering-code",
                                participation="encouraged", frequency="frequent", signal="paper-note"),
                           ("live", "management")),
    "live-2023-error": ("ac4976b259954981988ae0b7bd50190c", "model-diagnosis-and-correction",
                        dict(stage="troubleshooting-demonstration", actor="instructor", skill="debugging-code",
                             trigger="instructor-mistake"), ("live", "motivation")),
}


def validate(name, data):
    path = ROOT / f"schemas/domain/instruction-{name}.schema.json"
    schema = json.loads(path.read_bytes())
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema).validate(data)


def ref(kind, name):
    return {"kind": kind, "id": name, "revision": 1}


class LiveCodingTests(unittest.TestCase):
    def setUp(self):
        self.frozen = (COVERAGE / "snapshots/live-coding-01.json").read_bytes()
        self.snapshot = json.loads(self.frozen)
        evidence = self.snapshot["evidence"]
        self.digests = {entry["path"]: entry["sha256"] for entry in evidence}
        self.assertEqual(len(evidence), len(self.digests))

    def checked(self, path):
        data = (ROOT / path).read_bytes()
        self.assertEqual(sha256(data).hexdigest(), self.digests[path], path)
        return data

    def record(self, kind, name):
        data = json.loads(self.checked(f"sces/records/{kind}/{name}--1.json"))
        self.assertEqual({k: data[k] for k in ("kind", "id", "revision")}, ref(kind, name))
        return data

    def test_current_snapshot(self):
        # Move this check to the next reviewed snapshot when coverage changes.
        self.assertEqual((COVERAGE / "current.json").read_bytes(), self.frozen)

    def test_open_questions(self):
        validate("coverage", self.snapshot)
        self.assertEqual(self.snapshot["study_base"], "1837c41d1a6dcd92ac15e9f2e9af8104d10ab6b6")
        frame, = self.snapshot["frames"]
        self.assertEqual(frame["task"], "live-coding-01")
        self.assertEqual(frame["cutoff"], "2026-12-31T06:33:55Z")
        subjects = {case[0] for case in CASES.values()}
        self.assertEqual(len(subjects), 3)
        self.assertNotIn(UNAIDED, subjects)
        self.assertCountEqual(frame["planned"], subjects | {UNAIDED})
        self.assertEqual(frame["unresolved"], [UNAIDED])
        fields = ("open", "examined", "documented_revisions", "admitted", "qualified")
        self.assertEqual(tuple(frame[k] for k in fields), (4, 4, 3, 0, 0))
        for uid in frame["planned"]:
            lead = json.loads(self.checked(f"registry/candidates/{uid}.json"))
            validate("lead", lead)
            self.assertEqual((lead["id"], lead["task"]), (uid, frame["task"]))
            self.assertLessEqual(datetime.fromisoformat(lead["recorded_at"]),
                                 datetime.fromisoformat(frame["cutoff"]))
        # Four leads, three episodes, three claims, five bindings, six readings and two traces.
        self.assertEqual(len(self.digests), 4 + 3 + 3 + 5 + 6 + 2)

    def test_actors_and_scope(self):
        for name, (subject, value, fields, _) in CASES.items():
            with self.subTest(claim=name):
                claim = self.record("claim", name)
                self.assertEqual((claim["subject"], claim["value"]), ("candidate-" + subject, value))
                self.assertEqual((claim["category"], claim["modality"], claim["predicate"]),
                                 ("documented", "descriptive", "identity"))
                self.assertTrue(claim["conditions"] and claim["limitations"])
                self.assertEqual(claim["scope"], dict(
                    curriculum="carpentries-instructor-training", commit=COMMIT, edition="v2023.02.06",
                    procedure="participatory-live-coding", setting="in-person-workshop", **fields))

    def test_episode_bindings(self):
        for suffix, (episode, digest) in SOURCES.items():
            source = f"carpentries-{suffix}-2023"
            doc = self.record("source", source)
            self.assertEqual(doc["locator"],
                             f"https://github.com/carpentries/instructor-training/blob/{COMMIT}/_episodes/{episode}.md")
            self.assertEqual(doc["captured_sha256"], digest)
            for name, (_, _, _, required) in CASES.items():
                if suffix not in required:
                    continue
                link = self.record("dependency", f"{name}-{suffix}")
                self.assertEqual(link["claim"], ref("claim", name))
                self.assertEqual(link["basis"], ref("source", source))
                self.assertEqual(link["relation"], "support")
                self.assertEqual(link["citation"]["modality"], "descriptive")

    def test_source_readings(self):
        executions, captures = set(), set()
        times = {}
        for stage, phase in [("research", "research"), ("review", "independent-review")]:
            path = f"sces/artifacts/live-coding-01/{stage}.jsonl"
            events = [json.loads(line) for line in self.checked(path).splitlines()]
            self.assertEqual(len(events), len(SOURCES))
            execution = events[0]["execution"]
            executions.add(execution)
            captures.update(event["capture"] for event in events)
            times[stage] = []
            for name, (_, _, _, required) in CASES.items():
                check = self.record("verification", f"{name}-{stage}")
                self.assertEqual(check["phase"], phase)
                self.assertEqual(check["claim"], ref("claim", name))
                self.assertEqual(check["claim_sha256"], self.digests[f"sces/records/claim/{name}--1.json"])
                run = check["run"]
                self.assertEqual(run["execution"], execution)
                self.assertEqual(run["trace"], dict(path=path, sha256=self.digests[path]))
                times[stage].extend(datetime.fromisoformat(run[key]) for key in ("started", "completed"))
                expected = []
                for suffix in required:
                    source = f"carpentries-{suffix}-2023"
                    event, = [e for e in events if e["source"] == ref("source", source)]
                    self.assertEqual(event["execution"], execution)
                    self.assertEqual(event["event"], "direct-inspection")
                    self.assertEqual(event["locator"], self.record("source", source)["locator"])
                    self.assertEqual(event["sha256"], SOURCES[suffix][1])
                    receipt = {k: v for k, v in event.items() if k not in ("event", "execution")}
                    expected.append(dict(receipt, dependency=ref("dependency", f"{name}-{suffix}")))
                self.assertCountEqual(check["acquisitions"], expected)
        self.assertEqual((len(executions), len(captures)), (2, 6))
        self.assertLess(max(times["research"]), min(times["review"]))
