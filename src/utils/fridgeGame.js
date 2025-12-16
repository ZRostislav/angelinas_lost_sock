import { GameState } from "./gameState.js";

export class FridgeGame {
  constructor(scene, panelContainer, config = {}) {
    this.scene = scene;
    this.container = panelContainer;

    this.gridRows = config.rows || 3;
    this.gridCols = config.cols || 3;

    this.cellSize = config.cellSize || 100;
    this.gap = config.gap || 90;

    this.offsetX = config.offsetX || -230;
    this.offsetY = config.offsetY || -250;

    this.grid = [];
    this.items = [];

    this.draggingItem = null;

    this.createGrid();
    this.createItems();
    this.setupPointer();
  }

  createGrid() {
    let index = 0;

    for (let row = 0; row < this.gridRows; row++) {
      for (let col = 0; col < this.gridCols; col++) {
        const x = this.offsetX + col * (this.cellSize + this.gap);
        const y = this.offsetY + row * (this.cellSize + this.gap);

        const dbg = this.scene.add.rectangle(
          x,
          y,
          this.cellSize,
          this.cellSize,
          0xffffff,
          0
        );
        dbg.setOrigin(0).setScrollFactor(0);
        this.container.add(dbg);

        this.grid.push({
          x,
          y,
          index,
          occupied: false,
          item: null, // предмет, который стоит в ячейке
        });

        index++;
      }
    }
  }

  createItems() {
    const sprites = [
      "items0",
      "items1",
      "items2",
      "items3",
      "items4",
      "items5",
      "items6",
    ];

    const correctPlacement = {
      0: 0,
      1: 4,
      2: 3,
      3: 6,
      4: 7,
      5: 8,
      6: 1,
    };

    sprites.forEach((key, itemIndex) => {
      const targetIndex = correctPlacement[itemIndex];
      const cell = this.grid[targetIndex];

      const sprite = this.scene.add
        .image(cell.x + this.cellSize / 2, cell.y + this.cellSize, key)
        .setOrigin(0.5, 1)
        .setScrollFactor(0)
        .setInteractive();

      this.container.add(sprite);

      const itemData = {
        sprite,
        correctCell: targetIndex,
        currentCell: targetIndex, // предмет действительно стоит в этой ячейке
        startX: sprite.x,
        startY: sprite.y,
        isMoving: false,
        index: itemIndex,
      };

      this.items.push(itemData);

      cell.occupied = true;
      cell.item = itemData;

      sprite.on("pointerdown", () => {
        if (itemData.isMoving) return;

        // 🔥 УДАЛЕНИЕ items6 при выполненном квесте
        if (itemData.index === 6 && GameState.npcDogPre === true) {
          this.removeItem(itemData);
          GameState.questSausage = true;
          return;
        }

        this.draggingItem = itemData;
        sprite.setScale(1.1);
        sprite.setDepth(9999);

        // освободить ячейку, где предмет стоял
        if (itemData.currentCell != null) {
          const oldCell = this.grid[itemData.currentCell];
          oldCell.occupied = false;
          oldCell.item = null;
          itemData.currentCell = null;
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

      const dist = Phaser.Math.Distance.Between(
        sprite.x,
        sprite.y,
        nearest.x + this.cellSize / 2,
        nearest.y + this.cellSize
      );

      const threshold = 150;

      if (dist > threshold || nearest.occupied) {
        this.flyBack(item);
        return;
      }

      this.snapToCell(item, nearest);
    });
  }

  getNearestCell(sprite) {
    let minDist = Infinity;
    let nearest = null;

    this.grid.forEach((cell) => {
      const cx = cell.x + this.cellSize / 2;
      const cy = cell.y + this.cellSize;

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
      y: cell.y + this.cellSize,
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

  // 🔥 УДАЛЕНИЕ items6 при выполнении квеста
  removeItem(item) {
    if (item.currentCell != null) {
      const cell = this.grid[item.currentCell];
      cell.occupied = false;
      cell.item = null;
    }

    item.sprite.destroy();
    item.removed = true;
  }
}
