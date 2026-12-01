
import Phaser from "phaser";

import BattleScene from "./scenes/BattleScene.js";

import { GAME_CONFIG } from "./config/GameConfig.js";

import "./style.css";

const config = {

  type: Phaser.AUTO,

  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,

  parent: "game-container",

  backgroundColor: "#18251e",

  scene: [BattleScene],

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  render: {
    antialias: true
  },

  fps: {
    target: 60
  }
};

new Phaser.Game(config);
