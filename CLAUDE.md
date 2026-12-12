# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A static JavaScript quiz web app, in Spanish, for the "Reto Semanal Dev Unidos" challenge. It has three levels that unlock in order, a timed exam per level, two quick games, and progress saved in `localStorage`. There is no backend and no login.

**`SPECS.md` is the source of truth** for screens, rules, and numbers (timers, pass mark, points). Read it before changing behavior. If code and spec disagree, ask the user. Don't silently pick one.

The methodology is part of the grade, so the git history must show the spec and plan landing before any code.

## Commands

Node 22. Unit tests sit next to the code they test (`src/**/*.test.js`).

```bash
npm install                         # first time
npm run dev                         # Vite dev server
npm run build                       # production build to dist/
npm test                            # Vitest, single run
npx vitest run src/core/grading.test.js   # single test file
npx vitest run -t "unlocks Intermedio"    # single test by name
npm run test:e2e                    # Playwright (starts the dev server on :5174)
npx playwright test e2e/guards.spec.js    # single E2E file
npm run verify:questions            # run every question snippet with Node, print real output
```

E2E tests live in `e2e/`. Locally Playwright uses the system Chromium (`/usr/bin/chromium-browser`, or `PW_CHROMIUM_PATH`); CI installs its own.

## Architecture

- **`data/`**: the question bank (30 questions, 10 per level) and the True/False bank (≥15 statements, tagged by level). Question `id`s are stable forever: saved progress references them.
- **`core/`**: pure logic with no DOM and no `localStorage`. This covers grading, unlock rules, points, the exam timer, and shuffling. Almost all unit tests live here.
- **`storage/`**: the only module that touches `localStorage`. It uses one versioned key, `quiz-ia:v1`. On corrupt data or a version mismatch it resets to a fresh state. If storage is unavailable it falls back to memory and shows a notice.
- **`ui/`**: the screens, routed by hash (`#/nivel/basico`, `#/examen/basico`, …). Route guards redirect locked levels to home.
- Deploys go to GitHub Pages through a GitHub Action when a PR merges to `main`. The Vite `base` must match the repo path.

Rules that span several modules, and that are easy to break:
- **Exam timer:** the deadline is a saved timestamp, never a tick counter. Reloading resumes the same exam, or auto-submits it if time ran out. Only one exam can be in progress at a time.
- **Exam size and pass mark:** each exam has 8 random questions from the level. The grade is `round(correct/8*100)` and the pass mark is ≥70, which means 6 of 8.
- **Points must be idempotent:**
  - Practice awards points only the first time a question `id` is answered correctly.
  - An exam adds only the improvement over the previous best grade.
- **Option shuffling:** options are shuffled at display time, so no option text may refer to another option ("A y B", "ninguna de las anteriores").
- **Content verification:** every correct answer must be verified by actually running the snippet. The question-bank validity test (unique ids, 4 options, `correcta` in range, explanation present, 10 per level) must stay green.

## Workflow (graded — do not skip)

- Never commit or push to `main`. Work on a branch (`feat/…`, `fix/…`, `docs/…`) and open a Pull Request.
- Every change gets reviewed before merge, by the user or a reviewer agent. Don't merge your own PR without that review.
- Keep PRs small: one task from the plan per PR.

## AI limits

The challenge grades these limits and asks for proof that they were respected.

- Do not read, print, or commit `.env` files, passwords, tokens, or other secrets.
- Do not delete files without the user's explicit permission.
- Do not push to `main`, force-push, or merge PRs without the user's approval.
- Do not install, add, or upgrade dependencies without approval. Name the package and the reason, then wait.
- Do not mark a task done without running it. Run the tests, and for UI changes run the app. Report real results, including failures.
- Do not change `SPECS.md` rules on your own. Propose the change and wait for the user to decide.
