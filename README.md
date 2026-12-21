# Nihongo Quest

A free, mobile-first Japanese learning app built as an installable PWA. The goal is to take a complete beginner from kana foundations toward real-world Japanese listening and reading comprehension.

## Current course

- 8 units and 32 lessons, covering hiragana, katakana, beginner Japanese, numbers and time, descriptions, particles, past tense, shopping and café conversations.
- Multiple-choice, fill-in, word-bank and matching exercises.
- Kana recognition, recall, spelling and audio-first listening practice.
- Japanese speech playback through the device's Web Speech API (no paid API or API key).
- Romaji hidden by default to encourage direct kana recognition.
- Spaced repetition, daily goals, streaks, XP, badges and progress statistics.
- Five hearts, regenerating one every 15 minutes.
- Local progress storage, export/import backups and offline PWA support.

## Cost and privacy

The app uses no paid APIs, API keys, subscriptions, or hosted database. Learning progress is stored locally in the browser on the learner's device.

## Live app

https://nihongo-quest-dakshay.vercel.app

## Development

Requires Node.js 22+ and Bun.

```sh
bun install
bun run test
bun run build
bun run dev
```

Tests run before production builds. The app is deployed on Vercel's free Hobby plan.
