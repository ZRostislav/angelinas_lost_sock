import { GameState } from "./gameState.js";

export class MemoryGame {
  constructor(scene, container, config = {}) {
    this.scene = scene;
    this.container = container;

    this.rows = config.rows || 4;
    this.cols = config.cols || 7;
    this.cell = config.cell || 130;
    this.gapX = config.gapX || 20;
    this.gapY = config.gapY || 20;
    this.offsetX = config.offsetX || -580;
    this.offsetY = config.offsetY || -280;
    this.uiPanel = config.uiPanel || null;

    this.baseKeys = config.keys || [
      "pt0000",
      "pt0001",
      "pt0002",
      "pt0003",
      "pt0004",
      "pt0005",
      "pt0006",
      "pt0007",
      "pt0008",
      "pt0009",
      "pt0010",
      "pt0011",
      "pt0012",
      "pt0013",
    ];
    this.tiles = [];
    this.flipped = [];
    this.canClick = true; // 🔹 флаг блокировки кликов

    this.createTiles();
  }

  createTiles() {
    const totalCells = this.rows * this.cols;
    const maxPairs = Math.floor(totalCells / 2);
    let keys = [...this.baseKeys];
    if (keys.length > maxPairs) keys = keys.slice(0, maxPairs);

    keys = [...keys, ...keys];
    Phaser.Utils.Array.Shuffle(keys);

    let idxTile = 0;
    const tilesToCreate = Math.min(keys.length, totalCells);

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (idxTile >= tilesToCreate) break;
        const key = keys[idxTile];

        const x = this.offsetX + c * (this.cell + this.gapX) + this.cell / 2;
        const y = this.offsetY + r * (this.cell + this.gapY) + this.cell / 2;

        const tile = this.scene.add
          .image(x, y, key)
          .setOrigin(0.5)
          .setScrollFactor(0)
          .setScale(0.95)
          .setDepth(9990)
          .setVisible(false);

        const maskColor = 0x888888;
        const mask = this.scene.add
          .rectangle(x, y, this.cell - 6, this.cell - 6, maskColor)
          .setOrigin(0.5)
          .setScrollFactor(0)
          .setDepth(9991)
          .setInteractive({ useHandCursor: true });

        // сохраняем исходный цвет
        mask.baseColor = maskColor;

        this.container.add(tile);
        this.container.add(mask);

        const data = { tile, mask, key, isMatched: false };
        mask.on("pointerdown", () => this.flipTile(data));

        this.tiles.push(data);
        idxTile++;
      }
    }
  }

  flipTile(tileData) {
    if (!this.canClick || tileData.isMatched || this.flipped.includes(tileData))
      return;

    this.canClick = false;

    this.scene.tweens.add({
      targets: tileData.mask,
      scaleX: 0,
      duration: 150,
      ease: "Quad.easeIn",
      onComplete: () => {
        tileData.mask.visible = false;
        tileData.tile.setVisible(true);
        tileData.tile.scaleX = 0;

        this.scene.tweens.add({
          targets: tileData.tile,
          scaleX: 1,
          duration: 150,
          ease: "Quad.easeOut",
          onComplete: () => {
            this.flipped.push(tileData);
            // Если перевернуто 2 карты — проверяем совпадение
            if (this.flipped.length === 2) {
              this.scene.time.delayedCall(
                700,
                () => this.checkMatch(),
                [],
                this
              );
            } else {
              this.canClick = true; // разрешаем клик на следующую карту
            }
          },
        });
      },
    });
  }

  checkMatch() {
    const [a, b] = this.flipped;
    const isMatch = a.key === b.key;

    if (isMatch) {
      a.isMatched = true;
      b.isMatched = true;
      this.canClick = true; // сразу разрешаем клики
    } else {
      // анимация переворота обратно
      [a, b].forEach((t) => {
        this.scene.tweens.add({
          targets: t.tile,
          scaleX: 0,
          duration: 150,
          ease: "Quad.easeIn",
          onComplete: () => {
            t.tile.setVisible(false);
            t.mask.visible = true;
            t.mask.scaleX = 0;
            this.scene.tweens.add({
              targets: t.mask,
              scaleX: 1,
              duration: 150,
              ease: "Quad.easeOut",
              onComplete: () => {
                this.canClick = true;
              },
            });
          },
        });
      });
    }

    this.flipped = [];

    if (this.tiles.every((t) => t.isMatched)) this.onWin();
  }

  onWin() {
    GameState.carGameComplate = true;
    if (this.uiPanel) this.uiPanel.hide();
  }
}
