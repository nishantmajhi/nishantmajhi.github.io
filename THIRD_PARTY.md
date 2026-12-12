# Third-party code

Code the pages load from elsewhere. Everything below is under a permissive
licence that allows it to be used from here.

## Copied into the repository

The site's icon (`favicon.ico`, `assets/lotus-32.png`, `assets/lotus-180.png`)
is the lotus from Microsoft's [Fluent Emoji](https://github.com/microsoft/fluentui-emoji)
(`assets/Lotus/3D/lotus_3d.png`), cropped to the flower (the source has a transparent margin that drew it smaller than other tab icons) and resized. MIT licence, Copyright (c)
Microsoft Corporation. Chosen by the author on 2026-12-12; the bowling ball
is the games site's.

No code. SimLoan and TrigEqK used to carry copies of Chart.js 4.4.1, the
Tabler Icons 3.19.0 stylesheet and math.js 12.4.2; the author's 2026-12-09
update replaced them with the pages' own code (a canvas chart and inline SVG
icons in SimLoan, `TrigEqK/trig.js`) and removed the copies.

## Loaded from a CDN when the page opens

| Page | What | From | Licence |
| --- | --- | --- | --- |
| `ConicSections/` | MathJax 3 (whatever 3.x jsDelivr serves) | cdn.jsdelivr.net | Apache-2.0 |
| most pages | Web fonts | fonts.googleapis.com | each family's own licence, set by Google Fonts |

None of these is pinned with a subresource-integrity hash. MathJax is not
pinned to a version at all, so that page can change without a commit here.
