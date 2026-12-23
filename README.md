# somaiya-agriculture-proto

**Parat** helps onion farmers decide: sell today, or wait?

The farmer takes 20 onions from the store and taps the bad ones, then enters today's price and the price they expect. Parat shows which choice leaves more money, in 16 languages, and can read the answer aloud. It also shows how to build a store that loses fewer onions.

This is a prototype for the Agri-Tech Hackathon 2027. Answers are estimates, not promises. The keypad phone section is a demo of a planned service.

## Open it

Download the repository and open `site/index.html` in a browser. No server is needed.

## Build and test

```bash
npm install
npm run build
npm test
node test-ui.mjs
```

`test-ui.mjs` needs Google Chrome.

## Folders

- `site/`: the finished website
- `src/`: source code, words in every language, and the calculation
- `render/`: the 3D scenes behind the pictures

Fonts are under the SIL Open Font License (`site/fonts/OFL.txt`).
