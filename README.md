# 🎄 Christmas Beach Bash

### Sleigh the Stage

**[▶ Play in your browser on itch.io](https://nofxpx182.itch.io/christmas-beach-bash)**

*100% vibe coded with Codex and ChatGPT.*

Santa’s beach concert is about to start, but the band and its gear have gone missing. Drive the van around town, talk to shopkeepers, and find **all seven** before heading to the Christmas Sandcastle.

## How to play

Click or Tab into the map to use the keyboard. On a touchscreen, use the on-screen controls.

| Input | Action |
| --- | --- |
| Arrow keys or `W` `A` `S` `D` | Drive the van |
| `E` | Investigate a shop or start the concert |
| `Esc` | Return to the van |
| `H` | Honk Santa’s horn |

**Beach Bum** shows exact hiding places and has no timer. **Punk Rocker** and **Hardcore Punk** have time limits and add clues to the notebook as you earn them.

> **Found all seven?** Drive to the bottom road, follow it east along the beach, and turn north toward the **Christmas Sandcastle**. Pull up to the entrance and press **E** or tap **Start concert**.

### The 10 maps

**New Game** picks a different layout and shuffles the hiding places.

| | |
| --- | --- |
| Holly Shore | Sugarplum Sands |
| Candy Cane Cove | Jingle Jetty |
| Mistletoe Marina | Gingerbread Bay |
| Tinsel Point | Snowglobe Sound |
| Peppermint Pier | Sleigh Bell Key |

<details>
<summary><strong>🥚 Easter eggs (spoilers)</strong></summary>

- **Tiki Cafe jukebox.** Your fourth find unlocks it and shows a notice in the shop where you made the discovery. Visit Tiki Cafe and choose **Play jukebox** to hear “The Christmas Ukulele.”
- **Snowball Rally.** Every new game hides exactly one group of kids building a snowman in a grassy area. Click or tap the scene, then select **Do you want to build a snowman?** Play a holiday paddle game against Elsa or Anna, who alternate each match. Use **↑/↓**, **W/S**, or move your pointer or finger over the court. First to five wins. Select **Back to town** to resume the main game.

</details>

## How it was built

The project grew through prompts and playtesting feedback in Codex and ChatGPT, from the first playable prototype to the itch.io release. It uses **TypeScript**, **Excalibur.js 0.30.3**, and **Vite**.

| Excalibur feature | How the game uses it |
| --- | --- |
| `Engine` | Runs the game loop and renders the driving view with antialiasing turned off for crisp pixel art. |
| `Actor` and `Canvas` graphics | Draw the town and van as separate actors. Cached graphics redraw when a new town is generated or the van’s lights or cargo change. |
| Scene camera | Follows the van, stays within the map, and zooms in on narrow screens. |
| `preupdate` and `ex.vec()` | Use elapsed time to move the van, check nearby shops, and update the countdown. Game code handles browser keyboard and touch input and checks road boundaries. |

The pixel art is drawn in code. Shop cutscenes and the finale use a separate browser canvas, while the splash screen, notebook, menus, and typewriter dialogue use HTML and CSS. Music plays through the browser’s audio element, and Web Audio generates the discovery chime.

## Run or build locally

With Node.js 20 or later, run these commands from the project folder.

```bash
npm ci
npm run dev
```

Open the local URL Vite prints. Use `npm run build` for a production build.

### Package for itch.io

On macOS or Linux with `zip` and `unzip` installed, run:

```bash
npm run release:itch
```

The command bumps the patch version in `package.json` and `package-lock.json` and saves a new ZIP in `releases/`. Pass `-- /path/to/output` to use a different folder. Commit both version files when recording a release in Git.

## Credits

- **Van horn.** CC0 1.0. [Santa Ho Ho Ho #2 by canucklovingbrit](https://freesound.org/people/canucklovingbrit/sounds/110642/) · [Bundled MP3 from SFX Free](https://sfxfree.com/sound/fs-110642-santa-claus-ho-ho-ho)
- **Tiki Cafe jukebox.** [The Christmas Ukulele by Asepirawan20](https://pixabay.com/music/christmas-the-christmas-ukulele-3531/)
- **Christmas Sandcastle concert.** [Holly Jolly Riot by BFCMUSIC](https://pixabay.com/music/christmas-holly-jolly-riot-262184/)
- **Interface font.** Pixelify Sans. [Bundled SIL Open Font License](public/licenses/PixelifySans-OFL.txt)

The jukebox and concert tracks are used under the [Pixabay Content License](https://pixabay.com/service/terms/).
