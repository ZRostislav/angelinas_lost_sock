import { GameState } from "./gameState.js";

export class FindDifferenceGame {
  constructor(scene, config = {}) {
    this.scene = scene;

    // ===== CONFIG =====
    this.depth = config.depth ?? 9100;
    this.testMode = config.testMode ?? false;

    this.picture1Key = config.picture1Key || "picture1Image";
    this.picture2Key = config.picture2Key || "picture2Image";

    this.differences = config.differences || [{ x: 120, y: 90, r: 30 }];

    // ===== CONTAINER =====
    this.container = scene.add.container(0, 0);
    this.container
      .setDepth(this.depth)
      .setAlpha(0)
      .setScale(0.95)
      .setScrollFactor(0); // 🔥 КЛЮЧЕВО

    this.totalDifferences = this.differences.length;
    this.foundCount = 0;

    // ===== BUILD =====
    this.createBlocker();
    this.createImages();
    this.createDifferences();
    this.playIntro();
  }

  // ===============================
  // 🔲 BACKGROUND BLOCKER
  // ===============================
  createBlocker() {
    const cam = this.scene.cameras.main;

    this.blocker = this.scene.add
      .rectangle(0, 0, cam.width, cam.height, 0x000000, 1)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(this.depth - 1)
      .setAlpha(0)
      .setInteractive();

    this.scene.tweens.add({
      targets: this.blocker,
      alpha: 0.6,
      duration: 500,
      ease: "Sine.easeOut",
    });
  }

  // ===============================
  // 🖼 IMAGES
  // ===============================
  createImages() {
    const cam = this.scene.cameras.main;

    const centerY = cam.centerY;

    // половина экрана
    const leftCenterX = cam.width * 0.25;
    const rightCenterX = cam.width * 0.75;

    // масштаб картинки
    const scale = 0.7;

    this.pic1 = this.scene.add
      .image(leftCenterX, centerY, this.picture1Key)
      .setScale(scale)
      .setScrollFactor(0);

    this.pic2 = this.scene.add
      .image(rightCenterX, centerY, this.picture2Key)
      .setScale(scale)
      .setScrollFactor(0);

    this.container.add([this.pic1, this.pic2]);

    this.createCloseButton(this.pic1);
    this.createCloseButton(this.pic2);
  }

  // ===============================
  // ❌ CLOSE BUTTON
  // ===============================
  createCloseButton(targetImage) {
    const size = 110;

    const x = targetImage.x + targetImage.displayWidth / 2 - size / 2;
    const y = targetImage.y - targetImage.displayHeight / 2 + size / 2;

    const btn = this.scene.add
      .rectangle(x, y, size, size, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setDepth(this.depth + 2)
      .setScrollFactor(0);

    btn.on("pointerdown", () => this.close());

    // 🔧 В testMode можно показать зону
    if (this.testMode) {
      btn.setFillStyle(0xff0000, 0.3);
    }

    this.container.add(btn);
  }

  // ===============================
  // 🎯 DIFFERENCES
  // ===============================
  createDifferences() {
    this.differences.forEach((diff) => {
      const zone1 = this.createDifferenceZone(this.pic1, diff);
      const zone2 = this.createDifferenceZone(this.pic2, diff);

      // 🔗 связываем зоны
      zone1.pair = zone2;
      zone2.pair = zone1;
    });
  }

  createDifferenceZone(image, diff) {
    const x = image.x - image.displayWidth / 2 + diff.x;
    const y = image.y - image.displayHeight / 2 + diff.y;

    const zone = this.scene.add
      .zone(x, y, diff.r * 2, diff.r * 2)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0);

    zone.found = false;

    zone.on("pointerdown", () => {
      if (zone.found) return;

      this.activateDifference(zone);
    });

    this.container.add(zone);

    if (this.testMode) {
      const debug = this.scene.add
        .circle(x, y, diff.r)
        .setStrokeStyle(2, 0x00ff00)
        .setScrollFactor(0)
        .setAlpha(0.6);

      this.container.add(debug);
    }

    return zone; // 👈 ВАЖНО
  }

  activateDifference(zone) {
    if (zone.found) return;

    zone.found = true;
    this.foundCount++;

    this.showMarker(zone.x, zone.y);

    // активируем пару
    if (zone.pair && !zone.pair.found) {
      zone.pair.found = true;
      this.foundCount++;
      this.showMarker(zone.pair.x, zone.pair.y);
    }

    this.checkGameEnd();
  }

  // ===============================
  // 🔴 FOUND MARKER
  // ===============================
  showMarker(x, y) {
    const circle = this.scene.add.circle(x, y, 16).setScrollFactor(0);

    circle.setStrokeStyle(2, 0xff0000);
    circle.setAlpha(0);
    circle.setScale(0.3);

    this.container.add(circle);

    this.scene.tweens.add({
      targets: circle,
      alpha: 1,
      scale: 1,
      duration: 250,
      ease: "Back.easeOut",
    });
  }

  // ===============================
  // ✨ INTRO ANIMATION
  // ===============================
  playIntro() {
    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      scale: 1,
      delay: 150,
      duration: 450,
      ease: "Sine.easeOut",
    });
  }

  // ===============================
  // 🚪 CLOSE GAME
  // ===============================
  close() {
    this.scene.tweens.add({
      targets: [this.container, this.blocker],
      alpha: 0,
      scale: 0.9,
      duration: 300,
      ease: "Sine.easeIn",
      onComplete: () => {
        this.container.destroy(true);
        this.blocker.destroy();
      },
    });
  }

  checkGameEnd() {
    if (this.foundCount < this.totalDifferences * 2) return;

    this.scene.time.delayedCall(1200, () => {
      this.close();
      GameState.npcLizeQuestComplate = true;
    });
  }
}
