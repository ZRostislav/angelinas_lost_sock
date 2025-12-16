// /src/scenes/Intro.js
export class Intro extends Phaser.Scene {
  constructor() {
    super("Intro");
  }

  preload() {
    this.load.image("intro_bg", "assets/ui/backgroundIntro.jpeg");
  }

  create() {
    const { width, height } = this.scale;

    // ФОН
    const bg = this.add
      .image(width / 2, height / 2, "intro_bg")
      .setOrigin(0.5)
      .setDisplaySize(width, height);

    // ==== ПОДГОТОВКА ФУНКЦИИ ПЕРЕХОДА ====
    const goToMenu = () => {
      const cam = this.cameras.main;

      // Плавное исчезновение всей сцены
      cam.fadeOut(1200, 0, 0, 0); // 1200мс, fade в черный

      cam.once("camerafadeoutcomplete", () => {
        this.scene.start("Menu");
      });
    };

    // ==== ПОСЛЕ ЗАГРУЗКИ ШРИФТА ====
    const buildIntro = () => {
      // === ТЕКСТ ===
      const title = this.add
        .text(width / 2, height / 2, "Потерянный Носок Ангелины", {
          fontFamily: "IthacaFont",
          fontSize: "180px",
          color: "#ffffff",
        })
        .setOrigin(0.5)
        .setAlpha(0)
        .setScale(0.85);

      // эффект появления текста
      this.tweens.add({
        targets: title,
        alpha: 1,
        scale: 1,
        ease: "Cubic.easeOut",
        duration: 1800,
        onComplete: () => {
          // небольшое дыхание
          this.tweens.add({
            targets: title,
            scale: 1.03,
            yoyo: true,
            repeat: 1,
            duration: 700,
            ease: "Sine.easeInOut",
          });
        },
      });

      // === СНЕГ ===
      const flakes = this.add.group();
      for (let i = 0; i < 300; i++) {
        const flake = this.add
          .circle(
            Phaser.Math.Between(0, width),
            Phaser.Math.Between(-height, 0),
            Phaser.Math.Between(1, 4),
            0xffffff
          )
          .setAlpha(Phaser.Math.FloatBetween(0.15, 1));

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

      // ЧЕРЕЗ 6.5 СЕК — ПЕРЕХОД В MENU
      this.time.delayedCall(6500, () => {
        goToMenu();
      });
    };

    // ==== ОЖИДАНИЕ ЗАГРУЗКИ ШРИФТА ====
    if (document.fonts && document.fonts.ready) {
      const timeout = new Promise((resolve) => setTimeout(resolve, 2000));
      Promise.race([document.fonts.ready, timeout]).then(() => {
        buildIntro();
      });
    } else {
      this.time.delayedCall(300, () => buildIntro());
    }
  }
}
