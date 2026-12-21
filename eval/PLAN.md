# Daily evaluation plan

Free Hugging Face accounts get about three GPU runs a day. Each 3D model takes one; pictures come from the site's Worker.

## Each day
1. Build with `VITE_CALYX_PLANNER_URL` set to the live Worker, into a folder outside the repo. Run `SITE=<build> node eval/run.cjs <out> <attempt> "<prompt>"` until runs are refused. Add `FORCE=1` if a prompt routes to local flowers.
2. Look at the reference first. A wrong picture is a failed attempt, recorded as such.
3. `npm run dev`, then `node eval/shoot.cjs <glb>`. Inspect all four views, and `app.png`.
4. Give the views, with a neutral file name and no prompt, to a fresh reviewer: "What is this? What looks wrong?"
5. Fail if the subject is misidentified, parts are missing, extra, fused or floating, colors are wrong, or the back is broken or flat.
6. Record every attempt in `eval/results/progress/results.json`, rebuild the sheet with `eval/sheet.cjs`, commit and push the evaluation branch.
7. Fix failures at the general cause. No prompt-specific code. After a pipeline change, earlier passes must be run again.

Order: mug, cat, dragon, then the rest of `prompts.json`.

## Release bar
- All 12 fixed prompts pass on the current pipeline, retries allowed and reported separately.
- At least 4 of 5 new, varied prompts pass on the first try. They are written down before the first is run.
- Tests and build pass; flowers and photo import work; no console errors on desktop or phone.

Below the bar, nothing is released.
