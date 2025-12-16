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

export class Location_9 extends Phaser.Scene {
  constructor() {
    super("Location_9");
  }

  preload() {
    this.load.image(
      "location9_bg",
      "assets/background/backgroundLocation9.png"
    );
    this.load.image(
      "location9-2_bg",
      "assets/background/backgroundLocation9-2.png"
    );

    this.load.image("giftItem", "assets/items/gift.png");
    this.load.image("gift2Item", "assets/items/gift-2.png");

    // 🧦
    this.load.image("sockMenu", "assets/ui/sockMenu.png");

    this.load.audio("TheEnd", "assets/sound/TheEnd.mp3");
  }

  create() {
    this.sound.stopAll();
    this.debug = new LocationDebugger(this, LOCATION_ORDER);

    this.textColors = {
      "&1": "#b3b3b3ff",
      "&2": "#faa3ffff",
      "&3": "#654b0dff",
      "&4": "#495ebcff",
      "&5": "#3142aeff",
      "&6": "#c1b5f7ff",
      "&7": "#ab4b4bff",
      "&8": "#ff4747ff",
      "&9": "#dededeff",
      "&R": "#8c1db1ff",
      "&D": "#1d7321ff",
    };

    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0);

    this.celebrationActive = true; // флаг, чтобы знать, что поток работает
    this.textMessages = [
      "Поздравляем!",
      "С Днем Рождения!",
      "Ура!",
      "С Днюхой!",
    ];
    this.textCountPerBatch = [3, 2, 4]; // по сколько текстов за раз
    this.textColorsKeys = Object.keys(this.textColors);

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
    let startPlayerX = 1200;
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

    setupCamera(this, this.player, 0.02, 0.02);

    // === Фон ===
    this.bg = this.add
      .image(0, 0, "location9_bg")
      .setOrigin(0, 0)
      .setDepth(-1100)
      .setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    this.bg2 = this.add
      .image(0, 0, "location9-2_bg")
      .setOrigin(0, 0)
      .setDepth(0)
      .setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    // === Управление ===
    setupControls(this, this.player, PLAYER_CONFIG, {
      left: "btnLeft",
      right: "btnRight",
      jump: "btnJump",
      action: "btnAction",
    });

    // === Подарок ===
    this.gift = this.physics.add
      .staticImage(WORLD_WIDTH - 2030, WORLD_HEIGHT - 410, "giftItem")
      .setScale(1.4)
      .setDepth(-1);

    this.giftOpened = false;

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "gift") {
          this.openGift();
          // ждем анимацию открытия и вылет носка
          this.time.delayedCall(1500, () => {
            this.bg2.setVisible(false);
            this.spawnCelebrationBatch(); // запускаем поток текста
            this.sound.play("TheEnd", { loop: true, volume: 0.5 });
          });
        }
      },
    });

    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    this.zoneHelper.createZone(
      WORLD_WIDTH - 2150,
      WORLD_HEIGHT - 500,
      220,
      220,
      { id: "gift" }
    );

    // 1 минута
    this.time.delayedCall(30000, () => {
      this.celebrationActive = false; // останавливаем поток текста
      cam.fadeOut(1200, 0, 0, 0);
      cam.once("camerafadeoutcomplete", () => this.scene.start("Location_10"));
    });

    const centerX = WORLD_WIDTH - 2150; // центр сцены, где праздник

    const npcsData = [
      {
        name: "Rostislav",
        atlas: "npcRostislavAtlas",
        framePrefix: "rostislav",
        x: 3000,
        motionType: "bounce",
      },
      {
        name: "Dima",
        atlas: "npcDimaAtlas",
        framePrefix: "dima",
        x: 5000,
        motionType: "horizontal",
      },
      {
        name: "Alex",
        atlas: "npcAlexAtlas",
        framePrefix: "alex",
        x: 3100,
        motionType: "rotate",
      },
      {
        name: "Liza",
        atlas: "npcLizaAtlas",
        framePrefix: "liza",
        x: 5200,
        motionType: "bounce",
      },
      {
        name: "Yasha",
        atlas: "npcYashaAtlas",
        framePrefix: "yasha",
        x: 5400,
        motionType: "horizontal",
      },
      {
        name: "Masha",
        atlas: "npcMashaAtlas",
        framePrefix: "masha",
        x: 3300,
        motionType: "rotate",
      },
      {
        name: "Maks",
        atlas: "npcMaksAtlas",
        framePrefix: "maks",
        x: 4600,
        motionType: "bounce",
      },
      {
        name: "Andrei",
        atlas: "npcAndreiAtlas",
        framePrefix: "npcAndrei",
        x: 4800,
        motionType: "horizontal",
      },
      {
        name: "Emma",
        atlas: "npcEmmaAtlas",
        framePrefix: "npcEmma",
        x: 3400,
        motionType: "bounce",
      },
    ];

    npcsData.forEach((data, i) => {
      const frameName = `${data.framePrefix}0000.png`;

      if (!this.textures.exists(data.atlas)) {
        console.warn(`Atlas ${data.atlas} не найден!`);
        return;
      }

      if (!this.textures.get(data.atlas).has(frameName)) {
        console.warn(`Frame ${frameName} не найден в ${data.atlas}!`);
        return;
      }

      const npc = this.add.sprite(
        data.x - 2300,
        startPlayerY + 210,
        data.atlas,
        frameName
      );
      npc.setOrigin(0.5, 1);
      npc.setDepth(-1);
      npc.setScale(2);
      npc.setFlipX(data.x < centerX);

      const animKey = `${data.name.toLowerCase()}_idle`;
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNames(data.atlas, {
            prefix: data.framePrefix,
            suffix: ".png",
            start: 0,
            end: 4,
            zeroPad: 4,
          }),
          frameRate: 4,
          repeat: -1,
        });
      }

      npc.play(animKey);
      data.npc = npc;
      // Motion
      const delay = i * 150;
      switch (data.motionType) {
        case "bounce":
          this.tweens.add({
            targets: npc,
            y: npc.y - 20,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
            delay,
          });
          break;

        case "horizontal":
          this.tweens.add({
            targets: npc,
            x: npc.x + (npc.x < centerX ? 30 : -30),
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
            delay,
          });
          break;

        case "rotate":
          this.tweens.add({
            targets: npc,
            angle: { from: -10, to: 10 },
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut",
            delay,
          });
          break;
      }
    });
  }

  update() {
    this.updatePlayerMovement();
  }

  // ===============================
  // 🎁 Открытие подарка
  // ===============================
  openGift() {
    if (this.giftOpened) return;
    this.giftOpened = true;

    this.tweens.add({
      targets: this.gift,
      angle: { from: -5, to: 5 },
      scale: 1.2,
      yoyo: true,
      repeat: 4,
      duration: 80,
      onComplete: () => {
        this.gift.setTexture("gift2Item");
        this.spawnSockMenu();
      },
    });
  }

  // ===============================
  // 🧦 Появление носка
  // ===============================
  spawnSockMenu() {
    this.sockMenu = this.add
      .image(this.gift.x, this.gift.y - 40, "sockMenu")
      .setScale(0.4)
      .setAlpha(0)
      .setDepth(-1);

    this.tweens.add({
      targets: this.sockMenu,
      alpha: 1,
      scale: 0.6,
      duration: 400,
      ease: "Back.Out",
      onComplete: () => {
        this.startSockAnimation();
      },
    });
  }

  // ===============================
  // 🧦 Анимации носка
  // ===============================
  startSockAnimation() {
    // Качание
    this.tweens.add({
      targets: this.sockMenu,
      angle: { from: -10, to: 10 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Вылет вверх
    this.tweens.add({
      targets: this.sockMenu,
      y: this.sockMenu.y - 300,
      scale: 0.8,
      duration: 1200,
      ease: "Quad.Out",
      delay: 500,
    });
  }

  spawnCelebrationBatch() {
    if (!this.celebrationActive) return;

    // случайное количество текста в батче
    const batchCount = Phaser.Utils.Array.GetRandom(this.textCountPerBatch);

    const cam = this.cameras.main;

    for (let i = 0; i < batchCount; i++) {
      const msg = Phaser.Utils.Array.GetRandom(this.textMessages);
      const color =
        this.textColors[Phaser.Utils.Array.GetRandom(this.textColorsKeys)];

      const x = Phaser.Math.Between(
        cam.scrollX + 100,
        cam.scrollX + cam.width - 100
      );
      const y = Phaser.Math.Between(
        cam.scrollY + 100,
        cam.scrollY + cam.height - 100
      );

      const text = this.add
        .text(x, y, msg, {
          fontFamily: "IthacaFont, sans-serif",
          fontSize: "48px",
          fill: color,
          fontStyle: "bold",
          stroke: "#000000ff",
          strokeThickness: 6,
        })
        .setOrigin(0.5)
        .setDepth(100)
        .setAlpha(0);

      // Анимация появления и ухода
      this.tweens.add({
        targets: text,
        alpha: 1,
        y: y - Phaser.Math.Between(100, 200),
        angle: Phaser.Math.Between(-15, 15),
        duration: Phaser.Math.Between(1500, 2500),
        ease: "Sine.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: text,
            alpha: 0,
            duration: 800,
            delay: Phaser.Math.Between(1000, 3000), // задержка перед исчезновением
            onComplete: () => text.destroy(),
          });
        },
      });
    }

    // Через случайное время вызываем следующий батч
    this.time.delayedCall(500 + Phaser.Math.Between(0, 1500), () => {
      this.spawnCelebrationBatch();
    });
  }
}
