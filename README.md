# Nihongo Quest Dakshay

Build Nihongo Quest, a complete, polished, mobile-first Japanese beginner learning PWA. Use React TypeScript Tailwind. Absolutely no paid APIs, no API keys, no backend, no Supabase, no auth or subscriptions. localStorage only. PWA manifest + service worker, installable from Chrome Add to Home Screen, offline caching. Include a cute original SVG cloud mascot Kumo, Japanese voice playback via Web Speech API speechSynthesis lang ja-JP with voice picker and speed setting, graceful unavailable-voice message. Build three units, 12 lessons, six exercises each, exercise types multiple choice, fill blank, word bank translation, matching pairs. Use curriculum from prior conversation if available, otherwise build accurate A1 greetings, introductions, numbers, food, objects, questions, family, places, daily actions, basic sentence patterns. Implement five hearts with one regen each 30 minutes; daily XP goal (default 20, options 10/20/30/50); streak increments only when goal reached and resets after missed day; XP, first completion reward only, lesson progress and unit locks; missed-item spaced repetition queue (again 5m, hard 1d, good 3d, easy 7d); review practice even at zero hearts; progress stats; export/import backup; settings and reset confirmation. Mobile-first polished design with clear navigation, big touch targets, accessible controls. Test all screens, answer types, persistence, hearts, streak date rollover, voice handling, no dead buttons or console errors. Build the actual working app, not a mockup.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://nihongo-quest-dakshay.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0580eee6-57bc-4d51-8f69-b37c6617271c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
