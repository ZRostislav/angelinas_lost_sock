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
  WordInputGame,
} from "../../utils/utils.js";

import { LocationDebugger } from "../../utils/locationDebugger.js";
import { LOCATION_ORDER } from "../../main.js";

export class Location_7 extends Phaser.Scene {
  constructor() {
    super("Location_7");
  }

  preload() {
    // фон
    this.load.image(
      "location7_bg",
      "assets/background/backgroundLocation7.png"
    );

    this.load.image("picture1Image", "assets/ui/picture1Image.png");
    this.load.image("picture2Image", "assets/ui/picture2Image.png");
    this.load.image("morseImage", "assets/ui/morseImage.png");

    // Alex
    this.load.atlas(
      "npcAlexAtlas",
      "assets/npc/alex/npcAlexAtlas.png",
      "assets/npc/alex/npcAlexAtlas.json"
    );

    // Liza
    this.load.atlas(
      "npcLizaAtlas",
      "assets/npc/liza/npcLizaAtlas.png",
      "assets/npc/liza/npcLizaAtlas.json"
    );

    this.load.audio("musicSector3", "assets/sound/musicSector3.mp3");
  }

  create() {
    this.sound.stopAll();
    this.sound.play("musicSector3", { loop: true, volume: 0.3 });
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
      .image(0, 0, "location7_bg")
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

    const morseImage = this.add.image(0, 0, "morseImage").setOrigin(0.5);
    const morsePanel = new UIPanel(this, morseImage);
    this.ui.addPanel("morseImage", morsePanel);
    morsePanel.setGame(
      new WordInputGame(this, morsePanel.panel, {
        uiPanel: morsePanel,
      })
    );

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-8") {
          if (
            GameState.npcLizeQuestComplate &&
            GameState.npcAlexQuestComplate
          ) {
            cam.fadeOut(1200, 0, 0, 0);
            cam.once(
              "camerafadeoutcomplete",
              () => this.scene.start("Location_8"),
              this.sound.play("door")
            );
          } else {
            this.dialog.show("Я не могу уйти пока не помогу всем здесь.");
          }
        }
        if (data.id === "npcLiza") {
          if (GameState.npcLizaPre) {
            this.dialog.show([
              "Ну что-тут у нас Лиза?",
              "&8Да так картины...Интересные.",
            ]);
            GameState.npcLizaPre = false;
          } else {
            if (!GameState.npcLizeQuestComplate) {
              new FindDifferenceGame(this, {
                picture1Key: "picture1Image",
                picture2Key: "picture2Image",
                testMode: false,
                differences: [
                  { x: 590, y: 260, r: 20 },
                  { x: 740, y: 120, r: 50 },
                  { x: 190, y: 200, r: 40 },
                ],
              });
            } else {
              this.dialog.show("Я уже посмотрела эти картины.");
            }
          }
        }
        if (data.id === "npcAlex") {
          if (GameState.npcAlexPre) {
            this.dialog.show(["Что делаешь Саша?", "&9Изучаю шифр, поможешь?"]);
            GameState.npcAlexPre = false;
          } else {
            if (!GameState.npcAlexQuestComplate) {
              this.ui.show("morseImage");
            } else {
              this.dialog.show("Саша как всегда занят своими делами.");
            }
          }
        }
      },
    });

    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    this.zoneHelper.createZone(
      WORLD_WIDTH - 420,
      WORLD_HEIGHT - 840,
      320,
      500,
      {
        id: "door-8",
      }
    );
    this.zoneHelper.createZone(900, WORLD_HEIGHT - 780, 200, 500, {
      id: "npcAlex",
    });
    this.zoneHelper.createZone(2600, WORLD_HEIGHT - 780, 200, 500, {
      id: "npcLiza",
    });

    // === NPC Alex ===
    this.npcAlex = this.add.sprite(
      1000,
      WORLD_HEIGHT - 350,
      "npcAlexAtlas",
      "alex0000.png"
    );
    this.npcAlex.setOrigin(0.5, 1);
    this.npcAlex.setDepth(-1);
    this.npcAlex.setScale(2);
    if (!this.anims.exists("alex_idle")) {
      this.anims.create({
        key: "alex_idle",
        frames: this.anims.generateFrameNames("npcAlexAtlas", {
          prefix: "alex",
          suffix: ".png",
          start: 0,
          end: 4,
          zeroPad: 4,
        }),
        frameRate: 4,
        repeat: -1,
      });
    }
    this.npcAlex.play("alex_idle");

    // === NPC Liza ===
    this.npcLiza = this.add.sprite(
      2700,
      WORLD_HEIGHT - 350,
      "npcLizaAtlas",
      "liza0000.png"
    );
    this.npcLiza.setOrigin(0.5, 1);
    this.npcLiza.setDepth(-1);
    this.npcLiza.setScale(2);
    this.npcLiza.setFlipX(true);
    if (!this.anims.exists("liza_idle")) {
      this.anims.create({
        key: "liza_idle",
        frames: this.anims.generateFrameNames("npcLizaAtlas", {
          prefix: "liza",
          suffix: ".png",
          start: 0,
          end: 4,
          zeroPad: 4,
        }),
        frameRate: 4,
        repeat: -1,
      });
    }
    this.npcLiza.play("liza_idle");
  }

  update() {
    this.updatePlayerMovement();
  }
}
