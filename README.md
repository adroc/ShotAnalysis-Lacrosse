# Lacrosse Shot Analysis

An interactive shot-analytics dashboard for lacrosse, built on **Google Sheets + Google Apps Script**. Log every shot in a spreadsheet (who took it, where on the field, and what happened) and the dashboard turns it into a shot map, shooting percentages, and per-player breakdowns you can filter by game, quarter, player, outcome, and situation.

![Shot map](shot-map.png)

## Features

- **Shot map.** Every shot plotted at its field position on a 30 × 20 grid in front of the goal, colored by outcome and labeled with the shooter's number. A shaded **Prime Scoring Area** shows the high-percentage zone in front of the cage.
- **Filters.** Narrow the data by game, quarter, one or more players, one or more outcomes, and game situation (such as `Unsettled` or `ManUp`). Games and situations are pulled automatically from your data.
- **Summary stats.** Total shots, goals, and overall shooting percentage for whatever is currently filtered.
- **Goals by player.** Cards for the top scorers showing goals / shots and shooting percentage.
- **Player stats chart.** Grouped bar chart of goals, saves, wide shots, and pipes for each player.
- **CSV export.** Download the filtered shots as `lacrosse_shot_data.csv`.
- **Light and dark mode.** Follows your system setting, with a toggle in the header.

| Filters | Summary stats | Player stats |
| --- | --- | --- |
| ![Filters](filters.png) | ![Summary stats](summary-stats.png) | ![Player stats](player-stats.png) |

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
| `Game` | Game ID: date as `YYYYMMDD`, a dash, then an opponent code | `20250227-TC` |
| `Quarter` | Quarter, 1 to 4 | `1` |
| `Player #` | Shooter's jersey number | `4` |
| `x` | Horizontal position, from `-15` (left) to `15` (right); `0` is the center of the goal | `-7` |
| `y` | Distance out from the goal, from `0` to `20` | `7` |
| `E` | Shot outcome code (see below) | `P` |

These columns are **optional** but used by the filters and the export:

| Column | Meaning | Example |
| --- | --- | --- |
| `Hand/angles` | Three-letter code for the shooting hand and stick path (see [Hand/angles codes](#handangles-codes)). Shown in the export. | `LHL`, `RMH`, `CHL` |
| `est time in game` | Estimated time of the shot. Used to sort shots within a quarter. | `5.31` |
| `Situation` | Game situation. Blank means a set play or nothing specific of note. Fills the Situation filter. | `Unsettled`, `ManUp`, `EmptyNet`, `FlagDown`, `ManDown` , `ShortTime` , etc  |

### Hand/angles codes

The first letter is the shooting hand:

| Letter | Hand |
| --- | --- |
| `R` | Right |
| `L` | Left |
| `C` | Cross |

The next two letters are the stick path: where the shot started, then where it finished, each as `H` (high), `M` (mid), or `L` (low). For example, `HL` is high to low and `MH` is mid to high.

So `RHL` is a right-handed shot going high to low, and `LMH` is a left-handed shot going mid to high.

### Example data

| Game | Quarter | Player # | x | y | E | Hand/angles | est time in game | Situation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20250227-TC | 1 | 4 | -7 | 7 | P | LHL | 3.45 | |
| 20250227-TC | 1 | 33 | 7 | 6 | S | RLH | 5.05 | |
| 20250227-TC | 1 | 23 | -10 | 13 | W | RMM | 5.31 | |
| 20250227-TC | 1 | 4 | -3 | 3 | W | | 7.32 | Unsettled |
| 20250227-TC | 1 | 23 | -2 | 0 | S | CHL | 7.52 | |
| 20250227-TC | 1 | 12 | -5 | 3 | S | RHL | 9.05 | Unsettled |
| 20250227-TC | 1 | 33 | 3 | 3 | P | RMH | 13.48 | ManUp |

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
