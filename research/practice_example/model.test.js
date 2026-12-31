"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, step, changedSteps } = require("./model.js");

const run = (...actions) => actions.reduce(step, start());
const guided = ["start", "Dab", "another", "Spin", "another", "Flick"];
const solo = [...guided, "mixup", "retry", "Spin", "solo"];
const update = [...solo, "Flick", "another", "Dab", "another", "Spin", "compare"];
const complete = [...update, "upgrade", "Loop", "finish"];

test("a demonstration precedes every streak and the third confirmation ends guidance", () => {
  assert.deepEqual(view(start()).choices, []);
  assert.equal(run("Dab", "another", "mixup").phase, "demo");
  for (const count of [1, 2, 3]) {
    const state = run(...guided.slice(0, count * 2));
    assert.equal(state.streak, count);
    assert.equal(view(state).next, count === 3 ? "mixup" : "another");
    assert.deepEqual(view(state).choices, []);
    assert.equal(step(state, "Dab"), state);
  }
});

test("the optional walkthrough applies one command at a time without building a streak", () => {
  const first = run("show");
  assert.deepEqual(view(first).printed, ["planet"]);
  assert.equal(step(first, "start"), first);
  const second = step(first, "reveal");
  assert.deepEqual(view(second).printed, ["planet", "ring"]);
  const third = step(second, "reveal");
  assert.deepEqual(view(third).printed, ["planet", "ring", "stars"]);
  assert.deepEqual(step(third, "start"), run("start"));
});

test("a guided miss resets the streak, preserves the task and requires a correction", () => {
  const miss = run(...guided.slice(0, -1), "Spin");
  assert.equal(miss.streak, 0);
  assert.equal(view(miss).next, "retry");
  assert.deepEqual(view(miss).printed, ["planet", "ring"]);
  for (const action of ["Flick", "another", "mixup"]) assert.equal(step(miss, action), miss);
  const retry = step(miss, "retry");
  assert.equal(view(retry).target, "stars");
  const recovered = ["Flick", "another", "Dab", "another", "Spin"].reduce(step, retry);
  assert.equal(recovered.streak, 3);
  assert.equal(view(recovered).next, "mixup");
});

test("the scripted mix-up cannot stand in for an independent choice", () => {
  const scripted = run(...guided, "mixup");
  assert.equal(scripted.scripted, true);
  assert.equal(scripted.answer, "Flick");
  assert.equal(view(scripted).target, "ring");
  assert.equal(scripted.streak, 0);
  assert.deepEqual(view(scripted).choices, []);
  assert.equal(step(scripted, "solo"), scripted);
  const miss = step(step(scripted, "retry"), "Flick");
  assert.equal(miss.scripted, false);
  assert.equal(view(miss).next, "retry");
  assert.equal(view(step(step(miss, "retry"), "Spin")).next, "solo");
});

test("the fresh print starts blank and an error does not add or discard layers", () => {
  const first = run(...solo);
  assert.deepEqual(view(first).printed, []);
  assert.equal(view(first).target, "stars");
  const second = run(...solo, "Flick", "another");
  assert.deepEqual(view(second).printed, ["stars"]);
  const miss = step(second, "Flick");
  assert.deepEqual(view(miss).printed, ["stars"]);
  assert.equal(step(miss, "upgrade"), miss);
  const corrected = step(step(miss, "retry"), "Dab");
  assert.deepEqual(view(corrected).printed, ["stars", "planet"]);
  assert.equal(view(corrected).next, "another");
  assert.deepEqual(view(run(...update)).pending, ["ring"]);
});

test("only a completed, changed, unrehearsed layer of this upgrade qualifies for replay", () => {
  const all = ["planet", "stars", "ring"];
  assert.deepEqual(changedSteps(1, 2, all, []), ["ring"]);
  assert.deepEqual(changedSteps(1, 2, ["planet", "stars"], []), []);
  assert.deepEqual(changedSteps(1, 2, all, ["ring"]), []);
  assert.deepEqual(changedSteps(2, 1, all, []), []);
  assert.deepEqual(changedSteps(1, 3, all, []), []);
});

test("old command fails in v2 and the changed command closes rehearsal", () => {
  const v1 = run(...solo, "Flick", "another", "Dab", "another");
  assert.equal(step(v1, "Loop"), v1);
  const v2 = run(...update, "upgrade");
  assert.equal(view(v2).version, 2);
  assert.equal(v2.streak, 0);
  assert.equal(view(v2).target, "ring");
  assert.deepEqual(view(v2).choices, ["Dab", "Spin", "Flick", "Loop"]);
  const miss = step(v2, "Spin");
  assert.deepEqual(view(miss).pending, ["ring"]);
  assert.equal(step(miss, "finish"), miss);
  const correct = step(step(miss, "retry"), "Loop");
  assert.deepEqual(view(correct).pending, []);
  const done = run(...complete);
  assert.deepEqual(step(correct, "finish"), done);
  assert.deepEqual(view(done).pending, []);
  assert.equal(step(done, "upgrade"), done);
  assert.deepEqual(run(...complete, "reset", ...complete), done);
});

test("explore all reachable states for skipped feedback, stuck controls and reset", () => {
  const queue = [start()];
  const seen = new Set();
  for (const state of queue) {
    const key = JSON.stringify(state);
    if (seen.has(key)) continue;
    seen.add(key);
    assert.ok(seen.size < 100);
    const { choices, next, walk } = view(Object.freeze(state));
    assert.notEqual(Boolean(choices.length), Boolean(next));
    if (state.answer) assert.deepEqual(choices, []);
    assert.deepEqual(step(state, "reset"), start());
    for (const invalid of ["skip", null, "", "toString", 1]) assert.equal(step(state, invalid), state);
    if (walk) queue.push(step(state, walk));
    for (const action of next ? [next] : choices) {
      const after = step(state, action);
      assert.notDeepEqual(after, state);
      queue.push(after);
    }
  }
  assert.ok(queue.some(state => state.phase === "done"));
});
