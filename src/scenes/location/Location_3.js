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
} from "../../utils/utils.js";

import { LocationDebugger } from "../../utils/locationDebugger.js";
import { LOCATION_ORDER } from "../../main.js";

export class Location_3 extends Phaser.Scene {
  constructor() {
    super("Location_3");
  }

  preload() {
    // UI кнопки
    this.load.image("btnLeft", "assets/ui/left.png");
    this.load.image("btnRight", "assets/ui/right.png");
    this.load.image("btnJump", "assets/ui/up.png");
    this.load.image("btnAction", "assets/ui/action.png");

    // фон
    this.load.image(
      "location3_bg",
      "assets/background/backgroundLocation3.png"
    );
    this.load.image(
      "location3-2_bg",
      "assets/background/backgroundLocation3-2.png"
    );

    this.load.atlas(
      "npcDogAtlas",
      "assets/npc/dog/npcDogAtlas.png",
      "assets/npc/dog/npcDogAtlas.json"
    );

    this.load.image("crownItem", "assets/items/crownItem.png");
  }

  create() {
    this.debug = new LocationDebugger(this, LOCATION_ORDER);
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0); // Fade-in из чёрного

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

    const ground1 = this.platforms
      .create(710, 1600)
      .setDisplaySize(420, 40)
      .refreshBody();
    ground1.visible = false;

    const ground2 = this.platforms
      .create(1020, 1660)
      .setDisplaySize(100, 40)
      .refreshBody();
    ground2.visible = false;

    const ground3 = this.platforms
      .create(1170, 1720)
      .setDisplaySize(100, 40)
      .refreshBody();
    ground3.visible = false;

    const ground4 = this.platforms
      .create(1310, 1780)
      .setDisplaySize(60, 40)
      .refreshBody();
    ground4.visible = false;

    const ground5 = this.platforms
      .create(400, 1080)
      .setDisplaySize(60, 400)
      .refreshBody();
    ground5.visible = false;

    if (!GameState.groundDog) {
      this.ground6 = this.platforms
        .create(1900, 1800)
        .setDisplaySize(60, 400)
        .refreshBody();
      this.ground6.visible = false;
    }

    // === Игрок ===
    this.player = createPlayer(this, 700, 1360);
    this.physics.add.collider(this.player, this.platforms);

    this.player.setDisplaySize(
      PLAYER_CONFIG.width * zoom,
      PLAYER_CONFIG.height * zoom
    );

    // Камера
    setupCamera(this, this.player, 0.02, 0.02);

    // === Фон ===
    this.bg = this.add
      .image(0, 0, "location3_bg")
      .setOrigin(0, 0)
      .setDepth(-1000);
    this.bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
    this.bg = this.add
      .image(0, 0, "location3-2_bg")
      .setOrigin(0, 0)
      .setDepth(1);
    this.bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    // === Управление ===
    setupControls(this, this.player, PLAYER_CONFIG, {
      left: "btnLeft",
      right: "btnRight",
      jump: "btnJump",
      action: "btnAction",
    });

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-4") {
          cam.fadeOut(1200, 0, 0, 0);
          GameState.lastDoor = "door-4";
          cam.once(
            "camerafadeoutcomplete",
            () => this.scene.start("Location_2"),
            this.sound.play("door")
          );
        }
        if (data.id === "npcDog") {
          if (GameState.npcDogPre === false) {
            this.sound.play("dog");
            this.dialog.show([
              "Ада нет! нельзя!",
              "&3*Рычит*",
              "Может чем-то тебя угостить?",
            ]);
            GameState.npcDogPre = true;
          } else {
            if (GameState.questSausage === true) {
              this.dialog.show(["Держи!", "&3*Довольно Гав*"]);
              this.sound.play("dog-lay");
              this.ground6.destroy();
              GameState.groundDog = true;
            } else {
              this.dialog.show([
                "Ада нет! нельзя!",
                "&3*Рычит*",
                "Может чем-то тебя угостить?",
              ]);
              this.sound.play("dog");
            }
          }
        }
        if (data.id === "crownItem") {
          GameState.questCrown = true;

          if (this.crown) this.crown.destroy();
          this.sound.play("in");

          this.zoneHelper.removeZone(this.crownZone); // ← ВАЖНО
        }

        if (data.id === "door-5") {
          if (GameState.nextLevel2 == true) {
            cam.fadeOut(1200, 0, 0, 0);
            GameState.lastDoor = "door-5";
            cam.once(
              "camerafadeoutcomplete",
              () => this.scene.start("Location_4"),
              this.sound.play("door")
            );
          } else {
            this.dialog.show(["Я не могу уйти без зарядки.."]);
          }
        }
      },
    });

    // === Зоны ===
    this.zoneHelper.createZone(580, 1000, 320, 500, { id: "door-4" });
    this.zoneHelper.createZone(1850, 1550, 1000, 100, { id: "npcDog" });
    this.zoneHelper.createZone(3400, 1320, 320, 500, { id: "door-5" });

    // === onAction для zoneHelper ===
    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    // === NPC Dog ===
    this.npcDog = this.add.sprite(2400, 1820, "npcDogAtlas", "npcDog0000.png");
    this.npcDog.setOrigin(0.5, 1);
    this.npcDog.setDepth(-1);
    this.npcDog.setScale(2);
    this.npcDog.setFlipX(true);

    if (!this.anims.exists("dog_idle")) {
      this.anims.create({
        key: "dog_idle",
        frames: this.anims.generateFrameNames("npcDogAtlas", {
          prefix: "npcDog",
          suffix: ".png",
          start: 0,
          end: 10,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }

    this.npcDog.play("dog_idle");

    // при создании
    if (!GameState.questCrown) {
      this.crown = this.add
        .image(3200, 1782, "crownItem")
        .setDepth(-1)
        .setScale(1.5);

      this.crownZone = this.zoneHelper.createZone(3140, 1782, 170, 50, {
        id: "crownItem",
      });
    }
  }

  update() {
    this.updatePlayerMovement();
  }
}
