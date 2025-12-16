import { GameState } from "./gameState.js";

export class RiddleGame {
  constructor(scene, container, config = {}) {
    this.scene = scene;
    this.container = container;

    this.uiPanel = config.uiPanel || null;

    // === НАСТРОЙКИ ЗАГАДКИ ===
    this.riddleText =
      config.riddleText ||
      "Бьют его, а он не плачет\nтолько выше, выше скачит.";

    this.correctAnswer = (config.correctAnswer || "МЯЧ").toUpperCase();
    this.maxLength = this.correctAnswer.length;

    this.input = "";

    this.letters = config.letters || [
      "О",
      "Б",
      "Ч",
      "Е",
      "Щ",
      "А",
      "Н",
      "И",
      "Е",
      "Р",
      "М",
      "К",
      "Т",
      "Л",
      "Я",
    ];

    this.depth = config.depth || 9990;

    // позиции
    this.riddleTextY = config.riddleTextY || -320;
    this.inputTextY = config.inputTextY || -120;
    this.checkButtonPos = config.checkButtonPos || { x: 60, y: 70 };

    this.createUI();
    this.createKeyboard();
  }

  // ===============================
  // UI
  // ===============================
  createUI() {
    // 📜 Текст загадки
    this.riddleLabel = this.scene.add
      .text(-560, this.riddleTextY + 350, this.riddleText, {
        fontSize: "70px",
        fontFamily: "IthacaFont, sans-serif",
        color: "#ffffff",
        align: "left",
        lineSpacing: 20,
        wordWrap: { width: 1100 },
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(this.depth);

    // ✏️ Ввод ответа
    this.inputText = this.scene.add
      .text(-560, this.inputTextY + 350, "", {
        fontSize: "150px",
        fontFamily: "IthacaFont, sans-serif",
        color: "#ffffff",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(this.depth);

    this.container.add(this.riddleLabel);
    this.container.add(this.inputText);
  }

  // ===============================
  // КЛАВИАТУРА
  // ===============================
  createKeyboard() {
    const startX = -640;
    const gap = 100;
    const y = 400;

    this.letters.forEach((char, i) => {
      const posX = startX + i * gap;

      const key = this.scene.add
        .rectangle(posX, y, 100, 100, 0x9badb7)
        .setStrokeStyle(2, 0xffffff)
        .setScrollFactor(0)
        .setDepth(this.depth)
        .setInteractive({ useHandCursor: true });

      const label = this.scene.add
        .text(posX, y, char, {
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

    if (this.input.length > this.maxLength) {
      this.input = this.input.slice(1);
    }

    this.updateText();
  }

  updateText() {
    this.inputText.setText(this.input);
  }

  check() {
    if (this.input === this.correctAnswer) {
      this.success();
    } else {
      this.fail();
    }
  }

  success() {
    GameState.npcRostislavQuestComplate = true;
    this.uiPanel?.hide();
  }

  fail() {
    this.input = "";
    this.updateText();
  }
}
