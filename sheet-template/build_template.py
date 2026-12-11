"""Build the Card Sharks Google Sheet template (an .xlsx you import into Google Sheets).

usage: python build_template.py [output.xlsx] [log rows, default 1000]   (needs: pip install openpyxl)

Tabs
  Read me      how to run the event (not published)
  Teams        team names, captains, members, cards held      PUBLISH
  Deck         the 54 cards: task, details, icon, who holds it  PUBLISH
  Dealer Log   one row per card dealt                          PUBLISH

Nothing in this sheet is secret: the website does all the poker scoring from these three tabs.
The sample deck is read from js/demo.js, so the template and the site's sample game always match.
"""
import ast
import re
import sys
from pathlib import Path
from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
OUT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).with_name("card-sharks-sheet-template.xlsx"))
LOG_ROWS = int(sys.argv[2]) if len(sys.argv) > 2 else 1000   # cards the Dealer Log has room for
TEAM_SLOTS = 5          # team rows (and Deck "held" columns); one per colour in js/config.js
DECK_ROWS = 80          # card rows the Deck tab has room for
SAMPLE_TEAMS = ["Team A", "Team B", "Team C"]


def read_demo_deck():
    """The DEMO_DECK rows from js/demo.js. Each row is a JS array of plain strings, which Python reads as a list."""
    source = (ROOT / "js" / "demo.js").read_text(encoding="utf-8")
    block = source[source.index("const DEMO_DECK = ["):source.index("];", source.index("const DEMO_DECK = ["))]
    return [ast.literal_eval(line.strip().rstrip(",")) for line in block.splitlines() if line.strip().startswith("['")]


DECK = read_demo_deck()
CONFIG = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
JOKER_POINTS = int(re.search(r"jokerPoints:\s*(\d+)", CONFIG).group(1))
FIRST_BONUS = int(re.search(r"firstBonus:\s*(\d+)", CONFIG).group(1))

FELT, SAND = "14533A", "F4E7C5"
head_font = Font(bold=True, color="FFFFFF")
head_fill = PatternFill("solid", fgColor=FELT)
helper_fill = PatternFill("solid", fgColor="667766")
warn_fill = PatternFill("solid", fgColor="7A1F1F")
held_fill = PatternFill("solid", fgColor="C8A24A")
thin = Side(style="thin", color="88AA99")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical="top")
red_font = Font(color="C62828", bold=True)


def header(ws, row, labels, fill=head_fill):
    for c, label in enumerate(labels, 1):
        cell = ws.cell(row, c, label)
        cell.font, cell.fill, cell.border = head_font, fill, box
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)


def widths(ws, values):
    for col, w in values.items():
        ws.column_dimensions[col].width = w


wb = Workbook()
team_names = f"Teams!$A$2:$A${1 + TEAM_SLOTS}"
deck_cards = f"Deck!$A$2:$A${1 + DECK_ROWS}"
log = lambda col: f"'Dealer Log'!${col}$2:${col}${LOG_ROWS + 1}"

# ---------------------------------------------------------------- Read me
ws = wb.active
ws.title = "Read me"
readme = [
    ("LoanSharks Card Sharks: event host guide", "title"),
    ("This guide stays in your sheet. Only the three green tabs are published.", ""),
    ("", ""),
    ("HOW THE GAME WORKS", "head"),
    ("The board is a deck of cards. Every card is a drop to chase: the suit is the kind of content and the rank is how hard it is (2 is easy, Ace is a big flex).", ""),
    ("When a team gets a drop, you deal them that card by adding a row to the Dealer Log. Each team can hold each card once.", ""),
    ("The website scores everything: each card is worth its rank (J 11, Q 12, K 13, A 14, jokers " + str(JOKER_POINTS) + "), and it deals each team's cards into poker hands that earn bonuses.", ""),
    ("The first team dealt each card also earns +" + str(FIRST_BONUS) + ". Ties go to the better top hand, then to the team that reached its score first.", ""),
    ("", ""),
    ("1. TEAMS", "head"),
    ("Teams tab: type each team's name, its captain, and its members (comma-separated). Up to " + str(TEAM_SLOTS) + " teams; leave spare rows blank.", ""),
    ("Cards held, Card points and First claims fill in automatically. The full score (with hand bonuses) is on the website's Card Table.", ""),
    ("", ""),
    ("2. THE DECK", "head"),
    ("Deck tab: one row per card. The sample deck is ready to use; change any task to suit your clan.", ""),
    ("   Card: rank then suit symbol, such as 2♠, 10♥, Q♦, A♣, or Joker 1 / Joker 2. Copy a symbol from an existing row: ♠ ♥ ♦ ♣", ""),
    ("   Task: the short name shown on the board.  Details: one line on what counts.", ""),
    ("   Icon: the OSRS Wiki image name without .png (for example Tanzanite fang). A full image URL also works.", ""),
    ("   Points fills in from the card's rank. Leave a card out and its slot on the board stays empty.", ""),
    ("Keep the ranks honest: 2s to 5s should be quick for most accounts, and the real grind should sit in 9 to Ace.", ""),
    ("The site loads icons from its own assets/icons folder first and falls back to the OSRS Wiki, so new icons work straight away.", ""),
    ("", ""),
    ("3. PUBLISH THE THREE GREEN TABS", "head"),
    ("File > Share > Publish to web > Published content and settings: untick Entire document, tick only Teams, Deck and Dealer Log.", ""),
    ("Tick 'Automatically republish when changes are made'.", ""),
    ("Under Link, pick each of the three tabs in turn with 'Web page' selected, and copy each link.", ""),
    ("", ""),
    ("4. CONNECT THE WEBSITE", "head"),
    ("In the website repo, open js/config.js and paste the three links into sheets: teams, deck and log.", ""),
    ("In the same file, fill in the event details (dates, buy-in, prizes, submission rules), the suit themes and, if you like, the team colours and point values.", ""),
    ("Until the links are filled in, the site shows a sample game. Add ?demo=start or ?demo=final to the site address to preview an empty or finished table.", ""),
    ("Put it online: publish the repo from GitHub Desktop (public), then on GitHub go to Settings > Pages > Deploy from a branch > main, / (root).", ""),
    ("GitHub Pages can take up to 10 minutes to show code changes (Ctrl+F5 forces a refresh). Sheet changes show within a minute.", ""),
    ("", ""),
    ("DURING THE EVENT", "head"),
    ("Dealing a card: on the Dealer Log, fill one row per approved drop: Time, Team (dropdown), Card (dropdown), Player, Drop (what actually dropped).", ""),
    ("ORDER MATTERS: the website reads the rows top to bottom. The first row for a card wins the first-to-the-card bonus, and row order breaks ties. Add rows in the order you approve drops, and never sort the tab.", "warn"),
    ("   First marks the row that won a card's first-to-the-card bonus.", ""),
    ("   Task fills in so you can double-check the card. Check flags mistakes: an unknown team or card, or a card the team already holds.", ""),
    ("   A repeat row deals nothing (the website shows it greyed out), so you can leave it as a record or delete it.", ""),
    ("To take a card back, delete its row (right-click the row number > Delete row).", ""),
    ("When the event ends, set finished: true in js/config.js to crown the winner on the Card Table.", ""),
]
styles = {"title": Font(bold=True, size=14), "head": Font(bold=True, color=FELT), "warn": Font(bold=True, color="7A1F1F"), "": Font()}
for r, (text, style) in enumerate(readme, 1):
    ws.cell(r, 1, text).font = styles[style]
widths(ws, {"A": 150})

# ---------------------------------------------------------------- Teams (published)
ws = wb.create_sheet("Teams")
header(ws, 1, ["Team", "Captain", "Members", "Cards held", "Card points", "First claims"])
for i in range(TEAM_SLOTS):
    r = 2 + i
    ws.cell(r, 1, SAMPLE_TEAMS[i] if i < len(SAMPLE_TEAMS) else None)
    ws.cell(r, 4, f'=IF(A{r}="","",COUNTIFS({log("B")},A{r},{log("G")},"OK"))')
    ws.cell(r, 5, f'=IF(A{r}="","",SUMIFS({log("H")},{log("B")},A{r},{log("G")},"OK"))')
    ws.cell(r, 6, f'=IF(A{r}="","",COUNTIFS({log("B")},A{r},{log("I")},"First"))')
    for c in range(1, 7):
        ws.cell(r, c).border = box
        ws.cell(r, c).alignment = wrap
widths(ws, {"A": 24, "B": 18, "C": 60, "D": 11, "E": 11, "F": 11})
ws.freeze_panes = "A2"

# ---------------------------------------------------------------- Deck (published)
ws = wb.create_sheet("Deck")
held_cols = [chr(ord("F") + i) for i in range(TEAM_SLOTS)]
header(ws, 1, ["Card", "Task", "Details", "Icon", "Points"] + [f'=IF(Teams!A{2 + i}="","",Teams!A{2 + i})' for i in range(TEAM_SLOTS)])
ranks = '{"2","3","4","5","6","7","8","9","10","J","Q","K","A"}'
for r in range(2, DECK_ROWS + 2):
    if r - 2 < len(DECK):
        for c, value in enumerate(DECK[r - 2], 1):
            ws.cell(r, c, value)
    # Rank value from the card text: everything but the last character (the suit symbol). Jokers are worth jokerPoints.
    ws.cell(r, 5, f'=IF(A{r}="","",IF(LEFT(UPPER(TRIM(A{r})),5)="JOKER",{JOKER_POINTS},IFERROR(MATCH(UPPER(LEFT(TRIM(A{r}),LEN(TRIM(A{r}))-1)),{ranks},0)+1,"?")))')
    for i, col in enumerate(held_cols):
        ws[f"{col}{r}"] = f'=IF(OR($A{r}="",{col}$1=""),"",IF(COUNTIFS({log("B")},{col}$1,{log("C")},$A{r},{log("G")},"OK")>0,"held",""))'
    for c in range(1, 6 + TEAM_SLOTS):
        ws.cell(r, c).border = box
    ws[f"E{r}"].alignment = Alignment(horizontal="center")
for row in ws.iter_rows(min_row=2, max_row=DECK_ROWS + 1, min_col=1, max_col=1):
    cell = row[0]
    if cell.value and any(s in str(cell.value) for s in "♥♦"):
        cell.font = red_font
ws.conditional_formatting.add(f"{held_cols[0]}2:{held_cols[-1]}{DECK_ROWS + 1}",
                              FormulaRule(formula=[f'{held_cols[0]}2="held"'], fill=held_fill, font=Font(bold=True)))
ws.conditional_formatting.add(f"A2:A{DECK_ROWS + 1}",
                              FormulaRule(formula=[f'AND(A2<>"",COUNTIF($A$2:$A${DECK_ROWS + 1},A2)>1)'], fill=warn_fill, font=Font(color="FFFFFF", bold=True)))
ws.conditional_formatting.add(f"E2:E{DECK_ROWS + 1}", FormulaRule(formula=['E2="?"'], fill=warn_fill, font=Font(color="FFFFFF", bold=True)))
widths(ws, {"A": 8, "B": 22, "C": 56, "D": 28, "E": 8, **{c: 13 for c in held_cols}})
ws.freeze_panes = "B2"

# ---------------------------------------------------------------- Dealer Log (published)
ws = wb.create_sheet("Dealer Log")
header(ws, 1, ["Time", "Team", "Card", "Player", "Drop", "Task", "Check", "Points", "First"])
for c in (6, 7, 8, 9):
    ws.cell(1, c).fill = helper_fill
for r in range(2, LOG_ROWS + 2):
    ws[f"A{r}"].number_format = "yyyy-mm-dd hh:mm"
    ws[f"F{r}"] = f'=IF(C{r}="","",IFERROR(INDEX(Deck!$B$2:$B${1 + DECK_ROWS},MATCH(C{r},{deck_cards},0)),""))'
    ws[f"G{r}"] = (f'=IF(AND(B{r}="",C{r}=""),"",IF(ISNA(MATCH(B{r},{team_names},0)),"Pick the team",'
                   f'IF(ISNA(MATCH(C{r},{deck_cards},0)),"Card not in the Deck",'
                   f'IF(COUNTIFS(B$1:B{r - 1},B{r},C$1:C{r - 1},C{r})>0,"Repeat: already held","OK"))))')
    ws[f"H{r}"] = f'=IF(G{r}<>"OK",0,IFERROR(INDEX(Deck!$E$2:$E${1 + DECK_ROWS},MATCH(C{r},{deck_cards},0)),0))'
    # The first OK row for a card, top to bottom, wins the first-to-the-card bonus.
    ws[f"I{r}"] = f'=IF(G{r}<>"OK","",IF(COUNTIFS(C$1:C{r - 1},C{r},G$1:G{r - 1},"OK")=0,"First",""))'
team_list = DataValidation(type="list", formula1=f"={team_names}", allow_blank=True)
card_list = DataValidation(type="list", formula1=f"={deck_cards}", allow_blank=True)
for dv, col in ((team_list, "B"), (card_list, "C")):
    ws.add_data_validation(dv)
    dv.add(f"{col}2:{col}{LOG_ROWS + 1}")
ws.conditional_formatting.add(f"G2:G{LOG_ROWS + 1}", FormulaRule(formula=['AND(G2<>"",G2<>"OK")'], fill=warn_fill, font=Font(color="FFFFFF", bold=True)))
widths(ws, {"A": 17, "B": 22, "C": 8, "D": 18, "E": 26, "F": 22, "G": 22, "H": 8, "I": 8})
ws.freeze_panes = "A2"

wb._sheets = [wb[name] for name in ["Read me", "Teams", "Deck", "Dealer Log"]]
for name in ("Teams", "Deck", "Dealer Log"):
    wb[name].sheet_properties.tabColor = "2E7D32"

wb.save(OUT)
print("saved", OUT, "cards:", len(DECK))
