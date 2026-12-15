# Lacrosse Shot Analysis

An interactive shot-analytics dashboard for lacrosse, built on **Google Sheets + Google Apps Script**. Log every shot in a spreadsheet (who took it, where on the field, and what happened) and the dashboard turns it into a shot map, shooting percentages, and per-player breakdowns you can filter by game, quarter, player, outcome, and situation.

![Shot map](docs/screenshots/shot-map.png)

## Features

- **Shot map.** Every shot plotted at its field position on a 30 × 20 grid in front of the goal, colored by outcome and labeled with the shooter's number. A shaded **Prime Scoring Area** shows the high-percentage zone in front of the cage.
- **Filters.** Narrow the data by game, quarter, one or more players, one or more outcomes, and game situation (e.g. even strength, man-up). Situations are pulled automatically from your data.
- **Summary stats.** Total shots, goals, and overall shooting percentage for whatever is currently filtered.
- **Goals by player.** Cards for the top scorers showing goals / shots and shooting percentage.
- **Player stats chart.** Grouped bar chart of goals, saves, wide shots, and pipes for each player.
- **CSV export.** Download the filtered shots as `lacrosse_shot_data.csv`.
- **Light and dark mode.** Follows your system setting, with a toggle in the header.

| Filters | Summary stats | Player stats |
| --- | --- | --- |
| ![Filters](docs/screenshots/filters.png) | ![Summary stats](docs/screenshots/summary-stats.png) | ![Player stats](docs/screenshots/player-stats.png) |

## How it works

| File | Purpose |
| --- | --- |
| `Code.gs` | Apps Script backend. Adds a **Lacrosse Analytics** menu to the spreadsheet, reads the shot sheet, and serves the dashboard (as a pop-up dialog or as a web app). |
| `Dashboard.html` | The dashboard UI. Uses [Tailwind CSS](https://tailwindcss.com/) for layout and [Chart.js](https://www.chartjs.org/) for the player chart; the shot map is drawn on an HTML canvas. Both libraries load from a CDN, so there is nothing to install. |

## Setup

1. **Create a Google Sheet** and add a tab for your shot data (see [Data format](#data-format) below).
2. Open **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with the `Code.gs` from this repo.
4. Click **+ → HTML**, name the file `Dashboard` (Apps Script adds the `.html`), and paste in `Dashboard.html`.
5. In `Code.gs`, set the sheet name in `getShotData()` to the name of your data tab:

   ```js
   const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('2025NLHSBoys'); // your tab name here
   ```

6. Save, then reload the spreadsheet. A **Lacrosse Analytics** menu appears; choose **Show Shot Dashboard**. The first time, Google will ask you to authorize the script.

### Optional: run it as a web app

`Code.gs` also has a `doGet()` function, so you can open the dashboard in its own browser tab or on a phone:

1. In the Apps Script editor, choose **Deploy → New deployment → Web app**.
2. Set who can access it, then **Deploy** and open the URL.

## Data format

The first row of the sheet must be headers. These columns are **required**:

| Column | Meaning | Example |
| --- | --- | --- |
| `Game` | Game name or opponent | `vs Westfield` |
| `Quarter` | Quarter, 1 to 4 | `2` |
| `Player #` | Shooter's jersey number | `33` |
| `x` | Horizontal position, from `-15` (left) to `15` (right); `0` is the center of the goal | `-4.5` |
| `y` | Distance out from the goal, from `0` to `20` | `8` |
| `E` | Shot outcome code (see below) | `G` |

These columns are **optional** but used by the filters and the export:

| Column | Meaning |
| --- | --- |
| `Situation` | Game situation, e.g. `EVEN`, `EMO`, `MDD`. Fills the Situation filter. |
| `Hand/angles` | Shooting hand or angle |
| `est time in game` | Estimated time of the shot, used to sort shots within a quarter |

### Outcome codes

| Code | Outcome | Map color |
| --- | --- | --- |
| `G` | Goal | Green |
| `S` | Save | Blue |
| `W` | Wide (missed the cage) | Red |
| `P` | Pipe (hit the post or crossbar) | Orange |

Any other value still appears on the map in gray, but is not counted in the outcome filters or the player chart.

### Prime Scoring Area

The shaded zone on the shot map is the polygon with corners at (-3, 0), (-5, 10), (0, 12), (5, 10), and (3, 0). To change it, edit the polygon points in `renderShotMap()` in `Dashboard.html`.

## Troubleshooting

- **"Required column … not found"**: check that the header row spells the required columns exactly as above, including `Player #` and the single letter `E`.
- **"Could not find sheet"**: the tab name in `getShotData()` doesn't match your sheet's tab name.
- **No menu after reloading**: run `onOpen` once from the Apps Script editor to authorize the script, then reload.

## License

[MIT](LICENSE)
