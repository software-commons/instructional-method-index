"use strict";

// A finite exercise. Both the local page and the tests use this model.
const Practice = (() => {
  const layers = ["planet", "ring", "stars"];
  const solo = ["stars", "planet", "ring"];
  const versions = {
    1: { planet: "Dab", ring: "Spin", stars: "Flick" },
    2: { planet: "Dab", ring: "Loop", stars: "Flick" }
  };
  const threshold = 3;

  function begin(phase = "demo") {
    return { phase, index: 0, streak: 0, answer: null, scripted: false };
  }

  function changedSteps(from, to, completed, rehearsed) {
    if (from !== 1 || to !== 2) return [];
    return layers.filter(layer =>
      completed.includes(layer) && !rehearsed.includes(layer) &&
      versions[from][layer] !== versions[to][layer]
    );
  }

  function view({ phase, index, streak, answer }) {
    const version = ["focus", "done"].includes(phase) ? 2 : 1;
    const commands = versions[version];
    const guided = phase === "guided";
    const independent = phase === "solo";
    // Entry to the upgrade requires a complete solo print. Only a confirmed
    // v2 step leaves the rehearsal queue. "Spin" remains a possible mistake.
    const completed = ["update", "focus", "done"].includes(phase) ? solo : [];
    const changed = changedSteps(1, 2, completed, []);
    const target = guided ? layers[index] : independent ? solo[index] :
      phase === "repair" ? "ring" : phase === "focus" ? changed[0] : null;
    const correct = target !== null && answer === commands[target];
    const rehearsed = phase === "done" || (phase === "focus" && correct);
    const pending = rehearsed ? [] : changed;
    const choices = target && !answer ? Object.values(versions[1]) : [];
    if (choices.length && version === 2) choices.push(commands[target]);

    let printed = layers;
    if (phase === "walk") printed = layers.slice(0, index + 1);
    else if (independent) printed = solo.slice(0, index + Number(correct));
    else if (target && !correct) printed = layers.filter(layer => layer !== target);

    const walk = phase === "demo" ? "show" : null;
    let next = { demo: "start", update: "upgrade", done: "reset" }[phase];
    if (phase === "walk") next = index === layers.length - 1 ? "start" : "reveal";
    if (answer) {
      if (!correct) next = "retry";
      else if (guided) next = streak === threshold ? "mixup" : "another";
      else if (independent) next = index === solo.length - 1 ? "compare" : "another";
      else if (phase === "repair") next = "solo";
      else if (phase === "focus") next = "finish";
    }
    return { version, target, choices, printed, correct, next, walk, pending };
  }

  function step(state, action) {
    if (action === "reset") return begin();
    const { choices, next, walk, version, target } = view(state);
    if (walk && action === walk) return begin("walk");
    if (choices.includes(action)) {
      const correct = action === versions[version][target];
      const streak = state.phase === "guided" && correct ? state.streak + 1 : 0;
      return { ...state, answer: action, streak };
    }
    if (!next || action !== next) return state;
    switch (action) {
      case "start": return begin("guided");
      case "reveal": return { ...state, index: state.index + 1 };
      case "retry": return { ...state, answer: null, scripted: false };
      case "another":
        // Guided repairs cycle through separate prints until a full streak.
        return { ...state, answer: null, index: (state.index + 1) % layers.length };
      case "mixup": return { ...begin("repair"), answer: "Flick", scripted: true };
      case "solo": return begin("solo");
      case "compare": return begin("update");
      case "upgrade": return begin("focus");
      case "finish": return begin("done");
    }
  }

  return { start: () => begin(), step, view, layers, versions, threshold, changedSteps };
})();

if (typeof module === "object") module.exports = Practice;
