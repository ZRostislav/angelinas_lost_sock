// utils/FlyingEmoji.js

// utils/FlyingEmoji.js

export class FlyingEmoji {
  constructor(scene, texture, x, y, config = {}) {
    this.scene = scene;

    const { delay = 0, rise = 100, duration = 1500, fade = true } = config;

    const startY = y;
    const endY = y - rise;

    this.sprite = scene.add
      .image(x, startY, texture)
      .setAlpha(0)
      .setDepth(9999);

    // Задержка перед появлением
    scene.time.delayedCall(delay, () => {
      // запуск движения
      scene.tweens.add({
        targets: this.sprite,
        y: endY,
        ease: "Cubic.easeOut",
        duration: duration,

        onStart: () => {
          // плавное появление в начале
          scene.tweens.add({
            targets: this.sprite,
            alpha: 1,
            duration: 250,
            ease: "Quad.easeOut",
          });
        },

        onUpdate: (tween, target) => {
          if (!fade) return;

          // progress от 0 до 1
          const t = tween.progress;

          // расстояние от текущей позиции до финальной (0 в конце)
          const remaining = (target.y - endY) / rise;

          // упражнение альфы пропорционально приближению к точке
          // remaining = 1 → alpha = 1
          // remaining = 0 → alpha = 0
          target.setAlpha(remaining);
        },

        onComplete: () => {
          this.sprite.destroy();
        },
      });
    });
  }
}
