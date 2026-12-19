# Changelog

## 2026-12-19

- Moved the publication catalog into `data/publications.json` and added stored BibTeX records from DOI/arXiv sources where available.
- Added publication search, category/year/topic filtering, computed metrics, and BibTeX copy actions.
- Added a persistent site-wide light/dark theme toggle.
- Added a responsive homepage headshot and AI-maintenance context documentation.
- Added retry and Google Scholar fallback states for publication data load failures.
- Added a standard-library publication data validator at `scripts/validate_pubs.py`.
