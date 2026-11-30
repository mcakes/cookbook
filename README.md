# Cookbook

A personal cookbook: recipes are markdown files in `recipes/`, published as a static site on GitHub Pages at https://mcakes.github.io/cookbook/.

The site has recipe pages with serving scaling and nutrition estimates, search, and a meal planner with a shopping list. Every push to `main` runs lint and tests, then rebuilds and deploys (about a minute).

## Adding and editing recipes

There are three ways; all end up as a commit to `recipes/<slug>.md`.

**On the site.** Click the 🔑 in the footer and paste a GitHub token, then use "+ New Recipe" or the "Edit" button on a recipe. Saving commits straight to this repo. The token is kept in the browser's local storage.

To create the token, open [this prefilled form](https://github.com/settings/personal-access-tokens/new?name=cookbook&expires_in=365&contents=write), choose "Only select repositories" and pick this repo, and check that Contents is set to "Read and write". When it expires, editing fails with a "token rejected" message: log out in the footer and paste a new one.

**By hand.** Add a markdown file to `recipes/` and push. The filename must match the `slug`:

```markdown
---
title: Tomato Soup
slug: tomato-soup
tags: [soup, vegetarian]
rating: 4            # optional, 1-5
servings: 4
prep_time: 10        # minutes
cook_time: 30
image: tomato-soup.jpg   # optional: a file in images/, or a full URL
ingredients:
  - 800 g ripe tomatoes
  - 2-3 garlic cloves
cook_log:
  - date: 2026-08-09
    notes: Needed more salt
created: 2026-08-09
updated: 2026-08-09
---

## Method

1. ...
```

Link to another recipe with its filename, e.g. `[Ajo Blanco](ajo-blanco.md)`.

**From a URL.** Import from a recipe site (requires [`uv`](https://github.com/astral-sh/uv)):

```bash
uv run scripts/import_recipe.py <url>
```

This writes `recipes/<slug>.md` with `rating`, `tags` and `cook_log` left blank. If the site blocks the download, save the page from your browser and pass `--html <file>`.

## Cooking from it

- **Keep screen on:** a toggle on each recipe page stops the phone sleeping mid-cook. The choice is remembered.
- **Cooked today:** when logged in, this button on a recipe page adds a cook log entry for today (with optional notes) without opening the editor.
- **Offline:** after one visit, the app and every recipe are stored on the device by a service worker (`public/sw.js`), so recipes open without a connection. Photos and editing still need one.

## Ingredient lines

Ingredients are parsed for scaling, the shopping list and nutrition, so start each line with the quantity: `200g pasta`, `1/2 cup (120 ml) milk`, `2-3 large carrots`, `1 (14 oz / 400 g) can tomatoes`. A test checks that every line in `recipes/` parses, and a failure blocks the deploy.

## Development

```bash
npm install
npm run dev      # http://localhost:5173/cookbook/
npm test         # vitest
npm run lint
uv run pytest scripts   # import script tests
```

`npm run dev` and `npm run build` first regenerate `public/recipe-index.json` and `public/recipes/*.json` from `recipes/`. The site reads those; only the editor talks to the GitHub API. The repo owner and name the editor commits to are set in `.env`.

## Nutrition data

Nutrition estimates come from USDA FoodData Central (Foundation Foods and SR Legacy). The trimmed dataset in `public/nutrition/` is committed, so nothing is needed to build the site. To regenerate it, download the JSON bundles from https://fdc.nal.usda.gov/fdc-datasets/, extract them as `scripts/.cache/foundation.json` and `scripts/.cache/sr-legacy.json`, and run `npm run build:nutrition`.

Which food each ingredient maps to is stored in `public/data/nutrition-mappings.json`. When logged in, each ingredient on a recipe page gets a ✎, "set match" or "set weight" link to correct its match; that also commits to the repo.
