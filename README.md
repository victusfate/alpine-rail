# Alpine Rail

[Play Alpine Rail](https://victusfate.github.io/alpine-rail/) in a WebGL 2 browser. Hold yellow Power to leave. When the station call plays, let go. Tap the red Brake when it lights up. Station help is on by default and finishes the stop even if you miss the cue. Pause to turn off station help and aim for a manual stop within 15 metres. Earn up to 100 points per stop for accuracy and staying within the speed limit.

At 110 km/h the train bounces off the rails and hops back on. Call the seagull with Bird, watch for the triple splat, or honk to keep the roof clean. The mountain teddy waves when you honk. Pause to turn the music on or off.

| Control | Keyboard |
|---|---|
| Power | W or ↑ |
| Brake | S, ↓ or Space |
| Bird / horn | B / H |
| Camera / sound / pause | C / M / P |

## Install

Open the game online once to download the offline files.

- iPad and iPhone users can open the game in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if offered.
- In Chrome for Android use the menu, then Add to Home screen and Install.

Use the Share button in the game to show the QR code or share the link.

## Development

Run `npm ci`, `npm test`, then `npm run build`. Serve the built site with `python3 -m http.server 3000 --directory docs` and visit http://localhost:3000. The service worker needs HTTPS or localhost. GitHub Pages serves the docs folder on main. Rebuild and commit docs after editing the source.

Built with Three.js, Inter, and qrcode-generator. Original music, character voices and sound effects generated with Sound. All game assets are served locally.

