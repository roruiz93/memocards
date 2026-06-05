export class BootScene {
  constructor(el, registry, navigate) {
    this.el       = el;
    this.navigate = navigate;
    this._timers  = [];
  }

  create() {
    this.el.innerHTML = `
      <div class="scene boot">
        <img src="/pictures/logo-memocards.png" alt="Memocards" class="boot__logo"
             onerror="this.style.display='none';this.nextElementSibling.style.display='block'">
        <span class="boot__icon" style="display:none">🃏</span>
        <p class="boot__text" id="boot-txt">Cargando...</p>
      </div>`;

    this._timers.push(
      setTimeout(() => {
        const txt = document.getElementById('boot-txt');
        if (txt) txt.textContent = '¡Listo!';
        this._timers.push(
          setTimeout(() => this.navigate('MenuScene'), 350)
        );
      }, 900)
    );
  }

  destroy() {
    this._timers.forEach(clearTimeout);
  }
}
