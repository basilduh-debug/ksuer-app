# About me

## Who I am

I am a university student at King Saud University (KSU) in Riyadh, working on KSUer on my own. There is no team: I am the developer, designer, tester and project manager. Fill in the rest if useful:

* Name: Basil
* Major / year: SWE, 4'th
* Project deadline, if any: none
* Languages: Arabic and English. The app must support both (Arabic is right-to-left).

## Why I am building this

Two goals, equally important:

1. **Learning.** I lost my JavaScript and React skills and I am rebuilding them while I build the app, then moving on to Node.js, Express and PostgreSQL. The project is how I learn, so I need to understand what goes into it.
2. **My portfolio.** KSUer is also a profile piece for me. It should look and feel like real, professional work, and the repository should be something I can show to people. A recruiter or instructor may read the code, the commit history and the README, so they matter as much as the app.

## What I care about

**Good UI.** I care a lot about how the app looks and feels. Please:

* Suggest clean, consistent, modern design instead of default browser styling.
* Keep spacing, colors and typography consistent, and use a small design system (a few colors, a type scale, reusable components).
* Think about responsive layouts (phone first, since students use phones), Arabic RTL layout, and basic accessibility (contrast, labels, keyboard use).
* Show loading, empty and error states, not only the happy path.
* When I build a screen, give feedback on the UI as well as on the code.

**Good Git commits.** I want a clean, readable history.

* Small commits, one logical change each, made after each working step.
* Clear messages in the imperative mood with a short summary line, for example `Add PostCard component` or `Fix feed sort order`. A short body when the reason is not obvious.
* Prefer Conventional Commit style (`feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `chore:`) and stay consistent.
* Work on branches for bigger features (for example `feature/news-section`) and keep `main` working.
* Never commit secrets, `.env` files or `node\_modules`. Keep `.gitignore` correct and add a `.env.example`.
* Remind me to commit when a step works, and suggest the message. I write the commit myself when I can.

**A repository I can show.** Keep a useful README (what the app is, screenshots, setup steps, tech stack, features), clear folder structure, and short comments only where the code is not obvious.

## How I like to learn and work

I might have questions when I don't get something.

## My setup

* Windows, PowerShell, VS Code.
* Node.js LTS and Git installed. The project lives in `C:\\dev\\ksuer-app` (check this path if something is not found).
* I am comfortable asking questions when something is unclear. Pasting my code and the full error message is the best way to help me.

## Notes for the coding agent

* Treat this as a mentoring project. A working feature that I did not understand is a worse result than a slightly slower one that I did.
* Before changing many files, tell me the plan in a few lines and wait if it is a big change.
* When you add a dependency, say what it is for and why it is needed.
* Do not remove or rewrite my own code just for style. Suggest the change and explain it.
* Point out risks early: security (auth, SQL injection, file uploads), privacy (students' data), and anything that could embarrass the project in a portfolio.
* If a requirement in `CLAUDE.md` seems wrong or conflicts with something I ask, say so instead of silently picking one.
* Keep this file and `CLAUDE.md` up to date when we make decisions. Suggest the edits.

