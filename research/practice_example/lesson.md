# Print a little planet

Open [index.html](index.html) with JavaScript enabled. Keep [practice.css](practice.css),
[model.js](model.js) and [practice.js](practice.js) beside it. The exercise runs
offline from a local folder without a server, packages or external assets.

This is a synthetic, unqualified example. Orbit Press, its commands and both
versions are invented. The page accepts only fixed choices, holds the current
exercise in memory and sends nothing. Its count controls the next prompt.
It says nothing about any person, instructional effectiveness or retention.

## Make a print

Read the worked example or choose **See each layer**, then **Show next layer**
twice. Watch the planet appear first, then the ring, then the stars. The
demonstration contributes zero choices to the guided count.

| Layer | Version 1 | Version 2 |
| --- | --- | --- |
| Planet | Dab | Dab |
| Ring | Spin | Loop |
| Stars | Flick | Flick |

Use a pointer or move with Tab and Shift+Tab. Press Enter or Space on a button.
After a choice, focus moves to the new prompt. Tab reaches the first action.
**Reset** returns to the initial print at any point. Reloading the page or
choosing **Replay lesson** at the end also starts a fresh run.

## Try the boundaries

1. Choose **Start guided practice**. Repair the planet with **Dab** and the
   ring with **Spin**, choosing **Next layer** after each confirmation. At
   two in a row the third hint is still visible.
2. Deliberately choose **Spin** for the stars. The count returns to zero.
   The print stays unchanged while a correction explains both commands.
   Choose **Try again**, then **Flick**. This starts a new streak of one.
3. Continue with **Dab** and **Spin**. The guided tasks cycle through
   separate prints, each missing one layer. The third consecutive correct
   choice on version 1 turns the hints off. No count carries into later steps.
4. Choose **Replay the mix-up**. The example deliberately tries **Flick**
   for a missing ring. This scripted error always occurs, even after a
   flawless guided run. Read the correction, choose **Try again** and
   repair the ring with **Spin**.
5. Choose **Start a solo print**. Build a fresh poster without advance
   hints, in the order stars, planet, ring. A wrong command leaves every
   existing layer intact. Each miss gives a correction before **Try again**
   reopens the same task. Each correct command adds one layer and shows a
   confirmation before the next step. Retries have no limit.
6. Choose **Compare versions**. All three steps are complete on version 1.
   Only the ring command changed for the move to version 2. Choose **Try
   version 2**. Try **Spin** first. It remains a choice to test the old
   command, but it cannot add the ring. Retry with **Loop**. The rehearsal
   ends with that confirmation. **Finish lesson** opens the recap.

For a shorter replay, reset and use **Dab**, **Spin**, **Flick** on the
first three repairs. The scripted mix-up and the version change still occur.

## Scope and checks

This lesson illustrates questions from the synthetic
[withdraw-hint](../../fixtures/withdraw-hint/knowledge.json),
[check-feedback](../../fixtures/check-feedback/knowledge.json) and
[repeat-changed-step](../../fixtures/repeat-changed-step/knowledge.json)
fixtures. It uses its own commands, revisions, order and retry rules. It
checks the sequence of feedback and retry without a clock or delay limit.
It does not schedule a later assessment, run the fixtures, resolve disputes
or authorize any selection or release.

From this folder, run `node --test model.test.js` with Node.js to check the
same transitions the page uses. The [tests](model.test.js) include the two
demonstration paths, threshold and reset cases, wrong commands, the version
boundary and a walk through the reachable states. Node.js is only needed for
these checks.

Credit Software Commons Instructional Method Index contributors. See the
project [NOTICE](../../NOTICE) for attribution, terms and exclusions.
