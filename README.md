# ScaleTok

**How Should Latent Token Budgets Scale for Diffusion Transformers?**

[Yusuf Dalva](https://yusufdalva.github.io/), [Arpit Bansal](https://arpitbansal297.github.io/), [Ashwini Pokle](https://ashwinipokle.github.io/), [Peyman Milanfar](https://sites.google.com/view/milanfarhome/), and [Mauricio Delbracio](https://mdelbra.github.io/)

Google · Virginia Tech

This repository contains the ScaleTok project website. ScaleTok studies how fixed, square-root, and linear visual-token budgets affect reconstruction quality and downstream diffusion-transformer compute across image resolutions and aspect ratios.

## Preview locally

Open [`index.html`](index.html) in a browser. Keep `app.js`, `explainer.js`, `style.css`, and `assets/` alongside it. No installation, build step, or local server is required.

The JavaScript is a self-contained, deferred classic script so the page also works when opened directly from disk.

## Website contents

- Paper overview, author links, and a downloadable manuscript.
- Three expandable panels from Figure 1.
- A 37-second animated explanation with chapter navigation, play/pause, replay, full-screen viewing, and a text transcript.
- An animated comparison of fixed, square-root, and linear token budgets.
- Reconstruction FID, IS, PSNR, and SSIM charts across all four resolutions, with Base/Micro controls.
- Samples **1** and **2**, using the exact Figure 1 detail crops, with synchronized zoom and a full-image view.
- Text-register results comparing 128 and 256 padded text positions while holding the class name and visual budget fixed.
- Method and qualitative figures, generation results, and a copyable citation.

## Files

| File or folder | Purpose |
| --- | --- |
| [`index.html`](index.html) | Page content, links, structure, and displayed BibTeX |
| [`style.css`](style.css) | Layout, colors, responsive styles, and transitions |
| [`app.js`](app.js) | Chart data, controls, token animation, zoom, and lightboxes |
| [`explainer.js`](explainer.js) | Animation chapters, playback controls, and reduced-motion behavior |
| [`assets/`](assets/) | Manuscript PDF, vector figures, and image previews |
| [`assets/budget/`](assets/budget/) | Original full-resolution comparison PNGs |
| [`assets/budget-crops/`](assets/budget-crops/) | Exact detail crops extracted from Figure 1 |
| [`assets/animation/`](assets/animation/) | The 37-second explainer adapted from the X video, with clarified class-name conditioning, and its poster |
| [`CITATION.bib`](CITATION.bib) | Manuscript citation for collaborators |
| `.gitignore` | Excludes local system files, caches, and temporary files |
| `.nojekyll` | Supports serving these static files without Jekyll processing |

## Editing the page

Edit text and links in `index.html`, presentation in `style.css`, and chart values or interactions in `app.js`. All assets use relative paths; retain the folder structure when copying or uploading the site.

The reconstruction data follow the manuscript's square and rectangular results tables. Each score row in `app.js` is ordered as **rFID, rIS, PSNR, SSIM**. Resolutions are **height × width**. FID and IS in these charts are reconstruction metrics; the generation results are labeled separately.

The Base/Micro comparison uses **T = 256** and common zero-based scales. The note beside the controls explains Micro's hidden width of 192 versus Base's 768, with the same 12-layer encoder/decoder architecture, resolutions, and visual budgets. The text-register comparison uses **Base at T = 128 and T = 256**. Micro was evaluated only at T = 256 in the manuscript.

Sample 1 opens with the bird-head crop at 5×; sample 2 opens with the tail crop at 4×. The full PNGs and the embedded figure crops are preserved without further image compression. Figure PDFs retain their vector content.

After an edit, reopen or refresh `index.html`. Check the affected content at both desktop and narrow window widths. For interaction changes, check model/metric controls, sample switching, zoom, play/pause, and the browser's reduced-motion setting.

The explainer appears before the overview and follows the sequence: question, CAPE, the visual bottleneck, budget rules, padded text positions, and the measured trade-off. It plays once when sufficiently visible, pauses offscreen or in a hidden tab, and does not restart after it ends. A manual pause is respected. With reduced motion enabled, playback starts only after the visitor presses Play, Replay, a chapter button, or the native player control. The player and text transcript remain available without JavaScript. Media paths are relative, and there are no external video hosts or added dependencies.

## Private collaboration and release

Keep the repository private and GitHub Pages disabled while preparing the release. Commit the contents of this folder at the repository root, so `index.html` is at the top level. Include the hidden `.gitignore` and `.nojekyll` files.

When the release is ready:

1. Update the manuscript download, paper link, and citation with the final publication details.
2. Add the research-code link when it is available.
3. Configure repository visibility and GitHub Pages publishing for the intended audience. See [GitHub's publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

The current citation is labeled **Manuscript**. An arXiv identifier and research-code URL have not yet been added.

## Citation

Use [`CITATION.bib`](CITATION.bib). Keep it synchronized with the BibTeX displayed in `index.html` when publication details change.

```bibtex
@misc{dalva2026scaletok,
  title = {ScaleTok: How Should Latent Token Budgets Scale
           for Diffusion Transformers?},
  author = {Yusuf Dalva and Arpit Bansal and Ashwini Pokle
            and Peyman Milanfar and Mauricio Delbracio},
  year = {2026},
  note = {Manuscript}
}
```
