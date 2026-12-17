# 100 Customers

Paste a website. Up to five of its real pages become floors in a 3D town, and 100 simulated customers walk through them. Each one signs up, plans to come back, or leaves and says why, quoting only words that are really on the page.

The customers are a simulation, not real people. The evidence and our own guesses are listed in [RESEARCH.md](RESEARCH.md).

## Run it on your computer
You need Node.js 24 and Chrome or Edge.

```
cd shop3d
npm install
npm start
```

Open http://localhost:8200. On Windows you can double-click `shop3d/start.bat` after installing.

## The 100 visitors
50 common visitors check what every website needs. The other 50 come from a domain pack that matches the website. After the site has been read, the app suggests a pack and you can change it.

To add a pack: copy one file in `shop3d/public/packs/`, add it to the list in `index.js`, and add a pattern for each new question to `FIND` in `facts.js`. `npm test` fails if any text is missing.

## Tests
```
cd shop3d
npm test
```
The saved pages of real websites are not in the public copy, so tests that need them are skipped. `node test/capture.mjs clothing=https://example.com` saves a page while the app is running.

`node test/claims.mjs example.com` prints ten claims for a saved site, so a person can check them. `UPDATE=1 npm test` accepts new results after you have read them.

## What is where
- `shop3d/server.js` opens the website and cuts its pages into sections
- `shop3d/public/sim.js` is the 100 customers and their rules
- `shop3d/public/packs/` is who the visitors are and what they ask, one file per kind of website
- `shop3d/public/facts.js` reads prices, proof and other facts, and checks every quote
- `shop3d/public/soft.js` draws the same 3D scenes when the browser has no WebGL. Add `?graphics=simple` to the address to force it
- `shop3d/public/index.html`, `landing.js` and `theatre.js` are the 3D site
- `shop3d/api/` and `shop3d/vercel.json` run it on Vercel (root directory: `shop3d`). `api/page/0` to `7` each open one page, so five pages load at the same time
- `index.html` is the first 2D demo
