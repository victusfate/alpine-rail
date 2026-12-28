# Alpine Rail

[Play Alpine Rail](https://victusfate.github.io/alpine-rail/) in a WebGL 2 browser. Hold yellow Power to leave. When the station call plays, let go. Tap the red Brake when it lights up. Station help is on by default and finishes the stop even if you miss the cue. Pause to turn off station help and aim for a manual stop within 15 metres. Earn up to 100 points per stop for accuracy and staying within the speed limit.

At 110 km/h the train bounces off the rails and hops back on. Tap Bird to meet the gull. Watch for its rainbow streamers, tiny crown or shower cap! Honk before the drop to scare it off. Pause to turn the music on or off.

| Control | Keyboard |
|---|---|
| Levels | L |
| Build a train | T |
| Rainbow jump | J |
| Power | W or ↑ |
| Brake | S, ↓ or Space |
| Bird / horn | B / H |
| Camera / sound / pause | C / M / P |

## Friends along the track

In chase and high views, six visiting toys take turns in shuffled order. Tap a visitor or honk to make it spin. Honk between visits to call another toy. The duck blows bubbles, the wind-up robot dances, the dinosaur bounces the cars, the rocket lifts them, the bunny magician shrinks the train and the teddy sends hearts. These effects leave speed, steering and scoring alone. The toys step aside for jumps, station calls and bird tricks.

## Station practice

Let go of Power when the yellow sign appears. A little train rolls toward the red dot. Once the sign turns red, tap the glowing Brake. With station help off, hold Brake instead. Stars measure the distance to the marker. You get three within 2 m, two within 7 m and one for other valid stops. Points also account for time over the speed limit. The final report shows all three stops with timing feedback and a trip clock. The clock runs from departure to the final stop, includes boarding, excludes pauses and never changes your score.

## Choose a level

Tap **Levels** to pick any of the five pictures. Your train travels with you. Choosing a different route starts a fresh trip. The game remembers the last route and your best score on each route on this device. Finish three stops to try the next level or replay your favorite.

| Route | Scenery | Music |
|---|---|---|
| Alpine Line | Mountains and a lake | Mountain Swing |
| Cactus Canyon | Cacti and sunset mesas | Banjo Roundup |
| Snowbell Valley | Falling snow and snowmen | Snowflake Waltz |
| Pirate Bay | Palm trees and pirate ships | Coconut Calypso |
| Star Express | Crystals and ringed planets | Cosmic Bounce |

Each level has its own curves, speed limits and stops. The music gets quieter when Uncle Rob speaks. All five routes and their music are available offline once the game finishes downloading.

## Build a train

Tap **Build a train** to pause the ride. Choose a picture, or tap the dice for a surprise. The five engines are playful interpretations of historic and modern trains. The Flying Dutchman takes its name from the British express.

- Add up to four cars by tapping their pictures. Tap a minus above a car to remove it. The first car you add goes behind the engine.
- Choose a caboose color and sticker. Select a horn to hear it. Changing engines also chooses a matching horn.
- **Drive** saves the design on this device. **×** cancels your edits. **Original train** restores the red electric train.
- Try **Jump** while parked or moving. Cycle through the camera views to see the engine from the front.

## Install

For native apps see the [iPhone, iPad and Android build guide](MOBILE.md).

Open the game online once to download the offline files.

- iPad and iPhone users can open the game in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if offered.
- In Chrome for Android use the menu, then Add to Home screen and Install.

Use the Share button in the game to show the QR code or share the link.

## Development

Run `npm ci`, `npm test`, then `npm run build`. Serve the built site with `python3 -m http.server 3000 --directory docs` and visit http://localhost:3000. The service worker needs HTTPS or localhost. GitHub Pages serves the docs folder on main. Rebuild and commit docs after editing the source.

Built with Three.js, Inter, and qrcode-generator. Original music, character voices and sound effects generated with Sound. All game assets are served locally.

