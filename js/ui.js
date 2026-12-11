'use strict';
// Shared page pieces: the masthead, tabs, music, status line, playing cards and small helpers.

const $ = selector => document.querySelector(selector);
// The tabs. Each js/<view>.js file fills in VIEWS[view] with its title and render function.
const VIEWS = {};
const TABS = [
  ['rules', 'rules', 'House Rules', 'assets/images/clue-icon.png'],
  ['deck', 'deck', 'The Deck', 'assets/images/jester-hat-icon.png'],
  ['table', 'table', 'Card Table', 'assets/images/shark-icon.png'],
  ['log', 'log', 'Dealer Log', 'assets/images/coins-icon.png'],
];
// The page a visitor lands on with no #tab in the address.
const HOME_TAB = 'table';

function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style' && typeof value === 'object') Object.entries(value).forEach(([k, v]) => node.style.setProperty(k, v));
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) if (child != null && child !== false) node.append(child.nodeType ? child : String(child));
  return node;
}
// Replace a node's contents with any mix of nodes, text and (nested) lists; '' and null are skipped.
function fill(node, ...children) {
  node.replaceChildren(...children.flat(Infinity).filter(c => c != null && c !== false && c !== ''));
}
const img = (src, alt = '', cls) => h('img', { src, alt, class: cls, loading: 'lazy' });
// A task icon: a full URL or path, or an OSRS Wiki image name without .png. Wiki names load the
// copy in assets/icons first (named like Raw_shark.png) and fall back to the wiki itself.
function iconImg(name, cls = 'pixel') {
  if (!name) return img('assets/images/casket-icon.png', '', cls);
  if (/^(https?:)?\/\//.test(name) || name.includes('/')) return img(name, '', cls);
  const file = name.trim().replace(/ /g, '_') + '.png';
  const node = img('assets/icons/' + encodeURIComponent(file), '', cls);
  node.addEventListener('error', () => {
    node.src = 'https://oldschool.runescape.wiki/images/' + encodeURIComponent(file).replace(/%2C/g, ',');
  }, { once: true });
  return node;
}
const teamStyle = team => ({ '--team': team.colour });
const teamName = team => h('span', { class: 'team-name', style: teamStyle(team) }, team.name);
const suitTheme = key => EVENT.suits.find(s => s.key === key)?.theme || suitInfo(key).name;

// A playing card. Pass a card from the deck (with its task icon) or just { rank, suit } / { joker: true }.
// size: '' (fills its box), 'sm', 'xs'. A card with no icon shows a big suit pip instead.
function playingCard(card, { size = '', cls = '', title } = {}) {
  const classes = ['card', size, cls];
  if (card.joker) {
    return h('div', { class: classes.concat('joker').join(' '), title: title ?? 'Joker (wild)' },
      h('span', { class: 'corner tl' }, h('b', {}, '★')),
      card.icon ? iconImg(card.icon, 'face pixel') : img('assets/images/jester-hat-icon.png', '', 'face pixel'),
      h('span', { class: 'corner br' }, h('b', {}, '★')),
      h('span', { class: 'joker-word' }, 'JOKER'));
  }
  const suit = suitInfo(card.suit);
  const corner = pos => h('span', { class: 'corner ' + pos }, h('b', {}, rankLabel(card.rank)), h('i', {}, suit.symbol));
  return h('div', { class: classes.concat(suit.red ? 'red' : 'black').join(' '), title: title ?? cardText(card) + (card.task ? ': ' + card.task : '') },
    corner('tl'),
    card.icon ? iconImg(card.icon, 'face pixel') : h('span', { class: 'pip' }, suit.symbol),
    corner('br'));
}
const cardBack = (size = '') => h('div', { class: 'card back ' + size, 'aria-hidden': 'true' }, img('assets/images/shark-icon.png', '', 'pixel'));
// The five cards of a dealt hand: its own cards, its jokers, then the kickers (shown dimmer).
function handCards(hand, size = 'sm') {
  const joker = { joker: true };
  return h('div', { class: 'hand-cards' },
    hand.cards.map(c => playingCard(c, { size })),
    Array.from({ length: hand.jokers }, () => playingCard(joker, { size })),
    hand.kickers.map(c => playingCard(c, { size, cls: 'kicker', title: cardText(c) + ' (kicker)' })),
    Array.from({ length: hand.kickerJokers }, () => playingCard(joker, { size, cls: 'kicker' })));
}

// Builds the header, tabs and footer once. The tabs switch views in place, so the music keeps playing.
function masthead() {
  const music = h('div', { class: 'music' });
  const header = h('header', { class: 'masthead' },
    img('assets/images/shark.png', '', 'art left'),
    h('div', { class: 'brand' },
      h('div', { class: 'suits', 'aria-hidden': 'true' }, SUITS.map(s => h('span', { class: s.red ? 'red' : '' }, s.symbol))),
      h('h1', {}, EVENT.name),
      h('div', { class: 'tagline' }, EVENT.tagline)),
    img('assets/images/coins.png', '', 'art'),
    music);
  const nav = h('nav', { class: 'event-tabs', 'aria-label': EVENT.name },
    TABS.map(([id, , label, icon]) => h('a', { href: '#' + id, 'data-tab': id }, img(icon, '', 'pixel'), label)));
  nav.style.setProperty('--tabs', TABS.length);
  document.body.prepend(header, nav);
  document.body.append(h('footer', {},
    'Game art by Jagex, images from the ', h('a', { href: 'https://oldschool.runescape.wiki/' }, 'Old School RuneScape Wiki'),
    '. Music: Jester Minute.'));
  setUpMusic(music);
  return nav;
}

// Music is always off until the visitor clicks Play. While it plays, a slider sets the volume.
function setUpMusic(box) {
  const audio = new Audio('assets/audio/jester-minute.mp3');
  audio.loop = true;
  audio.preload = 'none';
  const key = 'card-sharks-volume';
  let volume = 0.3;
  try { const saved = parseFloat(localStorage.getItem(key)); if (saved >= 0 && saved <= 1) volume = saved; } catch {}
  audio.volume = volume;

  const button = h('button', { type: 'button', 'aria-pressed': 'false' }, 'Play music');
  const slider = h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(Math.round(volume * 100)),
    'aria-label': 'Music volume', title: 'Volume' });
  const sliderBox = h('label', { class: 'volume', hidden: true }, slider);
  box.append(button, sliderBox);

  const show = () => {
    const playing = !audio.paused;
    button.textContent = playing ? 'Stop music' : 'Play music';
    button.setAttribute('aria-pressed', String(playing));
    sliderBox.hidden = !playing;
  };
  audio.addEventListener('play', show);
  audio.addEventListener('pause', show);
  button.addEventListener('click', () => { if (audio.paused) audio.play().catch(show); else audio.pause(); });
  slider.addEventListener('input', () => {
    audio.volume = slider.value / 100;
    slider.style.setProperty('--level', slider.value + '%');
    try { localStorage.setItem(key, String(audio.volume)); } catch {}
  });
  slider.style.setProperty('--level', slider.value + '%');
}

// "Sheet checked at …" line with a Refresh button. Returns the element to place.
function statusLine(refresh) {
  const text = h('span');
  const button = h('button', { type: 'button', onclick: () => refresh() }, 'Refresh');
  const line = h('div', { class: 'status' }, text, button);
  line.update = status => {
    text.replaceChildren();
    line.hidden = Boolean(status.demo);
    if (status.error) {
      text.append(h('span', { class: 'error' }, 'Couldn\'t load the latest deal: ' + status.error + ' '),
        status.at ? 'Showing the copy from ' + new Date(status.at).toLocaleString() + '.' : '');
    } else if (status.at) {
      text.append('Sheet checked at ' + new Date(status.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) +
        ' · Refreshes every ' + (EVENT.refreshSeconds === 60 ? 'minute' : EVENT.refreshSeconds + ' seconds') + (status.stale ? ' · Updating…' : ''));
    }
  };
  return line;
}
// The sample-game notice shown while no sheet is connected.
function demoNote(state) {
  if (!state?.demo) return '';
  return h('p', { class: 'demo-banner' }, 'This is a sample game. It shows how the site works until the event sheet is connected. ',
    h('a', { href: '?demo=start' + location.hash }, 'Empty table'), ' · ',
    h('a', { href: '?' + location.hash }, 'Mid-event'), ' · ',
    h('a', { href: '?demo=final' + location.hash }, 'Every drop in'));
}
