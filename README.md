# Study Streak

Study timer and streak tracker. Installable PWA built with React 18, Vite and React Router.

## Features

- Stopwatch, Pomodoro and countdown timer that stays accurate in the background (timestamp based)
- Daily and weekly goals, streaks with freeze tokens and recovery, calendar heatmap
- XP, levels, ranks, badges with rarity, daily quests and weekly challenges
- History with search, filters, edit, delete with undo, manual sessions
- Charts and insights built with custom SVG, no chart library
- Themes, accent colors, density, font size, corner style, animation levels
- Export and import JSON backups, daily automatic backup
- Offline support with a safe update prompt

## Develop

    npm install
    npm run icons
    npm run dev

## Build and deploy

    npm run build
    npx wrangler deploy

Data is stored only in your browser (localStorage).
