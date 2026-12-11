'use strict';
// Dealer Log: every card dealt, newest first, with a team filter.

VIEWS.log = (() => {
let latest = null;
const filter = { team: '' };

function render() {
  const [game, state] = latest;
  status.update(state);
  if (!game) { fill(main, status, h('p', { class: 'empty' }, 'Shuffling the deck…')); return; }
  const { teams, claims } = game;
  const chosen = teams.find(t => t.name === filter.team);
  const shown = claims.filter(c => !chosen || c.team === chosen).reverse();
  const chip = (label, pressed, onclick, team) =>
    h('button', { class: 'chip', type: 'button', 'aria-pressed': String(pressed), onclick, style: team ? teamStyle(team) : null }, label);
  fill(main,
    demoNote(state),
    status,
    h('section', { class: 'panel' },
      h('div', { class: 'filters' },
        h('span', {}, 'Team:'),
        chip('All teams', !chosen, () => { filter.team = ''; render(); }),
        teams.map(t => chip(t.name, chosen === t, () => { filter.team = t.name; render(); }, t))),
      shown.length ? h('div', { class: 'log-wrap' }, h('table', { class: 'log' },
        h('thead', {}, h('tr', {}, ['#', 'Time', 'Team', 'Card', 'Task', 'Player', 'Drop'].map(t => h('th', {}, t)))),
        h('tbody', {}, shown.map(claim => h('tr', { class: claim.repeat ? 'repeat' : '' },
          h('td', { class: 'num' }, claim.number),
          h('td', { class: 'when' }, claim.time),
          h('td', {}, teamName(claim.team)),
          h('td', {}, playingCard(claim.card, { size: 'xs' })),
          h('td', { class: 'task-cell' }, iconImg(claim.card.icon), claim.card.task, claim.first ? h('b', { class: 'first-badge' }, ' First! +' + EVENT.firstBonus) : '',
            claim.repeat ? h('small', { class: 'repeat-note' }, 'Already held: deals nothing') : ''),
          h('td', {}, claim.player),
          h('td', {}, claim.drop))))))
        : h('p', { class: 'empty' }, claims.length ? 'No cards match this filter.' : 'No cards dealt yet.')),
  );
}

return { title: 'Dealer Log', render: (game, state) => { latest = [game, state]; render(); } };
})();
