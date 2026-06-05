import { AdMobManager }  from './managers/AdMobManager.js';
import { BillingManager } from './managers/BillingManager.js';
import { CoinManager }    from './managers/CoinManager.js';
import { BootScene }     from './scenes/BootScene.js';
import { MenuScene }     from './scenes/MenuScene.js';
import { GameScene }     from './scenes/GameScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

const SCENES = { BootScene, MenuScene, GameScene, GameOverScene };

const registry = {
  admob:   new AdMobManager(),
  billing: new BillingManager(),
  coins:   new CoinManager(),
};

Promise.all([registry.admob.init(), registry.billing.init()]).catch(() => {});

const app = document.getElementById('app');
let _current = null;

export function navigate(sceneName, data = {}) {
  if (_current?.destroy) _current.destroy();
  app.innerHTML = '';
  const Scene = SCENES[sceneName];
  if (!Scene) { console.error(`Scene "${sceneName}" not found`); return; }
  _current = new Scene(app, registry, navigate);
  _current.create(data);
}

navigate('BootScene');
