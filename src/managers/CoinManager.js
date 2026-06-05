/**
 * CoinManager — monedas persistentes ganadas por partida.
 */
export class CoinManager {
  constructor() {
    this.coins = parseInt(localStorage.getItem('memocards_coins') || '0', 10);
  }

  add(amount) {
    this.coins += amount;
    this._save();
  }

  spend(amount) {
    if (this.coins < amount) return false;
    this.coins -= amount;
    this._save();
    return true;
  }

  canAfford(amount) { return this.coins >= amount; }

  _save() {
    localStorage.setItem('memocards_coins', String(this.coins));
  }

  // Monedas ganadas al final de partida según score
  static coinsForScore(score) {
    return Math.floor(score / 10);
  }
}
