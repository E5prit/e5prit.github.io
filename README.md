# E5prit Project Page

Project page for **E5prit: Explore, Envision, Execute, Evaluate, and Evolve in 4D for Robot-Use Agents**.

Text, figures, and numbers follow the paper (`../E5prit_Arxiv`). The paper link points to arXiv (https://arxiv.org/abs/2612.43366). `assets/E5prit.pdf`, a copy of `main.pdf` of the paper, is no longer linked from the page and is kept only so that earlier links to it still work. The code link is a placeholder until the code is released.

Planned address: <https://e5prit.github.io/>

## Preview locally

The site is plain HTML, CSS, and JavaScript, with no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Edit

| Path | Contents |
| --- | --- |
| `index.html` | Page text, structure, and styles (the `<style>` block in the head) |
| `assets/` | Logo and favicon |
| `assets/fig/` | Paper figures as WebP, 2400 px wide, each with a 1200 px variant (`NAME-1200.webp`) |
| `main.js` | Video loading, count-up of the headline numbers, per-task results, rollout gallery |
| `assets/inst/` | Institution logos, from `assets/` of the paper, in the order of its cover |
| `assets/rollouts/` | Rollouts of E5prit-RUA and E5prit-RSI: `ID.mp4` (three views), `t_ID.mp4` (head camera), and posters |

- **Authors:** keep the title block and the BibTeX entry in step with `authors.tex` of the paper.
- **Tables:** the three result tables copy `sections/4_experiments.tex` of the paper. Update them together.
- **E5prit-RUA numbers (28 Dec 2026):** success rate, score, and per-episode time of E5prit-RUA come from run R24, `e5prit_rua_pro_eval/runs_20261228_0359/full_20261228_1133_r24/` on the `liuyang` server (commit `67cb575+P0+R24`, 340 of 340 planned layouts, 329 successes). Per-task values are the first official judgement of each valid layout, recomputed from `node_jsonl/`, and agree with `runs_20261228_0359/tables9.md`. The paper tables and `assets/fig/results.webp` still carry the earlier run and have to be regenerated.
- **Rollouts of E5prit-RUA:** `rua_TASK_N` are episodes from `/mnt/mydisk/liuyang_storage/e5prit_rua_runs` on the `liuyang` server (runs of 23 Dec 2026), file `episode_bundle/rollout_3view.mp4`. Only episodes whose `trace_index.json` records `success: true`, `score: 100.0`, and no technical error are used, up to four per task, and all 34 tasks are covered. The three camera panels are cropped from the 640 x 640 frame and placed side by side; nothing else is edited. The copied sources are in `raw/e5prit_rua_runs/`.
- **Rollouts of E5prit-RSI:** `rsi_*` are rollouts from the shared archive `E5prit_RSI_RUA_Complete_Archive_20261226`, folder `05_.../05_失败视频清单_仅索引不含大视频/`. `rsi_TASK_okN` are all 38 replays from `dev_val_failure_videos_1222` whose end banner reads `REPLAY PASS | FINAL=100.0` (of its 194 videos; the banner was checked for every file). `rsi_TASK_fail` are from `dev_val_failure_videos_latest_1222`, with the final score of the banner. `head_TASK` and `th_ID` are head-camera crops for the top reel and the gallery. All are programs of December 22, before the final rounds of evolution. The top telemetry bar is cropped and the frame is scaled; nothing else is edited.
- **Per-task results:** the JSON in `<script id="task-data">` copies `sections/supp_table_tasks.tex` of the paper, except the `rua` entries, which are the R24 run above.
- **Figures:** `teaser`, `framework`, `wam4d`, `rsi`, and `results` come from `figures/teaser.pdf`, `framework_v2.pdf`, `wam4d_v4.pdf`, `framework_rsi_v2.pdf`, and `results.pdf` of the paper. To refresh one: `pdftocairo -png -singlefile -scale-to-x 2400 -scale-to-y -1 IN.pdf out && cwebp -q 88 out.png -o assets/fig/NAME.webp`.
- **Links:** replace a `<span>` in the `links` list with `<a href="URL">Paper</a>`.
- **Video loading:** videos carry `data-src` and `data-poster` instead of `src`. `main.js` sets the poster one screen ahead, loads a clip only when it is on screen, downloads at most four gallery tiles at a time (two on phones, one on slow connections), and releases tiles that are far from the viewport. The gallery shows 12 clips at a time.
- **Caching:** GitHub Pages lets browsers cache files for ten minutes. After editing `main.js`, change the `?v=` value of its `<script>` tag in `index.html` so that visitors do not run an old script with a new page.
- **Media:** put web-ready files in `assets/`. Keep source footage in `raw/`, which Git ignores.

## Publish

Push to the `E5prit/e5prit.github.io` repository on GitHub. Under **Settings → Pages**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
