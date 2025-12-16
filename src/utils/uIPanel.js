// utils/UIPanel.js

export class UIPanel {
  constructor(scene, content, closeButtonArea = { w: 150, h: 150 }) {
    this.scene = scene;
    this.visible = false;

    const cam = scene.cameras.main;

    // --- Блокировочный слой ---
    this.blocker = scene.add
      .rectangle(0, 0, cam.width, cam.height, 0x000000, 1)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(9000)
      .setAlpha(0) // ← прозрачный в начале
      .setVisible(false)
      .setInteractive();

    // --- Контейнер панели ---
    this.panel = scene.add.container(cam.width / 2, cam.height + 500);
    this.panel.setDepth(10000);
    this.panel.setScrollFactor(0);

    // Добавляем контент
    this.content = content;
    this.content.setScrollFactor(0);
    this.panel.add(this.content);

    const panelWidth = this.content.width;
    const panelHeight = this.content.height;

    // --- Кнопка закрытия ---
    this.closeBtn = scene.add
      .rectangle(
        panelWidth / 2 - closeButtonArea.w / 2,
        -panelHeight / 2 + closeButtonArea.h / 2,
        closeButtonArea.w,
        closeButtonArea.h,
        0x000000,
        0
      )
      .setInteractive()
      .setScrollFactor(0)
      .setDepth(100001);

    this.panel.add(this.closeBtn);

    this.closeBtn.on("pointerdown", () => this.hide());
  }

  show() {
    if (this.visible) return;
    this.visible = true;

    const cam = this.scene.cameras.main;

    // Активируем blocker
    this.blocker.setVisible(true).setInteractive();

    // --- Анимация заднего фона ---
    this.scene.tweens.add({
      targets: this.blocker,
      alpha: 0.5, // ← затемнение
      duration: 450,
      ease: "Linear",
    });

    // --- Анимация панели ---
    this.scene.tweens.add({
      targets: this.panel,
      y: cam.height / 2,
      duration: 450,
      ease: "Back.Out",
    });
  }

  hide() {
    if (!this.visible) return;
    this.visible = false;

    const cam = this.scene.cameras.main;

    // --- Плавное исчезновение задника ---
    this.scene.tweens.add({
      targets: this.blocker,
      alpha: 0,
      duration: 350,
      ease: "Linear",
      onComplete: () => {
        this.blocker.setVisible(false).disableInteractive();
      },
    });

    // --- Панель уезжает вниз ---
    this.scene.tweens.add({
      targets: this.panel,
      y: cam.height + 500,
      duration: 350,
      ease: "Cubic.easeIn",
    });
  }

  setGame(game) {
    this.game = game;
  }
}
