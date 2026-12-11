// Event settings. Everything a new event needs to change lives here or in the Google Sheet.
const EVENT = {
  name: "LoanSharks Card Sharks",
  tagline: "Every drop is a card. Build the best poker hands to take the pot.",
  // Shown on the House Rules page. Leave a value as "TBD" until it's decided.
  details: {
    dates: "TBD",
    buyIn: "TBD",
    prizes: "TBD",
    submissions: "Post every drop in the event Discord channel with the Wise Old Man passphrase visible in the screenshot. The host deals you the card once it's approved.",
  },
  // Set to true once the event is over: the Card Table then crowns the leader as the winner.
  finished: false,

  // Published Google Sheet links: File > Share > Publish to web, then copy the
  // "Web page" link for each tab. Leave them blank to show the built-in sample game.
  sheets: {
    teams: "",
    deck: "",
    log: "",
  },
  refreshSeconds: 60,

  // Team colours, in the order the teams appear on the sheet's Teams tab.
  colours: ["#e0533d", "#3fb4c9", "#e9c046", "#9b6fd6", "#5fbf6a"],

  // What each suit stands for. The order here is the order of the rows on The Deck.
  suits: [
    { key: "S", theme: "Bosses", icon: "Tanzanite fang" },
    { key: "H", theme: "Raids", icon: "Osmumten's fang" },
    { key: "D", theme: "Skilling", icon: "Uncut diamond" },
    { key: "C", theme: "Clues, Slayer & Wilderness", icon: "Clue scroll (master)" },
  ],

  // Scoring: every card a team holds is worth its rank (2 = 2 … 10 = 10, J = 11, Q = 12, K = 13, A = 14),
  // a joker is worth jokerPoints, and every poker hand the dealer makes from the team's cards adds its bonus.
  jokerPoints: 15,
  // Bonus for the first team to be dealt each card. Rows on the Dealer Log count in order, top to bottom.
  firstBonus: 5,
  // Bonus for each kind of hand. A hand is always five cards; high card earns no bonus.
  bonus: {
    "Pair": 2,
    "Two pair": 4,
    "Three of a kind": 6,
    "Straight": 8,
    "Flush": 10,
    "Full house": 15,
    "Four of a kind": 20,
    "Straight flush": 25,
    "Five of a kind": 30,
    "Royal flush": 50,
  },
};
