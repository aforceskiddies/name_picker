# Name Picker

Offline-first single-page web app for a fun name drawing / race game. Upload a list of names via CSV or XLSX, confirm the pool, and run an animated HTML5 Canvas race where the ducks finish randomly. Winner is celebrated with confetti and a teddy-bear illustration. Supports “Remove Winner & Next Race” loop.

## Features

* Upload names from `.csv` or `.xlsx`
* Parse with PapaParse + SheetJS, local only
* Setup → Confirm → Start flow
* Intro video playback before each race
* HTML5 Canvas race engine with configurable max entities `MAX_RACE_ENTITIES = 200`
* Real-time confetti canvas celebration
* Winner screen with generated teddy bear canvas icon
* Actions: Remove Winner & Next Race, Keep & Play Again, Back to Setup
* Fully offline static – no backend required

## Project Structure

```
duck race/
  index.html                # App entry, loads CSS + libraries + script
  style.css                 # UI styling, layout, animations
  script.js                 # App logic, file parsing, race engine, confetti
  xlsx.full.min.js          # SheetJS for XLSX parsing
  papaparse.min.js          # CSV parsing
  cat background.png        # Background image used in left panel & race container
  0_Cat_Christmas_720x720.mp4  # Intro video played before each race
  flow.html                 # Architecture documentation / diagram
  namelist.xlsx             # Sample data
  README.md                 # This file
```

## Files needed to upload to a remote server

Minimum runtime set:

* `index.html`
* `style.css`
* `script.js`
* `xlsx.full.min.js`
* `papaparse.min.js`
* `cat background.png`
* `0_Cat_Christmas_720x720.mp4`

All files must stay in the same directory, preserving relative paths. The CSS references the background as `url('cat background.png')`. The filename contains a space – prefer renaming to `cat-background.png` and updating the two CSS references to avoid URL encoding issues.

`flow.html` and `namelist.xlsx` are not required for runtime; they are docs/sample data.

## Run locally

1. Put all files in one folder.
2. Serve statically, e.g.:

```bash
cd "duck race"
python -m http.server 8000
```

3. Open `http://localhost:8000/index.html`

No build step needed.

## Usage

1. **Choose File** – upload a CSV or XLSX with one name per row/cell.
2. **Confirm** – total names in pool is shown.
3. **NEXT** – reveal START / Reset.
4. **START** – intro video plays, then race starts.
5. Result screen shows winner. Options:
   * Remove Winner & Next Race – removes winner from pool and auto restarts
   * Keep & Play Again – race again with same pool
   * Back to Setup – upload a new file

## Configuration

Edit `script.js`:

* `MAX_RACE_ENTITIES` – cap of ducks per race, default 200
* `FINISH_LINE_X_PERCENT` – finish line position, default 0.92
* `INTRO_VIDEO_SRC` – video file name, default `0_Cat_Christmas_720x720.mp4`

## Browser Requirements

Modern browser with HTML5 Canvas, File API, and Media playback. Works offline once assets are loaded.

## Notes

* All parsing is client-side; no data leaves the browser.
* Name list is held in memory `allNames[]`. Refreshing the page clears it.
* Background image `cat background.png` is used twice in CSS. If you rename the file, update both `.left-panel` and `.race-container` rules.

## License

Internal project. No external dependencies beyond bundled SheetJS and PapaParse minified builds.
