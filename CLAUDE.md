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
| `BE/` | Backend: NestJS (TypeScript) with a database. Not scaffolded yet | — |

- Learning content (kana, Minna no Nihongo vocabulary) is in `FE/app/data/` for now. It is planned to move to `BE/`, together with user progress (now in localStorage) and username/password login.
- The backend goes to the company dev server first, behind HTTP basic auth (required by the PM).
- Skills for this repo are in `.claude/skills/`; `code-organization` covers the frontend. `.agents/skills/nuxt` is a third-party Nuxt reference skill.
