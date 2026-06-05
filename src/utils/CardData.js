/**
 * CardData — definiciones de cartas por modo.
 *
 * Colores:   21 colores sólidos (carta en blanco + tinte por código)
 * Españolas: 21 combinaciones palo×número  (imagen compuesta en GameScene)
 */

export const MODES = {
  COLORS:  'colors',
  SPANISH: 'spanish',
};

// ── 21 colores ──────────────────────────────────────────────────────────────
const COLORS = [
  { id: 'rojo',        label: 'Rojo',        color: '#e74c3c' },
  { id: 'azul',        label: 'Azul',        color: '#2980b9' },
  { id: 'verde',       label: 'Verde',       color: '#27ae60' },
  { id: 'amarillo',    label: 'Amarillo',    color: '#f1c40f' },
  { id: 'naranja',     label: 'Naranja',     color: '#e67e22' },
  { id: 'violeta',     label: 'Violeta',     color: '#8e44ad' },
  { id: 'rosa',        label: 'Rosa',        color: '#e91e8c' },
  { id: 'celeste',     label: 'Celeste',     color: '#00bcd4' },
  { id: 'lima',        label: 'Lima',        color: '#8bc34a' },
  { id: 'fucsia',      label: 'Fucsia',      color: '#ff4081' },
  { id: 'turquesa',    label: 'Turquesa',    color: '#1abc9c' },
  { id: 'coral',       label: 'Coral',       color: '#ff6b6b' },
  { id: 'indigo',      label: 'Índigo',      color: '#3f51b5' },
  { id: 'marron',      label: 'Marrón',      color: '#795548' },
  { id: 'salmon',      label: 'Salmón',      color: '#ff8a65' },
  { id: 'menta',       label: 'Menta',       color: '#4db6ac' },
  { id: 'dorado',      label: 'Dorado',      color: '#ffd700' },
  { id: 'plateado',    label: 'Plateado',    color: '#9e9e9e' },
  { id: 'bordo',       label: 'Bordó',       color: '#880e4f' },
  { id: 'petroleo',    label: 'Petróleo',    color: '#006064' },
  { id: 'lavanda',     label: 'Lavanda',     color: '#b39ddb' },
];

// ── 21 combinaciones palo × número (españolas) ──────────────────────────────
const SUIT_COLORS = {
  espada: '#1a3a8c',   // azul
  basto:  '#1b6b3a',   // verde
  oro:    '#b8860b',   // amarillo/dorado
  copa:   '#8b1a1a',   // rojo
};

const SUITS = ['copa', 'basto', 'espada', 'oro'];
const NUMS  = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// Genera 21 cartas: 4 palos × 9 números → primeras 21
function buildSpanish() {
  const cards = [];
  outer: for (const num of NUMS) {
    for (const suit of SUITS) {
      cards.push({
        id:    `${suit}-${num}`,
        label: `${num}`,
        suit,
        num,
        color: SUIT_COLORS[suit],
      });
      if (cards.length === 21) break outer;
    }
  }
  return cards;
}

export const CARD_SETS = {
  [MODES.COLORS]:  COLORS,
  [MODES.SPANISH]: buildSpanish(),
};

/**
 * Devuelve un array barajado de N pares.
 * @param {string} mode
 * @param {number} pairs  número de pares (máx 21)
 */
export function buildDeck(mode, pairs = 8) {
  const set  = CARD_SETS[mode] || CARD_SETS[MODES.COLORS];
  const pick = shuffle(set).slice(0, Math.min(pairs, set.length));
  const deck = [...pick, ...pick].map((card, i) => ({ ...card, uid: i }));
  return shuffle(deck);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
