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
  PuzzleRotateGame,
  WeighingGame,
  MemoryGame,
} from "../../utils/utils.js";

import { LocationDebugger } from "../../utils/locationDebugger.js";
import { LOCATION_ORDER } from "../../main.js";

export class Location_5 extends Phaser.Scene {
  constructor() {
    super("Location_5");
  }

  preload() {
    // фон
    this.load.image(
      "location5_bg",
      "assets/background/backgroundLocation5.png"
    );

    this.load.image("wheelchair", "assets/items/wheelchair.png");

    this.load.image("puzzleImage", "assets/ui/puzzleImage.png");
    this.load.image("scalesImage", "assets/ui/scalesImage.png");
    this.load.image("carImage", "assets/ui/carImage.png");

    for (let i = 0; i <= 17; i++) {
      const num = i.toString().padStart(4, "0");
      this.load.image(`pz${num}`, `assets/ui/puzzle/pz${num}.png`);
    }

    for (let i = 0; i <= 3; i++) {
      const num = i.toString().padStart(4, "0");
      this.load.image(`pr${num}`, `assets/ui/products/pr${num}.png`);
    }

    for (let i = 0; i <= 13; i++) {
      const num = i.toString().padStart(4, "0");
      this.load.image(`pt${num}`, `assets/ui/pit/pt${num}.png`);
    }

    // Saleswoman
    this.load.atlas(
      "npcSaleswomanAtlas",
      "assets/npc/saleswoman/npcSaleswomanAtlas.png",
      "assets/npc/saleswoman/npcSaleswomanAtlas.json"
    );
    // Yasha
    this.load.atlas(
      "npcYashaAtlas",
      "assets/npc/yasha/npcYashaAtlas.png",
      "assets/npc/yasha/npcYashaAtlas.json"
    );
    // Masha
    this.load.atlas(
      "npcMashaAtlas",
      "assets/npc/masha/npcMashaAtlas.png",
      "assets/npc/masha/npcMashaAtlas.json"
    );
    // Mask
    this.load.atlas(
      "npcMaksAtlas",
      "assets/npc/maks/npcMaksAtlas.png",
      "assets/npc/maks/npcMaksAtlas.json"
    );
    // Worker
    this.load.atlas(
      "npcWorkerAtlas",
      "assets/npc/worker/npcWorkerAtlas.png",
      "assets/npc/worker/npcWorkerAtlas.json"
    );
  }

  create() {
    this.debug = new LocationDebugger(this, LOCATION_ORDER);
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0); // Fade-in из чёрного

    this.inDoorZone = false; // следим, внутри ли игрок
    this.doorOpened = false; // следим, в каком состоянии дверь

    const zoom = 2;
    const WORLD_WIDTH = 3840 * zoom;
    const WORLD_HEIGHT = 1080 * zoom;

    new fullscreenButton(this);

    this.ui = new UIManager(this);
    this.dialog = new Dialog(this);

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // === Платформа ===
    this.platforms = this.physics.add.staticGroup();
    const ground = this.platforms
      .create(WORLD_WIDTH / 2, WORLD_HEIGHT - 160)
      .setDisplaySize(WORLD_WIDTH, 160)
      .refreshBody();
    ground.visible = false;

    // === Игрок ===
    this.player = createPlayer(this, 0, 1700);
    this.physics.add.collider(this.player, this.platforms);

    this.player.setDisplaySize(
      PLAYER_CONFIG.width * zoom,
      PLAYER_CONFIG.height * zoom
    );

    // Камера
    setupCamera(this, this.player, 0.02, 0.02);

    // === Фон ===
    this.bg = this.add
      .image(0, 0, "location5_bg")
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

    // === ДВЕРЬ ===
    // Создание двери
    this.door = this.physics.add
      .sprite(-160, 1320, "doorOpenAtlas", "doorOpen0000.png")
      .setOrigin(0, 0)
      .setDepth(-500)
      .setImmovable(true);
    this.door.setScale(zoom); // ← увеличиваем под zoom
    this.door.body.setAllowGravity(false);
    this.door.body.setSize(this.door.width * 1.3, this.door.height * 1.3);

    // Пересечение игрока с дверью
    this.physics.add.overlap(this.player, this.door, () => {
      this.openDoor();
    });

    // === Панели ===

    const puzzlePanel = new UIPanel(
      this,
      this.add.image(0, 0, "puzzleImage").setOrigin(0.5)
    );
    this.ui.addPanel("puzzleImage", puzzlePanel);
    const puzzleContainer = this.add.container(0, 0).setScrollFactor(0);
    puzzlePanel.panel.add(puzzleContainer);
    puzzlePanel.setGame(
      new PuzzleRotateGame(this, puzzleContainer, { uiPanel: puzzlePanel })
    );

    const scalesImage = this.add.image(0, 0, "scalesImage").setOrigin(0.5);
    const scalesPanel = new UIPanel(this, scalesImage);
    this.ui.addPanel("scalesImage", scalesPanel);
    const scaleGame = new WeighingGame(this, scalesPanel.panel);
    scalesPanel.setGame(scaleGame);
    this.events.on("weighing:win", () => {
      scalesPanel.hide();
    });

    const carPanel = new UIPanel(
      this,
      this.add.image(0, 0, "carImage").setOrigin(0.5)
    );
    this.ui.addPanel("carImage", carPanel);
    const carContainer = this.add.container(0, 0).setScrollFactor(0);
    carPanel.panel.add(carContainer);
    carPanel.setGame(new MemoryGame(this, carContainer, { uiPanel: carPanel }));

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-8") {
          cam.fadeOut(1200, 0, 0, 0);
          GameState.lastDoor = "door-8";
          cam.once("camerafadeoutcomplete", () =>
            this.scene.start("Location_4")
          );
        }

        if (data.id === "npcSaleswoman") {
          if (GameState.npcSaleswomanPre == true) {
            this.dialog.show([
              "Здравствуйте, можно молока?",
              "&4Ой, только тебя не хватает, у меня тут сразу трое таких же покупателей, не успеваю...",
            ]);
            GameState.npcSaleswomanPre = false;
          } else {
            if (
              GameState.npcYashaQuestComplate &&
              GameState.npcMashaQuestComplate &&
              GameState.npcMaksQuestComplate
            ) {
              this.dialog.show([
                "&4А, вижу, вы все сделали! Молодцы!",
                "&4Что ж, говори, чего тебе нужно?",
                "Мне, пожалуйста, молока.",
                "&4Ой нет, молоко только что закончилось...",
                "Что?! Не может быть!",
                "&4Приходи завтра — обещаю, будет свеженькое.",
                "Ладно, придётся подождать.",
              ]);
              GameState.nextLevel3 = true;
            } else {
              this.dialog.show([
                "&4Ой, милая, мне прямо некогда сейчас.",
                "&4Попробуй прийти позже.",
              ]);
            }
          }
        }
        if (data.id === "npcYasha") {
          if (GameState.npcYashaPre === true) {
            this.dialog.show([
              "Эй, Яшка! Что нового?",
              "&5Привет! Ищу один продукт, никак не могу найти... Поможешь?",
            ]);
            GameState.npcYashaPre = false;
          } else {
            if (GameState.puzzleGameComplate === true) {
              this.dialog.show([
                "&5Фух! Наконец-то! Ты реальна спасла меня, спасибо!",
              ]);
              GameState.npcYashaQuestComplate = true;
            } else {
              this.dialog.show([
                "&5Все ещё ищу... Похоже, он спрятался от меня.",
              ]);
            }
          }
        }
        if (data.id === "npcMasha") {
          if (GameState.npcMashaPre === true) {
            this.dialog.show([
              "Привет, Маша!",
              "&6О, привет! Скажи честно, ты гений?",
              "&6Я пытаюсь сделать 700 грамм… а получается либо 699, либо 701! Это какой-то заговор!",
            ]);
            GameState.npcMashaPre = false;
          } else {
            if (GameState.scalesGameComplate === true) {
              this.dialog.show(["&6Ого! Ты смогла! Я в шоке, спасибки!"]);
              GameState.npcMashaQuestComplate = true;
            } else {
              this.dialog.show(["&6Весы издеваются надо мной!"]);
            }
          }
        }
        if (data.id === "npcMaks") {
          if (GameState.npcMaksPre === true) {
            this.dialog.show([
              "Привет, Максим! Что случилось?",
              "&7Привет… Тут проблема: никак не могу выбрать инвалидную коляску.",
              "&7Если есть идеи — поговори с тем дядей с усами, он расскажет что к чему.",
            ]);
            GameState.npcMaksPre = false;
          } else {
            if (GameState.carGameComplate === true) {
              this.dialog.show(["&7Отлично! Спасибо тебе большое!"]);
              GameState.npcMaksQuestComplate = true;
            } else {
              this.dialog.show([
                "&7Эх… Легче было бы машину выбирать, честно.",
              ]);
            }
          }
        }

        if (data.id === "puzzle") {
          if (GameState.npcYashaPre === false) {
            this.ui.show("puzzleImage");
          }
        }
        if (data.id === "scales") {
          if (GameState.npcMashaPre === false) {
            this.ui.show("scalesImage");
          }
        }
        if (data.id === "npcWorker") {
          if (GameState.npcWorkerPre === true) {
            this.dialog.show([
              "&4Приветствую.",
              "&4Помоги-ка старику: парень никак не выберет подходящую коляску.",
              "&4Взгляни на варианты.",
            ]);
            this.ui.show("carImage");
            GameState.npcWorkerPre = false;
          } else {
            this.ui.show("carImage");
          }
        }
      },
    });

    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    this.zoneHelper.createZone(-160, 1320, 420, 300, { id: "door-8" });
    this.zoneHelper.createZone(1250, 1340, 220, 300, { id: "npcSaleswoman" });
    this.zoneHelper.createZone(1880, 1550, 220, 300, { id: "npcYasha" });
    this.puzzleZone = this.zoneHelper.createZone(2500, 1400, 300, 300, {
      id: "puzzle",
    });
    this.zoneHelper.createZone(4000, 1500, 200, 300, { id: "npcMasha" });
    this.scalesZone = this.zoneHelper.createZone(4250, 1450, 200, 200, {
      id: "scales",
    });
    this.zoneHelper.createZone(5600, 1380, 200, 300, { id: "npcMaks" });
    this.npcWorkerZone = this.zoneHelper.createZone(7300, 1300, 200, 300, {
      id: "npcWorker",
    });
    // === nps ===

    // === NPC Saleswoman ===
    this.npcSaleswoman = this.add.sprite(
      1360,
      WORLD_HEIGHT - 540,
      "npcSaleswomanAtlas",
      "saleswoman0000.png"
    );
    this.npcSaleswoman.setOrigin(0.5, 1);
    this.npcSaleswoman.setDepth(-1);
    this.npcSaleswoman.setScale(2);
    if (!this.anims.exists("saleswoman_idle")) {
      this.anims.create({
        key: "saleswoman_idle",
        frames: this.anims.generateFrameNames("npcSaleswomanAtlas", {
          prefix: "saleswoman",
          suffix: ".png",
          start: 0,
          end: 14,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.npcSaleswoman.play("saleswoman_idle");

    // === NPC Yasha ===
    this.npcYasha = this.add.sprite(
      2000,
      WORLD_HEIGHT - 300,
      "npcYashaAtlas",
      "yasha0000.png"
    );
    this.npcYasha.setOrigin(0.5, 1);
    this.npcYasha.setDepth(-1);
    this.npcYasha.setScale(2);
    if (!this.anims.exists("yasha_idle")) {
      this.anims.create({
        key: "yasha_idle",
        frames: this.anims.generateFrameNames("npcYashaAtlas", {
          prefix: "yasha",
          suffix: ".png",
          start: 0,
          end: 9,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.npcYasha.play("yasha_idle");

    // === NPC Masha ===
    this.npcMasha = this.add.sprite(
      4100,
      WORLD_HEIGHT - 260,
      "npcMashaAtlas",
      "masha0000.png"
    );
    this.npcMasha.setOrigin(0.5, 1);
    this.npcMasha.setDepth(-1);
    this.npcMasha.setScale(2);
    if (!this.anims.exists("masha_idle")) {
      this.anims.create({
        key: "masha_idle",
        frames: this.anims.generateFrameNames("npcMashaAtlas", {
          prefix: "masha",
          suffix: ".png",
          start: 0,
          end: 10,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.npcMasha.play("masha_idle");

    // === NPC Maks ===
    this.npcMaks = this.add.sprite(
      5700,
      WORLD_HEIGHT - 260,
      "npcMaksAtlas",
      "maks0000.png"
    );
    this.npcMaks.setOrigin(0.5, 1);
    this.npcMaks.setDepth(-1);
    this.npcMaks.setScale(2);
    if (!this.anims.exists("maks_idle")) {
      this.anims.create({
        key: "maks_idle",
        frames: this.anims.generateFrameNames("npcMaksAtlas", {
          prefix: "maks",
          suffix: ".png",
          start: 0,
          end: 9,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.npcMaks.play("maks_idle");

    this.wheelchair = this.add.sprite(5400, WORLD_HEIGHT - 260, "wheelchair");
    this.wheelchair.setOrigin(0.5, 1);
    this.wheelchair.setDepth(-1);
    this.wheelchair.setScale(2);
    this.wheelchair.setFlipX(true);
    this.wheelchair.setVisible(false);

    // === NPC Worker ===
    this.npcWorker = this.add.sprite(
      7400,
      WORLD_HEIGHT - 300,
      "npcWorkerAtlas",
      "worker0000.png"
    );
    this.npcWorker.setOrigin(0.5, 1);
    this.npcWorker.setDepth(-1);
    this.npcWorker.setScale(2);
    if (!this.anims.exists("worker_idle")) {
      this.anims.create({
        key: "worker_idle",
        frames: this.anims.generateFrameNames("npcWorkerAtlas", {
          prefix: "worker",
          suffix: ".png",
          start: 0,
          end: 9,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.npcWorker.play("worker_idle");
  }

  update() {
    this.updatePlayerMovement();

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

    // Проверяем завершение игр и убираем зоны
    if (GameState.puzzleGameComplate) {
      this.zoneHelper.removeZone(this.puzzleZone);
    }
    if (GameState.scalesGameComplate) {
      this.zoneHelper.removeZone(this.scalesZone);
    }
    if (GameState.carGameComplate) {
      this.zoneHelper.removeZone(this.npcWorkerZone);
    }

    // Показываем коляску при завершении мини-игры
    if (GameState.carGameComplate && !this.wheelchair.visible) {
      this.wheelchair.setVisible(true);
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
