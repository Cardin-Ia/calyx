# Daily evaluation plan

Free Hugging Face accounts get about five or six 3D models a day (300 GPU seconds). Each 3D model takes one; pictures come from the site's Worker.

## Each day
1. Build with `VITE_CALYX_PLANNER_URL` set to the live Worker, into a folder outside the repo. Run `SITE=<build> node eval/run.cjs <out> <attempt> "<prompt>"` until runs are refused. Add `FORCE=1` if a prompt routes to local flowers.
2. Look at the reference first. With `LOOK=1` the run stops at each picture until you write `ok` or `redo` to the file `verdict` in its folder, like a visitor choosing **Draw another**. Every rejected picture is counted in the attempt's note.
3. `npm run dev`, then `node eval/shoot.cjs <glb>`. Inspect all four views, and `app.png`.
4. Give the views, with a neutral file name and no prompt, to a fresh reviewer: "What is this? What looks wrong?"
5. Fail if the subject is misidentified, parts are missing, extra, fused or floating, colors are wrong, or the back is broken or flat.
6. Record every attempt in `eval/results/progress/results.json`, rebuild the sheet with `eval/sheet.cjs`, commit and push the evaluation branch.
7. Fix failures at the general cause. No prompt-specific code. After a pipeline change, earlier passes must be run again.

Order: mug, cat, dragon, then the rest of `prompts.json`.

## End of each day
The owner asked on 21 Dec 2026 for the live site to be updated at the end of each day. Merge to `main` and deploy when:
- tests and build pass, flowers and photo import work, and there are no console errors on desktop or phone;
- the day's changes made no earlier result worse.

If there is nothing new for visitors, or a check fails, leave the live site as it is and say so. After deploying, check the live site. If it is broken, put the previous version back.

## Finished when
- All 12 fixed prompts pass on the current pipeline, retries allowed and reported separately.
- At least 4 of 5 new, varied prompts pass on the first try. They are in `new-prompts.json`, written down before the first is run.
