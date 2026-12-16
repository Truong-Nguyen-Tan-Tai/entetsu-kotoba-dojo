# CLAUDE.md

Guidance for the frontend (`FE/`), the Nuxt app. Read the repository overview in `../CLAUDE.md` first. Paths below are relative to `FE/`, and commands run inside `FE/`.

## Stack and commands

The Japanese edition started as a port of `../../katakana-dojo/`, the earlier static plain-JS site (Katakana, plus Minna no Nihongo lessons 1–3), and now covers Hiragana too. All current UI text is Vietnamese and written inline in components; there is no i18n layer yet.

Nuxt 4, Vue 3 and TypeScript, managed with npm. App code lives under `app/` (the Nuxt 4 layout).

```
npm run dev          # dev server at http://localhost:3000
npm run generate     # static build into .output/public (used for GitHub Pages)
npm run build        # server build (for a future deploy on a server)
npm run preview      # serve the last build locally
npx nuxi typecheck   # type check (vue-tsc)
```

There is no test or lint setup yet. The app is client-only (`ssr: false` in `nuxt.config.ts`): progress lives in localStorage and questions are random, so nothing is rendered on a server.

## Code organization

Every `.vue` file is ordered **`<template>` → `<style>` → `<script setup>`**. A component's script holds only macros (`defineProps` and the like), type imports and one call to its composable. All logic (`computed`, `watch`, functions, DOM access) lives in `app/composables/<area>/`. Read the `code-organization` skill (`.claude/skills/code-organization/SKILL.md`) before adding or moving components or composables.

## Architecture

Routes are grouped by edition: `/ja/hiragana`, `/ja/katakana` and `/ja/vocab` (`app/pages/ja/`). `/ja/kana` redirects to `/ja/katakana` (the old address). `/` redirects to the last section used. The Vietnamese edition belongs under `/vi/`.

- **Content** (`app/data/`): raw typed data, with types in `app/data/types.ts`. Learning content is stored as files for now, so that it can move to a database later without UI changes. Components never import `app/data/` directly; they read through `useKana()` (builds the kana catalog, lessons and chart layouts for each script) and `useMinna()` (flattens lessons into `VocabWord`s), in `app/composables/content/`. Only these two change when content moves to the backend.
- **Two scripts, one section.** Kana rows are written once, in katakana, in `app/data/ja/kana.ts`; `useKana` converts them to hiragana, with hiragana's own basic mnemonics (`HIRAGANA_BASE`, same order as `KANA_BASE`) and look-alikes. The script being studied is module state in `useKana`; each page calls `useKanaPage('hira' | 'kata')`, which switches it before the components are created, and both pages render `<KanaSection>`. `useKana()` exposes the catalog through getters, so read its properties when needed instead of destructuring them once. `KanaItem.other` is the same sound in the other script.
- **Game state** (`useKanaGame`, `useVocabGame`): each section is a state machine held in module-level refs. These are safe only because the app is client-only; enabling SSR would require moving them to `useState`. `game.m` selects the screen: kana `idle | learn | fill | match | test`, vocab `idle | run | end`. Components render from `game` and call the composable's actions to change it. They write directly only to view flags in `ui` (tab, pane, open, detail) and to the fill-mode answer boxes (`v-model` on `items[i].v`). Each page calls `useKanaPage(script)` or `useVocabPage()`, which bind the timer and keyboard and, on unmount, reset the section to idle (`leave()`). Switching sections therefore abandons the round in progress.
- **Timer** (`useQuestionTimer`): one countdown shared by every mode. Each game exposes a computed `timerSpec` (key, ms, running, onExpire), and the page composable passes it to `timer.apply()`. The countdown restarts only when the key changes, so build keys from the run's `uid` and the question index. `<QuizTimerBar>` reads the countdown by the same key.
- **Answer options** are drawn once per question and cached in a `WeakMap` keyed by the raw question object. They are kept out of reactive state on purpose, because computing them during render must not mutate state.
- **Components** are named by folder: `quiz/` holds pieces shared by both sections (`QuizOptions`, `QuizMatchGrid`, `QuizFeedback`, `QuizTimerBar`…); `kana/` and `vocab/` hold the section screens and boards. Furigana markup `{漢字|かな}` is rendered by `<JpText>`, never with `v-html`. Kanji are currently hidden: learners are at N5–N4 level, so `SHOW_KANJI = false` in `useMinna.ts` turns every word into kana only (no ruby, no "read the kanji" questions). The data keeps its markup; set the flag to `true` to bring kanji back. Do not strip kanji from the data itself.
- **Keyboard flow:** the page composable registers a document `keydown` handler (1–4 picks an option, Enter continues). The primary continue button has `id="lgo"` and `v-autofocus` (registered in `app/plugins/autofocus.ts`); the handler ignores Enter on that button, so a single key press does not advance twice.
- **Styles:** `app/assets/css/main.css` is the old site's global stylesheet, kept whole on purpose. Many of its rules depend on sibling and parent selectors such as `.tbl.hid~.pleg` and `main[data-pv]`. Components therefore render the same class names and DOM nesting the old site used, and a component's root is often a fragment.

## Progress (localStorage)

`useProgress()` holds everything in one reactive object, saved to localStorage under `katakana-dojo-v3` on every change. The key and shape are kept from the old site, so progress carries over on the same origin. Old shapes are migrated in `load()`. Kana stats are keyed by character, so hiragana and katakana are tracked apart. Katakana keeps the old top-level `best`, `test` and lesson ids (`b0`…); hiragana has `hira.best`, `hira.test` and lesson ids prefixed `h-`. Read them through `kanaRecords(script)`. Each item has a weakness score `s` (0–6, +2 when wrong, −1 when right; "weak" when it is 3 or more), which drives weighted sampling, plus right/wrong counts toward `GOAL = 50`.

Vocab progress is keyed by a word's **index in the concatenation of `MINNA_LESSONS`**. Add a Minna lesson only by appending a `MinnaLesson` at the end of `app/data/ja/minna.ts`; never insert or reorder words in an existing lesson.

## Deployment

- **Now:** a static site on GitHub Pages, built with `npm run generate`. Pages serves the site from a sub-path, so set the base URL to the repo name (`NUXT_APP_BASE_URL=/<repo>/ npm run generate`, or `app.baseURL` in `nuxt.config.ts`). Features must work without a server: no `server/` API routes that the static site depends on. `.github/workflows/deploy-fe.yml` (at the repo root) builds and deploys it on every push to `main` that touches `FE/`. When building with a base URL locally in Git Bash, prefix `MSYS_NO_PATHCONV=1`, or Git Bash rewrites `/<repo>/` into a Windows path and the build silently breaks.
- **Later:** the company dev server. Content and progress will come from the backend in `../BE/`; only the `content/` composables and `useProgress` should change for that.
