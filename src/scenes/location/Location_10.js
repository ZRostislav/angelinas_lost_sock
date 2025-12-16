export class Location_10 extends Phaser.Scene {
  constructor() {
    super("Location_10");
  }

  preload() {
    this.load.image("theEndPhoto1", "assets/ui/theEndPhoto1.png");
    this.load.image("theEndPhoto2", "assets/ui/theEndPhoto2.png");
    this.load.image("theEndPhoto3", "assets/ui/theEndPhoto3.png");
  }

  create() {
    const cam = this.cameras.main;
    const WORLD_WIDTH = this.scale.width;
    const WORLD_HEIGHT = this.scale.height;

    /* =======================
       ФОТО СБОКУ
    ======================= */

    const sidePhoto = this.add
      .image(WORLD_WIDTH * 0.75, WORLD_HEIGHT / 2, "theEndPhoto1")
      .setScale(0.5)
      .setAlpha(0)
      .setDepth(-5);

    const photoKeys = ["theEndPhoto1", "theEndPhoto2", "theEndPhoto3"];

    let photoIndex = 0;

    // цикл смены фото
    this.time.addEvent({
      delay: 6000,
      loop: true,
      callback: () => {
        // fade out
        this.tweens.add({
          targets: sidePhoto,
          alpha: 0,
          duration: 1000,
          onComplete: () => {
            photoIndex = (photoIndex + 1) % photoKeys.length;
            sidePhoto.setTexture(photoKeys[photoIndex]);

            // fade in
            this.tweens.add({
              targets: sidePhoto,
              alpha: 1,
              duration: 1000,
            });
          },
        });
      },
    });

    // первое появление фото
    this.tweens.add({
      targets: sidePhoto,
      alpha: 1,
      duration: 1500,
      delay: 2000,
    });

    /* =======================
       ТИТРЫ
    ======================= */

    const credits = [
      { text: "С Днем Рождения!", large: true },
      { text: "Ангелина Сорочан!", large: false },
      { text: "", large: false },

      { text: "Программирование и дизайн уровней", large: true },
      { text: "Ростислав Залужец", large: false },
      { text: "", large: false },

      { text: "Сценарий и сюжет", large: true },
      { text: "Елизавета Болтенка", large: false },
      { text: "", large: false },

      { text: "Отдельное спасибо за дружбу", large: true },
      { text: "Саша Василакий", large: false },
      { text: "Андрей Сорочан", large: false },
      { text: "Максим Болтенка", large: false },
      { text: "Дмитрий Болтенка", large: false },
      { text: "Маша Болтенка", large: false },
      { text: "Эмма Болтенка", large: false },
      { text: "Ада - Просто Песик", large: false },
      { text: "", large: false },
      { text: "", large: false },

      { text: "Спасибо за игру!", large: true },
    ];

    let currentY = WORLD_HEIGHT;
    const allTexts = [];

    credits.forEach((line) => {
      const fontSize = line.large ? "90px" : "80px";

      const text = this.add
        .text(
          WORLD_WIDTH * 0.35, // смещаем текст влево
          currentY,
          line.text,
          {
            fontFamily: "IthacaFont, sans-serif",
            fontSize,
            color: "#ffffff",
            align: "center",
            stroke: "#000000",
            strokeThickness: 4,
            wordWrap: { width: WORLD_WIDTH * 0.6 },
          }
        )
        .setOrigin(0.5, 0)
        .setAlpha(0)
        .setDepth(10);

      allTexts.push(text);
      currentY += line.large ? 140 : 80;
    });

    // появление текста
    allTexts.forEach((text, i) => {
      this.tweens.add({
        targets: text,
        alpha: 1,
        duration: 800,
        delay: i * 150,
        ease: "Sine.easeIn",
      });
    });

    // прокрутка титров
    const scrollDistance = currentY + WORLD_HEIGHT;
    const scrollDuration = (scrollDistance / 50) * 500;

    this.tweens.add({
      targets: allTexts,
      y: `-=${scrollDistance}`,
      duration: scrollDuration,
      ease: "Linear",
      onComplete: () => {
        this.scene.start("Menu");
      },
    });
  }
}
