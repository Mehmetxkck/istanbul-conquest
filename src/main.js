
import Phaser from "phaser";

import "./style.css";

import BattleScene from "./scenes/BattleScene.js";

import LiveConnection from "./systems/LiveConnection.js";

import SoundSystem from "./systems/SoundSystem.js";

import BroadcastMode from "./systems/BroadcastMode.js";

import { GAME_CONFIG } from "./config/GameConfig.js";


const config = {

  type: Phaser.AUTO,

  width: GAME_CONFIG.WIDTH,

  height: GAME_CONFIG.HEIGHT,

  parent: "app",

  backgroundColor: "#18251e",

  scale: {

    mode: Phaser.Scale.FIT,

    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  scene: [BattleScene],

  fps: {

    target: 60,

    forceSetTimeOut: false
  },

  render: {

    antialias: true,

    pixelArt: false
  }
};


const game = new Phaser.Game(config);

const sound = new SoundSystem();

const liveConnection = new LiveConnection(

  game,

  sound
);

const broadcastMode = new BroadcastMode(game);


window.addEventListener("keydown", event => {

  if (event.key.toLowerCase() === "m") {

    sound.setEnabled(!sound.enabled);

    console.log(

      sound.enabled

        ? "Ses açık"

        : "Ses kapalı"
    );
  }
});


if (import.meta.env.DEV) {

  window.game = game;

  window.liveConnection = liveConnection;

  window.soundSystem = sound;

  window.broadcastMode = broadcastMode;
}
