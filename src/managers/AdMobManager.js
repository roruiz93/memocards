/**
 * AdMobManager — wraps @capacitor-community/admob for Banner, Interstitial & Rewarded.
 * En browser/dev devuelve mocks para no romper el juego.
 */

const IDS = {
  banner:       'ca-app-pub-6295806554028984/6153288494',
  interstitial: 'ca-app-pub-6295806554028984/9900961816',
  rewarded:     'ca-app-pub-6295806554028984/4600533671',
};

export class AdMobManager {
  constructor() {
    this.admob       = null;
    this.initialized = false;
    this.isNative    = !!(window.Capacitor?.isNativePlatform?.());
  }

  async init() {
    if (!this.isNative) { this.initialized = true; return; }
    try {
      const { AdMob } = await import('@capacitor-community/admob');
      this.admob = AdMob;
      await AdMob.initialize({ testingDevices: [], initializeForTesting: false });
      this.initialized = true;
      console.log('[AdMob] initialized');
    } catch (e) {
      console.warn('[AdMob] init failed', e);
    }
  }

  // ── Banner ───────────────────────────────────────────────────────────────
  async loadBanner() {
    if (!this.isNative || !this.admob) return;
    try {
      await this.admob.showBanner({
        adId:     IDS.banner,
        adSize:   'BANNER',
        position: 'BOTTOM_CENTER',
        margin:   0,
      });
    } catch (e) { console.warn('[AdMob] banner error', e); }
  }

  async hideBanner() {
    if (!this.isNative || !this.admob) return;
    try { await this.admob.hideBanner(); } catch (e) {}
  }

  // ── Interstitial ─────────────────────────────────────────────────────────
  async loadInterstitial() {
    if (!this.isNative || !this.admob) return;
    try {
      await this.admob.prepareInterstitial({ adId: IDS.interstitial });
    } catch (e) { console.warn('[AdMob] interstitial load error', e); }
  }

  async showInterstitial() {
    if (!this.isNative || !this.admob) {
      console.log('[AdMob] mock interstitial shown');
      return true;
    }
    try {
      await this.admob.showInterstitial();
      return true;
    } catch (e) {
      console.warn('[AdMob] interstitial show error', e);
      return false;
    }
  }

  // ── Rewarded ─────────────────────────────────────────────────────────────
  async loadRewarded() {
    if (!this.isNative || !this.admob) return;
    try {
      await this.admob.prepareRewardVideoAd({ adId: IDS.rewarded });
    } catch (e) { console.warn('[AdMob] rewarded load error', e); }
  }

  /**
   * @returns {Promise<{rewarded:boolean}>}
   */
  async showRewarded() {
    if (!this.isNative || !this.admob) {
      console.log('[AdMob] mock rewarded shown');
      return { rewarded: true };
    }
    try {
      const result = await this.admob.showRewardVideoAd();
      return { rewarded: !!result?.value };
    } catch (e) {
      console.warn('[AdMob] rewarded show error', e);
      return { rewarded: false };
    }
  }
}
