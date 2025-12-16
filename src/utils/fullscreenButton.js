// /src/utils/fullscreenButton.js

export class fullscreenButton {
  constructor(scene, textureKey = "fullscreenIcon") {
    this.scene = scene;
    this.textureKey = textureKey;

    // Создаём кнопку
    this.button = scene.add
      .image(0, 0, textureKey)
      .setOrigin(0.5)
      .setScale(0.6)
      .setDepth(100000) // самый передний слой
      .setScrollFactor(0) // не двигается с камерой
      .setInteractive({ useHandCursor: true });

    // Клик -> включаем fullscreen
    this.button.on("pointerdown", () => {
      if (!scene.scale.isFullscreen) {
        scene.scale.startFullscreen();
      }
    });

    // Следим за ресайзом и обновляем позицию
    scene.scale.on("resize", () => this.updatePosition());
    scene.events.on("update", () => this.updatePosition());

    // Сразу позиционируем
    this.updatePosition();
  }

  updatePosition() {
    const { width, height } = this.scene.scale;
    const margin = 40;

    // Позиция: правый верхний угол с отступом
    this.button.setPosition(width - margin, margin);

    // Гарантируем самый передний слой
    this.button.setDepth(100000);

    // Скрывать при fullscreen
    this.button.setVisible(!this.scene.scale.isFullscreen);
  }
}
