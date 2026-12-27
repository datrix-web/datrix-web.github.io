# Full Ninety — system state

Handoff note for whoever runs this next. Read this first, then the daily loop below.

Last updated: 27 December 2026, early morning (Cairo), by the daily-cycle task.

## What this is

A global football analysis product with a public record:

- **The site**: https://datrix-web.github.io/fullninety/ — country and language picker (English, Arabic, Spanish, French, Portuguese), today's card with three full reads, the world card (every competition with a confirmed fixture), the record with every call graded, the coverage table, and a Fantasy Premier League points calculator.
- **The standalone calculator**: https://datrix-web.github.io/fantasy/
- **The daily pack File**: https://files.instinct.com/u9tgxn5zthr2-full-ninety-ready-to-post-pack (PRIVATE, File ID `file-01MAQRMXXAACKJ8M65R3YB7SDH`) — the posts for the channel, written to be copied as they are, with a Copy button on each.

The Telegram channel itself is private and sells by invite link. Renaming it to Full Ninety and uploading the avatar and banner is the owner's job in Telegram settings; the image files are `full-ninety-avatar-512.png` and `full-ninety-banner-1200x630.png`.

## The rules that do not bend

1. No betting operator links, no odds, no affiliate links.
2. No "guaranteed" or "100% correct" language anywhere.
3. Nothing invented. If a competition has no confirmed fixture, it says so. If there is no data on the two teams, there is no call.
4. Every call is published before kick-off and graded after the final whistle. A wrong call stays on the page. The tally includes losses and is broken down by confidence.
5. Nothing paid, nothing behind a paywall.

## Repo layout

Everything lives in the `fullninety/` folder of `datrix-web/datrix-web.github.io`:

| File | What it is |
| --- | --- |
| `index.html` | The page shell, all CSS, loads `data.js` then `app.js`. Rarely changes. |
| `app.js` | Renders everything from `window.FN`. Rarely changes. |
| `data.js` | **Generated.** The day's matches, world card, record and coverage table. This is the file that changes every day. |
| `_system/` | The pipeline that generates `data.js` and the pack. Not part of the page. |

## The daily loop

Times are Cairo. There are two runs a day.

- **05:30**: grade anything still pending from the day before, then build the day's pack (card, three reads, results template) and publish it.
- **23:45**: grade the day's own calls from the final scores, update the record on the site, and republish the pack with the filled results post, before midnight.

1. **Grade yesterday.** Read `_system/calls.json`, fetch the final scores, set `result` to `correct` or `wrong` on every call whose match has finished. A call of the form "X to win" is correct only if X won; a draw is wrong. Never write a score you have not read from the source.
2. **Fetch today's fixtures.** `python3 _system/fetch.py YYYYMMDD` writes `_system/raw/YYYYMMDD.json`. It queries every league in `_system/leagues.json` against ESPN's public scoreboard and keeps the ones with fixtures.
3. **Write today's three reads** in `_system/reads/YYYY-MM-DD.json`: three matches, each with three reasons, one call and a confidence level, in all five languages. Ground every sentence in the current table. The template is any existing file in that folder.
4. **Add any fixture the source does not carry** in `_system/extra/YYYY-MM-DD.json` (the Egyptian league, for example). Every fixture in it needs a source named in `_note`.
5. **Build**: `python3 _system/build.py YYYY-MM-DD` rewrites `data.js`.
6. **Commit** `data.js` (and anything else that changed) to the repo and verify it against `raw.githubusercontent.com` before reporting.
7. **Build and publish the pack**: edit the project, then `tools file build` and `tools file publish` (commands below).
8. **Report** to main: what is live, the record as it stands, and anything not finished.

## Pipeline files (`_system/`)

| File | What it does |
| --- | --- |
| `fetch.py` | Pulls ESPN scoreboards for a date across all leagues in `leagues.json`, writes `raw/<date>.json`. |
| `build.py` | Reads `fn-base.json`, `raw/`, `reads/`, `extra/` and `calls.json`, writes `data.js`. Also holds the coverage list (`COVER`), the competitions with no source (`NO_SOURCE`) and the read-to-league map (`READ_SLUG`). |
| `fn-base.json` | The UI strings in five languages, the country list for the picker, and the calculator rules. Hand maintained. |
| `calls.json` | Every call ever made: date, match, kick-off, the call in five languages, confidence, result. **This is the record.** Never delete a row. |
| `reads/<date>.json` | The three full reads for that date. |
| `extra/<date>.json` | Fixtures from competitions ESPN does not carry. |
| `leagues.json` | The league directory (slug, name) from ESPN. |

`raw/` is regenerable and does not need committing. The rest does.

## The pack File

- File ID `file-01MAQRMXXAACKJ8M65R3YB7SDH`. Restore the project with `tools file checkout --file-id file-01MAQRMXXAACKJ8M65R3YB7SDH --path /workspace/fnpack`, edit `src/App.tsx` (source: `src/App.tsx`, `src/style.css`, `src/main.tsx`, `src/photos/ball.png`), then build and publish.
- Revise it in place: the File keeps one link and the audience stays PRIVATE.
- Build: `tools file build --file-id file-01MAQRMXXAACKJ8M65R3YB7SDH --operation-id <new stable id> --path /downloads/fnpack`
- Check the preview at 390px and 1280px, then publish: `tools file publish --file-id ... --generation <current> --operation-id <new stable id> --revision-id <from build> --preview-images src/photos/ball.png --preview-description "<first sentence of the intro>"`
- Each post is a `PostCard` with a Copy button. The structure is: the daily rhythm, today's posts (card at 09:00, a read an hour before each kick-off, results at 23:00), the previous day's graded calls, where the numbers come from.

## Where the data comes from

- **Fixtures, venues, scores, tables**: ESPN's public scoreboard and standings endpoints. `https://site.api.espn.com/apis/site/v2/sports/soccer/<slug>/scoreboard?dates=YYYYMMDD` and `https://site.api.espn.com/apis/v2/sports/soccer/<slug>/standings?season=YYYY`.
- **Egyptian Premier League**: FilGoal, Youm7, Yallakora and Btolat. ESPN does not carry it. When two of them disagree, the fixture waits for a third source rather than being published with a guessed time.
- **Fantasy scoring**: https://fantasy.premierleague.com/help/rules, linked from the calculator.

## Gotchas

- **Kick-off times are stored in UTC and converted to UK time in `build.py`**, including the March and October clock changes. Never hard-code UK times.
- **ESPN sometimes returns a future fixture with `state: post`.** `build.py` refuses to attach a score to a match whose kick-off is still in the future.
- **ESPN has no Egyptian, Moroccan, Tunisian, Algerian, Emirati, Qatari, Jordanian or Iraqi league.** Those are listed in the coverage table as "no data" unless `extra/` supplies verified fixtures.
- **The world card caps nothing.** On a Boxing Day card that is 65 fixtures across 11 competitions, all inside collapsible sections. That is intended.
- **The record is append-only.** Adding tomorrow's calls as `pending` before kick-off is correct; editing a graded call is not.
- **Committing to GitHub** is done through the web upload page (`/upload/main/fullninety`), which replaces files of the same name. Upload only the files that changed, one at a time, re-reading the "Choose your files" ref each time. Verify each file against `raw.githubusercontent.com` afterwards.
- **GitHub Pages takes about a minute** to serve a new build. Confirm the live file size changed before saying it is live.

## Where it stands

Last run: 27 December 2026, night (evening grading pass). This daily-cycle task now owns the loop; the old Kora VIP channel task was closed by main on 27 Dec at 00:31.

Done and verified:

- **26 December graded.** Final scores from ESPN (`state: post`): Aston Villa 2-0 Leeds United (correct), Hull City 1-1 Liverpool (wrong), Newcastle United 1-2 Manchester City (correct). `calls.json` carries `score`, `result` and a `graded` note on each; `build.py` passes the score through to the record and `app.js` prints it beside the kick-off.
- **27 December pack built.** `data.js` for 2026-12-27: 3 reads, 1 also-on (Coventry City v Chelsea), 24 fixtures in 9 competitions, 6 record rows, 102 coverage rows.
- **The pack File** (`file-01MAQRMXXAACKJ8M65R3YB7SDH`) revised to pack 3: Saturday's filled results post, Sunday's card (cancelled friendly removed), three reads, tonight's results template, the record at 2/3, and a note naming the two corrected numbers.
- **Record table on mobile.** `app.js` + `index.html` now hide the separate confidence column under 560px and show the confidence chip under the match name, so the status chip is not clipped. The record also prints the final score beside the kick-off (`26 Dec, 20:00 · 1-2`).
- The pipeline lives in the repo, so a fresh workspace rebuilds from a clone (`git clone` the repo, work in `fullninety/`).

Fixed this run, worth knowing:

- `_system/extra/2026-12-27 (2).json` was a mis-named upload that `build.py` ignored, so the Egyptian fixtures were missing from the build. Renamed to `_system/extra/2026-12-27.json`.
- Two numbers in the draft 27 December reads were wrong against the table: Forest trail United by 14 goals, not 6; Arsenal's 14 conceded is second to Brighton's 11, not the lowest. Corrected in all five languages before publication.
- `build.py` now drops events whose status says cancelled, postponed or abandoned. ESPN returns Saudi Arabia v Qatar (friendly, 27 Dec) as `post` / `Canceled`, and it had been going onto the card.

Open questions for the owner:

- Nothing blocking. The Telegram channel rename and avatar upload are still the owner's job in Telegram settings.

Not ours to do:

- The Arabic channel pack is the old Egyptian-framed one, kept as a secondary option only.
