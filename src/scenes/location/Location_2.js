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

export class Location_2 extends Phaser.Scene {
  constructor() {
    super("Location_2");
  }

  preload() {
    // UI кнопки
    this.load.image("btnLeft", "assets/ui/left.png");
    this.load.image("btnRight", "assets/ui/right.png");
    this.load.image("btnJump", "assets/ui/up.png");
    this.load.image("btnAction", "assets/ui/action.png");

    // фон
    this.load.image(
      "location2_bg",
      "assets/background/backgroundLocation2.png"
    );

    // предметы
    for (let i = 0; i <= 6; i++) {
      const num = i.toString().padStart(2, "0");
      this.load.image(`items${i}`, `assets/ui/fridgeItems/items${num}.png`);
    }

    // панели и стрелки
    this.load.image("arrowSwitch", "assets/ui/arrowUI.png");
    this.load.image("fridgeImage", "assets/ui/fridgeImage.png");
    this.load.image("pictureImage", "assets/ui/pictureImage.png");
    this.load.image("hangerImage", "assets/ui/hangerImage.png");
    this.load.image("dumbaImage", "assets/ui/dumbaImage.png");

    // ANDREI
    this.load.atlas(
      "npcAndreiAtlas",
      "assets/npc/andrei/npcAndreiAtlas.png",
      "assets/npc/andrei/npcAndreiAtlas.json"
    );

    // EMMA
    this.load.atlas(
      "npcEmmaAtlas",
      "assets/npc/emma/npcEmmaAtlas.png",
      "assets/npc/emma/npcEmmaAtlas.json"
    );
    this.load.atlas(
      "npcEmmaCrownAtlas",
      "assets/npc/emma/crown/npcEmmaCrownAtlas.png",
      "assets/npc/emma/crown/npcEmmaCrownAtlas.json"
    );
  }

  create() {
    this.debug = new LocationDebugger(this, LOCATION_ORDER);
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0); // Fade-in из чёрного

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
    let startPlayerX = 350;
    let startPlayerY = WORLD_HEIGHT - 500;
    if (GameState.lastDoor === "door-4") {
      startPlayerX = 7200;
    }
    if (GameState.lastDoor === "door-2") {
      startPlayerX = 350;
    }
    this.player = createPlayer(this, startPlayerX, startPlayerY);
    this.physics.add.collider(this.player, this.platforms);

    if (GameState.clothes == true) {
      this.player.setDisplaySize(
        PLAYER_CONFIG.width * 1.05 * zoom,
        PLAYER_CONFIG.height * 1.05 * zoom
      );
    } else {
      this.player.setDisplaySize(
        PLAYER_CONFIG.width * zoom,
        PLAYER_CONFIG.height * zoom
      );
    }

    // Камера
    setupCamera(this, this.player, 0.02, 0.02);

    // === Фон ===
    this.bg = this.add
      .image(0, 0, "location2_bg")
      .setOrigin(0, 0)
      .setDepth(-1000);
    this.bg.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);

    // === Управление ===
    setupControls(this, this.player, PLAYER_CONFIG, {
      left: "btnLeft",
      right: "btnRight",
      jump: "btnJump",
      action: "btnAction",
    });

    // === Панели ===
    // 1. Холодильник
    const fridgeImage = this.add.image(0, 0, "fridgeImage").setOrigin(0.5);
    const fridgePanel = new UIPanel(this, fridgeImage);
    this.ui.addPanel("fridgeImage", fridgePanel);
    fridgePanel.setGame(new FridgeGame(this, fridgePanel.panel));

    // 2. Картина
    const pictureImage = this.add.image(0, 0, "pictureImage").setOrigin(0.5);
    this.ui.addPanel("pictureImage", new UIPanel(this, pictureImage));

    // 3. Вешалка
    const hangerImage = this.add.image(0, 0, "hangerImage").setOrigin(0.5);
    this.ui.addPanel("hangerImage", new UIPanel(this, hangerImage));

    // 4. Dumba / SausageGame
    const dumbaImage = this.add.image(0, 0, "dumbaImage").setOrigin(0.5);
    const dumbaPanel = new UIPanel(this, dumbaImage);
    this.ui.addPanel("dumbaImage", dumbaPanel);
    const sausageGame = new SausageGame(this, dumbaPanel.panel);

    // === ZoneHelper ===
    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-2") {
          cam.fadeOut(1200, 0, 0, 0);
          GameState.lastDoor = "door-2";
          cam.once(
            "camerafadeoutcomplete",
            () => this.scene.start("Location_1"),
            this.sound.play("door")
          );
        }
        if (data.id === "door-3") {
          if (GameState.sausageGame === false) {
            this.dialog.show(["Мне нужен ключ."]);
          } else {
            if (GameState.door3Pre === true) {
              this.dialog.show(["Я не могу выйти на улицу в такой мороз!"]);
              GameState.door3Triger = true;
              GameState.door3Pre = false;
            } else {
              if (GameState.clothes == true) {
                cam.fadeOut(1200, 0, 0, 0);
                GameState.lastDoor = "door-3";
                cam.once(
                  "camerafadeoutcomplete",
                  () => this.scene.start("Location_3"),
                  this.sound.play("door")
                );
              } else {
                GameState.door3Triger = true;
                this.dialog.show(["Я не могу выйти на улицу в такой мороз!"]);
              }
            }
          }
        }
        if (data.id === "wall") this.dialog.show(["Кому-то знатно влетит..."]);
        if (data.id === "fridge") this.ui.show("fridgeImage");
        if (data.id === "picture") this.ui.show("pictureImage");
        if (data.id === "hanger") this.ui.show("hangerImage");
        if (data.id === "dumba") this.ui.show("dumbaImage");
        if (data.id === "npcAndrei") {
          if (GameState.npcAndreiPre == true) {
            new FlyingEmoji(
              this,
              "emojiSuprise", // ключ png, заранее загруженный в preload
              this.player.x + 100, // позиция
              this.player.y - 200,
              {
                delay: 6000, // задержка (мс)
                rise: 30, // насколько поднимется
                duration: 9000, // длительность
              }
            );
            new FlyingEmoji(
              this,
              "emojiAnger", // ключ png, заранее загруженный в preload
              this.player.x + 100, // позиция
              this.player.y - 200,
              {
                delay: 19000, // задержка (мс)
                rise: 30, // насколько поднимется
                duration: 9000, // длительность
              }
            );
            this.dialog.show([
              "Андрей C., ты не видел мою зарядку?",
              "&1Она у меня.",
              "Что?! Верни сейчас же!",
              "&1Э-э, нет. Дай что-нибудь взамен — тогда, может быть, подумаю.",
              "Серьёзно?!",
              "&1Мама всё равно не дома.",
              "Ты меня реально раздражаешь!",
            ]);
            GameState.npcAndreiPre = false;
          } else {
            if (GameState.questCandy == true) {
              this.dialog.show([
                "&1Ну хотел — получи, ладно уж.",
                "&1Держи.",
                "Наглый ты.",
              ]);
              GameState.nextLevel2 = true;
            } else {
              this.dialog.show(["&1Без взятки — нет зарядки."]);
            }
          }
        }
        if (data.id === "npcEmma") {
          if (GameState.npcEmmaPre == true) {
            this.dialog.show([
              "Эмма Б., тебе не пора ли домой?",
              "&2Нет, принцессы идут, куда хотят.",
              "Ты правда принцесса?",
              "&2Да, но корона временно отсутствует... Принеси её, и я отдам тебе конфету.",
              "Ладно, постараюсь найти.",
            ]);
            GameState.npcEmmaPre = false;
          } else {
            if (GameState.questCrown == true) {
              new FlyingEmoji(
                this,
                "emojiCrown", // ключ png, заранее загруженный в preload
                this.player.x + 100, // позиция
                this.player.y - 200,
                {
                  delay: 1000, // задержка (мс)
                  rise: 30, // насколько поднимется
                  duration: 8000, // длительность
                }
              );
              new FlyingEmoji(
                this,
                "emojiCandy", // ключ png, заранее загруженный в preload
                this.player.x + 100, // позиция
                this.player.y - 200,
                {
                  delay: 6000, // задержка (мс)
                  rise: 30, // насколько поднимется
                  duration: 9000, // длительность
                }
              );
              this.dialog.show([
                "&2О спасибо спасибо спасибо!",
                "&2Вот держи конфету!",
                "Агась",
              ]);
              GameState.questCandy = true;
              this.npcEmma.play("emma_crown_idle", true);
            } else {
              this.dialog.show(["&2Мне нужна корона!"]);
            }
          }
        }
      },
    });

    // === Зоны ===
    this.zoneHelper.createZone(200, 1300, 320, 500, { id: "door-2" });
    this.zoneHelper.createZone(0, 1500, 190, 400, { id: "wall" });
    this.zoneHelper.createZone(1500, 1260, 340, 600, { id: "fridge" });
    this.zoneHelper.createZone(4170, 1260, 400, 300, { id: "picture" });
    this.zoneHelper.createZone(5570, 1400, 150, 420, { id: "hanger" });
    this.zoneHelper.createZone(7040, 1300, 320, 500, { id: "door-3" });

    this.zoneHelper.createZone(2850, 1540, 290, 500, { id: "npcAndrei" });
    this.zoneHelper.createZone(4860, 1580, 290, 500, { id: "npcEmma" });

    // Зона dumba
    const dumbaZone = this.zoneHelper.createZone(6620, 1600, 260, 220, {
      id: "dumba",
    });

    // === Если игра уже пройдена — скрываем панель и удаляем зону правильно ===
    const removeDumbaZone = () => {
      dumbaPanel.hide();

      const index = this.zoneHelper.zones.indexOf(dumbaZone);
      if (index !== -1) {
        this.zoneHelper.zones[index].destroy();
        this.zoneHelper.zones.splice(index, 1);
      }

      this.zoneHelper.hideHint();
      this.zoneHelper.visibleZone = null;
    };

    if (GameState.sausageGame) removeDumbaZone();

    // Подписка на победу в SausageGame
    sausageGame.onWin = () => {
      removeDumbaZone();
      GameState.sausageGame = true;
    };

    // === onAction для zoneHelper ===
    this.onAction = () => {
      if (this.zoneHelper) this.zoneHelper.scene.zoneActionTriggered();
    };

    // === nps ===

    // === NPC Andrei ===
    this.npcAndrei = this.add.sprite(
      3000,
      WORLD_HEIGHT - 300,
      "npcAndreiAtlas",
      "npcAndrei0000.png"
    );
    this.npcAndrei.setOrigin(0.5, 1);
    this.npcAndrei.setDepth(-1);
    this.npcAndrei.setScale(2);
    if (!this.anims.exists("andrei_idle")) {
      this.anims.create({
        key: "andrei_idle",
        frames: this.anims.generateFrameNames("npcAndreiAtlas", {
          prefix: "npcAndrei",
          suffix: ".png",
          start: 0,
          end: 10,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.npcAndrei.play("andrei_idle");

    // === NPC Emma ===
    this.npcEmma = this.add.sprite(
      5000,
      WORLD_HEIGHT - 300,
      "npcEmmaAtlas",
      "npcEmma0000.png"
    );
    this.npcEmma.setOrigin(0.5, 1);
    this.npcEmma.setDepth(-1);
    this.npcEmma.setScale(2);

    if (!this.anims.exists("emma_idle")) {
      this.anims.create({
        key: "emma_idle",
        frames: this.anims.generateFrameNames("npcEmmaAtlas", {
          prefix: "npcEmma",
          suffix: ".png",
          start: 0,
          end: 10,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }

    if (!this.anims.exists("emma_crown_idle")) {
      this.anims.create({
        key: "emma_crown_idle",
        frames: this.anims.generateFrameNames("npcEmmaCrownAtlas", {
          prefix: "npcEmmaCrown",
          suffix: ".png",
          start: 0,
          end: 9,
          zeroPad: 4,
        }),
        frameRate: 10,
        repeat: -1,
      });
    }

    this.npcEmma.play("emma_idle");
  }

  update() {
    this.updatePlayerMovement();
  }
}
