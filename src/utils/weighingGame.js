import { GameState } from "./gameState.js";

export class WeighingGame {
  constructor(scene, panelContainer, config = {}) {
    this.scene = scene;
    this.container = panelContainer;

    this.gridRows = config.rows || 5;
    this.gridCols = config.cols || 3;
    this.cellSize = config.cellSize || 80;
    this.gap = config.gap || 25;
    this.offsetX = config.offsetX || -550;
    this.offsetY = config.offsetY || -200;

    this.gridBRows = 3; // меньше рядов для весов
    this.gridBCols = 3; // меньше колонок для весов

    this.targetWeight = 700; // цель

    // Продукты
    this.itemsData = [
      { key: "pr0000", weight: 100 },
      { key: "pr0003", weight: 250 },
      { key: "pr0002", weight: 200 },
      { key: "pr0001", weight: 150 },
      { key: "pr0001", weight: 150 },
      { key: "pr0000", weight: 100 },
      { key: "pr0002", weight: 200 },
      { key: "pr0003", weight: 250 },
      { key: "pr0002", weight: 200 },
      { key: "pr0000", weight: 100 },
    ];

    this.gridA = [];
    this.gridB = [];
    this.items = [];
    this.draggingItem = null;
    this.totalWeight = 0;

    // Создаём сетки
    this.createGrid(
      "A",
      this.offsetX,
      this.offsetY,
      this.gridA,
      0xdddddd,
      0x888888
    );
    this.createGrid(
      "B",
      this.offsetX + (this.cellSize + this.gap) * this.gridCols + 440,
      this.offsetY + 50,
      this.gridB,
      0xffa500,
      0xff4500,
      this.gridBRows,
      this.gridBCols
    );

    this.createItems();
    this.setupPointer();

    // Счётчик граммов
    this.weightText = this.scene.add
      .text(-60, -235, `0 г`, {
        fontFamily: "IthacaFont",
        fontSize: "64px",
        color: "#13751bff",
        stroke: "#000000",
        strokeThickness: 6,
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10000);

    this.container.add(this.weightText);
  }

  createGrid(
    name,
    offsetX,
    offsetY,
    targetGrid,
    color,
    borderColor,
    rows = this.gridRows,
    cols = this.gridCols
  ) {
    let index = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = offsetX + col * (this.cellSize + this.gap);
        const y = offsetY + row * (this.cellSize + this.gap);

        const rect = this.scene.add
          .rectangle(x, y, this.cellSize, this.cellSize, color, 0.5)
          .setOrigin(0)
          .setScrollFactor(0);
        this.container.add(rect);

        const outline = this.scene.add
          .rectangle(x, y, this.cellSize, this.cellSize)
          .setOrigin(0)
          .setStrokeStyle(3, borderColor)
          .setScrollFactor(0);
        this.container.add(outline);

        targetGrid.push({ x, y, index, occupied: false, item: null });
        index++;
      }
    }
  }

  createItems() {
    this.itemsData.forEach((data, index) => {
      const cell = this.gridA[index % this.gridA.length];
      const sprite = this.scene.add
        .image(cell.x + this.cellSize / 2, cell.y + this.cellSize / 2, data.key)
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setInteractive();

      this.container.add(sprite);

      const item = {
        sprite,
        data,
        currentCell: index % this.gridA.length,
        startX: sprite.x,
        startY: sprite.y,
        isMoving: false,
      };

      this.items.push(item);
      cell.occupied = true;
      cell.item = item;

      sprite.on("pointerdown", () => {
        if (item.isMoving) return;

        this.draggingItem = item;
        sprite.setScale(1.1);
        sprite.setDepth(9999);

        // Сохраняем старую ячейку перед тем, как снять
        item.oldCell = this.getCellByItem(item);

        if (item.currentCell != null) {
          const oldCell = this.getCellByItem(item);
          oldCell.occupied = false;
          oldCell.item = null;
          item.currentCell = null;
        }
      });
    });
  }

  setupPointer() {
    this.scene.input.on("pointermove", (pointer) => {
      if (!this.draggingItem) return;
      const sprite = this.draggingItem.sprite;
      sprite.x = pointer.x - this.container.x;
      sprite.y = pointer.y - this.container.y;
    });

    this.scene.input.on("pointerup", () => {
      if (!this.draggingItem) return;

      const item = this.draggingItem;
      const sprite = item.sprite;
      this.draggingItem = null;

      sprite.setScale(1);
      sprite.setDepth(1);

      const nearest = this.getNearestCell(sprite);
      const oldCell = this.getCellByItem(item); // где предмет был до перемещения

      // Если предмет был на весах, но теперь его переместили
      if (item.oldCell && this.gridB.includes(item.oldCell)) {
        this.totalWeight -= item.data.weight;
        item.oldCell = null; // обнуляем после использования
      }

      if (!nearest || nearest.occupied) {
        this.flyBack(item);
      } else {
        this.snapToCell(item, nearest);

        // Если предмет теперь на весах
        if (this.gridB.includes(nearest)) {
          this.totalWeight += item.data.weight;
        }
      }

      // Обновляем цвет и текст
      this.updateWeightColor();
    });
  }

  // Обновление цвета текста в зависимости от веса
  updateWeightColor() {
    let colorHex;

    if (this.totalWeight < this.targetWeight) {
      const startColor = Phaser.Display.Color.ValueToColor(0x05ff1a);
      const endColor = Phaser.Display.Color.ValueToColor(0xffff00);
      const t = Phaser.Math.Clamp(this.totalWeight / this.targetWeight, 0, 1);
      const interpolated = Phaser.Display.Color.Interpolate.ColorWithColor(
        startColor,
        endColor,
        1,
        t
      );
      colorHex = Phaser.Display.Color.GetColor(
        interpolated.r,
        interpolated.g,
        interpolated.b
      );
    } else if (this.totalWeight === this.targetWeight) {
      colorHex = 0x00bfff; // цель достигнута

      // Проверка выигрыша
      if (!this._won) {
        this.win();
      }
    } else {
      colorHex = 0xff0000; // перевес
    }

    this.weightText.setColor("#" + colorHex.toString(16).padStart(6, "0"));
    this.weightText.setText(`${this.totalWeight} г`);
  }

  getNearestCell(sprite) {
    let minDist = Infinity;
    let nearest = null;
    [...this.gridA, ...this.gridB].forEach((cell) => {
      const cx = cell.x + this.cellSize / 2;
      const cy = cell.y + this.cellSize / 2;
      const dist = Phaser.Math.Distance.Between(sprite.x, sprite.y, cx, cy);
      if (dist < minDist) {
        minDist = dist;
        nearest = cell;
      }
    });
    return nearest;
  }

  snapToCell(item, cell) {
    item.isMoving = true;
    cell.occupied = true;
    cell.item = item;
    item.currentCell = cell.index;

    this.scene.tweens.add({
      targets: item.sprite,
      x: cell.x + this.cellSize / 2,
      y: cell.y + this.cellSize / 2,
      duration: 200,
      ease: "Quad.easeOut",
      onComplete: () => {
        item.isMoving = false;
      },
    });
  }

  flyBack(item) {
    item.isMoving = true;
    this.scene.tweens.add({
      targets: item.sprite,
      x: item.startX,
      y: item.startY,
      duration: 250,
      ease: "Back.easeOut",
      onComplete: () => {
        item.isMoving = false;
      },
    });
  }

  getCellByItem(item) {
    return [...this.gridA, ...this.gridB].find((cell) => cell.item === item);
  }

  win() {
    if (this._won) return;
    this._won = true;
    this.scene.events.emit("weighing:win");
    GameState.scalesGameComplate = true;

    // Анимация платформы
    this.scene.tweens.add({
      targets: this.scalePlate,
      scaleX: 1.1,
      scaleY: 1.1,
      yoyo: true,
      duration: 150,
    });

    // Закрываем панель, если игра привязана к UIPanel
    if (this.container && this.container.parentContainer) {
      // parentContainer — это panel внутри UIPanel
      const panel = this.container.parentContainer;
      if (panel && panel.hide) {
        panel.hide(); // <-- закрываем
      }
    }

    // Если UIPanel хранит ссылку на игру
    if (this.container && this.container.panel && this.container.panel.game) {
      this.container.panel.game = null;
    }
  }
}
