================================================================================
  MEMOTEST — Requisitos y guia de desarrollo
================================================================================

REQUISITOS PREVIOS
------------------
  - Node.js       >= 18.x   (https://nodejs.org)
  - npm           >= 9.x    (incluido con Node)
  - Android Studio (solo para compilar APK/AAB para Android)
  - JDK 17+        (requerido por Android Studio)


DEPENDENCIAS PRINCIPALES
-------------------------
  Framework de juego:
    - phaser 3.90.0

  Build tool:
    - vite 5.x

  Empaquetado nativo (Android):
    - @capacitor/core 5.x
    - @capacitor/android 5.x
    - @capacitor/cli 5.x

  Plugins nativos (opcionales en web, activos en APK):
    - @capacitor-community/admob       (banners, interstitials, rewarded)
    - @capacitor-community/google-play-billing  (suscripcion premium $1/mes)


INSTALACION
-----------
  1. Clonar / descomprimir el proyecto.

  2. Instalar dependencias:
       npm install

  3. Iniciar servidor de desarrollo (puerto 3001):
       npm run dev

  4. Abrir en el navegador:
       http://localhost:3001


SCRIPTS DISPONIBLES
--------------------
  npm run dev      — servidor de desarrollo con hot-reload (Vite)
  npm run build    — genera el bundle de produccion en /dist
  npm run preview  — sirve el bundle de /dist localmente


COMPILAR PARA ANDROID
----------------------
  1. Generar bundle de produccion:
       npm run build

  2. Sincronizar con Capacitor:
       npx cap sync android

  3. Abrir en Android Studio:
       npx cap open android

  4. Desde Android Studio: Build > Generate Signed Bundle / APK


CONFIGURACION ADMOB
--------------------
  Editar capacitor.config.json y reemplazar el App ID de AdMob:
    "AdMob": {
      "appId": "ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"
    }
  Reemplazar tambien los adUnitId de banner, interstitial y rewarded
  en src/managers/AdMobManager.js


CONFIGURACION GOOGLE PLAY BILLING
-----------------------------------
  En src/managers/BillingManager.js, reemplazar el productId:
    const PRODUCT_ID = 'premium_monthly';
  Debe coincidir con el producto creado en Google Play Console.


ESTRUCTURA DEL PROYECTO
------------------------
  src/
    main.js                  — entry point, config de Phaser
    scenes/
      BootScene.js           — splash + inicializacion de managers
      MenuScene.js           — pantalla principal
      GameScene.js           — gameplay principal
      GameOverScene.js       — pantalla de resultados
    objects/
      Card.js                — objeto carta (Phaser Container)
    utils/
      CardData.js            — conjuntos de cartas y buildDeck()
    managers/
      AdMobManager.js        — wrapper AdMob (banner/interstitial/rewarded)
      BillingManager.js      — wrapper Google Play Billing
      CoinsManager.js        — economia de monedas (localStorage)
  android/                   — proyecto Android generado por Capacitor
  capacitor.config.json      — configuracion de Capacitor
  vite.config.js             — configuracion de Vite
  index.html                 — HTML raiz


NOTAS DE COMPATIBILIDAD
------------------------
  - El juego corre en el navegador sin plugins nativos (AdMob y Billing
    tienen mocks automaticos cuando no detectan entorno Capacitor).
  - En web se muestra un banner simulado en el espacio reservado para ads.
  - La suscripcion premium se puede simular desde la consola del navegador:
      window.__memoGame.registry.get('billing').isPremium = true

================================================================================
