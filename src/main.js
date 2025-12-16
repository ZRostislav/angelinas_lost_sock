import { Intro } from "./scenes/Intro.js";
import { Menu } from "./scenes/Menu.js";
import { Location_1 } from "./scenes/location/Location_1.js";
import { Location_2 } from "./scenes/location/Location_2.js";
import { Location_3 } from "./scenes/location/Location_3.js";
import { Location_4 } from "./scenes/location/Location_4.js";
import { Location_5 } from "./scenes/location/Location_5.js";
import { Location_6 } from "./scenes/location/Location_6.js";
import { Location_7 } from "./scenes/location/Location_7.js";
import { Location_8 } from "./scenes/location/Location_8.js";
import { Location_9 } from "./scenes/location/Location_9.js";
import { Location_10 } from "./scenes/location/Location_10.js";

const config = {
  type: Phaser.AUTO,
  title: "Потерянный Носок Ангелины",
  parent: "game-container",
  width: 1920,
  height: 1080,

  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 900 },
      debug: false,
    },
  },

  input: {
    activePointers: 3, // максимум одновременных касаний
  },

  pixelArt: true,
  scene: [
    Intro,
    Menu,
    Location_1,
    Location_2,
    Location_3,
    Location_4,
    Location_5,
    Location_6,
    Location_7,
    Location_8,
    Location_9,
    Location_10,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

export const LOCATION_ORDER = [
  "Location_1",
  "Location_2",
  "Location_3",
  "Location_4",
  "Location_5",
  "Location_6",
  "Location_7",
  "Location_8",
  "Location_9",
  "Location_10",
];

new Phaser.Game(config);
