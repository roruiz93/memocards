# Memotest — Setup & Deploy Guide

## Desarrollo local

```bash
cd juegos/memotest
npm install
npm run dev       # abre en http://localhost:3001
```

## Build producción

```bash
npm run build
```

## Android con Capacitor

```bash
npm run build
npm run cap:add    # solo la primera vez
npm run cap:sync
npm run cap:open   # abre Android Studio
```

## AdMob — IDs reales

Editar `src/managers/AdMobManager.js`:

```js
const IDS = {
  banner:       'ca-app-pub-TU_ID/TU_BANNER_ID',
  interstitial: 'ca-app-pub-TU_ID/TU_INTERSTITIAL_ID',
  rewarded:     'ca-app-pub-TU_ID/TU_REWARDED_ID',
};
```

Editar `capacitor.config.json`:
```json
"appId": { "android": "ca-app-pub-TU_APP_ID" }
```

## Google Play Billing

1. Instalar: `npm install @capacitor-community/google-play-billing`
2. Product ID en `BillingManager.js`: `const PRODUCT_ID = 'memotest_premium_monthly'`
3. Crear suscripción en Google Play Console con ese ID

## Monetización

| Evento              | Ad Type      |
|---------------------|-------------|
| Entre partidas      | Interstitial |
| Power-up sin monedas| Rewarded     |
| Siempre visible     | Banner       |

## Suscripción Premium $1/mes

Beneficios:
- Sin anuncios
- +10 segundos por partida
- Power-ups gratis
- Bonus score x1.2

## Estructura del proyecto

```
src/
  main.js
  scenes/
    BootScene.js      — init + splash
    MenuScene.js      — selector de modo + premium
    GameScene.js      — gameplay principal
    GameOverScene.js  — resultado + replay
  managers/
    AdMobManager.js   — banner/interstitial/rewarded
    BillingManager.js — suscripción Play Billing
    CoinManager.js    — monedas persistentes
  objects/
    Card.js           — carta interactiva con flip animado
  utils/
    CardData.js       — datos de cartas (Animales + Españolas)
```
