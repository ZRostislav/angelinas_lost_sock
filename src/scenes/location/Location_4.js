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

export class Location_4 extends Phaser.Scene {
  constructor() {
    super("Location_4");
  }

  preload() {
    // фон
    this.load.image(
      "location4_bg",
      "assets/background/backgroundLocation4.png"
    );
    this.load.image(
      "location4-2_bg",
      "assets/background/backgroundLocation4-2.png"
    ); // Снег
    this.load.image(
      "location4-3_bg",
      "assets/background/backgroundLocation4-3.png"
    ); // Дома
    this.load.image(
      "location4-4_bg",
      "assets/background/backgroundLocation4-4.png"
    ); // Дома позади домов
    this.load.image(
      "location4-5_bg",
      "assets/background/backgroundLocation4-5.png"
    ); // Дома позади домов

    this.load.atlas(
      "doorOpenAtlas",
      "assets/door/doorOpenAtlas.png",
      "assets/door/doorOpenAtlas.json"
    );

    this.load.audio("doorElectro", "assets/sound/doorElectro.mp3");
    this.load.audio("mes", "assets/sound/mes.mp3");
  }

  create() {
    this.sound.stopAll();
    this.sound.play("musicSector2", { loop: true, volume: 0.3 });
    this.debug = new LocationDebugger(this, LOCATION_ORDER);
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0); // Fade-in из чёрного

    this.inDoorZone = false; // следим, внутри ли игрок
    this.doorOpened = false; // следим, в каком состоянии дверь

    const zoom = 1.3;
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
      .create(WORLD_WIDTH / 2, WORLD_HEIGHT - 128)
      .setDisplaySize(WORLD_WIDTH, 160)
      .refreshBody();
    ground.visible = false;

    const ground2 = this.platforms
      .create(2230, 1000)
      .setDisplaySize(100, 160)
      .refreshBody();
    ground2.visible = false;

    // === Игрок ===
    let startPlayerX = 420;
    let startPlayerY = 1050;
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

    // === Фон цвет ===
    this.bg = this.add
      .image(0, 0, "location4-5_bg")
      .setOrigin(0, 0)
      .setDepth(-1400);
    this.bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    // === Фон ===
    this.bg = this.add
      .image(0, 0, "location4_bg")
      .setOrigin(0, 0)
      .setDepth(-1100);
    this.bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    // Дома позади домов (самый дальний)
    this.parallax4 = this.add
      .image(0, 0, "location4-4_bg")
      .setOrigin(0, 0)
      .setDepth(-1300);

    // Дома
    this.parallax3 = this.add
      .image(0, 0, "location4-3_bg")
      .setOrigin(0, 0)
      .setDepth(-1200);

    // Снег
    this.parallax2 = this.add
      .image(0, 0, "location4-2_bg")
      .setOrigin(0, 0)
      .setDepth(-1150);

    // Устанавливаем размеры
    [this.parallax4, this.parallax3, this.parallax2].forEach((img) => {
      img.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
    });

    // === Управление ===
    setupControls(this, this.player, PLAYER_CONFIG, {
      left: "btnLeft",
      right: "btnRight",
      jump: "btnJump",
      action: "btnAction",
    });

    // === ДВЕРЬ ===
    // Создание двери
    this.door = this.physics.add
      .sprite(1833, 845, "doorOpenAtlas", "doorOpen0000.png")
      .setOrigin(0, 0)
      .setDepth(-500)
      .setImmovable(true);

    // === Анимация двери ===
    this.anims.create({
      key: "doorOpen",
      frames: this.anims.generateFrameNames("doorOpenAtlas", {
        prefix: "doorOpen",
        suffix: ".png",
        start: 0,
        end: 4,
        zeroPad: 4, // doorOpen0000 → pad=4
      }),
      frameRate: 8,
      repeat: 0,
    });

    this.anims.create({
      key: "doorClose",
      frames: this.anims.generateFrameNames("doorOpenAtlas", {
        prefix: "doorOpen",
        suffix: ".png",
        start: 4,
        end: 0,
        zeroPad: 4,
      }),
      frameRate: 8,
      repeat: 0,
    });

    this.door.setScale(1.3); // ← увеличиваем под zoom
    this.door.body.setAllowGravity(false);
    this.door.body.setSize(this.door.width * 1.3, this.door.height * 1.3);

    // Пересечение игрока с дверью
    this.physics.add.overlap(this.player, this.door, () => {
      this.openDoor();
    });

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-6") {
          cam.fadeOut(1200, 0, 0, 0);
          GameState.lastDoor = "door-6";
          cam.once("camerafadeoutcomplete", () =>
            this.scene.start("Location_5")
          );
        }
        if (data.id === "door-7") {
          if (GameState.nextLevel3 === true) {
            cam.fadeOut(1200, 0, 0, 0);
            GameState.lastDoor = "door-6";
            cam.once("camerafadeoutcomplete", () =>
              this.scene.start("Location_6")
            );
          } else {
            this.dialog.show(["Подождите, а молоко? Я его ещё не взяла!"]);
          }
        }
      },
    });

    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    this.zoneHelper.createZone(1833, 845, 273, 300, { id: "door-6" });
    this.zoneHelper.createZone(0, 765, 320, 420, { id: "door-7" });

    if (GameState.dialogLoc4 == true) {
      new FlyingEmoji(
        this,
        "emojiSmile", // ключ png, заранее загруженный в preload
        startPlayerX + 60, // позиция
        startPlayerY - 110,
        {
          delay: 1000, // задержка (мс)
          rise: 10, // насколько поднимется
          duration: 9000, // длительность
        }
      );
      this.dialog.show([
        "Нужно взять молоко... и, наверное, еще что-то вкусненькое. А, еще фрукты, да.",
      ]);
      GameState.dialogLoc4 = false;
    }
  }

  update() {
    this.updatePlayerMovement();

    const cam = this.cameras.main;

    // === Параллакс ===
    this.parallax4.x = cam.scrollX * 0.2;
    this.parallax3.x = cam.scrollX * 0.4;
    this.parallax2.x = cam.scrollX * 0.7;

    // Проверяем пересечение игрока с дверью
    const touchingDoor = this.physics.overlap(this.player, this.door);

    // Игрок вошёл
    if (touchingDoor && !this.inDoorZone) {
      this.inDoorZone = true;
      this.openDoor();
    }

    // Игрок вышел
    if (!touchingDoor && this.inDoorZone) {
      this.inDoorZone = false;
      this.closeDoor();
    }
  }

  openDoor() {
    if (this.doorOpened) return;
    this.doorOpened = true;
    this.door.play("doorOpen");
    this.sound.play("doorElectro");
  }

  closeDoor() {
    if (!this.doorOpened) return;
    this.doorOpened = false;
    this.door.play("doorClose");
    this.sound.play("doorElectro");
  }
}
