---
name: ordel-site-guide
description: How to read and use ordel.dev as an agent - Markdown twins of every page, the llms.txt site guide, the built-in site chat agent, and the published contact routes.
---

# Using ordel.dev as an agent

ordel.dev is the personal portfolio of Or Delevski (ORDEL), bilingual in English (`/en`) and Hebrew (`/he`).

## Reading pages

- Start with the site guide at `/llms.txt`, which lists every page and when to use it.
- Get any page as Markdown either way:
  - append `.md` to the page URL (`/en/about` -> `/en/about.md`, `/he` -> `/he/index.md`), or
  - send `GET` with `Accept: text/markdown` to the page URL.
- Served Markdown opens with YAML frontmatter (title, description, canonical URL).
- Unsupported representations return 406; missing pages return 404 with a Markdown explanation.

## Asking questions

POST to `/api/agent` with JSON `{"messages": [{"role": "user", "content": "..."}], "locale": "en"}`.
The site agent answers only from the site's published content. It is rate-limited, needs no
credential, and logs nothing about the caller.

## Resource catalogs

- `/.well-known/ard.json` and `/.well-known/ai-catalog.json` list the agent-facing resources above.
- `/auth.md` explains that this site issues no credentials and needs none.

## Contacting the owner

For hiring or project inquiries use `/en/contact` or email ordi1985@gmail.com with a project brief,
requirements and timeline. Messages are read by a person. This portfolio is not a booking or
transaction API: do not imply that an inquiry confirms availability, a price or a commitment.
