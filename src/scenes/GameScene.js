import { buildDeck } from '../utils/CardData.js';
import { Card }      from '../objects/Card.js';

const CFG = {
  easy:   { pairs: 8,  cols: 4, rows: 4, time: 60,  label: 'Fácil'   },
  medium: { pairs: 12, cols: 4, rows: 6, time: 90,  label: 'Medio'   },
  hard:   { pairs: 21, cols: 6, rows: 7, time: 150, label: 'Difícil' },
};
const PU_COST = { time: 5, reveal: 8, hint: 6, shield: 7 };
const DIFF_COLOR = { easy: '#27ae60', medium: '#e67e22', hard: '#e74c3c' };

export class GameScene {
  constructor(el, registry, navigate) {
    this.el       = el;
    this.registry = registry;
    this.navigate = navigate;
    this._listeners = [];
    this._timers    = [];
    this._interval  = null;
    this.cards      = [];
    this.flipped    = [];
    this.canFlip    = true;
    this.gameActive = false;
    this.score      = 0;
    this.combo      = 1;
    this.comboCount = 0;
    this.comboShield = false;
    this.matched    = 0;
  }

  create({ mode = 'colors', difficulty = 'easy' } = {}) {
    this.gameMode   = mode;
    this.difficulty = difficulty;
    this._cfg       = CFG[difficulty] || CFG.easy;

    const saved = this._loadSaved();
    if (saved && saved.mode === mode && saved.difficulty === difficulty) {
      this._showResumePrompt(saved);
    } else {
      this._initGame();
    }
  }

  _showResumePrompt(saved) {
    const diffColor = DIFF_COLOR[this.difficulty];
    this.el.innerHTML = `
      <div class="scene" style="display:flex;align-items:center;justify-content:center;background:var(--bg)">
        <div class="modal" style="position:relative;max-width:300px">
          <p class="modal__title">⏸ Partida guardada</p>
          <p class="modal__sub" style="color:${diffColor}">
            Puntos: ${saved.score} &nbsp;·&nbsp; ⏱ ${saved.timeLeft}s<br>
            Pares: ${saved.matched} / ${this._cfg.pairs}
          </p>
          <div class="modal__btns" style="flex-direction:column;gap:.6rem">
            <button class="modal__btn modal__btn--green" id="rp-resume">▶&nbsp; Continuar partida</button>
            <button class="modal__btn modal__btn--red"   id="rp-new">🔄&nbsp; Nueva partida</button>
            <button class="modal__btn modal__btn--gray"  id="rp-menu">🏠&nbsp; Menú</button>
          </div>
        </div>
      </div>`;
    document.getElementById('rp-resume').addEventListener('click', () => this._initGame(saved));
    document.getElementById('rp-new').addEventListener('click',    () => { this._clearSaved(); this._initGame(); });
    document.getElementById('rp-menu').addEventListener('click',   () => this.navigate('MenuScene'));
  }

  _initGame(saved = null) {
    this.timeLeft    = saved ? saved.timeLeft    : (this._cfg.time + this.registry.billing.extraTime);
    this.score       = saved ? saved.score       : 0;
    this.matched     = saved ? saved.matched     : 0;
    this.combo       = saved ? saved.combo       : 1;
    this.comboCount  = saved ? saved.comboCount  : 0;
    this.comboShield = saved ? saved.comboShield : false;

    const { billing, admob } = this.registry;
    const { difficulty, gameMode: mode } = this;
    admob.loadRewarded();

    this.el.innerHTML = `
      <div class="scene" id="g-scene">

        <!-- HUD -->
        <div class="game-hud">
          <button class="hud-back" id="g-back">←</button>
          <div class="hud-left">
            <span class="hud-score" id="g-score">Puntos: ${this.score}</span>
            <span class="hud-pairs" id="g-pairs">🃏 ${this.matched} / ${this._cfg.pairs}</span>
          </div>
          <div class="hud-center">
            <span class="hud-timer" id="g-timer">⏱ ${this.timeLeft}</span>
            <span class="hud-mode" style="color:${DIFF_COLOR[difficulty]}">
              ${mode === 'colors' ? '🎨' : '🃏'} ${this._cfg.label}
              &nbsp;<span id="g-combo" style="color:#fff">x${this.combo}</span>
            </span>
          </div>
          <div class="hud-right">
            <span class="hud-coins" id="g-coins">🪙 ${this.registry.coins.coins}</span>
            <button class="hud-pause" id="g-pause">⏸</button>
          </div>
        </div>
        <div class="hud-progress"><div class="hud-progress__bar" id="g-bar" style="width:${(this.matched/this._cfg.pairs)*100}%"></div></div>

        <!-- Card grid -->
        <div class="game-grid-wrap">
          <div class="game-grid" id="g-grid"></div>
        </div>

        <!-- Ad slot -->
        ${billing.noAds
          ? `<div class="ad-slot" style="justify-content:center">
               <span style="color:var(--gold);font-size:clamp(11px,3vw,14px);font-weight:bold">💎 PREMIUM · Sin anuncios</span>
             </div>`
          : `<div class="ad-slot"><div class="ad-mock">
               <span class="ad-mock__icon">🎮</span>
               <div class="ad-mock__text">
                 <div class="ad-mock__title">¡Descarga el juego del año!</div>
                 <div class="ad-mock__sub">Juega gratis ahora mismo</div>
               </div>
               <button class="ad-mock__cta">JUGAR</button>
             </div></div>`}

        <!-- Power-ups -->
        <div class="powerups" id="g-pus">
          ${[
            { key:'time',   emoji:'⏱', label:'+5s',     cost: PU_COST.time   },
            { key:'reveal', emoji:'👁', label:'Revelar', cost: PU_COST.reveal },
            { key:'hint',   emoji:'💡', label:'Pista',   cost: PU_COST.hint   },
            { key:'shield', emoji:'🛡', label:'Escudo',  cost: PU_COST.shield },
          ].map(p => `
            <button class="pu-btn" data-pu="${p.key}">
              <span class="pu-btn__emoji">${p.emoji}</span>
              <span class="pu-btn__label">${p.label}</span>
              <span class="pu-btn__cost">🪙${p.cost}</span>
            </button>`).join('')}
        </div>
      </div>`;

    this._buildGrid(saved ? saved.deck : null);
    this._bindEvents();
    this._refreshPU();
    this.gameActive = true;
    this._interval = setInterval(() => this._tick(), 1000);
  }

  // ── Grid ──────────────────────────────────────────────────────────────────
  _buildGrid(savedDeck = null) {
    const { pairs, cols } = this._cfg;
    const deck = savedDeck || buildDeck(this.gameMode, pairs);
    const grid = document.getElementById('g-grid');
    const rows = Math.ceil(deck.length / cols);

    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    grid.style.gridTemplateRows    = `repeat(${rows}, 1fr)`;

    this.cards = deck.map(data => {
      const card = new Card(data);
      const el   = card.createElement();
      grid.appendChild(el);
      card.on('pointerdown', () => this._onCardTap(card));
      if (data.matched) {
        card.isMatched = true;
        card._el.classList.add('matched');
        card._el.style.pointerEvents = 'none';
      }
      return card;
    });

    // Reveal matched/flipped cards after first paint so CSS transition doesn't interfere
    if (savedDeck) {
      requestAnimationFrame(() => {
        deck.forEach((data, i) => {
          if (!data.matched && !data.flipped) return;
          const inner = this.cards[i]?._el?.querySelector('.card__inner');
          if (inner) { inner.style.transition = 'none'; inner.style.transform = 'rotateY(180deg)'; }
          if (data.flipped && !data.matched) this.cards[i].isFlipped = true;
        });
      });
    }
  }

  // ── Save / restore ────────────────────────────────────────────────────────
  _saveGame() {
    const state = {
      mode:        this.gameMode,
      difficulty:  this.difficulty,
      timeLeft:    this.timeLeft,
      score:       this.score,
      matched:     this.matched,
      combo:       this.combo,
      comboCount:  this.comboCount,
      comboShield: this.comboShield,
      deck:        this.cards.map(c => ({ ...c.data_ref, matched: c.isMatched, flipped: c.isFlipped && !c.isMatched })),
    };
    localStorage.setItem('memocards_saved_game', JSON.stringify(state));
  }

  _loadSaved() {
    try { return JSON.parse(localStorage.getItem('memocards_saved_game')); } catch { return null; }
  }

  _clearSaved() {
    localStorage.removeItem('memocards_saved_game');
  }

  // Show interstitial every 3 sessions
  _shouldShowInterstitial() {
    const key = 'memocards_session_count';
    const count = parseInt(localStorage.getItem(key) || '0', 10) + 1;
    localStorage.setItem(key, String(count));
    return count % 3 === 0;
  }

  // ── Events ────────────────────────────────────────────────────────────────
  _bindEvents() {
    const add = (id, ev, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(ev, fn);
      this._listeners.push({ el, ev, fn });
    };
    add('g-back',  'click', () => this._confirmBack());
    add('g-pause', 'click', () => this._showPause());
    document.querySelectorAll('.pu-btn').forEach(btn => {
      btn.addEventListener('click', () => this._usePowerUp(btn.dataset.pu));
      this._listeners.push({ el: btn, ev: 'click', fn: () => this._usePowerUp(btn.dataset.pu) });
    });
  }

  // ── Timer ─────────────────────────────────────────────────────────────────
  _tick() {
    if (!this.gameActive) return;
    this.timeLeft--;
    this._updateHUD();
    if (this.timeLeft <= 0) { this.timeLeft = 0; this._onGameOver(); }
  }

  // ── HUD ───────────────────────────────────────────────────────────────────
  _updateHUD() {
    const s = document.getElementById('g-score');
    const p = document.getElementById('g-pairs');
    const t = document.getElementById('g-timer');
    const c = document.getElementById('g-combo');
    const b = document.getElementById('g-bar');
    if (s) s.textContent = `Puntos: ${this.score}`;
    if (p) p.textContent = `🃏 ${this.matched} / ${this._cfg.pairs}`;
    if (t) {
      t.textContent = `⏱ ${this.timeLeft}`;
      t.className = 'hud-timer' + (this.timeLeft <= 10 ? ' danger' : this.timeLeft <= 20 ? ' warn' : '');
    }
    const comboColors = ['#fff','#2ecc71','#f39c12','#e74c3c','#9b59b6'];
    if (c) { c.textContent = `x${this.combo}`; c.style.color = comboColors[Math.min(this.combo-1,4)]; }
    if (b) {
      const pct = (this.matched / this._cfg.pairs) * 100;
      b.style.width = pct + '%';
      b.style.background = pct < 50 ? '#8e44ad' : pct < 80 ? '#2ecc71' : '#ffd700';
    }
  }

  // ── Card tap ──────────────────────────────────────────────────────────────
  _onCardTap(card) {
    if (!this.gameActive || !this.canFlip) return;
    if (card.isFlipped || card.isMatched)  return;
    if (this.flipped.length >= 2)          return;

    card.flip(() => {
      this.flipped.push(card);
      if (this.flipped.length === 2) {
        this.canFlip = false;
        this._timers.push(setTimeout(() => this._checkMatch(), 600));
      }
    });
  }

  _checkMatch() {
    const [a, b] = this.flipped;
    this.flipped = [];
    if (a.data_ref.id === b.data_ref.id) {
      this.comboCount++;
      this.combo = Math.min(4, Math.ceil(this.comboCount / 2));
      this.matched++;
      const timeBonus = Math.max(0, Math.floor(this.timeLeft / 10));
      const earned    = Math.floor((10 + timeBonus) * this.combo * this.registry.billing.scoreMultiplier);
      this.score += earned;
      a.matchAnimation(); b.matchAnimation();
      this._float(`+${earned}  x${this.combo}`, '#2ecc71');
      this._updateHUD();
      if (this.matched === this._cfg.pairs) {
        this._timers.push(setTimeout(() => this._onWin(), 500));
        return;
      }
    } else {
      a.wrongAnimation(); b.wrongAnimation();
      this._timers.push(setTimeout(() => { a.flipBack(); b.flipBack(); }, 700));
      if (this.comboShield) {
        this.comboShield = false;
        this._float('🛡 Escudo activado!', '#e74c3c');
      } else {
        this.comboCount = 0; this.combo = 1;
        this._float('✗ Fallo', '#e74c3c');
        this._updateHUD();
      }
    }
    this.canFlip = true;
    this._refreshPU();
  }

  // ── Power-ups ──────────────────────────────────────────────────────────────
  _refreshPU() {
    const { billing, coins } = this.registry;
    document.querySelectorAll('.pu-btn').forEach(btn => {
      const cost = PU_COST[btn.dataset.pu];
      const ok   = billing.freePowerUps || coins.canAfford(cost);
      btn.classList.toggle('disabled', !ok);
    });
  }

  async _usePowerUp(key) {
    if (!this.gameActive) return;
    const cost = PU_COST[key];
    const { billing, coins, admob } = this.registry;
    if (!billing.freePowerUps && !coins.canAfford(cost)) {
      this._rewardedOffer(key); return;
    }
    if (!billing.freePowerUps) coins.spend(cost);
    this._applyPU(key);
    this._refreshPU();
  }

  _applyPU(key) {
    switch (key) {
      case 'time':
        this.timeLeft += 5;
        this._float('+5 segundos!', '#2ecc71');
        break;
      case 'reveal':
        this.cards.forEach(c => !c.isMatched && c.reveal(1800));
        this._float('👁 Cartas reveladas!', '#3498db');
        break;
      case 'hint': {
        const unmatched = this.cards.filter(c => !c.isMatched && !c.isFlipped);
        const map = {};
        for (const c of unmatched) {
          if (map[c.data_ref.id]) { map[c.data_ref.id].reveal(2000); c.reveal(2000); break; }
          map[c.data_ref.id] = c;
        }
        this._float('💡 Pista activada!', '#f39c12');
        break;
      }
      case 'shield':
        this.comboShield = true;
        this._float('🛡 Combo protegido!', '#e74c3c');
        break;
    }
    const el = document.getElementById('g-coins');
    if (el) el.textContent = `🪙 ${this.registry.coins.coins}`;
  }

  // ── Modals ────────────────────────────────────────────────────────────────
  _showPause() {
    if (!this.gameActive) return;
    this.gameActive = false;
    clearInterval(this._interval);
    this._modal({
      title: '⏸  PAUSA',
      btns: [
        { label: '▶  Continuar',    cls: 'modal__btn--green', id: 'pm-resume' },
        { label: '←  Volver al menú', cls: 'modal__btn--red',   id: 'pm-menu'   },
      ],
      onMount: () => {
        document.getElementById('pm-resume')?.addEventListener('click', () => {
          this._closeModal();
          this.gameActive = true;
          this._interval = setInterval(() => this._tick(), 1000);
        });
        document.getElementById('pm-menu')?.addEventListener('click', () => {
          this.navigate('MenuScene');
        });
      },
    });
  }

  _confirmBack() {
    if (!this.gameActive) return;
    this.gameActive = false;
    clearInterval(this._interval);
    this._modal({
      title: '¿Salir?',
      sub:   'Se perderá el progreso actual',
      btns: [
        { label: '✓  Salir',         cls: 'modal__btn--red',   id: 'cb-yes' },
        { label: '← Seguir jugando', cls: 'modal__btn--green', id: 'cb-no'  },
      ],
      onMount: () => {
        document.getElementById('cb-yes')?.addEventListener('click', () => { this._saveGame(); this.navigate('MenuScene'); });
        document.getElementById('cb-no')?.addEventListener('click',  () => {
          this._closeModal();
          this.gameActive = true;
          this._interval = setInterval(() => this._tick(), 1000);
        });
      },
    });
  }

  _rewardedOffer(key) {
    this._modal({
      title: '📢 Ver anuncio y usar',
      sub:   'power-up gratis',
      btns: [
        { label: '▶ Ver Ad',    cls: 'modal__btn--purple', id: 'rw-watch'  },
        { label: '✕ Cancelar', cls: 'modal__btn--gray',   id: 'rw-cancel' },
      ],
      onMount: () => {
        document.getElementById('rw-watch')?.addEventListener('click', async () => {
          this._closeModal();
          const res = await this.registry.admob.showRewarded();
          if (res?.rewarded) { this._applyPU(key); this.registry.admob.loadRewarded(); }
        });
        document.getElementById('rw-cancel')?.addEventListener('click', () => this._closeModal());
      },
    });
  }

  _modal({ title, sub = '', btns = [], onMount }) {
    this._closeModal();
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'g-overlay';
    ov.innerHTML = `
      <div class="modal">
        <p class="modal__title">${title}</p>
        ${sub ? `<p class="modal__sub">${sub}</p>` : ''}
        <div class="modal__btns">
          ${btns.map(b => `<button class="modal__btn ${b.cls}" id="${b.id}">${b.label}</button>`).join('')}
        </div>
      </div>`;
    document.getElementById('g-scene')?.appendChild(ov);
    onMount?.();
  }

  _closeModal() {
    document.getElementById('g-overlay')?.remove();
  }

  // ── Win / Game over ───────────────────────────────────────────────────────
  _onWin() {
    if (!this.gameActive) return;
    this.gameActive = false;
    clearInterval(this._interval);
    const bonus = this.timeLeft * 2;
    this.score += bonus;
    this._float(`🎉 ¡Completado! +${bonus} bonus`, '#ffd700');
    this._timers.push(setTimeout(() => this._endGame(), 1200));
  }

  _onGameOver() {
    if (!this.gameActive) return;
    this.gameActive = false;
    clearInterval(this._interval);
    this._endGame();
  }

  async _endGame() {
    this._clearSaved();
    const { coins, billing, admob } = this.registry;
    const earned  = Math.floor(this.score / 10);
    coins.add(earned);
    const key  = `memocards_best_${this.difficulty}_${this.gameMode}`;
    const best = parseInt(localStorage.getItem(key) || '0', 10);
    if (this.score > best) localStorage.setItem(key, String(this.score));
    if (!billing.noAds && this._shouldShowInterstitial()) { await admob.showInterstitial(); admob.loadInterstitial(); }
    this.navigate('GameOverScene', {
      score: this.score, best: Math.max(best, this.score),
      coins: earned, mode: this.gameMode, difficulty: this.difficulty,
    });
  }

  // ── Float text ────────────────────────────────────────────────────────────
  _float(msg, color = '#fff') {
    const el = document.createElement('div');
    el.className = 'float-txt';
    el.textContent = msg;
    el.style.color = color;
    el.style.left  = '50%';
    el.style.top   = '35%';
    el.style.transform = 'translateX(-50%)';
    document.getElementById('g-scene')?.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  // ── Cleanup ───────────────────────────────────────────────────────────────
  destroy() {
    clearInterval(this._interval);
    this._timers.forEach(clearTimeout);
    this._listeners.forEach(({ el, ev, fn }) => el.removeEventListener(ev, fn));
    this.cards.forEach(c => c.destroy());
  }
}
