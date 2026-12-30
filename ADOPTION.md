# Instructional Method Index review proposal

The [charter](README.md) defines the scope. This first adoption has no predecessor selection.
Require protection of main, observed SCES validation and Domain fixtures jobs and authenticated
review of gate changes before substantive research. Terms for original material remain open.
This proposal establishes no external facts or product qualification.

## Scientific review

Instructor manuals, published instructional protocols and intervention schedules are the starting points. Check exact editions and corrections.
Scope predicates to the dimensions in [the manifest](sces/adoption.json).
Documented claims require official documentation. Limit normative claims to governing
text and reported claims to the original study. Derive results from exact qualified
premises. Retain failed and disputed cases and seek independent counterevidence.

Distinguish demonstration, guided rehearsal, independent recall and retraining. Reintroduce an error after prompt removal and challenge a changed tool version. Do not infer learning outcomes.

## Proposed operations

- [withdraw-hint](fixtures/withdraw-hint/knowledge.json) — End guided practice when consecutive correct attempts reach the threshold on the same tool revision after the demonstration. The conflict case disputes `threshold`.
- [schedule-recall](fixtures/schedule-recall/knowledge.json) — Prompt a fresh retrieval inside the inclusive review window after practice. Exclude learners already assessed in this round. The conflict case disputes `lastDay`.
- [check-feedback](fixtures/check-feedback/knowledge.json) — A correct response receives confirmation. An incorrect one needs a correction before another attempt. Both have an inclusive delay limit in seconds. The conflict case disputes `maxDelay`.
- [repeat-changed-step](fixtures/repeat-changed-step/knowledge.json) — Select a completed step for rehearsal when its command changed across this specific upgrade and the operator has yet to rehearse it on the target revision. The conflict case disputes `current`.
- [retention-data-present](fixtures/retention-data-present/knowledge.json) — Check for paired observations on the required skill and test within the follow-up window in days. Attendance alone cannot establish retention or a learning gain. The conflict case disputes `latest`.

The supported state models a premise inside a synthetic fixture only.
Source is SHA-256 of the compact, sorted JSON array containing the records array
and the sole operation definition, without a trailing newline. Recheck each premise
on correction, new edition, dispute, expiry or withdrawal.

## External scope

- Cognition and Affect (C) for instruction invokes a named mental construct.
- Interaction Pattern (C) for exercise requires a named feedback sequence.
- Task (C) for lesson binds a specific work outcome.

R applies to the named combined output. C applies only when its condition is invoked.
Check the owner, edition, record revision, digest, rights, evidence and applicability
before using a peer. Missing or withdrawn premises withhold the dependent conclusion.

## Records and replay

Allocate opaque lowercase UUIDs without hyphens once. Use registry/entities/SHARD/ID.json
with the first two characters as SHARD. Retain prior IDs and directed changes.
Record leads in registry/candidates/, cutoffs and dispositions in registry/coverage/current.json
and immutable snapshots in registry/coverage/snapshots/. Store domain schemas in schemas/domain/,
plans in research/, SCES revisions in sces/records/ and permitted bytes in sces/artifacts/.

Use SCES at the [protected baseline](https://github.com/software-commons/.github/tree/ab26f278422772f2d9e5d4dd016407d14372a710)
and the [SCIRS standard](https://github.com/software-commons/.github/tree/6f4a00c43d0fa31469294469ce9df0bf785f534f).
Use Python 3.12 with pinned SCES requirements and Commons Engine 1.1.1 at
`a86b40ced8a6c064b47033a14bcfcbd16f16a35f`. With POLICY and STANDARD pointing to those checkouts
and BASE_SHA set to the trusted parent, run these commands in a POSIX shell.

```sh
python -I -B "$POLICY/tools/sces/validate.py" --repo . --base "$BASE_SHA" --repository software-commons/instructional-method-index
python -B -m unittest discover -s tests -v
for p in fixtures/*/; do
  python -B "$STANDARD/tools/qualification/knowledge.py" "$p" "${p}cases.json" --fixture
done
```

For a real selection freeze the source in an earlier commit, bind the exact report to
the protected knowledge workflow and replace the bootstrap restriction with active
selection verification. Require separate research, independent review and release
authority. Keep prior reports and reader pins available for historical replay.
