'use strict';
// Playing cards and poker hands: reading card names, finding a team's best hand,
// and dealing all of a team's cards into scoring hands.

const SUITS = [
  { key: 'S', symbol: '♠', name: 'Spades', red: false },
  { key: 'H', symbol: '♥', name: 'Hearts', red: true },
  { key: 'D', symbol: '♦', name: 'Diamonds', red: true },
  { key: 'C', symbol: '♣', name: 'Clubs', red: false },
];
const suitInfo = key => SUITS.find(s => s.key === key);
// Rank 14 is the Ace. It also plays low in the 5-high straight (A 2 3 4 5).
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const RANK_LABEL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const RANK_NAME = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King', 'Ace'];
const RANK_PLURAL = ['', '', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens', 'Jacks', 'Queens', 'Kings', 'Aces'];
const rankLabel = rank => RANK_LABEL[rank] || String(rank);
// Weakest to strongest.
const HAND_TYPES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house',
  'Four of a kind', 'Straight flush', 'Five of a kind', 'Royal flush'];
const handBonus = type => EVENT.bonus[type] || 0;
const cardPoints = card => card.joker ? EVENT.jokerPoints : card.rank;

// "A♠", "10h", "QD", "T of clubs", "Joker", "Joker 2" → { id, rank, suit } or { id, joker: true }.
const SUIT_WORDS = { '♠': 'S', '♤': 'S', SPADES: 'S', SPADE: 'S', '♥': 'H', '♡': 'H', HEARTS: 'H', HEART: 'H',
  '♦': 'D', '♢': 'D', DIAMONDS: 'D', DIAMOND: 'D', '♣': 'C', '♧': 'C', CLUBS: 'C', CLUB: 'C', S: 'S', H: 'H', D: 'D', C: 'C' };
const RANK_WORDS = { A: 14, ACE: 14, K: 13, KING: 13, Q: 12, QUEEN: 12, J: 11, JACK: 11, T: 10, TEN: 10 };
function parseCard(text) {
  const t = String(text ?? '').toUpperCase().replace(/️/g, '').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const joker = /^(?:JOKER|JK)\s*(\d*)$/.exec(t);
  if (joker) return { id: 'JOKER' + (joker[1] || '1'), joker: true };
  const m = /^(10|[2-9]|[AKQJT]|ACE|KING|QUEEN|JACK|TEN)\s*(?:OF\s*)?([♠♤♥♡♦♢♣♧SHDC]|SPADES?|HEARTS?|DIAMONDS?|CLUBS?)$/.exec(t);
  if (!m) return null;
  const rank = RANK_WORDS[m[1]] || +m[1], suit = SUIT_WORDS[m[2]];
  return { id: rankLabel(rank) + suit, rank, suit };
}
const cardText = card => card.joker ? 'Joker' : rankLabel(card.rank) + suitInfo(card.suit).symbol;

// The five ranks of the straight topped by `high` (5 is the wheel: A 2 3 4 5).
const straightRanks = high => high === 5 ? [14, 2, 3, 4, 5] : [high - 4, high - 3, high - 2, high - 1, high];

// The strongest five-card hand in `cards` plus `jokers` wild cards, or null if the best is only high card.
// Returns { type, main (ranks that decide ties), cards, jokers, kickers, kickerJokers, label }.
function bestHand(cards, jokers) {
  const byRank = new Map(RANKS.map(r => [r, []]));
  const bySuit = new Map(SUITS.map(s => [s.key, []]));
  for (const c of cards) { byRank.get(c.rank).push(c); bySuit.get(c.suit).push(c); }
  for (const list of bySuit.values()) list.sort((a, b) => b.rank - a.rank);
  const count = r => byRank.get(r).length;
  const take = (r, n) => byRank.get(r).slice(0, n);
  const desc = [...RANKS].reverse();

  // Builds the hand and fills it to five cards with the lowest cards left, saving the good ones for later hands.
  const finish = (type, main, used, jk) => {
    const rest = cards.filter(c => !used.includes(c)).sort((a, b) => a.rank - b.rank);
    const room = 5 - used.length - jk;
    const kickers = rest.slice(0, room);
    return { type, main, cards: used, jokers: jk, kickers, kickerJokers: room - kickers.length, label: handLabel(type, main) };
  };

  // Straight flush (and royal flush): the highest one first, using as few jokers as possible.
  for (let high = 14; high >= 5; high--) {
    let pick = null;
    for (const s of SUITS) {
      const have = straightRanks(high).map(r => byRank.get(r).find(c => c.suit === s.key)).filter(Boolean);
      if (have.length && 5 - have.length <= jokers && (!pick || have.length > pick.length)) pick = have;
    }
    if (pick) return finish(high === 14 ? 'Royal flush' : 'Straight flush', [high], pick, 5 - pick.length);
  }
  if (jokers) for (const r of desc) {
    if (count(r) && count(r) + jokers >= 5) return finish('Five of a kind', [r], take(r, 4), 5 - Math.min(4, count(r)));
  }
  for (const r of desc) {
    if (count(r) && count(r) + jokers >= 4) { const used = take(r, 4); return finish('Four of a kind', [r], used, 4 - used.length); }
  }
  for (const a of desc) for (const b of desc) {
    if (a === b || !count(a) || !count(b)) continue;
    const need = Math.max(0, 3 - count(a)) + Math.max(0, 2 - count(b));
    if (need <= jokers) return finish('Full house', [a, b], [...take(a, 3), ...take(b, 2)], need);
  }
  // Flush: the suit with the highest cards. A joker plays as the Ace.
  let flush = null;
  for (const s of SUITS) {
    const list = bySuit.get(s.key);
    if (!list.length || list.length + jokers < 5) continue;
    const used = list.slice(0, 5), jk = 5 - used.length;
    const key = [...Array(jk).fill(14), ...used.map(c => c.rank)];
    if (!flush || compareKeys(key, flush.key) > 0) flush = { used, jk, key };
  }
  if (flush) return finish('Flush', flush.key, flush.used, flush.jk);
  // Straight: one card per rank, taken from the suit it's least needed in.
  for (let high = 14; high >= 5; high--) {
    const have = straightRanks(high).map(r => byRank.get(r).slice().sort((a, b) => bySuit.get(a.suit).length - bySuit.get(b.suit).length)[0]).filter(Boolean);
    if (have.length && 5 - have.length <= jokers) return finish('Straight', [high], have, 5 - have.length);
  }
  for (const r of desc) {
    if (count(r) && count(r) + jokers >= 3) { const used = take(r, 3); return finish('Three of a kind', [r], used, 3 - used.length); }
  }
  const pairs = desc.filter(r => count(r) >= 2);
  if (pairs.length >= 2) return finish('Two pair', pairs.slice(0, 2), [...take(pairs[0], 2), ...take(pairs[1], 2)], 0);
  if (pairs.length) return finish('Pair', [pairs[0]], take(pairs[0], 2), 0);
  if (jokers && cards.length) { const r = Math.max(...cards.map(c => c.rank)); return finish('Pair', [r], take(r, 1), 1); }
  return null;
}

function compareKeys(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0);
  return 0;
}
// Positive when hand a beats hand b. A missing hand loses to any hand.
function compareHands(a, b) {
  if (!a || !b) return (a ? 1 : 0) - (b ? 1 : 0);
  return HAND_TYPES.indexOf(a.type) - HAND_TYPES.indexOf(b.type) || compareKeys(a.main, b.main);
}

function handLabel(type, [a, b]) {
  switch (type) {
    case 'Royal flush': return 'Royal flush';
    case 'Straight flush': return 'Straight flush, ' + RANK_NAME[a] + ' high';
    case 'Five of a kind': return 'Five ' + RANK_PLURAL[a];
    case 'Four of a kind': return 'Four ' + RANK_PLURAL[a];
    case 'Full house': return 'Full house, ' + RANK_PLURAL[a] + ' over ' + RANK_PLURAL[b];
    case 'Flush': return 'Flush, ' + RANK_NAME[a] + ' high';
    case 'Straight': return 'Straight, ' + RANK_NAME[a] + ' high';
    case 'Three of a kind': return 'Three ' + RANK_PLURAL[a];
    case 'Two pair': return 'Two pair, ' + RANK_PLURAL[a] + ' and ' + RANK_PLURAL[b];
    case 'Pair': return 'Pair of ' + RANK_PLURAL[a];
    default: return type;
  }
}

// Deals a team's cards into hands: the best possible hand first, then the best from what's left,
// until fewer than five cards remain or nothing better than high card can be made.
function dealHands(cards, jokers) {
  let left = cards.slice(), wild = jokers;
  const hands = [];
  while (left.length + wild >= 5) {
    const hand = bestHand(left, wild);
    if (!hand) break;
    hand.bonus = handBonus(hand.type);
    hands.push(hand);
    const used = new Set([...hand.cards, ...hand.kickers]);
    left = left.filter(c => !used.has(c));
    wild -= hand.jokers + hand.kickerJokers;
  }
  left.sort((a, b) => b.rank - a.rank || SUITS.findIndex(s => s.key === a.suit) - SUITS.findIndex(s => s.key === b.suit));
  return { hands, left, jokersLeft: wild, bonus: hands.reduce((sum, h) => sum + h.bonus, 0) };
}
