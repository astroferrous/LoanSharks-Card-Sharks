# LoanSharks Card Sharks

A poker bingo event for the LoanSharks OSRS clan. The board is a deck of cards, and every card is a drop to chase. **The suit is the kind of content** (♠ bosses, ♥ raids, ♦ skilling, ♣ clues, Slayer and Wilderness) and **the rank is how hard it is** (a 2 is a quick drop, an Ace is a big flex). Pets are the two jokers, and jokers are wild.

Get a drop, post the proof, and the host deals your team that card. Each card is worth its rank in points, every poker hand your cards make earns a bonus on top, and the first team dealt each card earns +5. **The team with the most points takes the pot.**

| Page | What it shows |
|---|---|
| **Card Table** | The chip count, each team's cards dealt into scoring hands, and its best outs (the cards that would add the most points right now) |
| **The Deck** | The 4 × 13 board plus the jokers: every card's task, and which teams hold it |
| **Dealer Log** | Every card dealt, filterable by team |
| **House Rules** | How the game and the scoring work, the hand bonuses, and the teams |

## How hands are scored

All of a team's cards are dealt into five-card hands automatically: the best possible hand first, then the best hand from what's left, until fewer than five cards remain. Spare cards fill out a hand as kickers, lowest first. A team's score is its card points (2–10 face value, J 11, Q 12, K 13, A 14, jokers 15), plus all its hand bonuses, plus +5 for every card it was dealt before any other team. Ties go to the better top hand, then to the team that reached its score first. Card values and bonuses are set in `js/config.js`.

## Running an event

Everything a new event changes lives in `js/config.js` and a Google Sheet. Start from `sheet-template/card-sharks-sheet-template.xlsx` (File > Import into Google Sheets): it has the sample deck, dropdowns for dealing cards, a Check column that catches typos and repeats, and a **Read me** tab with the full host guide. Rebuild it with `python sheet-template/build_template.py` (needs `pip install openpyxl`); it reads the sample deck from `js/demo.js`.

The sheet has three tabs, each published to the web (File > Share > Publish to web, then copy each tab's "Web page" link into `EVENT.sheets`). Nothing in it is secret: the site does all the scoring.

| Tab | Columns |
|---|---|
| **Teams** | Team, Captain, Members (comma-separated), plus Cards held and Card points for the host |
| **Deck** | Card, Task, Details, Icon, plus Points and a "held" column per team |
| **Dealer Log** | Time, Team, Card, Player, Drop, plus Task and Check for the host |

- **Card** accepts `A♠`, `10h`, `QD`, `T of clubs`, `Joker 1`, `Joker 2` and so on. Leave a card out of the Deck tab and its slot on the board stays empty.
- **Icon** is an OSRS Wiki image name without `.png` (for example `Tanzanite fang`), or a full image URL. Wiki names load the copy in `assets/icons` first (saved as `Tanzanite_fang.png`) and fall back to the wiki.
- To deal a card, add a row to the **Dealer Log**. A team can hold each card once: a second claim of the same card shows in the log but deals nothing.
- **Row order matters**: the site reads the Dealer Log top to bottom to award first-to-the-card bonuses and break ties, so add rows in the order drops are approved and never sort the tab.

Until the sheet links are filled in, the site runs a built-in sample game (`js/demo.js`). Add `?demo=start` or `?demo=final` to the address to see an empty table or a finished one. Set `finished: true` in `js/config.js` once the event is over to crown the winner.

Game art by Jagex, images from the [Old School RuneScape Wiki](https://oldschool.runescape.wiki/). Music: Jester Minute. Fonts are the RuneLite client fonts.
