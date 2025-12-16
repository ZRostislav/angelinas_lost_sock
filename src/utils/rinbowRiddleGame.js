import { GameState } from "./gameState.js";

export class RainbowRiddleGame {
  constructor(scene, container, config = {}) {
    this.scene = scene;
    this.container = container;
    this.uiPanel = config.uiPanel || null;

    this.depth = config.depth || 9990;

    this.words = [
      "Каждый",
      "Охотник",
      "Желает",
      "Знать",
      "Где",
      "Сидит",
      "Фазан",
    ];

    this.colors = [
      { name: "red", color: "#ff3b3b" },
      { name: "orange", color: "#ff8c1a" },
      { name: "yellow", color: "#ffd500" },
      { name: "green", color: "#4caf50" },
      { name: "cyan", color: "#3cc7ff" },
      { name: "blue", color: "#3b6cff" },
      { name: "violet", color: "#8f4cff" },
    ];

    this.currentIndex = 0;
    this.userAnswer = [];

    // переносы строк
    this.lineBreaks = [3, 6];

    this.lines = [[]];
    this.currentLine = 0;

    this.startY = -220;
    this.lineHeight = 80;
    this.wordGap = 20;

    this.createButtons();
  }

  // ===============================
  // ДОБАВЛЕНИЕ СЛОВА
  // ===============================
  addWord(colorIndex) {
    if (this.lineBreaks.includes(this.currentIndex)) {
      this.currentLine++;
      this.lines[this.currentLine] = [];
    }

    const word = this.words[this.currentIndex];
    const color = this.colors[colorIndex].color;

    const y = this.startY + this.currentLine * this.lineHeight;

    const text = this.scene.add
      .text(0, y + 20, word, {
        fontSize: "100px",
        fontFamily: "IthacaFont, sans-serif",
        color,
      })
      .setOrigin(0, 0.5)
      .setDepth(this.depth)
      .setScrollFactor(0)
      .setAlpha(0)
      .setScale(0.8);

    this.scene.tweens.add({
      targets: text,
      alpha: 1,
      scale: 1,
      y: y,
      duration: 350,
      ease: "Back.Out",
    });

    this.container.add(text);
    this.lines[this.currentLine].push(text);
    this.centerLine(this.currentLine);

    this.userAnswer.push(colorIndex);
    this.currentIndex++;

    // ✅ ВАЖНО: проверяем ПОСЛЕ добавления последнего слова
    if (this.currentIndex === this.words.length) {
      this.scene.time.delayedCall(200, () => {
        this.checkResult();
      });
    }
  }

  // ===============================
  // ЦЕНТРИРОВАНИЕ
  // ===============================
  centerLine(lineIndex) {
    const line = this.lines[lineIndex];

    let totalWidth = 0;
    line.forEach((t) => (totalWidth += t.width));
    totalWidth += this.wordGap * (line.length - 1);

    let x = -totalWidth / 2;

    line.forEach((t) => {
      t.x = x;
      x += t.width + this.wordGap;
    });
  }

  // ===============================
  // КНОПКИ
  // ===============================
  createButtons() {
    const startX = -600;
    const gap = 170;
    const y = 250;

    const shuffled = Phaser.Utils.Array.Shuffle([...this.colors]);

    shuffled.forEach((data, i) => {
      const colorIndex = this.colors.findIndex((c) => c.name === data.name);

      const btn = this.scene.add
        .rectangle(
          startX + i * gap + 70,
          y,
          120,
          120,
          Phaser.Display.Color.HexStringToColor(data.color).color
        )
        .setDepth(this.depth)
        .setScrollFactor(0)
        .setInteractive({ useHandCursor: true });

      btn.on("pointerdown", () => {
        this.scene.tweens.add({
          targets: btn,
          scale: 0.85,
          duration: 80,
          yoyo: true,
          ease: "Quad.Out",
        });

        this.pressColor(colorIndex);
      });

      this.container.add(btn);
    });
  }

  pressColor(colorIndex) {
    if (this.currentIndex >= this.words.length) return;
    this.addWord(colorIndex);
  }

  checkResult() {
    const correct = this.userAnswer.every((colorIndex, i) => colorIndex === i);

    correct ? this.success() : this.reset();
  }

  reset() {
    const all = this.lines.flat();

    this.scene.tweens.add({
      targets: all,
      x: "+=20",
      yoyo: true,
      repeat: 4,
      duration: 60,
      onComplete: () => {
        all.forEach((t) => t.destroy());

        this.lines = [[]];
        this.currentLine = 0;
        this.currentIndex = 0;
        this.userAnswer = [];
      },
    });
  }

  success() {
    const all = this.lines.flat();

    this.scene.tweens.add({
      targets: all,
      y: "-=40",
      alpha: 0,
      scale: 1.1,
      duration: 500,
      ease: "Cubic.Out",
      stagger: 80,
      onComplete: () => {
        GameState.npcDimaQuestComplate = true;
        this.uiPanel?.hide();
      },
    });
  }
}
