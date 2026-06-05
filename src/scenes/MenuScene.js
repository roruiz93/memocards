import { MODES } from '../utils/CardData.js';

const DIFF = {
  easy:   { label: 'Fácil',   stars: '⭐',     desc: '16 cartas · 4×4', time: '60s',  color: '#27ae60' },
  medium: { label: 'Medio',   stars: '⭐⭐',   desc: '24 cartas · 4×6', time: '90s',  color: '#e67e22' },
  hard:   { label: 'Difícil', stars: '⭐⭐⭐', desc: '42 cartas · 6×7', time: '150s', color: '#e74c3c' },
};

export class MenuScene {
  constructor(el, registry, navigate) {
    this.el           = el;
    this.registry     = registry;
    this.navigate     = navigate;
    this.selectedMode = MODES.COLORS;
    this.selectedDiff = 'easy';
    this._listeners   = [];
  }

  create() {
    const { billing, coins, admob } = this.registry;
    if (!billing.noAds) admob.loadBanner();

    this.el.innerHTML = `
      <div class="scene" style="overflow-y:auto">

        <!-- Top bar -->
        <div class="top-bar">
          <span class="top-bar__title">🃏&nbsp; MEMOCARDS</span>
          <span class="top-bar__coins" id="m-coins">🪙 ${coins.coins}</span>
        </div>

        <!-- Scrollable body -->
        <div class="menu__body">

          <h1 class="menu__title">Juego de Memoria</h1>
          <p  class="menu__subtitle">Encontrá los pares antes de que acabe el tiempo</p>

          <!-- Modo -->
          <p class="section-label">MODO DE JUEGO</p>
          <div class="mode-btns">
            <button class="mode-btn selected" data-mode="${MODES.COLORS}">
              <span class="mode-btn__emoji">🎨</span>
              <span class="mode-btn__label">Colores</span>
            </button>
            <button class="mode-btn" data-mode="${MODES.SPANISH}">
              <span class="mode-btn__emoji">🃏</span>
              <span class="mode-btn__label">Españolas</span>
            </button>
          </div>

          <!-- Dificultad -->
          <p class="section-label">DIFICULTAD</p>
          <div class="diff-btns">
            ${Object.entries(DIFF).map(([key, d]) => `
              <button class="diff-btn ${key === 'easy' ? 'selected-easy' : ''}" data-diff="${key}">
                <span class="diff-btn__stars">${d.stars}</span>
                <span class="diff-btn__label">${d.label}</span>
              </button>`).join('')}
          </div>

          <!-- Info -->
          <div>
            <div class="info-row">
              <span id="m-info-desc">16 cartas · 4×4 · Fácil</span>
              <span id="m-info-time">⏱ 60s</span>
            </div>
            <p class="info-row__best" id="m-best" style="margin-top:.5em">🏆 Récord: —</p>
          </div>

          <!-- Jugar -->
          <button class="play-btn" id="m-play">▶&nbsp;&nbsp; JUGAR</button>

          <!-- Premium -->
          ${billing.isPremium
            ? `<div style="text-align:center;padding:1rem 0">
                 <p style="color:var(--gold);font-weight:bold;font-size:clamp(14px,4vw,20px)">💎 PREMIUM ACTIVO</p>
                 <p style="color:#aaa;font-size:clamp(11px,3vw,14px);margin-top:.3rem">Sin anuncios · Power-ups gratis · +10s</p>
               </div>`
            : `<button class="premium-btn" id="m-prem">💎&nbsp; PREMIUM &nbsp;·&nbsp; $1 / mes</button>`
          }

          <p class="version">v1.0.0</p>
        </div>
      </div>`;

    this._refreshInfo();
    this._bindEvents();
  }

  _bindEvents() {
    const add = (sel, ev, fn) => {
      const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
      if (!el) return;
      el.addEventListener(ev, fn);
      this._listeners.push({ el, ev, fn });
    };

    // Mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
      add(btn, 'click', () => {
        this.selectedMode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach(b =>
          b.classList.toggle('selected', b === btn));
        this._refreshInfo();
      });
    });

    // Diff buttons
    document.querySelectorAll('.diff-btn').forEach(btn => {
      add(btn, 'click', () => {
        this.selectedDiff = btn.dataset.diff;
        document.querySelectorAll('.diff-btn').forEach(b => {
          b.className = 'diff-btn' + (b === btn ? ` selected-${b.dataset.diff}` : '');
        });
        this._refreshInfo();
      });
    });

    // Play
    add('#m-play', 'click', () => {
      this.registry.admob.hideBanner();
      this.navigate('GameScene', { mode: this.selectedMode, difficulty: this.selectedDiff });
    });

    // Premium — show benefits modal first
    add('#m-prem', 'click', () => this._showPremiumModal());
  }

  _refreshInfo() {
    const cfg  = DIFF[this.selectedDiff];
    const key  = `memocards_best_${this.selectedDiff}_${this.selectedMode}`;
    const best = parseInt(localStorage.getItem(key) || '0', 10);

    const desc = document.getElementById('m-info-desc');
    const time = document.getElementById('m-info-time');
    const bst  = document.getElementById('m-best');
    if (desc) desc.textContent = `${cfg.desc}  ·  ${cfg.label}`;
    if (time) time.textContent = `⏱ ${cfg.time}`;
    if (bst)  bst.textContent  = `🏆 Récord: ${best > 0 ? best : '—'}`;
  }

  _showPremiumModal() {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.id = 'prem-overlay';
    ov.innerHTML = `
      <div class="modal" style="max-width:310px">
        <p class="modal__title" style="color:var(--gold)">💎 PREMIUM</p>
        <p class="modal__sub" style="color:#e0c96c;font-size:clamp(15px,4.5vw,22px);font-weight:bold;margin:.2rem 0 1rem">$1 / mes</p>
        <ul style="list-style:none;padding:0;margin:0 0 1.2rem;text-align:left;display:flex;flex-direction:column;gap:.5rem">
          <li style="color:#fff;font-size:clamp(13px,3.8vw,16px)">🚫&nbsp; Sin anuncios</li>
          <li style="color:#fff;font-size:clamp(13px,3.8vw,16px)">⏱&nbsp; +10 segundos por partida</li>
          <li style="color:#fff;font-size:clamp(13px,3.8vw,16px)">⚡&nbsp; Power-ups gratis</li>
          <li style="color:#fff;font-size:clamp(13px,3.8vw,16px)">🏆&nbsp; Puntaje ×1.2</li>
        </ul>
        <div class="modal__btns" style="flex-direction:column;gap:.5rem">
          <button class="modal__btn modal__btn--purple" id="pm-confirm">💎 Suscribirse ahora</button>
          <button class="modal__btn modal__btn--gray"   id="pm-cancel">Cancelar</button>
        </div>
      </div>`;
    document.querySelector('.scene').appendChild(ov);

    document.getElementById('pm-confirm').addEventListener('click', async () => {
      ov.remove();
      const ok = await this.registry.billing.subscribe();
      if (ok) {
        const btn = document.getElementById('m-prem');
        if (btn) btn.replaceWith(Object.assign(document.createElement('div'), {
          innerHTML: `<p style="text-align:center;color:var(--gold);font-weight:bold;font-size:clamp(14px,4vw,20px)">💎 PREMIUM ACTIVO</p>
                      <p style="text-align:center;color:#aaa;font-size:clamp(11px,3vw,14px);margin-top:.3rem">Sin anuncios · Power-ups gratis · +10s</p>`
        }));
      }
    });
    document.getElementById('pm-cancel').addEventListener('click', () => ov.remove());
  }

  destroy() {
    this._listeners.forEach(({ el, ev, fn }) => el.removeEventListener(ev, fn));
  }
}
