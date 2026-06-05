export class GameOverScene {
  constructor(el, registry, navigate) {
    this.el       = el;
    this.registry = registry;
    this.navigate = navigate;
  }

  create({ score = 0, best = 0, coins = 0, mode = 'colors', difficulty = 'easy' } = {}) {
    const { billing, coins: coinMgr } = this.registry;
    const isNewBest = score >= best && score > 0;
    const diffLabel = { easy: '⭐ Fácil', medium: '⭐⭐ Medio', hard: '⭐⭐⭐ Difícil' }[difficulty];
    const diffColor = { easy: '#27ae60', medium: '#e67e22', hard: '#e74c3c' }[difficulty];
    const title     = isNewBest ? '🏆 ¡NUEVO RÉCORD!' : '⏱ TIEMPO AGOTADO';
    const titleColor = isNewBest ? 'var(--gold)' : '#fff';

    this.el.innerHTML = `
      <div class="scene gameover">
        <div class="gameover__panel">
          <p class="gameover__diff" style="color:${diffColor}">${diffLabel}</p>
          <p class="gameover__title" style="color:${titleColor}">${title}</p>
          <p class="gameover__score" id="go-score">0</p>
          <p class="gameover__label">puntos</p>
          <p class="gameover__best">🏆 Mejor: ${best}</p>
          <p class="gameover__coins">🪙 +${coins} monedas ganadas</p>
          <p class="gameover__total">Total: 🪙 ${coinMgr.coins}</p>
          ${billing.isPremium ? '<p class="gameover__premium">💎 Bonus Premium ×1.2 aplicado</p>' : ''}
          <div class="gameover__btns">
            <button class="modal__btn modal__btn--purple" id="go-play">🔄 Jugar</button>
            <button class="modal__btn modal__btn--gray"   id="go-menu">🏠 Menú</button>
          </div>
        </div>
      </div>`;

    // Animate score counter
    const scoreEl = document.getElementById('go-score');
    const duration = 900, start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = t < 1 ? 1 - Math.pow(1 - t, 3) : 1;
      scoreEl.textContent = Math.floor(ease * score);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    if (isNewBest) this._confetti();

    document.getElementById('go-play').addEventListener('click', () =>
      this.navigate('GameScene', { mode, difficulty }));
    document.getElementById('go-menu').addEventListener('click', () =>
      this.navigate('MenuScene'));
  }

  _confetti() {
    const colors = ['#ff6b6b','#ffd700','#6bcb77','#4d96ff','#ff922b'];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement('div');
      el.style.cssText = `
        position:fixed; width:8px; height:8px; border-radius:2px;
        background:${colors[i % colors.length]};
        left:${Math.random()*100}vw; top:-10px;
        pointer-events:none; z-index:999;
        animation: confettiFall ${1.4 + Math.random()*.8}s ${Math.random()*.8}s ease-in forwards;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }
    if (!document.getElementById('confetti-style')) {
      const s = document.createElement('style');
      s.id = 'confetti-style';
      s.textContent = `@keyframes confettiFall {
        to { transform: translateY(110vh) rotate(${Math.random()*540}deg); opacity:0; }
      }`;
      document.head.appendChild(s);
    }
  }

  destroy() {}
}
