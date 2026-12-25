# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A language-learning web app with two parallel editions, built side by side in the same app:

- **Japanese, for Vietnamese speakers.** It follows the *Minna no Nihongo* textbook, lesson by lesson. The app started as a way to memorize the Hiragana and Katakana alphabets, so kana practice is a core feature, alongside textbook vocabulary.
- **Vietnamese, for Japanese speakers.** It is aimed at the owner's Japanese manager.

Each edition's interface is in its learner's native language: Vietnamese UI for the Japanese edition, Japanese UI for the Vietnamese edition. Build shared mechanics (quizzes, progress tracking, review of weak items) once and use them in both editions, so that only the content and UI text differ. The Vietnamese edition is not built yet.

## Repository layout

One repository, two independent parts. Each has its own `package.json`, `node_modules` and deploy; run npm commands inside the part's folder, never at the root.

| Folder | What | Details |
|---|---|---|
| `FE/` | Frontend: Nuxt 4, Vue 3, TypeScript, client-only | `FE/CLAUDE.md` |
| `BE/` | Backend: NestJS 12 (TypeScript, ESM), TypeORM, MySQL. Serves course content at `/api/courses/:code/lessons` | `BE/AGENTS.md` |

- The Minna no Nihongo vocabulary is in the backend database (seeded from `BE/seed/minna.json`) and the frontend reads it from the API. Kana data stays in the frontend. Sign-up and sign-in are in the backend (phase 1b: every page and API needs a signed-in user); user progress is still in localStorage and moves to the backend in phase 1c.
- Both parts run on the company dev server behind Apache, with no HTTP basic auth (removed early, decision D2 in `docs/spec/README.md`); the app has its own login instead (phase 1b).
- **Never start the app's servers yourself** (`npm run dev`, `npm run start:dev`, `npm run preview`, `node dist/main`, a mock API…), not even on another port to test: the owner runs them, because ports on this machine are also used by their other projects. Check with commands that need no server (`npx nuxi typecheck`, `npm run build`, `npm test`, `npm run test:e2e`), then ask the owner to run the app and say what to look at. The FE dev server is on port 3080, the BE on 3001.
- Mockups from the design side are in `design/` (its `README.md` first). They are proposals: where one differs from `docs/spec/`, the spec wins. `DESIGN.md` describes the interface as built.
- Design specs (scope, decisions, DB, API, flows, roadmap) are in `docs/spec/`, in Vietnamese. Read them before changing auth, the database, the API or progress tracking, and keep them in step with the code. Work is spec first: the owner approves a spec before it is implemented.
- Skills live only in `.claude/skills/` folders (Claude Code does not read `.agents/`). At the root: `code-organization` (our frontend conventions) and `nuxt` (third-party, from `onmax/nuxt-skills`, recorded in `skills-lock.json`; written for Nuxt 5, so check its advice against Nuxt 4). In `BE/.claude/skills/`: the official NestJS skills. Installers that also write an `.agents/` copy (for example `npx @nestjs/skills add --agent all`) create duplicates: delete the `.agents/` folder afterwards.
