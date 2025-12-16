import {
  PLAYER_CONFIG,
  createPlayer,
  setupCamera,
  setupControls,
  ZoneHelper,
  fullscreenButton,
  Dialog,
  GameState,
  UIManager,
  UIPanel,
  FridgeGame,
  SausageGame,
  FlyingEmoji,
  FindDifferenceGame,
  RiddleGame,
  RainbowRiddleGame,
} from "../../utils/utils.js";

import { LocationDebugger } from "../../utils/locationDebugger.js";
import { LOCATION_ORDER } from "../../main.js";

export class Location_8 extends Phaser.Scene {
  constructor() {
    super("Location_8");
  }

  preload() {
    // фон
    this.load.image(
      "location8_bg",
      "assets/background/backgroundLocation8.png"
    );

    this.load.image("mysteryImage", "assets/ui/mysteryImage.png");
    this.load.image("colorImage", "assets/ui/colorImage.png");

    // Rostislav
    this.load.atlas(
      "npcRostislavAtlas",
      "assets/npc/rostislav/npcRostislavAtlas.png",
      "assets/npc/rostislav/npcRostislavAtlas.json"
    );

    // Dima
    this.load.atlas(
      "npcDimaAtlas",
      "assets/npc/dima/npcDimaAtlas.png",
      "assets/npc/dima/npcDimaAtlas.json"
    );
  }

  create() {
    this.debug = new LocationDebugger(this, LOCATION_ORDER);
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0);

    const zoom = 2;
    const WORLD_WIDTH = 1920 * zoom;
    const WORLD_HEIGHT = 1080 * zoom;

    new fullscreenButton(this);

    this.ui = new UIManager(this);
    this.dialog = new Dialog(this);

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // === Платформа ===
    this.platforms = this.physics.add.staticGroup();
    const ground = this.platforms
      .create(WORLD_WIDTH / 2, WORLD_HEIGHT - 250)
      .setDisplaySize(WORLD_WIDTH, 160)
      .refreshBody();
    ground.visible = false;

    // === Игрок ===
    let startPlayerX = 200;
    let startPlayerY = 1600;
    if (GameState.lastDoor === "door-8") {
      startPlayerX = 1900;
    }
    this.player = createPlayer(this, startPlayerX, startPlayerY);
    this.physics.add.collider(this.player, this.platforms);

    this.player.setDisplaySize(
      PLAYER_CONFIG.width * zoom,
      PLAYER_CONFIG.height * zoom
    );

    // Камера
    setupCamera(this, this.player, 0.02, 0.02);

    // === Фон ===
    this.bg = this.add
      .image(0, 0, "location8_bg")
      .setOrigin(0, 0)
      .setDepth(-1100);
    this.bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    // === Управление ===
    setupControls(this, this.player, PLAYER_CONFIG, {
      left: "btnLeft",
      right: "btnRight",
      jump: "btnJump",
      action: "btnAction",
    });

    const mysteryImage = this.add.image(0, 0, "mysteryImage").setOrigin(0.5);
    const morsePanel = new UIPanel(this, mysteryImage);
    this.ui.addPanel("mysteryImage", morsePanel);
    morsePanel.setGame(
      new RiddleGame(this, morsePanel.panel, {
        uiPanel: morsePanel,
      })
    );

    const colorImage = this.add.image(0, 0, "colorImage").setOrigin(0.5);
    const colorPanel = new UIPanel(this, colorImage);
    this.ui.addPanel("colorImage", colorPanel);
    colorPanel.setGame(
      new RainbowRiddleGame(this, colorPanel.panel, {
        uiPanel: colorPanel,
      })
    );

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-9") {
          if (
            GameState.npcRostislavQuestComplate &&
            GameState.npcDimaQuestComplate
          ) {
            cam.fadeOut(1200, 0, 0, 0);
            cam.once(
              "camerafadeoutcomplete",
              () => this.scene.start("Location_9"),
              this.sound.play("door")
            );
          } else {
            this.dialog.show("Я не могу уйти пока не помогу всем здесь.");
          }
        }
        if (data.id === "npcRostislav") {
          if (GameState.npcRostislavPre) {
            this.dialog.show([
              "Привет, Ростислав.",
              "&RЗдраствуй, мне тут загадку загадали. Поможешь?",
            ]);
            GameState.npcRostislavPre = false;
          } else {
            if (!GameState.npcRostislavQuestComplate) {
              this.ui.show("mysteryImage");
            } else {
              this.dialog.show("Думаю не нужно мешать ему сейчас.");
            }
          }
        }
        if (data.id === "npcDima") {
          if (GameState.npcDimaPre) {
            this.dialog.show([
              "Дима Б. что делаешь?",
              "&D Привет, не могла бы ты разгадать эти цвета, а то я не художник совсем...",
            ]);
            GameState.npcDimaPre = false;
          } else {
            if (!GameState.npcDimaQuestComplate) {
              this.ui.show("colorImage");
            } else {
              this.dialog.show("Я закончила здесь.");
            }
          }
        }
      },
    });

    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    this.zoneHelper.createZone(
      WORLD_WIDTH - 480,
      WORLD_HEIGHT - 840,
      320,
      500,
      {
        id: "door-9",
      }
    );
    this.zoneHelper.createZone(900, WORLD_HEIGHT - 880, 200, 500, {
      id: "npcRostislav",
    });
    this.zoneHelper.createZone(2600, WORLD_HEIGHT - 880, 200, 500, {
      id: "npcDima",
    });

    // === NPC Rostislav ===
    this.npcRostislav = this.add.sprite(
      1000,
      WORLD_HEIGHT - 350,
      "npcRostislavAtlas",
      "rostislav0000.png"
    );
    this.npcRostislav.setOrigin(0.5, 1);
    this.npcRostislav.setDepth(-1);
    this.npcRostislav.setScale(2);
    this.npcRostislav.setFlipX(true);
    if (!this.anims.exists("rostislav_idle")) {
      this.anims.create({
        key: "rostislav_idle",
        frames: this.anims.generateFrameNames("npcRostislavAtlas", {
          prefix: "rostislav",
          suffix: ".png",
          start: 0,
          end: 4,
          zeroPad: 4,
        }),
        frameRate: 4,
        repeat: -1,
      });
    }
    this.npcRostislav.play("rostislav_idle");

    // === NPC Dima ===
    this.npcDima = this.add.sprite(
      2700,
      WORLD_HEIGHT - 350,
      "npcDimaAtlas",
      "dima0000.png"
    );
    this.npcDima.setOrigin(0.5, 1);
    this.npcDima.setDepth(-1);
    this.npcDima.setScale(2);
    if (!this.anims.exists("dima_idle")) {
      this.anims.create({
        key: "dima_idle",
        frames: this.anims.generateFrameNames("npcDimaAtlas", {
          prefix: "dima",
          suffix: ".png",
          start: 0,
          end: 4,
          zeroPad: 4,
        }),
        frameRate: 4,
        repeat: -1,
      });
    }
    this.npcDima.play("dima_idle");
  }

  update() {
    this.updatePlayerMovement();
  }
}
