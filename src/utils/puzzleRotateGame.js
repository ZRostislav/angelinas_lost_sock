import { GameState } from "./gameState.js";

export class PuzzleRotateGame {
  constructor(scene, container, config = {}) {
    this.scene = scene;
    this.container = container;

    this.rows = config.rows || 3;
    this.cols = config.cols || 6;

    this.tileW = config.tileW || 200;
    this.tileH = config.tileH || 200;

    this.uiPanel = config.uiPanel || null;

    this.tiles = [];
    this.moves = 0; // счётчик вращений

    this.createGrid();
  }

  createGrid() {
    const startX = -(this.cols * this.tileW) / 2 + this.tileW / 2;
    const startY = -(this.rows * this.tileH) / 2 + this.tileH / 2;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const idx = r * this.cols + c;

        // ❗ Пропускаем тайл на этой позиции, оставляя пустое место
        if (idx === 5) continue;

        const key = `pz${idx.toString().padStart(4, "0")}`;

        const tile = this.scene.add
          .image(startX + c * this.tileW, startY + r * this.tileH, key)
          .setOrigin(0.5)
          .setScrollFactor(0)
          .setInteractive({ useHandCursor: true })
          .setDepth(9990);

        tile.correctRotation = 0;
        tile.curRotation = Phaser.Math.Between(0, 3);
        tile.setAngle(tile.curRotation * 90);

        const mask = this.scene.add
          .rectangle(tile.x, tile.y, this.tileW, this.tileH, 0x000000)
          .setAlpha(0.55)
          .setOrigin(0.5)
          .setScrollFactor(0)
          .setDepth(9990);

        this.container.add(tile);
        this.container.add(mask);

        this.tiles.push({ tile, mask });

        const realIndex = this.tiles.length - 1;

        tile.on("pointerdown", () => this.rotateTile(realIndex));
      }
    }
  }

  rotateTile(i) {
    this.moves++; // считаем клики

    const data = this.tiles[i];
    data.tile.curRotation = (data.tile.curRotation + 1) % 4;
    data.tile.setAngle(data.tile.curRotation * 90);

    this.updateMask(data);
    this.checkWin();
  }

  updateMask(data) {
    const correct = data.tile.curRotation === data.tile.correctRotation;
    data.mask.setAlpha(correct ? 0 : 0.55);
  }

  checkWin() {
    // анти-баг: победа возможна только после 3 кликов
    if (this.moves < 3) return false;

    for (let d of this.tiles) {
      if (d.tile.curRotation !== d.tile.correctRotation) return false;
    }

    this.onWin();

    return true;
  }

  onWin() {
    GameState.puzzleGameComplate = true;
    console.log("true");
    if (this.uiPanel) {
      this.uiPanel.hide();
    }
  }
}
