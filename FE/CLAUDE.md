# CLAUDE.md

Guidance for the frontend (`FE/`), the Nuxt app. Read the repository overview in `../CLAUDE.md` first. Paths below are relative to `FE/`, and commands run inside `FE/`.

## Stack and commands

The Japanese edition started as a port of `../../katakana-dojo/`, the earlier static plain-JS site (Katakana, plus Minna no Nihongo lessons 1–3), and now covers Hiragana too. All current UI text is Vietnamese and written inline in components; there is no i18n layer yet.

Nuxt 4, Vue 3 and TypeScript, managed with npm. App code lives under `app/` (the Nuxt 4 layout).

```
npm run dev          # dev server at http://localhost:3080 (devServer.port; 3000 is kept for other projects)
npm run build        # server build (.output/server/index.mjs), what the company server runs
npm run generate     # static build into .output/public (not used: the app needs the API)
npm run preview      # serve the last build locally
npx nuxi typecheck   # type check (vue-tsc)
```

There is no test or lint setup yet. The app is client-only (`ssr: false` in `nuxt.config.ts`): nothing is rendered on a server.

Every page needs a signed-in user, and the vocabulary comes from the backend (`../BE/`), so run it too (`npm run start:dev` in `BE/`). The API is always on the same origin under `/api`: in development `nitro.devProxy` forwards `/api` to `http://127.0.0.1:3001` (override with `API_PROXY_TARGET`); in production Apache forwards it. To develop against the staging API instead of a local backend, put `API_PROXY_TARGET=https://kotoba.entetsu.org` in `FE/.env` (git ignores it) and restart `npm run dev`; sign in only works there once the staging backend has phase 1b. The session cookie is `Secure`, which browsers accept from `http://localhost` (not from `127.0.0.1`), so open the dev app as `localhost`. Design specs are in `../docs/spec/`.

## Code organization

Every `.vue` file is ordered **`<template>` → `<style>` → `<script setup>`**. A component's script holds only macros (`defineProps` and the like), type imports and one call to its composable. All logic (`computed`, `watch`, functions, DOM access) lives in `app/composables/<area>/`. Read the `code-organization` skill (`.claude/skills/code-organization/SKILL.md`) before adding or moving components or composables.

## Architecture

Routes: `/` is the home screen (four tiles, `useHome`), `/settings` the settings screen, `/login` and `/register` the only pages open without signing in. Learning routes are grouped by edition: `/ja/kana` (pick hiragana or katakana), `/ja/hiragana`, `/ja/katakana` and `/ja/vocab` (`app/pages/ja/`); `/ja/vocab?mode=learn|match|test` preselects a mode. The Vietnamese edition belongs under `/vi/`.

- **App shell** (`layouts/default.vue`, spec `../docs/spec/05-ui.md`): a sticky header with the logo and `<AppNav>`. The menu is one component: on screens 768px and wider it sits in the header; below that, CSS fixes it to the bottom of the screen as a tab bar and hides the footer. `--hdh` and `--navh` in `main.css` hold the header and bottom bar heights; sticky elements offset by them. Sub-screens start with `<PageHead>` (back link, and the section's stats in its slot). Icons are `<AppIcon name>`.
- **Theme:** colours are the variables at the top of `main.css`, written with `light-dark()`; never write colours in components. `useTheme` sets `data-theme` on `<html>` and saves the choice in localStorage `kd-theme`; a head script in `nuxt.config.ts` applies it before the app starts, so the page does not flash. Text on a primary button uses `--onpri` (dark in dark mode).
- **Sign-in** (spec `../docs/spec/03-flows.md`): the backend keeps the session in an httpOnly cookie; the frontend never handles a token. `useAuth()` (`composables/auth/`) asks `GET /api/auth/me` once and holds the user. `middleware/auth.global.ts` sends signed-out visitors to `/login?next=…`, sends signed-in ones away from the pages on the `auth` layout (`layouts/auth.vue`: header without the menu), and starts the vocabulary load. A 401 from a content call (session ended) reloads on `/login` (`useAuth().expired()`); logging out reloads too, which clears every round in progress. Error messages are chosen by the API error `code` (`errorMessage()`). The sign-in and sign-up pages (`useLoginPage`, `useRegisterPage`) draw their pictures with `<AuthArt>`. A learner's belt by level (`beltOf()` in `utils/belt.ts`, drawn by `<BeltBadge>`) shows at sign-up step 2, on the doors and in the settings.
- **Content** is read only through `app/composables/content/`. `useKana()` builds the kana catalog, lessons and chart layouts for each script from `app/data/ja/kana.ts` (kana stays in the frontend). `useMinna()` loads the Minna vocabulary from `GET /api/courses/ja-vi/lessons` (types `ApiLesson`, `MinnaLesson`, `VocabWord` in `app/data/types.ts`) and flattens it into `VocabWord`s. The `auth` middleware starts that load once someone is signed in, without blocking: kana pages never wait for it, and `/ja/vocab` shows a loading box, or an error box with a retry, until `useMinna().status` is `ready`. `useMinna()` exposes getters over the loaded catalog (empty before that), so read its properties when needed instead of destructuring them once.
- **Two scripts, one section.** Kana rows are written once, in katakana, in `app/data/ja/kana.ts`; `useKana` converts them to hiragana, with hiragana's own basic mnemonics (`HIRAGANA_BASE`, same order as `KANA_BASE`) and look-alikes. The script being studied is module state in `useKana`; each page calls `useKanaPage('hira' | 'kata')`, which switches it before the components are created, and both pages render `<KanaSection>`. `useKana()` exposes the catalog through getters, so read its properties when needed instead of destructuring them once. `KanaItem.other` is the same sound in the other script.
- **Game state** (`useKanaGame`, `useVocabGame`): each section is a state machine held in module-level refs. These are safe only because the app is client-only; enabling SSR would require moving them to `useState`. `game.m` selects the screen: kana `idle | learn | fill | match | test`, vocab `idle | run | end`. Components render from `game` and call the composable's actions to change it. They write directly only to view flags in `ui` (tab, pane, open, detail) and to the fill-mode answer boxes (`v-model` on `items[i].v`). Each page calls `useKanaPage(script)` or `useVocabPage()`, which bind the timer and keyboard and, on unmount, reset the section to idle (`leave()`). Switching sections therefore abandons the round in progress.
- **Timer** (`useQuestionTimer`): one countdown shared by every mode. Each game exposes a computed `timerSpec` (key, ms, running, onExpire), and the page composable passes it to `timer.apply()`. The countdown restarts only when the key changes, so build keys from the run's `uid` and the question index. `<QuizTimerBar>` reads the countdown by the same key.
- **Answer options** are drawn once per question and cached in a `WeakMap` keyed by the raw question object. They are kept out of reactive state on purpose, because computing them during render must not mutate state.
- **Components** are named by folder: `quiz/` holds pieces shared by both sections (`QuizOptions`, `QuizMatchGrid`, `QuizFeedback`, `QuizTimerBar`…); `kana/` and `vocab/` hold the section screens and boards. Furigana markup `{漢字|かな}` is rendered by `<JpText>`, never with `v-html`. Kanji are currently hidden: learners are at N5–N4 level, so `SHOW_KANJI = false` in `useMinna.ts` turns every word into kana only (no ruby, no "read the kanji" questions). The data keeps its markup; set the flag to `true` to bring kanji back. Do not strip kanji from the data itself.
- **Entrance doors** (`<DojoDoor>` in `app.vue`, logic in `composables/layout/useDojoDoor.ts`, spec `../docs/spec/04-door-animation.md`): shoji doors shown to a signed-in learner on the first visit of the day (Vietnam time, localStorage `kd-door-last`), greeting them by name (`Chào anh Tài`), and always right after sign-up with their welcome message (`greetSignIn`, `greetNewUser`); off when `kd-door-off` is `1` (checkbox in the settings, `useDoorSetting`, which also has a preview). They open when the vocabulary has loaded or after 1.5 s, at once on any click or key, and only fade with reduced motion. `?door` in the address forces them, for checking. The CSS transition times in the component must match `SLIDE_MS`/`FADE_MS`.
- **Keyboard flow:** the page composable registers a document `keydown` handler (1–4 picks an option, Enter continues). The primary continue button has `id="lgo"` and `v-autofocus` (registered in `app/plugins/autofocus.ts`); the handler ignores Enter on that button, so a single key press does not advance twice.
- **Styles:** `app/assets/css/main.css` is the old site's global stylesheet, kept whole on purpose. Many of its rules depend on sibling and parent selectors such as `.tbl.hid~.pleg` and `main[data-pv]`. Components therefore render the same class names and DOM nesting the old site used, and a component's root is often a fragment.

## Progress (localStorage)

`useProgress()` holds everything in one reactive object, saved to localStorage under `katakana-dojo-v3` on every change. The key and shape are kept from the old site, so progress carries over on the same origin. Old shapes are migrated in `load()`. Kana stats are keyed by character, so hiragana and katakana are tracked apart. Katakana keeps the old top-level `best`, `test` and lesson ids (`b0`…); hiragana has `hira.best`, `hira.test` and lesson ids prefixed `h-`. Read them through `kanaRecords(script)`. Each item has a weakness score `s` (0–6, +2 when wrong, −1 when right; "weak" when it is 3 or more), which drives weighted sampling, plus right/wrong counts toward `GOAL = 50`.

Vocab progress is keyed by the word's **id from the backend**. Those ids equal each word's index in the old built-in list (`app/data/ja/minna.ts`, now removed), so progress saved before the switch still matches. The backend never reuses or renumbers an id.

## Deployment

- The company dev server runs `npm run build` output with pm2, behind Apache, which also forwards `/api` to the backend (`../docs/spec/03-flows.md`, section 5). Deploy the backend first: the vocab page needs it.
- The GitHub Pages deploy was removed (it has no backend). Progress will move to the backend in phase 1c; then only `useProgress` changes.
