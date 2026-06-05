export class Card {
  constructor(data) {
    this.data_ref       = data;
    this.isFlipped      = false;
    this.isMatched      = false;
    this._el            = null;
    this._onClick       = null;
    this._timers        = [];
    this._clickListener = null;
  }

  // Returns the DOM element for this card
  createElement() {
    const el = document.createElement('div');
    el.className = 'card';

    // Back face
    const back = document.createElement('div');
    back.className = 'card__inner';
    back.innerHTML = `
      <div class="card__back">
        <img src="/pictures/templates/carta-reverso.png" alt="" draggable="false"
             onerror="this.style.display='none';this.parentNode.textContent='🃏'">
      </div>
      <div class="card__front">${this._buildFront()}</div>`;

    el.appendChild(back);
    this._el = el;

    this._clickListener = () => {
      if (!this.isFlipped && !this.isMatched) this._onClick?.();
    };
    el.addEventListener('click', this._clickListener);

    return el;
  }

  _buildFront() {
    const d = this.data_ref;
    const hue = this._hue(d.color);

    if (d.suit) {
      // Spanish card: gradient template + suit as watermark + number centered
      return `
        <img src="/pictures/templates/carta-rojo.png" alt="" draggable="false"
             style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
                    filter:hue-rotate(${hue}deg) saturate(1.4)">
        <img src="/pictures/palos/${d.suit}.png" alt="" draggable="false"
             style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
                    width:115%;height:115%;object-fit:contain;
                    opacity:0.28;z-index:1">
        <img src="/pictures/rangos/${d.num}.png" alt="${d.num}" draggable="false"
             style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
                    width:60%;height:auto;object-fit:contain;z-index:2;
                    filter:hue-rotate(${hue}deg) saturate(3) brightness(0.45) contrast(2)">`;
    }

    // Color card: use template gradient with hue-rotate tint + label
    return `
      <img src="/pictures/templates/carta-rojo.png" alt="" draggable="false"
           style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
                  filter:hue-rotate(${hue}deg) saturate(1.3)">
      <span style="position:relative;z-index:1;font-size:clamp(11px,3.8vw,16px);
                   font-weight:bold;color:#fff;text-shadow:0 1px 6px #0009;
                   text-align:center;padding:4px;word-break:break-word">
        ${d.label}
      </span>`;
  }

  // Approximate hue rotation from hex color
  _hue(hex) {
    const r = parseInt(hex.slice(1,3),16)/255;
    const g = parseInt(hex.slice(3,5),16)/255;
    const b = parseInt(hex.slice(5,7),16)/255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    if (max === min) return 0;
    let h = max === r ? (g-b)/(max-min) : max === g ? 2+(b-r)/(max-min) : 4+(r-g)/(max-min);
    return Math.round((h * 60 + 360) % 360);
  }

  on(event, cb) {
    if (event === 'pointerdown') this._onClick = cb;
    return this;
  }

  flip(onComplete) {
    if (this.isMatched || this.isFlipped) return;
    this.isFlipped = true;
    this._el.classList.add('flipped');
    const t = setTimeout(() => onComplete?.(), 360);
    this._timers.push(t);
  }

  flipBack() {
    if (!this.isFlipped || this.isMatched) return;
    this.isFlipped = false;
    this._el.classList.remove('flipped');
  }

  matchAnimation() {
    this.isMatched = true;
    this._el.classList.add('matched');
    this._el.style.pointerEvents = 'none';
    this._el.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.12)' },
      { transform: 'scale(1)', opacity: '0.55' },
    ], { duration: 400, fill: 'forwards' });
  }

  wrongAnimation() {
    this._el.classList.add('wrong');
    const t = setTimeout(() => this._el?.classList.remove('wrong'), 450);
    this._timers.push(t);
  }

  reveal(duration = 1500) {
    if (this.isMatched || this.isFlipped) return;
    this._el.classList.add('flipped');
    const t = setTimeout(() => {
      if (!this.isFlipped && !this.isMatched) this._el?.classList.remove('flipped');
    }, duration);
    this._timers.push(t);
  }

  destroy() {
    this._timers.forEach(clearTimeout);
    this._el?.removeEventListener('click', this._clickListener);
    this._el?.remove();
    this._el = null;
    this._clickListener = null;
  }
}
