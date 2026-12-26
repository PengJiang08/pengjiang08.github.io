# Peng Jiang Research Group Website

Source repository for https://pengjiang08.github.io — a lightweight, zero-dependency academic research group homepage hosted on GitHub Pages.

## Updating Content

All dynamic lists are stored as plain JSON files under `data/`:

- `data/publications.json` — Add or edit papers (`title`, `authors`, `venue`, `year`, `topics`, optional `doi` / `arxiv` / `code`).
- `data/members.json` — Add or edit graduate students, undergraduates, and alumni (`name`, `role`, `focus`).
- `data/news.json` — Add group announcements, releases, and notes (`date`, `title`, `summary`, optional `url`).

After editing, commit and push to `main`; GitHub Pages updates automatically within ~1 minute.
