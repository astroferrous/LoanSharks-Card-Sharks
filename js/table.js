'use strict';
// Card Table: the standings, and every team's cards dealt into scoring hands.

VIEWS.table = (() => {

function render(game, state) {
  status.update(state);
  if (!game) { fill(main, status, h('p', { class: 'empty' }, 'Shuffling the deck…')); return; }
  const { teams, standings, leader, deck, claims } = game;
  const dealt = teams.reduce((n, t) => n + t.held, 0);
  fill(main,
    demoNote(state),
    status,
    EVENT.finished && leader ? h('section', { class: 'victory', style: teamStyle(leader) },
      img('assets/images/coins.png', ''),
      h('div', {},
        h('h2', {}, leader.name + ' take the pot!'),
        h('p', {}, leader.points + ' points, led by ' + (leader.best ? leader.best.label.toLowerCase() : 'their cards') + '.')),
      img('assets/images/shark.png', '', 'flip')) : '',
    h('p', { class: 'scoreline' },
      h('span', {}, h('b', {}, dealt), ' cards dealt to ', h('b', {}, teams.length), ' teams'),
      h('span', {}, h('b', {}, deck.size), ' cards in the deck'),
      h('span', {}, h('b', {}, claims.length ? claims[claims.length - 1].time || '—' : '—'), ' last deal')),
    standingsPanel(standings),
    h('div', { class: 'teams', style: { '--count': teams.length } }, teams.map(team => teamPanel(team, deck))),
  );
}

function standingsPanel(standings) {
  return h('section', { class: 'panel standings' },
    h('h2', {}, 'Chip count'),
    h('ol', {}, standings.map(team => h('li', { style: teamStyle(team), class: team.place === 1 && team.points ? 'leading' : '' },
      h('span', { class: 'place' }, ordinal(team.place)),
      h('span', {}, teamName(team), h('small', {}, team.held + ' cards · ' + team.hands.length + (team.hands.length === 1 ? ' hand' : ' hands') + ' · ' + team.firsts + ' first')),
      h('span', { class: 'best' }, team.best ? [handCards(team.best, 'xs'), h('span', {}, team.best.label)] : h('span', { class: 'muted' }, 'No hand yet')),
      h('span', { class: 'chips' }, img('assets/images/coins-icon.png', '', 'pixel'), team.points)))),
    h('p', { class: 'note' }, 'Ties go to the better top hand, then to the team that reached its score first.'));
}

function teamPanel(team, deck) {
  const outs = bestOuts(team, deck);
  return h('section', { class: 'panel team', style: teamStyle(team) },
    h('header', {},
      h('div', {},
        h('h2', {}, team.name),
        h('div', { class: 'captain' }, 'Captain ', h('b', {}, team.captain || 'TBD'))),
      h('div', { class: 'score' },
        h('div', { class: 'count' }, img('assets/images/coins-icon.png', '', 'pixel'), team.points),
        h('small', {}, team.cardPoints + ' cards + ' + team.bonus + ' hands + ' + team.firstPoints + ' first'))),
    team.hands.length ? h('ol', { class: 'hands' }, team.hands.map(hand => h('li', {},
      handCards(hand),
      h('div', { class: 'hand-name' }, h('b', {}, hand.label), h('span', { class: 'gain', title: 'Hand bonus' }, '+' + hand.bonus)))))
      : h('p', { class: 'muted empty-hand' }, team.held ? 'Not enough cards for a scoring hand yet.' : 'No cards dealt yet.'),
    team.left.length || team.jokersLeft ? h('div', { class: 'spare' },
      h('h3', {}, 'Waiting for a hand'),
      h('div', { class: 'hand-cards' }, team.left.map(c => playingCard(c, { size: 'xs' })),
        Array.from({ length: team.jokersLeft }, () => playingCard({ joker: true }, { size: 'xs' })))) : '',
    outs.length ? h('div', { class: 'outs' },
      h('h3', {}, 'Best outs'),
      h('ul', {}, outs.map(out => h('li', { title: 'Claiming this card would make the top hand: ' + (out.top?.label || '') },
        playingCard(out.card, { size: 'xs' }),
        h('span', {}, out.card.task, out.card.firstClaim ? '' : h('small', { class: 'first-tag', title: 'Nobody holds it yet: the first team earns +' + EVENT.firstBonus }, 'first')),
        h('b', { class: 'gain' }, '+' + out.gain))))) : '',
    miniMap(team, deck));
}

// The whole deck in miniature, with this team's cards lit up.
function miniMap(team, deck) {
  return h('a', { class: 'mini-map', href: '#deck', title: 'Open The Deck', onclick: () => sessionStorage.setItem('card-sharks-team', team.name) },
    SUITS.map(suit => h('div', { class: 'mini-row' },
      h('span', { class: suit.red ? 'red' : '' }, suit.symbol),
      RANKS.map(rank => {
        const card = deck.get(rankLabel(rank) + suit.key);
        return h('i', { class: !card ? 'none' : team.claims.has(card.id) ? 'on' : '' });
      }))),
    h('div', { class: 'mini-row jokers' }, h('span', {}, '★'),
      [...deck.values()].filter(c => c.joker).map(c => h('i', { class: team.claims.has(c.id) ? 'on' : '' }))));
}

const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

return { title: 'Card Table', render };
})();
