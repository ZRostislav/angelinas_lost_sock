import { fullscreenButton } from "../utils/fullscreenButton.js";

export class Menu extends Phaser.Scene {
  constructor() {
    super("Menu");
  }

  preload() {
    this.load.image("sockMenu", "assets/ui/sockMenu.png");
    this.load.image("startBtn", "assets/ui/startBtn.png");

    // Два фона
    this.load.image("bg1", "assets/ui/backgroundMenu__1.jpeg");
    this.load.image("bg2", "assets/ui/backgroundMenu__2.jpeg");

    this.load.image("fullscreenIcon", "assets/ui/zoom.png");

    this.load.audio("music", "assets/sound/music.mp3");
    this.load.audio("musicSector1", "assets/sound/musicSector1.mp3");
    this.load.audio("musicSector2", "assets/sound/musicSector2.mp3");
  }

  create() {
    // -----------------------------
    // 🎵 Музыка с плавным появлением
    // -----------------------------
    if (!this.music) {
      this.music = this.sound.add("music", {
        loop: true,
        volume: 0, // старт с нуля
      });

      this.music.play();

      // Плавное увеличение громкости
      this.tweens.add({
        targets: this.music,
        volume: 1, // конечная громкость
        duration: 3000, // 3 секунды
        ease: "Sine.easeInOut",
      });
    }

    const { width, height } = this.cameras.main;
    new fullscreenButton(this);
    // -----------------------------
    // 🎬 Плавное появление всей сцены
    // -----------------------------
    const cam = this.cameras.main;
    cam.fadeIn(1200, 0, 0, 0); // Fade-in из чёрного

    // -----------------------------
    // 🎨 Фоны
    // -----------------------------
    this.bg1 = this.add.image(width / 2, height / 2, "bg1").setOrigin(0.5);
    this.bg2 = this.add.image(width / 2, height / 2, "bg2").setOrigin(0.5);
    this.bg2.setAlpha(0);

    // Мгновенная смена каждые 0.9 сек
    this.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => {
        const a = this.bg1.alpha === 1 ? 0 : 1;
        this.bg1.setAlpha(a);
        this.bg2.setAlpha(1 - a);
      },
    });

    // -----------------------------
    // ❄ СНЕГ
    // -----------------------------
    const flakes = this.add.group();
    const flakesCount = 300;
    for (let i = 0; i < flakesCount; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(-height, 0);
      const size = Phaser.Math.Between(1, 4);
      const alpha = Phaser.Math.FloatBetween(0.15, 1);

      const flake = this.add.circle(x, y, size, 0xffffff).setAlpha(alpha);
      flake.speedY = Phaser.Math.FloatBetween(0.6, 2.6);
      flake.speedX = Phaser.Math.FloatBetween(-0.4, 0.4);
      flakes.add(flake);
    }

    this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        flakes.getChildren().forEach((flake) => {
          flake.y += flake.speedY;
          flake.x += flake.speedX * Math.sin(flake.y / 50);
          if (flake.y > height + 10) {
            flake.y = Phaser.Math.Between(-50, -10);
            flake.x = Phaser.Math.Between(0, width);
          }
        });
      },
    });

    // -----------------------------
    // 🟦 Кнопка "Играть"
    // -----------------------------
    const playBtn = this.add
      .image(width / 2.6, height * 0.65, "startBtn")
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    playBtn.on("pointerdown", () => {
      const cam = this.cameras.main;

      // 🎵 Плавное затухание музыки
      this.tweens.add({
        targets: this.music,
        volume: 0,
        duration: 1200,
        ease: "Sine.easeInOut",
        onComplete: () => {
          this.music.stop(); // стоп ТОЛЬКО после fade
        },
      });

      // 🎬 Плавный fade сцены
      cam.fadeOut(1200, 0, 0, 0);
      cam.once("camerafadeoutcomplete", () => {
        this.scene.start("Location_1");
        this.sound.play("musicSector1", { loop: true, volume: 0.3 });
      });
    });

    this.tweens.add({
      targets: playBtn,
      scale: { from: 1, to: 1.05 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // -----------------------------
    // ✨ Текст
    // -----------------------------
    const title = this.add
      .text(width / 2.6, height * 0.25, "Потерянный Носок Ангелины", {
        fontFamily: "IthacaFont",
        fontSize: "92px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 10,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      scale: { from: 1, to: 1.07 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // -----------------------------
    // ✨ Лого
    // -----------------------------
    const logo = this.add
      .image(width / 1.3, height * 0.4, "sockMenu")
      .setOrigin(0.5)
      .setScale(1);

    this.tweens.add({
      targets: logo,
      angle: { from: -5, to: 20 },
      scale: { from: 1.6, to: 2 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // -----------------------------
    // ✨ Текст дата
    // -----------------------------
    const text2025 = this.add
      .text(width / 1.06, height / 1.02, "01.12.2025 v2.8", {
        fontFamily: "IthacaFont",
        fontSize: "40px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 5,
      })
      .setOrigin(0.5);
  }
}
