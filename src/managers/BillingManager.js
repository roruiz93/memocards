/**
 * BillingManager — Google Play Billing via Capacitor.
 * Gestiona suscripción premium ($1 USD/mes).
 */

const PRODUCT_ID = 'memocards_premium_monthly';

export class BillingManager {
  constructor() {
    this.billing     = null;
    this.isPremium   = false;
    this.isNative    = !!(window.Capacitor?.isNativePlatform?.());
    this._loadLocal();
  }

  _loadLocal() {
    this.isPremium = localStorage.getItem('memocards_premium') === 'true';
  }

  _saveLocal(val) {
    this.isPremium = val;
    localStorage.setItem('memocards_premium', val ? 'true' : 'false');
  }

  async init() {
    if (!this.isNative) return;
    try {
      // Import dinámico opaco para evitar resolución estática de Vite en dev/web
      const pkgName = '@capacitor-community/google-play-billing';
      const mod = await import(/* @vite-ignore */ pkgName).catch(() => null);
      if (!mod) { console.warn('[Billing] plugin not found'); return; }
      this.billing = mod.GooglePlayBilling;
      await this.billing.initialize();
      await this.restorePurchases();
    } catch (e) {
      console.warn('[Billing] init failed', e);
    }
  }

  async restorePurchases() {
    if (!this.billing) return;
    try {
      const { purchases } = await this.billing.queryPurchases({ type: 'subs' });
      const active = purchases?.some(
        p => p.productId === PRODUCT_ID && p.purchaseState === 'PURCHASED'
      );
      this._saveLocal(!!active);
    } catch (e) {
      console.warn('[Billing] restore error', e);
    }
  }

  async subscribe() {
    if (!this.isNative || !this.billing) {
      // Mock para dev
      this._saveLocal(true);
      console.log('[Billing] mock subscription activated');
      return true;
    }
    try {
      const result = await this.billing.purchase({
        productId: PRODUCT_ID,
        type: 'subs',
      });
      if (result?.purchaseState === 'PURCHASED') {
        await this.billing.acknowledgePurchase({ purchaseToken: result.purchaseToken });
        this._saveLocal(true);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('[Billing] purchase error', e);
      return false;
    }
  }

  // Beneficios premium
  get extraTime()       { return this.isPremium ? 10 : 0; }   // +10 seg
  get scoreMultiplier() { return this.isPremium ? 1.2 : 1; }  // +20%
  get freePowerUps()    { return this.isPremium; }
  get noAds()           { return this.isPremium; }
}
