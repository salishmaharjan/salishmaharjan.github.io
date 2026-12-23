# Site context: salishmaharjan.github.io

- **Hosting:** GitHub Pages; static HTML, CSS, and vanilla JavaScript, with no build step.
- **Owner:** Salish Maharjan, power systems engineer.
- **Shared design:** `site.css` contains site-wide styles and color tokens. The persistent theme control is initialized by `theme.js`.
- **Beyond Work:** `beyond-work.html` is for volunteering, community, travel, and skills outside the professional pages. Keep the content to sections the owner has supplied entries for; do not add empty or placeholder categories. Store page photos under `assets/images/` and provide descriptive alt text.
- **Publications:** `data/publications.json` is the source of truth. Add or edit records there rather than hardcoding entries in `publications.html`. Keep category and topic identifiers consistent with existing records.
- **Publication data:** Preserve displayed titles, author citations, year, venue, topic, category, award, links, and BibTeX. Prefer verified DOI/arXiv BibTeX when available; minimal records must use known details only.
- **Before committing publication changes:** Run `python scripts/validate_pubs.py`. It checks required fields, supported category identifiers, duplicate IDs, and HTTP(S) link URLs without requiring network access.
- **Author emphasis:** Publication rendering highlights `S. Maharjan` automatically.
- **Headshot:** The homepage uses `assets/images/salish-maharjan.jpg`. It is a public asset and cannot be made non-downloadable when served by the site.
- **Accessibility:** Keep controls labeled, keyboard operable, and status updates announced; preserve visible focus styles and reduced-motion behavior.
- **Paths and local preview:** Keep asset and data URLs relative to the site files so the site also works under a GitHub Pages project subpath. Serve the repository over HTTP (for example, `python -m http.server`) to test JSON fetches and clipboard access; opening `publications.html` directly as a file will not work reliably.
- **Change scope:** Make precise edits and avoid rewriting untouched files.
