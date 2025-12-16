import {
  PLAYER_CONFIG,
  createPlayer,
  setupCamera,
  setupControls,
  preloadBackground,
  createBackground,
  ZoneHelper,
  fullscreenButton,
  Dialog,
  GameState,
  UIManager,
  UIPanel,
  FlyingEmoji,
} from "../../utils/utils.js";

import { LocationDebugger } from "../../utils/locationDebugger.js";
import { LOCATION_ORDER } from "../../main.js";

export class Location_1 extends Phaser.Scene {
  constructor() {
    super("Location_1");
  }

  preload() {
    // --- Кнопки ---
    this.load.image("btnLeft", "assets/ui/left.png");
    this.load.image("btnRight", "assets/ui/right.png");
    this.load.image("btnJump", "assets/ui/up.png");
    this.load.image("btnAction", "assets/ui/action.png");

    // --- Задний фон ---
    preloadBackground(
      this,
      "location1_bg",
      "assets/background/backgroundLocation1-1.png"
    );
    preloadBackground(
      this,
      "location1-2_bg",
      "assets/background/backgroundLocation1-2.png"
    );

    // --- Idle и анимация ---
    this.load.image("player_idle", "assets/player/player.png");

    this.load.image("hintAction", "assets/ui/hintAction.png");

    // спрайты анимации движения
    this.load.atlas(
      "playerMoveAtlas",
      "assets/player/animationMove/playerMoveAtlas.png",
      "assets/player/animationMove/playerMoveAtlas.json"
    );

    // спрайты анимации стояния
    this.load.atlas(
      "playerStayAtlas",
      "assets/player/animationStay/playerStayAtlas.png",
      "assets/player/animationStay/playerStayAtlas.json"
    );

    this.load.atlas(
      "playerStayClothesAtlas",
      "assets/player/animationStay/clothes/playerStayClothesAtlas.png",
      "assets/player/animationStay/clothes/playerStayClothesAtlas.json"
    );

    this.load.atlas(
      "playerMoveClothesAtlas",
      "assets/player/animationMove/clothes/playerMoveClothesAtlas.png",
      "assets/player/animationMove/clothes/playerMoveClothesAtlas.json"
    );

    // эмодзи
    this.load.image("emojiSuprise", "assets/ui/emoji/surprise.png");
    this.load.image("emojiAnger", "assets/ui/emoji/anger.png");
    this.load.image("emojiCrown", "assets/ui/emoji/crown.png");
    this.load.image("emojiCandy", "assets/ui/emoji/candy.png");
    this.load.image("emojiKey", "assets/ui/emoji/key.png");
    this.load.image("emojiSmile", "assets/ui/emoji/smile.png");

    this.load.audio("jump", "assets/sound/jump.mp3");
    this.load.audio("ui", "assets/sound/ui.mp3");
    this.load.audio("action", "assets/sound/action.mp3");
    this.load.audio("light", "assets/sound/light.mp3");
    this.load.audio("door", "assets/sound/door.mp3");
    this.load.audio("dog", "assets/sound/dog.mp3");
    this.load.audio("odeshda", "assets/sound/odeshda.mp3");
    this.load.audio("dog-lay", "assets/sound/dog-lay.mp3");
    this.load.audio("in", "assets/sound/in.mp3");
  }

  create() {
    this.debug = new LocationDebugger(this, LOCATION_ORDER);
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0); // Fade-in из чёрного
    const zoom = 1.05;
    this.dialog = new Dialog(this);
    // === Размер мира ===
    const WORLD_WIDTH = 1920 * zoom;
    const WORLD_HEIGHT = 1080 * zoom;

    if (GameState.dialogLoc1 == true) {
      new FlyingEmoji(
        this,
        "emojiSuprise", // ключ png, заранее загруженный в preload
        WORLD_WIDTH / 2 + 100, // позиция
        WORLD_HEIGHT - 550,
        {
          delay: 100, // задержка (мс)
          rise: 10, // насколько поднимется
          duration: 4000, // длительность
        }
      );
      this.dialog.show(["Почему так темно?!", "Нужно включить свет."]);
      GameState.dialogLoc1 = false;
    }

    new fullscreenButton(this);

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // === Платформа ===
    this.platforms = this.physics.add.staticGroup();
    const ground = this.platforms
      .create(WORLD_WIDTH / 2, WORLD_HEIGHT - 80)
      .setDisplaySize(WORLD_WIDTH, 160)
      .refreshBody();

    ground.visible = false;

    // === Фон ===
    this.bg = createBackground(this, "location1_bg", WORLD_WIDTH, WORLD_HEIGHT);

    // === Игрок ===
    let startPlayerX = WORLD_WIDTH / 2;
    let startPlayerY = WORLD_HEIGHT - 500;
    if (GameState.lastDoor === "door-2") {
      startPlayerX = 1800;
    }
    if (GameState.lastDoor === "wardrobe") {
      startPlayerX = 1500;
    }
    this.player = createPlayer(this, startPlayerX, startPlayerY);
    this.physics.add.collider(this.player, this.platforms);

    if (GameState.clothes == true) {
      this.player.setDisplaySize(
        PLAYER_CONFIG.width * 2.05 * zoom,
        PLAYER_CONFIG.height * 2.05 * zoom
      );
    } else {
      this.player.setDisplaySize(
        PLAYER_CONFIG.width * 1.8 * zoom,
        PLAYER_CONFIG.height * 1.8 * zoom
      );
    }

    this.player.setPipeline("Light2D");

    // === Камера ===
    setupCamera(this, this.player, 0.02, 0.02);

    // === Управление ===
    setupControls(this, this.player, PLAYER_CONFIG, {
      left: "btnLeft",
      right: "btnRight",
      jump: "btnJump",
      action: "btnAction",
    });

    this.zoneHelper = new ZoneHelper(this, this.player, {
      hintImage: "hintAction",
      testMode: false,
      onAction: (data) => {
        if (data.id === "door-1") {
          if (GameState.lightOn == true) {
            const cam = this.cameras.main;
            GameState.lastDoor = "door-1";
            cam.fadeOut(1200, 0, 0, 0); // 1200мс, fade в черный
            cam.once("camerafadeoutcomplete", () => {
              this.scene.start("Location_2");
              this.sound.play("door");
            });
          } else {
            this.dialog.show(["Я нечего не вижу!"]);
          }
        }
        if (data.id === "window") {
          this.dialog.show(["Хорошо замело..."]);
        }
        if (data.id === "bed") {
          if (GameState.lightOn === true) {
            this.dialog.show(["Я только встала."]);
          } else {
            this.dialog.show(["Я нечего не вижу!"]);
          }
        }
        if (data.id === "wardrobe") {
          if (GameState.lightOn == true) {
            if (GameState.door3Triger == true) {
              const cam = this.cameras.main;
              GameState.lastDoor = "wardrobe";
              cam.fadeOut(1200, 0, 0, 0); // 1200мс, fade в черный
              cam.once("camerafadeoutcomplete", () => {
                GameState.clothes = true;
                this.scene.start("Location_1");
                this.sound.play("odeshda");
              });
            } else {
              this.dialog.show(["И зачем мне в шкаф?"]);
            }
          } else {
            this.dialog.show(["Я нечего не вижу!"]);
          }
        }
        if (data.id === "switch") {
          if (GameState.lightOn) return; // свет уже включен — ничего не делаем
          this.sound.play("light", { volume: 0.5 });

          // Меняем фон
          this.bg.setTexture("location1-2_bg");

          // Убираем зону
          const index = this.zoneHelper.zones.indexOf(
            this.zoneHelper.visibleZone
          );
          if (index !== -1) {
            this.zoneHelper.zones[index].destroy();
            this.zoneHelper.zones.splice(index, 1);
          }

          // Скрываем подсказку
          this.zoneHelper.hideHint();

          // Сброс видимой зоны
          this.zoneHelper.visibleZone = null;

          // === Возвращаем нормальный свет для мира ===
          this.lights.setAmbientColor(0xffffff);
          this.player.resetPipeline();

          this.dialog.show([
            "Где же мой второй носок? Еще и мой телефон разряжен...",
            "И зарядку не видно",
            "Опять её сперли!",
          ]);

          GameState.lightOn = true;
        }
      },
    });

    // Создание зоны
    if (!GameState.lightOn) {
      this.zoneHelper.createZone(1970, 650, 50, 100, { id: "switch" });
    }
    this.zoneHelper.createZone(1620, 400, 330, 500, { id: "door-1" });
    this.zoneHelper.createZone(1111, 300, 445, 600, { id: "wardrobe" });
    this.zoneHelper.createZone(912, 530, 20, 200, { id: "window" });
    this.zoneHelper.createZone(20, 650, 820, 400, { id: "bed" });

    // Действие
    this.onAction = () => {
      if (this.zoneHelper) {
        this.zoneHelper.scene.zoneActionTriggered();
      }
    };

    // === Свет ===
    this.lights.enable();

    if (GameState.lightOn) {
      // если свет уже включен — делаем нормальный свет сразу
      this.lights.setAmbientColor(0xffffff);
      this.player.resetPipeline(); // игрок не светится
    } else {
      this.lights.setAmbientColor(0x333333); // общий тёмный свет
      this.extraLight = this.lights.addLight(700, 520, 190).setIntensity(0.3);
      this.extraLight = this.lights.addLight(900, 470, 200).setIntensity(0.2);
      this.extraLight = this.lights.addLight(900, 600, 200).setIntensity(0.2);
    }

    // Невидимая стена
    this.testWall = this.physics.add
      .staticImage(754, 800, null) // null = без текстуры
      .setDisplaySize(50, 400) // ширина и высота стены
      .refreshBody();

    // Для теста делаем видимой
    this.testWall.visible = false;

    // Столкновение с игроком
    this.physics.add.collider(this.player, this.testWall);
  }

  update() {
    this.updatePlayerMovement();

    // Свет следует за игроком
    if (this.playerLight) {
      this.playerLight.x = this.player.x;
      this.playerLight.y = this.player.y;
    }
  }
}
