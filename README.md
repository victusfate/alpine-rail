# Alpine Rail

[Play Alpine Rail](https://victusfate.github.io/alpine-rail/) in a WebGL 2 browser. Hold Power to leave, release to coast, and hold Brake when Uncle Rob calls for a stop. Finish within 15 metres at each of three stations. Earn up to 100 points per stop for accuracy and staying within the speed limit.

Call the seagull with Bird and honk before it drops a surprise on your train.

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

Run `npm ci`, then `npm run build`. Serve the built site with `python3 -m http.server 3000 --directory docs` and visit http://localhost:3000. The service worker needs HTTPS or localhost. GitHub Pages serves the docs folder on main. Rebuild and commit docs after editing the source.

Built with Three.js, Inter, and qrcode-generator. Sound effects generated with Sound. All game assets are served locally.

