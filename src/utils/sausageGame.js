import { GameState } from "./gameState.js";

export class SausageGame extends Phaser.GameObjects.Container {
  constructor(scene, panelContainer) {
    super(scene, 0, 0);
    this.scene = scene;
    this.panel = panelContainer;

    // === НАСТРОЙКИ ===
    const CONFIG = {
      targetWord: "СОСИСКА",
      letters: ["С", "О", "И", "К", "А"],
      letterFontSize: 92,
      letterFontFamily: "IthacaFont, sans-serif",
      letterColor: "#ffffff",
      spacing: 120,
      btnOffsetY: 80,
      btnRadius: 40,
      arrowScale: 0.5,
      winDelay: 1500, // миллисекунд ожидания перед скрытием панели
    };
    this.CONFIG = CONFIG;

    this.cells = [];
    this.buttons = [];

    panelContainer.add(this);

    this.createUI();
    this.setupPointer();
  }

  createUI() {
    const {
      targetWord,
      letters,
      btnOffsetY,
      arrowScale,
      letterFontSize,
      letterFontFamily,
      letterColor,
    } = this.CONFIG;

    const cellCount = targetWord.length;

    const startX = -510;
    const endX = 510;
    const deltaX = (endX - startX) / (cellCount - 1);
    const cellY = -100;

    for (let i = 0; i < cellCount; i++) {
      const cellX = startX + i * deltaX;

      const letterText = this.scene.add
        .text(cellX, cellY, letters[0], {
          fontSize: `${letterFontSize}px`,
          color: letterColor,
          fontFamily: letterFontFamily,
        })
        .setOrigin(0.5);
      this.add(letterText);

      const btnUp = this.scene.add
        .image(cellX, cellY - btnOffsetY, "arrowSwitch")
        .setOrigin(0.5)
        .setScale(arrowScale);
      const btnDown = this.scene.add
        .image(cellX, cellY + btnOffsetY, "arrowSwitch")
        .setOrigin(0.5)
        .setScale(arrowScale, -arrowScale);

      this.add(btnUp);
      this.add(btnDown);

      this.cells.push({ letterText, index: 0 });

      this.buttons.push({
        btn: btnUp,
        cellIndex: i,
        dir: +1,
        radius: this.CONFIG.btnRadius,
      });
      this.buttons.push({
        btn: btnDown,
        cellIndex: i,
        dir: -1,
        radius: this.CONFIG.btnRadius,
      });
    }
  }

  setupPointer() {
    this.scene.input.on("pointerdown", (pointer) => {
      const localX = pointer.x - this.panel.x;
      const localY = pointer.y - this.panel.y;

      for (let b of this.buttons) {
        const dx = localX - b.btn.x;
        const dy = localY - b.btn.y;
        if (Math.sqrt(dx * dx + dy * dy) <= b.radius) {
          this.changeLetter(b.cellIndex, b.dir);
          this.animateButton(b.btn);
          this.checkWin();
          break;
        }
      }
    });
  }

  animateButton(btn) {
    this.scene.tweens.add({
      targets: btn,
      scaleX: btn.scaleX * 0.9,
      scaleY: btn.scaleY * 0.9,
      yoyo: true,
      duration: 100,
      ease: "Quad.easeOut",
    });
  }

  changeLetter(cellIndex, dir) {
    const { letters } = this.CONFIG;
    const cell = this.cells[cellIndex];
    cell.index = (cell.index + dir + letters.length) % letters.length;
    cell.letterText.setText(letters[cell.index]);
  }

  checkWin() {
    const { targetWord, letters, winDelay } = this.CONFIG;
    const word = this.cells.map((c) => letters[c.index]).join("");

    if (word === targetWord) {
      this.showWinEffect();

      // Задержка перед скрытием панели
      this.scene.time.delayedCall(winDelay, () => {
        // Скрываем панель через метод hide()
        if (this.panel && this.panel.hide) this.panel.hide();

        // Обновляем состояние игры
        GameState.sausageGame = true;
        // Если нужно — колбэк на победу
        if (this.onWin) this.onWin();
      });
    }
  }

  showWinEffect() {
    this.scene.tweens.add({
      targets: this.cells.map((c) => c.letterText),
      scale: 1.5,
      yoyo: true,
      duration: 300,
      ease: "Back.Out",
    });
  }
}
