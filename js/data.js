'use strict';
// Reads the three published tabs (Teams, Deck, Dealer Log) and builds the game.
// With no sheet links in js/config.js, it uses the sample game from js/demo.js instead.

const LIVE = Object.values(EVENT.sheets).every(Boolean);
const CACHE_KEY = 'card-sharks-v1:' + Object.values(EVENT.sheets).join('|');
const norm = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------------------------------------------------------------- fetching
function tabURL(link) {
  const url = new URL(link);
  if (url.pathname.endsWith('/pubhtml')) {
    url.searchParams.set('single', 'true');
    url.searchParams.set('headers', 'false');
  }
  url.searchParams.set('_refresh', Date.now().toString());
  return url;
}
function tableRows(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return Array.from(template.content.querySelectorAll('table tr'), row =>
    Array.from(row.cells).filter(cell => cell.tagName === 'TD').map(cell => cell.textContent.trim()));
}
async function fetchTab(link) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(tabURL(link), { credentials: 'omit', cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw Error('Google returned HTTP ' + response.status + '.');
    return tableRows(await response.text());
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------- parsing
function findHeader(rows, needed, tab) {
  const index = rows.findIndex(row => needed.every(name => row.some(cell => norm(cell) === name)));
  if (index < 0) throw Error('The published ' + tab + ' tab is missing its header row.');
  const headers = rows[index].map(norm);
  return { index, col: name => headers.indexOf(name) };
}
function parseTeams(rows) {
  const h = findHeader(rows, ['team', 'captain'], 'Teams');
  const teams = [];
  for (const row of rows.slice(h.index + 1)) {
    const name = row[h.col('team')]?.trim();
    if (!name) continue;
    const members = (row[h.col('members')] || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
    teams.push({ name, captain: row[h.col('captain')]?.trim() || '', members });
  }
  if (teams.length < 2) throw Error('The Teams tab needs at least two teams.');
  return teams;
}
function parseDeck(rows) {
  const h = findHeader(rows, ['card', 'task'], 'Deck');
  const deck = new Map();
  for (const row of rows.slice(h.index + 1)) {
    const card = parseCard(row[h.col('card')]);
    const task = row[h.col('task')]?.trim();
    if (!card || !task || deck.has(card.id)) continue;   // blank rows, typos and doubled cards
    deck.set(card.id, { ...card, task, details: row[h.col('details')]?.trim() || '', icon: row[h.col('icon')]?.trim() || '' });
  }
  if (!deck.size) throw Error('The Deck tab has no cards.');
  return deck;
}
function parseLog(rows) {
  const h = findHeader(rows, ['team', 'card'], 'Dealer Log');
  return rows.slice(h.index + 1)
    .map(row => ({
      time: row[h.col('time')] || '', team: row[h.col('team')]?.trim() || '', cardText: row[h.col('card')]?.trim() || '',
      player: row[h.col('player')]?.trim() || '', drop: row[h.col('drop')]?.trim() || '',
    }))
    .filter(row => row.team && row.cardText);
}

// ---------------------------------------------------------------- the game
function buildGame(raw) {
  const teams = parseTeams(raw.teams);
  const deck = parseDeck(raw.deck);
  const rows = parseLog(raw.log);
  const byName = new Map(teams.map((t, i) => [norm(t.name), i]));
  teams.forEach((team, i) => Object.assign(team, {
    index: i,
    colour: EVENT.colours[i % EVENT.colours.length],
    claims: new Map(),   // card id -> the claim that dealt it
  }));
  // Each team can hold each card once. A second claim of the same card is logged but deals nothing.
  const claims = [];
  for (const row of rows) {
    const team = teams[byName.get(norm(row.team))];
    const parsed = parseCard(row.cardText);
    const card = parsed && deck.get(parsed.id);
    if (!team || !card) continue;
    const claim = { ...row, number: claims.length + 1, team, card, repeat: team.claims.has(card.id) };
    if (!claim.repeat) {
      team.claims.set(card.id, claim);
      // The first team dealt a card earns the first-to-the-card bonus.
      if (!card.firstClaim) { card.firstClaim = claim; claim.first = true; }
    }
    claims.push(claim);
  }
  for (const team of teams) {
    const held = [...team.claims.values()].map(c => c.card);
    team.cards = held.filter(c => !c.joker);
    team.jokers = held.length - team.cards.length;
    Object.assign(team, dealHands(team.cards, team.jokers));
    team.cardPoints = held.reduce((sum, c) => sum + cardPoints(c), 0);
    team.firsts = [...team.claims.values()].filter(c => c.first).length;
    team.firstPoints = team.firsts * EVENT.firstBonus;
    team.points = team.cardPoints + team.bonus + team.firstPoints;
    team.best = team.hands[0] || null;
    team.held = held.length;
    // Every new card raises the score, so a team's score was reached by its latest card.
    team.reachedAt = held.length ? Math.max(...[...team.claims.values()].map(c => c.number)) : Infinity;
  }
  // Ties go to the better top hand, then to the team that reached its score first.
  const standings = teams.slice().sort((a, b) =>
    b.points - a.points || compareHands(b.best, a.best) || a.reachedAt - b.reachedAt || a.index - b.index);
  standings.forEach((team, i) => { team.place = i + 1; });
  return { teams, deck, claims, standings, leader: standings[0].points ? standings[0] : null };
}

// The unclaimed cards that would add the most points to a team's score right now (first-to-the-card bonus included).
function bestOuts(team, deck, limit = 3) {
  const outs = [];
  for (const card of deck.values()) {
    if (team.claims.has(card.id)) continue;
    const dealt = card.joker ? dealHands(team.cards, team.jokers + 1) : dealHands([...team.cards, card], team.jokers);
    const gain = cardPoints(card) + dealt.bonus - team.bonus + (card.firstClaim ? 0 : EVENT.firstBonus);
    if (gain > 0) outs.push({ card, gain, top: dealt.hands[0] });
  }
  return outs.sort((a, b) => b.gain - a.gain || (a.card.rank || 0) - (b.card.rank || 0)).slice(0, limit);
}

// ---------------------------------------------------------------- loading with a saved copy
function savedRaw() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (saved?.raw) { buildGame(saved.raw); return saved; }
  } catch {}
  return null;
}
async function loadRaw() {
  if (!LIVE) return { raw: demoRaw(new URLSearchParams(location.search).get('demo')), at: null, demo: true };
  const [teams, deck, log] = await Promise.all([EVENT.sheets.teams, EVENT.sheets.deck, EVENT.sheets.log].map(fetchTab));
  const raw = { teams, deck, log };
  buildGame(raw);   // throws if a tab is unreadable, so a bad read never replaces a good one
  const snapshot = { raw, at: new Date().toISOString() };
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot)); } catch {}
  return snapshot;
}

// Calls render(game, status) now, then again on every refresh.
function watchGame(render) {
  let busy = false;
  const saved = LIVE ? savedRaw() : null;
  if (saved) render(buildGame(saved.raw), { at: saved.at, stale: true });
  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      const snap = await loadRaw();
      render(buildGame(snap.raw), { at: snap.at, demo: snap.demo });
    } catch (error) {
      const fallback = savedRaw();
      render(fallback ? buildGame(fallback.raw) : null, { at: fallback?.at, error: error.message || String(error) });
    } finally {
      busy = false;
    }
  }
  refresh();
  if (LIVE) {
    setInterval(() => { if (!document.hidden) refresh(); }, EVENT.refreshSeconds * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  return refresh;
}
