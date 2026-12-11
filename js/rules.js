'use strict';
// House Rules: how the game works, the hand rankings, the event details and the teams.

VIEWS.rules = (() => {

const c = (id) => parseCard(id);
// One example hand per kind, strongest first. Jokers are written as 'Joker'.
const EXAMPLES = {
  'Royal flush': ['A♥', 'K♥', 'Q♥', 'J♥', '10♥'],
  'Five of a kind': ['9♠', '9♥', '9♦', '9♣', 'Joker'],
  'Straight flush': ['9♣', '8♣', '7♣', '6♣', '5♣'],
  'Four of a kind': ['Q♠', 'Q♥', 'Q♦', 'Q♣', '3♦'],
  'Full house': ['K♠', 'K♦', 'K♣', '4♥', '4♣'],
  'Flush': ['A♦', '10♦', '8♦', '5♦', '2♦'],
  'Straight': ['8♠', '7♥', '6♣', '5♦', '4♠'],
  'Three of a kind': ['7♠', '7♥', '7♣', 'K♦', '2♠'],
  'Two pair': ['J♥', 'J♣', '6♠', '6♦', '3♥'],
  'Pair': ['10♠', '10♦', 'A♣', '7♥', '4♠'],
};

function render(game, state) {
  status.update(state);
  const teams = game?.teams || [];
  const d = EVENT.details;
  fill(main,
    demoNote(state),
    h('div', { class: 'articles' },
      h('div', { class: 'intro' },
        h('section', { class: 'panel' },
          h('h2', {}, img('assets/images/shark-icon.png', '', 'pixel'), 'The game'),
          h('p', {}, 'The board is a deck of cards. Every card is a drop to chase: ', h('b', {}, 'the suit is the kind of content'),
            ' and ', h('b', {}, 'the rank is how hard it is'), '. A 2 is a quick drop and an Ace is a big flex.'),
          h('p', {}, 'Get a drop, post the proof, and the host deals your team that card. At the end, your cards are dealt into poker hands and ',
            h('b', {}, 'the team with the most points takes the pot.'))),
        h('section', { class: 'panel' },
          h('h2', {}, img('assets/images/jester-hat-icon.png', '', 'pixel'), 'The suits'),
          h('ul', { class: 'suit-list' }, SUITS.map(s => h('li', {},
            h('b', { class: 'suit-symbol ' + (s.red ? 'red' : '') }, s.symbol),
            h('span', {}, h('b', {}, s.name), ' · ', suitTheme(s.key)),
            iconImg(EVENT.suits.find(x => x.key === s.key)?.icon)))),
          h('p', {}, h('b', {}, 'Jokers'), ' are pets. A joker is wild: it plays as whatever card makes your hand best.')),
        tableScene(game)),
      h('section', { class: 'panel' },
        h('h2', {}, img('assets/images/coins-icon.png', '', 'pixel'), 'Getting cards'),
        h('ul', {},
          h('li', {}, 'Each card on ', h('a', { href: '#deck' }, 'The Deck'), ' names its task. Any member of your team can get it.'),
          h('li', {}, d.submissions),
          h('li', {}, 'Each team can be dealt each card once. A second drop of the same card deals nothing, so spread out.'),
          h('li', {}, 'Cards are dealt in the order the host approves them, so post your proof as soon as it drops.'),
          h('li', {}, 'Every card dealt shows up on the ', h('a', { href: '#log' }, 'Dealer Log'), ' and every team\'s cards are public on the ',
            h('a', { href: '#table' }, 'Card Table'), '.'))),
      h('section', { class: 'panel' },
        h('h2', {}, img('assets/images/dice.png'), 'Scoring'),
        h('ul', {},
          h('li', {}, h('b', {}, 'Every card is worth its rank'), ': 2 to 10 at face value, Jack 11, Queen 12, King 13, Ace 14. A joker is worth ', EVENT.jokerPoints, '.'),
          h('li', {}, 'On top of that, every poker hand your cards make earns a ', h('b', {}, 'hand bonus'), '. A hand is always five cards, and each card plays in only one hand.'),
          h('li', {}, 'The dealer builds your best possible hand first, then the best hand from the cards left over, and so on until fewer than five cards remain.'),
          h('li', {}, 'Spare cards fill out a hand as kickers. The dealer uses your lowest spares, saving the good ones for later hands.'),
          h('li', {}, h('b', {}, 'First to the card'), ': the first team dealt each card earns +', EVENT.firstBonus, '. Racing for contested cards pays.'),
          h('li', {}, 'Your score is your card points, plus all your hand bonuses, plus your first-to-the-card bonuses.'),
          h('li', {}, 'The Card Table shows each team\'s ', h('b', {}, 'best outs'), ': the cards that would add the most points right now.'))),
      h('section', { class: 'panel' },
        h('h2', {}, img('assets/images/coins.png'), 'Winning'),
        h('ul', {},
          h('li', {}, 'When the event ends, the team with the most points takes the pot.'),
          h('li', {}, 'A tie goes to the team with the better top hand, then to the team that reached its score first (its latest card was dealt earlier).')),
        h('h3', { class: 'sub' }, img('assets/images/casket-icon.png', '', 'pixel'), 'Event details'),
        h('dl', { class: 'facts' },
          h('dt', {}, 'Dates'), h('dd', {}, d.dates),
          h('dt', {}, 'Buy-in'), h('dd', {}, d.buyIn),
          h('dt', {}, 'Prizes'), h('dd', {}, d.prizes))),
      h('section', { class: 'panel wide' },
        h('h2', {}, img('assets/images/clue-icon.png', '', 'pixel'), 'Hand bonuses'),
        h('ol', { class: 'rankings' }, Object.entries(EXAMPLES).map(([type, cards]) => h('li', {},
          h('div', { class: 'hand-cards' }, cards.map(id => playingCard(id === 'Joker' ? { joker: true } : c(id), { size: 'sm' }))),
          h('b', {}, type),
          h('span', { class: 'chips' }, img('assets/images/coins-icon.png', '', 'pixel'), '+' + (EVENT.bonus[type] || 0))))),
        h('p', { class: 'muted' }, 'Ace plays high or low: 5 4 3 2 A is the lowest straight. Five of a kind needs a joker.')),
      teams.length ? h('section', { class: 'panel wide' },
        h('h2', {}, img('assets/images/shark-icon.png', '', 'pixel'), 'The teams'),
        h('div', { class: 'crews' }, teams.map(t => h('section', { style: teamStyle(t) },
          h('h3', {}, t.name),
          h('p', {}, h('b', {}, 'Captain: '), t.captain || 'TBD'),
          h('p', {}, h('b', {}, 'Members: '), t.members.join(', ') || 'TBD'))))) : ''),
    status,
  );
}

// Decoration beside the first two panels: a royal flush fanned out on the felt, with coins, dice and a jester's hat.
function tableScene(game) {
  const art = (src, cls) => h('img', { src: 'assets/images/' + src, alt: '', class: cls, loading: 'lazy' });
  const royal = ['10♠', 'J♠', 'Q♠', 'K♠', 'A♠'].map(id => game?.deck.get(c(id).id) || c(id));
  return h('div', { class: 'panel table-scene', 'aria-hidden': 'true' },
    h('span', { class: 'banner' }, 'Place your bets!'),
    h('div', { class: 'fan' }, royal.map((card, i) => h('div', { style: { '--i': i - 2 } }, playingCard(card)))),
    art('jester-hat.png', 'hat'),
    art('dice.png', 'dice'),
    art('coins.png', 'coins'));
}

return { title: 'House Rules', render };
})();
