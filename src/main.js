
import Phaser from "phaser";
import BattleScene from "./scenes/BattleScene.js";
import "./style.css";

const config = {
  type: Phaser.AUTO,

  width: 720,
  height: 1280,

  parent: "game-container",

  backgroundColor: "#18251e",

  scene: [BattleScene],

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  render: {
    antialias: true
  }
};

new Phaser.Game(config);
