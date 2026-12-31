"use strict";

(() => {
  const { start, view, step, layers, versions, threshold } = Practice;
  const byId = id => document.getElementById(id);
  const stages = { demo: 0, walk: 0, guided: 1, repair: 2, solo: 2, update: 3, focus: 3, done: 3 };
  const names = { planet: "Planet", ring: "Ring", stars: "Stars" };
  const effects = { planet: "stamps the planet", ring: "draws the ring", stars: "scatters the stars" };
  const labels = {
    show: "See each layer", reveal: "Show next layer",
    start: "Start guided practice", another: "Next layer", retry: "Try again",
    mixup: "Replay the mix-up", solo: "Start a solo print", compare: "Compare versions",
    upgrade: "Try version 2", finish: "Finish lesson", reset: "Replay lesson"
  };
  let state = start();

  function showMapping(compare) {
    const list = byId("mapping");
    for (const layer of layers) {
      const row = document.createElement("li");
      const command = document.createElement("b");
      command.textContent = versions[1][layer];
      if (compare) {
        const changed = versions[1][layer] !== versions[2][layer];
        command.textContent += changed ? " → " + versions[2][layer] : " · same";
        if (changed) row.className = "changed";
      }
      const effect = document.createElement("span");
      effect.textContent = compare ? names[layer] : effects[layer];
      row.append(command, effect);
      list.append(row);
    }
    list.hidden = false;
  }

  function describe({ version, target, correct, next }) {
    const { phase, answer, index, streak, scripted } = state;
    if (phase === "demo") {
      showMapping(false);
      return ["Worked example", "Three layers, one print",
        "Here’s how to make the poster in version 1.",
        "Watch for a mix-up. Flick adds stars. For the ring, use Spin."];
    }
    if (phase === "walk") {
      const layer = layers[index];
      const notes = [
        "Start with a blank sky. The planet goes in the middle.",
        "Spin draws a band that passes in front of the planet and behind it.",
        "Flick fills the sky around the planet. The print is complete."
      ];
      return ["Demonstration · " + (index + 1) + " of 3", names[layer] + " added",
        versions[1][layer] + " " + effects[layer] + ".", notes[index]];
    }
    if (phase === "update") {
      showMapping(true);
      return ["Version 1 → Version 2", "One command changed",
        "Compare the two versions before switching.",
        "Keep the planet and stars. Rehearse just the ring with Loop."];
    }
    if (phase === "done") {
      return ["Lesson complete", "Print complete.",
        "The ring is back. Version 2 uses Loop where version 1 used Spin.",
        "Dab and Flick stayed the same, so the update skipped those layers."];
    }

    const guided = phase === "guided";
    const stage = {
      guided: "Guided · " + streak + " of " + threshold + " in a row",
      repair: "Hints off · Ring repair",
      solo: "Solo · Layer " + (index + 1) + " of 3",
      focus: "Version 2 · Ring only"
    }[phase];
    const expected = versions[version][target];
    if (answer && !correct) {
      const actual = layers.find(layer => versions[version][layer] === answer);
      const cause = actual ? answer + " " + effects[actual] + "." :
        "Spin drew the ring in version 1. It’s retired in version 2.";
      return [scripted ? "Hints off · Scripted error" : stage,
        scripted ? "The mix-up returns" : names[target] + " still missing",
        (scripted ? "The example tried Flick for the ring. " : "") + cause +
          (guided ? " The count resets to zero." : ""),
        "Choose " + expected + " when you retry. It " + effects[target] + "."];
    }
    if (answer) {
      const tip = {
        another: guided ? "Next, repair another print." : "Keep this print and add the next layer.",
        mixup: "Three in a row. Hints are off. Replay the example’s mistake, then fix it.",
        solo: "Now start with an empty sky. Add three layers in a new order without hints.",
        compare: "All three layers are in place. See what changes in version 2.",
        finish: "That was the only changed layer. There’s nothing left to rehearse."
      }[next];
      return [stage, names[target] + " added", "Correct. " + answer + " " + effects[target] + ".", tip];
    }
    const task = {
      guided: "Repair the missing layer. Three correct choices in a row turn off the hints.",
      repair: "Fix the example’s mistake. Choose a command in version 1.",
      solo: index === 0 ? "Start with an empty sky. Choose a command for the first layer." :
        "Choose a command to add the next layer to this print.",
      focus: "Which command draws the ring in version 2? The old command is among the choices."
    }[phase];
    return [stage, "Add the " + target, task, guided ? "Hint · Choose " + expected + "." : ""];
  }

  function render() {
    const info = view(state);
    const { phase, answer } = state;
    const { version, printed, choices, next, walk, correct } = info;
    [...byId("steps").children].forEach((item, i) => {
      if (i === stages[phase]) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      item.classList.toggle("past", i < stages[phase]);
    });
    byId("version").textContent = "v" + version;
    byId("count").textContent = printed.length + " / 3 layers";
    for (const group of document.querySelectorAll("[data-layer]")) {
      group.classList.toggle("absent", !printed.includes(group.dataset.layer));
    }
    const caption = printed.length ? printed.map(layer => names[layer]).join(" · ") : "Empty sky";
    byId("caption").textContent = caption;
    byId("description").textContent = "Poster above rolling hills. " + caption + ".";
    byId("panel").dataset.feedback = !answer ? "" : correct ? "yes" : "no";
    byId("mapping").replaceChildren();
    byId("mapping").hidden = true;
    const [stage, title, message, tip] = describe(info);
    byId("stage").textContent = stage;
    byId("title").textContent = title;
    byId("message").textContent = message;
    byId("tip").textContent = tip;
    byId("tip").hidden = !tip;
    byId("prompt").setAttribute("aria-describedby", phase === "demo" || phase === "update"
      ? "message mapping tip" : "message tip");

    const actions = byId("actions");
    actions.replaceChildren();
    const controls = next ? [next] : choices;
    if (walk) controls.push(walk);
    for (const action of controls) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = next ? labels[action] : action;
      if (action === next) button.className = "primary";
      button.addEventListener("click", () => run(action));
      actions.append(button);
    }
  }

  function run(action) {
    state = step(state, action);
    render();
    // The old button is gone. Read the new prompt before the next Tab.
    byId("prompt").focus();
  }

  byId("reset").addEventListener("click", () => run("reset"));
  render();
})();
