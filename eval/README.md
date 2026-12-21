# Visual evaluation

`prompts.json` was committed before the pipeline existed and is not edited to improve results.

`run.cjs` drives the real app and the real Spaces for each prompt and keeps every attempt, including failures, with the reference picture, GLB, Spaces, seeds and time. Serve a built copy first, because the dev server reloads pages when files change:

```sh
npx vite build --base=./ --outDir /tmp/site && npx vite preview --outDir /tmp/site --port 5190
APP=http://localhost:5190/ node eval/run.cjs <output folder> <attempt number> "a red apple"
```

With `SITE=<build folder>` instead of `APP`, the build is served at the site's real address, so the live Worker accepts it. `shoot.cjs` photographs a GLB from four sides, `sheet.cjs` builds the contact sheet, and [PLAN.md](PLAN.md) has the daily steps and release bar.

`preview.html` (through `npm run dev`) renders a GLB with the app's renderer at any angle. `plain.html` shows the same file without Calyx, to tell a model problem from a rendering problem.

Runs use the free GPU time of whichever Hugging Face account the browser is signed in to. Unit tests in `tests/` cover plumbing and are not visual evidence.
