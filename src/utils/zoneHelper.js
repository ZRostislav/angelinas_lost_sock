export class ZoneHelper {
  constructor(scene, player, options = {}) {
    this.scene = scene;
    this.player = player;

    this.testMode = options.testMode || false;
    this.onAction = options.onAction || (() => {});
    this.zones = [];

    // Создаём 1 hint на все зоны
    this.hintImage = scene.add
      .image(0, 0, options.hintImage || "hint_default")
      .setDepth(8999)
      .setScrollFactor(0)
      .setAlpha(0)
      .setVisible(false);

    this.visibleZone = null;
    this.hintTween = null;

    this.actionKey = scene.input.keyboard.addKey("E");

    scene.events.on("update", this.update, this);

    scene.zoneActionTriggered = () => {
      if (this.visibleZone) {
        this.onAction(this.visibleZone.userData);
        scene.sound.play("action");
      }
    };
  }

  // СОЗДАНИЕ ЗОНЫ
  createZone(x, y, width, height, userData = {}) {
    const zone = this.scene.add.zone(x, y, width, height).setOrigin(0, 0);
    this.scene.physics.add.existing(zone);

    zone.body.setAllowGravity(false);
    zone.body.moves = false;
    zone.userData = userData;

    // TEST MODE — рисуем зоны
    if (this.testMode) {
      const debugRect = this.scene.add.rectangle(
        x + width / 2,
        y + height / 2,
        width,
        height,
        Phaser.Display.Color.RandomRGB().color,
        80
      );
      debugRect.setDepth(9998);
      zone.debugRect = debugRect;
    }

    this.zones.push(zone);
    return zone;
  }

  // ==== ПОКАЗ ХИНТА ====
  showHint(zone) {
    this.visibleZone = zone;

    // Полный стоп всех старых твинов
    if (this.hintTween) {
      this.hintTween.stop();
      this.hintTween = null;
    }
    this.scene.tweens.killTweensOf(this.hintImage);

    // Полный ресет состояния
    this.hintImage.setVisible(true);
    this.hintImage.setAlpha(0);
    this.hintImage.setScale(1.2);

    // Плавное появление
    this.scene.tweens.add({
      targets: this.hintImage,
      alpha: 1,
      duration: 180,
      ease: "Sine.easeOut",
      onComplete: () => {
        // Пульсация (уменьшается → назад)
        this.hintTween = this.scene.tweens.add({
          targets: this.hintImage,
          scale: 1,
          duration: 600,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      },
    });
  }

  // ==== СКРЫТИЕ ХИНТА ====
  hideHint() {
    if (this.hintTween) {
      this.hintTween.stop();
      this.hintTween = null;
    }
    this.scene.tweens.killTweensOf(this.hintImage);

    this.scene.tweens.add({
      targets: this.hintImage,
      alpha: 0,
      duration: 180,
      ease: "Sine.easeOut",
      onComplete: () => {
        this.hintImage.setVisible(false);
      },
    });

    this.visibleZone = null;
  }

  // ==== UPDATE ====
  update() {
    let zoneIn = null;

    for (const zone of this.zones) {
      if (
        Phaser.Geom.Intersects.RectangleToRectangle(
          this.player.getBounds(),
          zone.getBounds()
        )
      ) {
        zoneIn = zone;
        break;
      }
    }

    // === Только что вошли в зону ===
    if (zoneIn && this.visibleZone !== zoneIn) {
      this.showHint(zoneIn);
    }

    // === Вышли из зоны ===
    if (!zoneIn && this.visibleZone) {
      this.hideHint();
    }

    // === Обновляем позицию хинта ===
    if (this.visibleZone) {
      const cam = this.scene.cameras.main;
      const bounds = this.visibleZone.getBounds();
      const screenX = bounds.centerX - cam.scrollX;
      const screenY = bounds.top - 50 - cam.scrollY;

      this.hintImage.setPosition(screenX, screenY);
    }

    // === Нажатие кнопки E ===
    if (this.visibleZone && Phaser.Input.Keyboard.JustDown(this.actionKey)) {
      this.onAction(this.visibleZone.userData);
    }
  }

  // ===== УДАЛЕНИЕ ЗОНЫ =====
  removeZone(zone) {
    if (!zone) return;

    // уничтожаем сам объект
    zone.destroy();

    // исключаем из списка зон
    this.zones = this.zones.filter((z) => z !== zone);

    // если эта зона была активной — прячем hint
    if (this.visibleZone === zone) {
      this.hideHint();
      this.visibleZone = null;
    }
  }
}
