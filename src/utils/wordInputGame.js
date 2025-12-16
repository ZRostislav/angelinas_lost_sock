import { GameState } from "./gameState.js";

export class WordInputGame {
  constructor(scene, container, config = {}) {
    this.scene = scene;
    this.container = container;

    this.uiPanel = config.uiPanel || null;

    this.correctWord = "ДРУЖБА";
    this.maxLength = 6;
    this.input = "";

    this.letters = config.letters || [
      "Д",
      "У",
      "Б",
      "А",
      "К",
      "О",
      "Ж",
      "С",
      "И",
      "Т",
      "Е",
      "Р",
      "Н",
      "Л",
    ];
    this.depth = config.depth || 9990;

    // Настройка позиций
    this.inputTextY = config.inputTextY || -120;
    this.checkButtonPos = config.checkButtonPos || { x: 60, y: 70 };

    this.letterPositions = config.letterPositions || null;

    this.createUI();
    this.createKeyboard();
  }

  // ===============================
  // UI
  // ===============================
  createUI() {
    this.inputText = this.scene.add
      .text(-560, this.inputTextY + 350, "", {
        fontSize: "170px",
        fontFamily: "IthacaFont, sans-serif",
        color: "#ffffff",
        align: "left", // ← выравнивание по левому краю
      })
      .setOrigin(0, 0.5) // ← левый край
      .setScrollFactor(0)
      .setDepth(this.depth);

    this.container.add(this.inputText);
  }

  // ===============================
  // КЛАВИАТУРА
  // ===============================
  createKeyboard() {
    const startX = this.letterPositions ? 0 : -640;
    const gap = 100;
    const y = 400;

    this.letters.forEach((char, i) => {
      const posX = this.letterPositions
        ? this.letterPositions[i].x
        : startX + i * gap;
      const posY = this.letterPositions ? this.letterPositions[i].y : y;

      const key = this.scene.add
        .rectangle(posX, posY, 100, 100, 0x9badb7)
        .setStrokeStyle(2, 0xffffff)
        .setScrollFactor(0)
        .setDepth(this.depth)
        .setInteractive({ useHandCursor: true });

      const label = this.scene.add
        .text(posX, posY, char, {
          fontSize: "70px",
          fontFamily: "IthacaFont, sans-serif",
          color: "#ffffff",
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(this.depth + 1);

      key.on("pointerdown", () => this.addChar(char));

      this.container.add(key);
      this.container.add(label);
    });

    // ✔ кнопка проверки (прозрачный квадрат)
    this.createCheckButton(this.checkButtonPos.x, this.checkButtonPos.y);
  }

  createCheckButton(x, y) {
    this.checkButton = this.scene.add
      .rectangle(x + 445, y + 155, 150, 150, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(this.depth)
      .setInteractive({ useHandCursor: true });

    this.checkButton.on("pointerdown", () => this.check());

    this.container.add(this.checkButton);
  }

  // ===============================
  // LOGIC
  // ===============================
  addChar(char) {
    this.input += char;

    // Если длина превышает maxLength, удаляем первую букву
    if (this.input.length > this.maxLength) {
      this.input = this.input.slice(1);
    }

    this.updateText();
  }

  updateText() {
    this.inputText.setText(this.input || "");
  }

  check() {
    if (this.input === this.correctWord) {
      this.success();
      GameState.npcAlexQuestComplate = true;
    } else {
      this.fail();
    }
  }

  success() {
    this.uiPanel.hide();
  }

  fail() {
    this.input = "";
    this.updateText();
  }
}
