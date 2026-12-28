# ikanban

[![Deploy to Cloudflare Workers](https://github.com/leon-luna-ray/ikanban/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/leon-luna-ray/ikanban/actions/workflows/deploy.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fikanban.rayluna.app&label=website)](https://ikanban.rayluna.app/)
[![Last commit](https://img.shields.io/github/last-commit/leon-luna-ray/ikanban/main)](https://github.com/leon-luna-ray/ikanban/commits/main)
[![Node version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fleon-luna-ray%2Fikanban%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&color=339933)](./package.json)

Kanban boards that live in your browser. Make a board, pick its color, and organize your work in columns and cards. No account needed.

[🚀 https://ikanban.rayluna.app/](https://ikanban.rayluna.app/)

![A board with three columns of cards](./docs/images/board.png)

## Screenshots

| Dark theme | Your boards | On a phone |
|---|---|---|
| ![The same board in the dark theme](./docs/images/board-dark.png) | ![Home page with a colored tile for each board](./docs/images/home.png) | ![A board on a phone](./docs/images/phone.png) |

## Key Features

- **Boards**: create, rename, recolor and delete
- **Columns**: add, rename, delete and drag to reorder
- **Cards**: add, edit, delete, and drag within a column or to another one
- **Themes**: light, dark, or match the system
- **Keyboard friendly**: every drag has a matching action in the card or column menu
- **Private**: boards are saved in the browser with IndexedDB and never sent to a server

Boards stay in the browser they were made in. Clearing the site's data deletes them.

## Technologies

- [Qwik 2](https://qwik.dev/) (release candidate) and Qwik Router
- TailwindCSS 4
- IndexedDB, through [Dexie](https://dexie.org/)
- [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop/)
- Cloudflare Workers
- GitHub Actions
- Vitest

## Getting Started

You need Node.js (see `.nvmrc`) and pnpm.

```bash
nvm use
pnpm install
pnpm dev
```

The app runs at `http://localhost:5173`.

| Command | What it does |
|---|---|
| `pnpm test` | Runs the tests |
| `pnpm build` | Type-checks and builds for production |
| `pnpm preview` | Builds, then runs the production version in a local Worker |

## How It Works

```
Components  ──►  board state  ──►  BoardRepository  ──►  IndexedDB
```

- **The Worker** only sends the page. Boards load in the browser.
- **`BoardRepository`** (`src/data/repository.ts`) is the only way the app reads or saves data, so cloud storage can be added without changing the components.
- **A local user** owns every board, and every row has a UUID. When accounts are added, `exportAll()` provides the data to upload at sign-up.
- **Order** is a text sort key on each column and card, so a move normally saves only the item that moved.

## Project Structure

```
ikanban/
├── src/
│   ├── components/    # Dialogs, columns, cards and menus
│   ├── data/          # Types, database and repository
│   ├── lib/           # Board state, ordering, drag and drop, motion, colors, theme
│   └── routes/        # Boards page and board page
├── adapters/          # Cloudflare build
├── docs/images/       # README images
├── public/            # Icons, share image and SEO files
├── tests/
└── wrangler.jsonc     # Cloudflare Worker configuration
```

## Links

- Live site: [https://ikanban.rayluna.app/](https://ikanban.rayluna.app/)
- App URL: [https://ikanban.rayluna.workers.dev/](https://ikanban.rayluna.workers.dev/)
- Repo: [https://github.com/leon-luna-ray/ikanban/](https://github.com/leon-luna-ray/ikanban/)
