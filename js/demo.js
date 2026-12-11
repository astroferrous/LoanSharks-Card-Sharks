'use strict';
// A sample game, used until the sheet links are filled in js/config.js.
// It produces the same rows the three published tabs would, so the whole site runs on it.
// Add ?demo=final to the address to see a finished game, or ?demo=start for an empty one.

// The Deck tab: Card, Task, Details, Icon (an OSRS Wiki image name). Rank is difficulty: 2 is easy, the Ace is a big flex.
const DEMO_DECK = [
  ['2♠', 'Mole claw', 'Kill the Giant Mole.', 'Mole claw'],
  ['3♠', 'Barrows item', 'Any Barrows equipment piece.', "Dharok's helm"],
  ['4♠', 'Dagannoth King ring', 'Berserker, archers, seers or warrior ring.', 'Berserker ring'],
  ['5♠', "Vorkath's head", "Vorkath's head (every 50th kill counts).", "Vorkath's head"],
  ['6♠', 'Zulrah unique', 'Tanzanite fang, magic fang, serpentine visage or onyx.', 'Tanzanite fang'],
  ['7♠', 'God Wars armour', 'Any Bandos, Armadyl, Saradomin or Zamorak unique armour piece.', 'Bandos chestplate'],
  ['8♠', 'Cerberus crystal', 'Primordial, pegasian or eternal crystal.', 'Primordial crystal'],
  ['9♠', 'Hydra unique', "Hydra's claw, leather, tail or a ring piece.", "Hydra's claw"],
  ['10♠', 'Venator shard', 'From the Phantom Muspah.', 'Venator shard'],
  ['J♠', 'Nex unique', 'Any Torva piece, Zaryte vambraces, Nihil horn or Ancient hilt.', 'Torva full helm (damaged)'],
  ['Q♠', 'Enhanced seed', 'Enhanced crystal weapon seed from the Gauntlet.', 'Enhanced crystal weapon seed'],
  ['K♠', 'Infernal cape', 'Complete the Inferno.', 'Infernal cape'],
  ['A♠', "Dizana's quiver", 'Complete the Fortis Colosseum.', "Dizana's quiver (uncharged)"],

  ['2♥', 'Any raid', 'Finish any raid.', 'Ancient tablet'],
  ['3♥', 'ToA 300', 'Finish the Tombs of Amascut at 300+ invocation.', 'Thread of Elidinis'],
  ['4♥', 'Theatre of Blood', 'Finish a normal Theatre of Blood.', 'Vial of blood'],
  ['5♥', 'Big CoX', 'Finish Chambers of Xeric with 30,000+ points.', 'Dark relic'],
  ['6♥', 'ToA purple', 'Any unique from the Tombs of Amascut.', "Osmumten's fang"],
  ['7♥', 'CoX purple', 'Any unique from the Chambers of Xeric.', 'Dexterous prayer scroll'],
  ['8♥', 'ToB purple', 'Any unique from the Theatre of Blood.', 'Avernic defender hilt'],
  ['9♥', 'Masori', 'Any Masori piece.', 'Masori mask'],
  ['10♥', 'Kodai or Elder maul', 'Kodai insignia or Elder maul.', 'Kodai insignia'],
  ['J♥', 'Justiciar', 'Any Justiciar piece.', 'Justiciar faceguard'],
  ['Q♥', 'Rapier or Sang', 'Ghrazi rapier or Sanguinesti staff.', 'Ghrazi rapier'],
  ['K♥', 'Raid kit or dust', 'Any raid kit or dust.', 'Metamorphic dust'],
  ['A♥', 'Mega-rare', 'Twisted bow, Scythe of vitur or Tumeken\'s shadow.', 'Twisted bow'],

  ['2♦', 'Catch a shark', 'Any raw shark. It\'s in the name.', 'Raw shark'],
  ['3♦', 'Bird nest', 'Any bird nest from woodcutting.', 'Bird nest (seeds)'],
  ['4♦', 'Uncut diamond', 'Mine, fish or crack one yourself.', 'Uncut diamond'],
  ['5♦', 'Angler piece', 'Any piece of the angler outfit.', 'Angler hat'],
  ['6♦', 'Raiments of the Eye', 'Any Raiments of the Eye piece from Guardians of the Rift.', 'Hat of the Eye (red)'],
  ['7♦', 'Crystal tool seed', 'From Zalcano.', 'Crystal tool seed'],
  ['8♦', 'Tempoross unique', 'Fish barrel or tackle box.', 'Fish barrel'],
  ['9♦', 'Big fish', 'Any big fish: swordfish, shark or bass.', 'Big swordfish'],
  ['10♦', 'Tome of Fire', 'From Wintertodt.', 'Tome of Fire'],
  ['J♦', 'Tome of Water', 'From Tempoross.', 'Tome of Water'],
  ['Q♦', 'Zalcano shard', 'From Zalcano.', 'Zalcano shard'],
  ['K♦', 'Big shark', 'The card shark\'s own catch.', 'Big shark'],
  ['A♦', 'A new 99', 'Reach level 99 in any skill during the event.', 'Fishing cape'],

  ['2♣', 'Any clue', 'Finish a clue scroll of any tier.', 'Clue scroll (easy)'],
  ['3♣', 'Slayer task', 'Finish a Slayer task.', 'Enchanted gem'],
  ['4♣', 'Hard clue', 'Finish a hard clue scroll.', 'Clue scroll (hard)'],
  ['5♣', 'Fire cape', 'Complete the Fight Caves.', 'Fire cape'],
  ['6♣', 'Elite clue', 'Finish an elite clue scroll.', 'Clue scroll (elite)'],
  ['7♣', 'Abyssal whip', 'From an abyssal demon.', 'Abyssal whip'],
  ['8♣', 'Master clue', 'Finish a master clue scroll.', 'Clue scroll (master)'],
  ['9♣', 'Wilderness unique', 'Any Wilderness boss unique.', 'Voidwaker hilt'],
  ['10♣', 'Superior unique', 'Imbued heart or eternal gem.', 'Imbued heart'],
  ['J♣', 'Gilded item', 'Any gilded item from a clue.', 'Gilded platebody'],
  ['Q♣', 'Ranger boots', 'From a medium clue.', 'Ranger boots'],
  ['K♣', 'Dragon warhammer', 'From a lizardman shaman.', 'Dragon warhammer'],
  ['A♣', '3rd age', 'Any 3rd age item from a clue.', 'Casket'],

  ['Joker 1', 'Boss or raid pet', 'Any boss or raid pet. Jokers are wild.', 'Vorki'],
  ['Joker 2', 'Skilling pet', 'Any skilling pet. Jokers are wild.', 'Heron'],
];
const DEMO_TEAMS = [
  ['Pocket Aces', 'Ali Morrisane', 'Martin Thwait, Brother Tranquility, Bob, Gertrude'],
  ['River Rats', 'Wise Old Man', 'Hans, Doric, Reldo, Aubury, Ned'],
  ['Full House Fiends', 'Fat Tony', 'Thessalia, Gerrant, Wydin, Brian'],
];

// What the sample log says was dropped, where a card's icon isn't the drop itself.
const DEMO_DROPS = { 'Ancient tablet': 'Chambers of Xeric', 'Thread of Elidinis': 'ToA 340', 'Vial of blood': 'ToB',
  'Dark relic': '34,120 points', 'Enchanted gem': 'Abyssal demons', 'Fishing cape': '99 Fishing', 'Casket': '3rd age amulet',
  'Clue scroll (easy)': 'Medium clue', 'Clue scroll (hard)': 'Hard clue', 'Clue scroll (elite)': 'Elite clue',
  'Clue scroll (master)': 'Master clue', 'Fire cape': 'Fire cape', 'Vorki': 'Vorki', 'Heron': 'Heron' };

function demoRaw(scenario) {
  const share = { start: 0, final: 1 }[scenario] ?? 0.7;
  let seed = 11;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const claims = [];
  DEMO_TEAMS.forEach((team, t) => {
    const skill = [1, 0.85, 0.7][t];
    const members = [team[1], ...team[2].split(', ')];
    for (const [card, , , icon] of DEMO_DECK) {
      const parsed = parseCard(card);
      // Low ranks are easy, high ranks are rare. Jokers (pets) are rare too.
      const chance = parsed.joker ? 0.22 : Math.max(0.04, 1.02 - (parsed.rank - 2) * 0.085) * skill;
      if (random() < chance) claims.push({ team: team[0], card, player: members[Math.floor(random() * members.length)], drop: DEMO_DROPS[icon] || icon, at: random() });
    }
  });
  claims.sort((a, b) => a.at - b.at);
  const start = Date.UTC(2026, 11, 1, 18);
  const shown = claims.slice(0, Math.round(claims.length * share));
  // A repeat claim, to show how the log marks it.
  if (shown.length > 6) shown.splice(6, 0, { ...shown[2], player: 'Hans', at: shown[5].at });
  const time = at => new Date(start + at * 9 * 86400e3).toISOString().slice(0, 16).replace('T', ' ');
  return {
    teams: [['Team', 'Captain', 'Members'], ...DEMO_TEAMS],
    deck: [['Card', 'Task', 'Details', 'Icon'], ...DEMO_DECK],
    log: [['Time', 'Team', 'Card', 'Player', 'Drop'], ...shown.map(c => [time(c.at), c.team, c.card, c.player, c.drop])],
  };
}
