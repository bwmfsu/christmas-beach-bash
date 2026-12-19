# Christmas Beach Bash

**Sleigh the Stage**

[Play Christmas Beach Bash on itch.io](https://nofxpx182.itch.io/christmas-beach-bash)

Santa’s beach concert is about to start, but the band and its gear have gone missing. Drive the van around town, talk to shopkeepers, and find all seven before heading to the Christmas Sandcastle. Christmas Beach has ten map layouts.

- Holly Shore
- Candy Cane Cove
- Mistletoe Marina
- Tinsel Point
- Peppermint Pier
- Sugarplum Sands
- Jingle Jetty
- Gingerbread Bay
- Snowglobe Sound
- Sleigh Bell Key

 New Game picks a different layout and shuffles the hiding places.

## How to play

- **Arrow keys or WASD** drive the van. Click or Tab into the map to give it keyboard focus.
- **E** investigates a shop or starts the concert at the Sandcastle. **Esc** returns you to the van.
- **H** sounds Santa’s horn. Touch screens also have on-screen controls.
- **Beach Bum** lists exact hiding places with no timer. **Punk Rocker** and **Hardcore Punk** have time limits and add clues to the notebook as you earn them.

## After you find all seven

Once the checklist shows **7/7**, drive south to the bottom road, follow it east along the beach, and turn north at the road to the **Christmas Sandcastle**. Pull up to the entrance and press **E** or tap **Start concert** to kick off the finale.

## Easter eggs

<details>
<summary>Reveal the two Easter eggs</summary>

- **Tiki Cafe jukebox.** Your fourth find unlocks it and shows a notice in the shop where you made the discovery. Visit Tiki Cafe and choose **Play jukebox** to hear “The Christmas Ukulele.”
- **Snowball Rally.** Every new game hides exactly one scene of kids building a snowman in a grassy area. Click or tap the scene, then select **Do you want to build a snowman?** to play a holiday paddle game against Elsa or Anna. The opponent alternates each match. Use **↑/↓**, **W/S**, or move your pointer or finger over the court. First to five wins. Select **Back to town** to resume the main game.

</details>

## How it was built

The game was built in TypeScript with Excalibur.js 0.30.3 and bundled with Vite. The van, town, shop interiors, and concert are drawn in code on canvases. The splash screen, clue notebook, menus, and typewriter dialogue use HTML and CSS alongside the game canvas.

### Excalibur.js in the game

| Excalibur feature | How the game uses it |
| --- | --- |
| `Engine` | Runs the game loop and renders the driving view to the main canvas with antialiasing turned off for crisp pixel art. |
| `Actor` and `Canvas` graphics | Draw the town and van as separate actors. The van renders above the map. Cached graphics redraw when a new town is generated or when the van's lights or cargo change. |
| Scene camera | Follows the van, stays inside the map bounds, and zooms in on narrow screens. |
| `preupdate` and `ex.vec()` | Update movement using elapsed time, check nearby shops, and tick the countdown. Driving uses browser keyboard and touch input, with road limits checked in the game's own code. |

Shop cutscenes and the finale use a separate browser canvas inside an HTML overlay. Music plays through the browser’s audio element, and the discovery chime is generated with Web Audio.

## Run locally

With Node.js 20 or later, run these commands from the project folder.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` for a production build.

## Build an itch.io release

Run `npm run release:itch` on macOS or Linux with `zip` and `unzip` installed. Each release increments the patch version in `package.json` and `package-lock.json`, then creates a new versioned ZIP in `releases/`. To save it elsewhere, run `npm run release:itch -- /path/to/output`. Commit the version files when you record the release in Git.

## Audio credits

The van horn uses [Santa Ho Ho Ho #2 by canucklovingbrit](https://freesound.org/people/canucklovingbrit/sounds/110642/), released under CC0 1.0. The bundled MP3 is from [SFX Free](https://sfxfree.com/sound/fs-110642-santa-claus-ho-ho-ho).

Tiki Cafe jukebox track: [The Christmas Ukulele by Asepirawan20](https://pixabay.com/music/christmas-the-christmas-ukulele-3531/), used in the game under the [Pixabay Content License](https://pixabay.com/service/terms/).

Christmas Sandcastle concert track: [Holly Jolly Riot by BFCMUSIC](https://pixabay.com/music/christmas-holly-jolly-riot-262184/), used in the game under the [Pixabay Content License](https://pixabay.com/service/terms/).

The interface uses Pixelify Sans under the SIL Open Font License. See the [bundled font license](public/licenses/PixelifySans-OFL.txt).
