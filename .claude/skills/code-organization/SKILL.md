---
name: code-organization
description: Where code goes in the frontend Nuxt app (FE/) and how a Vue component is laid out (template first, logic in composables). Use before creating, moving or editing any .vue component, page or composable in this repo, and when adding a new screen, section or edition.
---

# Code organization

The rules below are the frontend's conventions. Follow them in new code and when touching existing code. All paths are relative to `FE/` (for example `app/composables/` is `FE/app/composables/`).

## Vue single-file components

Block order is always **`<template>` → `<style>` (only if needed) → `<script setup lang="ts">`**.

The `<script setup>` of a component or page holds only:

- macros: `defineProps`, `defineEmits`, `defineModel`, `defineSlots`, `definePageMeta`
- type-only imports (`import type …`)
- **one** call to the component's composable, destructured: `const { a, b, act } = useThingView(props)`

No `computed`, `ref`, `watch`, lifecycle hooks, functions, constants or `document`/`window` access in components. All of that goes into the composable. Templates bind values and call actions; keep expressions to simple ternaries, string templates and property access. When a template needs a decision with more than one condition, expose it from the composable as a computed value or a small function (`stateOf(v)`, `cardState`, `headerButton`).

Global CSS lives in `app/assets/css/main.css`; components reuse its class names. Add a `<style scoped>` block only for styles that belong to that one component and nothing else.

```vue
<template>
  <div class="lcard" :class="cardState">{{ prompt }}</div>
  <button class="btn" @click="next">Tiếp tục</button>
</template>

<script setup lang="ts">
import type { TestGame } from '~/composables/kana/useKanaGame'

const props = defineProps<{ g: TestGame }>()
const { cardState, prompt, next } = useKanaTestView(props)
</script>
```

## Composables: where each kind of logic lives

All composables are auto-imported from every sub-folder of `app/composables/` (`imports.dirs` in `nuxt.config.ts`).

| Folder | What goes there |
|---|---|
| `common/` | Cross-cutting state and helpers: `useProgress` (saved progress), `useQuestionTimer`, small view helpers used by shared components (`useFurigana`, `useGoalBar`) |
| `content/` | **The only access to learning content.** `useKana`, `useMinna`. Today they read `app/data/`; when content moves to the backend, only these files change to call the API |
| `kana/`, `vocab/`, later `vi-*` | One section each. `use<Section>Game.ts` is the state machine and its actions. `use<Section>Page` wires the page (timer, keyboard, leaving). The remaining files hold view composables for that section's components |
| `quiz/` | View logic of the shared quiz components in `components/quiz/` |
| `auth/` | Who is signed in (`useAuth`), API error messages, the sign-in and sign-up pages (`useLoginPage`, `useRegisterPage`) |
| `layout/` | Header, menu, icons, pane tabs, document head, theme (light/dark), settings screen, entrance doors |
| `home/` | Home and alphabet chooser tiles |

Naming: a component's composable is `use<ComponentName>` or `use<ComponentName>View`, for example `KanaBoard` → `useKanaBoard`, `KanaTest` → `useKanaTestView`. Group the view composables of one section in a few files by screen (`useKanaMenu.ts`, `useKanaPlayViews.ts`, `useKanaBoard.ts`) rather than one file per tiny component.

A view composable takes the component's `props` object, never destructured props, so that it stays reactive: `useThingView(props: { g: TestGame })` and `computed(() => props.g.…)`. It reads state and actions from the section's `use…Game()` and returns what the template needs, including the actions the template calls.

Game state changes only through actions in `use…Game()`. A view composable may set simple view flags in `ui` (tab, pane, open, detail).

## Other folders

- `app/components/<area>/` follows the same areas: `quiz/`, `kana/`, `vocab/`. Nuxt names them `<Area><File>` (`components/kana/Board.vue` → `<KanaBoard>`).
- `app/pages/<edition>/` holds routes per edition: `ja/` for the Japanese edition and `vi/` for the Vietnamese one.
- `app/data/` holds raw typed content, with types in `app/data/types.ts`. Nothing except `content/` composables imports it.
- `app/utils/` holds pure functions with no Vue reactivity: `shuffle`, `weightedSample`, `normRomaji`, `canonRomaji`, `parseFurigana`. They are auto-imported.

## Adding a new screen

1. Put the state and actions in the section's `use…Game.ts`, or create a new game composable for a new section.
2. Write the view composable in the section's folder. It returns computed values, labels and actions.
3. Write the component: template first, then a script that only defines props and calls the composable.
4. Run `npx nuxi typecheck`. Do not start a dev server to look at the screen: the owner runs it (port 3080) and checks it; tell them what to open.
5. Check that no `.vue` file has `<script>` before `<template>`, or `computed`/`ref`/`watch`/functions in its script.
