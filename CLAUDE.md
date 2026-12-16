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
| `BE/` | Backend: NestJS 12 (TypeScript, ESM), TypeORM, MySQL. Serves Minna vocabulary at `/api/minna/lessons` | `BE/AGENTS.md` |

- The Minna no Nihongo vocabulary is in the backend database (seeded from `BE/seed/minna.json`), but the frontend still reads its own copy in `FE/app/data/` until it is switched to the API. Kana data stays in the frontend. User progress (now in localStorage) and username/password login are planned for the backend.
- The backend goes to the company dev server first, behind HTTP basic auth until the app's own login is live; then basic auth is removed.
- Design specs (scope, decisions, DB, API, flows, roadmap) are in `docs/spec/`, in Vietnamese. Read them before changing auth, the database, the API or progress tracking, and keep them in step with the code. Work is spec first: the owner approves a spec before it is implemented.
- Skills live only in `.claude/skills/` folders (Claude Code does not read `.agents/`). At the root: `code-organization` (our frontend conventions) and `nuxt` (third-party, from `onmax/nuxt-skills`, recorded in `skills-lock.json`; written for Nuxt 5, so check its advice against Nuxt 4). In `BE/.claude/skills/`: the official NestJS skills. Installers that also write an `.agents/` copy (for example `npx @nestjs/skills add --agent all`) create duplicates: delete the `.agents/` folder afterwards.
