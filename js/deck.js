'use strict';
// The Deck: the bingo board. Four suits of thirteen cards, each card a drop to chase, plus the jokers.

VIEWS.deck = (() => {
let latest = null;
let selected = null;   // card id shown in the detail panel

function render() {
  const [game, state] = latest;
  status.update(state);
  if (!game) { fill(main, status, h('p', { class: 'empty' }, 'Shuffling the deck…')); return; }
  const { teams, deck, claims } = game;
  const focus = teams.find(t => t.name === sessionStorage.getItem('card-sharks-team')) || null;
  const pick = team => { sessionStorage.setItem('card-sharks-team', team ? team.name : ''); render(); };
  const chip = (label, pressed, onclick, team) =>
    h('button', { class: 'chip', type: 'button', 'aria-pressed': String(pressed), onclick, style: team ? teamStyle(team) : null }, label);
  const jokers = [...deck.values()].filter(c => c.joker);
  const card = deck.get(selected);
  fill(main,
    demoNote(state),
    status,
    h('div', { class: 'filters' },
      h('span', {}, 'Show cards held by:'),
      chip('Every team', !focus, () => pick(null)),
      teams.map(t => chip(t.name, focus === t, () => pick(t), t))),
    h('div', { class: 'deck-layout' },
      h('section', { class: 'panel board-panel' },
        h('div', { class: 'board' + (focus ? ' focused' : ''), style: { '--count': teams.length, ...(focus ? teamStyle(focus) : {}) } },
          h('span'),
          RANKS.map(r => h('span', { class: 'rank-head' }, rankLabel(r))),
          SUITS.map(suit => [
            h('div', { class: 'suit-head ' + (suit.red ? 'red' : '') }, h('b', {}, suit.symbol), h('small', {}, suitTheme(suit.key))),
            RANKS.map(rank => slot(deck.get(rankLabel(rank) + suit.key), teams, focus)),
          ]),
          jokers.length ? [
            h('div', { class: 'suit-head joker-head' }, h('b', {}, '★'), h('small', {}, 'Jokers (wild)')),
            jokers.map(j => slot(j, teams, focus)),
          ] : '')),
      h('aside', { class: 'panel detail' }, card ? detail(card, teams, claims) : h('div', { class: 'detail-empty' },
        cardBack(),
        h('p', {}, 'Pick a card to see its task and who holds it.'),
        h('p', { class: 'muted' }, 'Rank is difficulty: a 2 is a quick drop, an Ace is a big flex. Each team can be dealt each card once, and the first team to get it earns +' + EVENT.firstBonus + '.'),
        h('p', { class: 'muted' }, 'A gold ring on a dot marks the team that got the card first.')))),
  );
}

function slot(card, teams, focus) {
  if (!card) return h('div', { class: 'slot missing', title: 'Not in this deck' });
  const holders = teams.filter(t => t.claims.has(card.id));
  const dim = focus && !holders.includes(focus);
  return h('button', {
    type: 'button', class: 'slot' + (dim ? ' dim' : '') + (card.id === selected ? ' selected' : ''),
    'aria-pressed': String(card.id === selected), 'aria-label': cardText(card) + ': ' + card.task,
    onclick: () => {
      selected = selected === card.id ? null : card.id;
      render();
      // On narrow screens the detail panel sits under the board, so bring it into view.
      if (selected && matchMedia('(max-width: 1100px)').matches) $('.detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  },
    playingCard(card, { title: cardText(card) + ': ' + card.task }),
    h('span', { class: 'task' }, card.task),
    h('span', { class: 'dots' }, teams.map(t => {
      const first = card.firstClaim?.team === t;
      return h('i', { class: (holders.includes(t) ? 'on' : '') + (first ? ' first' : ''), style: teamStyle(t),
        title: t.name + (first ? ' got it first' : holders.includes(t) ? ' holds it' : '') });
    })));
}

function detail(card, teams, claims) {
  return h('div', {},
    h('div', { class: 'detail-card' }, playingCard(card)),
    h('h2', {}, cardText(card), ' · ', card.task),
    card.details ? h('p', {}, card.details) : '',
    h('p', { class: 'muted' }, card.joker ? 'Jokers are wild: they stand in for whatever card makes your hand best.' : suitInfo(card.suit).name + ': ' + suitTheme(card.suit) + '.'),
    h('ul', { class: 'holders' }, teams.map(team => {
      const claim = team.claims.get(card.id);
      return h('li', { style: teamStyle(team), class: claim ? 'on' : '' },
        teamName(team),
        claim ? h('span', {}, claim.player || 'Dealt', claim.drop ? ' · ' + claim.drop : '',
          claim.first ? h('b', { class: 'first-badge' }, ' First! +' + EVENT.firstBonus) : '', claim.time ? h('small', {}, claim.time) : '')
          : h('span', { class: 'muted' }, 'Not yet'));
    })),
    h('button', { type: 'button', class: 'link', onclick: () => { selected = null; render(); } }, 'Close'));
}

return { title: 'The Deck', render: (game, state) => { latest = [game, state]; render(); } };
})();
