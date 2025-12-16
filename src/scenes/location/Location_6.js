import {
  PLAYER_CONFIG,
  createPlayer,
  setupCamera,
  setupControls,
  ZoneHelper,
  fullscreenButton,
  Dialog,
  GameState,
  UIManager,
  UIPanel,
  FridgeGame,
  SausageGame,
  FlyingEmoji,
  PuzzleRotateGame,
  WeighingGame,
  MemoryGame,
} from "../../utils/utils.js";

import { LocationDebugger } from "../../utils/locationDebugger.js";
import { LOCATION_ORDER } from "../../main.js";

export class Location_6 extends Phaser.Scene {
  constructor() {
    super("Location_6");

    this.messages = [];
    this.messageIndex = 0;
    this.isWaitingReply = false;

    this.scrollY = 0;
    this.dragStartY = 0;
  }

  preload() {
    this.load.image("lizkaPhoto", "assets/ui/photo.png");
  }

  create() {
    const { width, height } = this.scale;

    this.PADDING_SIDE = 120;
    this.MESSAGE_GAP = 30;
    this.FONT_SIZE = 80;

    // Чёрный фон
    this.add.rectangle(0, 0, width, height, 0x000000).setOrigin(0);

    // Контейнер сообщений
    this.chatContainer = this.add.container(0, 40);

    // Диалог
    this.dialog = [
      { from: "ЛизкаКот", text: "Йо! Ты где?" },
      { from: "ЛизкаКот", text: "Надо делишко замутить 🤫" },
      { from: "Ангелёк", text: "Эмм… о чём речь?" },
      { from: "ЛизкаКот", text: "Квартирку глянуть, оценить типо" },
      { from: "Ангелёк", text: "Ааа, понял, куда?" },
      { from: "ЛизкаКот", text: "Все почти собрались, быстрее приходи" },
      { from: "ЛизкаКот", text: "Вот, смотри 👀" },
      { from: "ЛизкаКот", type: "image", key: "lizkaPhoto" },
      { from: "Ангелёк", text: "Ладно, бегу!" },
      { from: "ЛизкаКот", text: "Адрес: Декабрьская, 20" },
    ];

    // ▶ ПЕРВОЕ СООБЩЕНИЕ АВТОМАТИЧЕСКИ
    this.time.delayedCall(500, () => {
      this.playNextNPCMessage();
    });

    // 🖱 клик — сообщение игрока
    // Также нужно добавить проверку для клика игрока
    this.input.on("pointerdown", (pointer) => {
      if (this.isWaitingReply) return;

      const msg = this.dialog[this.messageIndex];
      if (!msg || msg.from !== "Ангелёк") return;

      this.addMessage(msg.from, msg.text);
      this.messageIndex++;

      // Если это было последнее сообщение игрока
      if (this.messageIndex >= this.dialog.length) {
        this.time.delayedCall(3000, () => {
          cam.fadeOut(1200, 0, 0, 0);
          cam.once("camerafadeoutcomplete", () =>
            this.scene.start("Location_7")
          );
        });
        return;
      }

      this.playNextNPCMessage();
    });

    // 🖱️ колесо мыши
    this.input.on("wheel", (pointer, dx, dy) => {
      this.scroll(dy * 0.4);
    });

    // 👆 drag / swipe
    this.input.on("pointerdown", (pointer) => {
      this.dragStartY = pointer.y;
    });

    this.input.on("pointermove", (pointer) => {
      if (!pointer.isDown) return;
      const delta = pointer.y - this.dragStartY;
      this.dragStartY = pointer.y;
      this.scroll(-delta);
    });
  }

  // =========================
  // ▶ NPC АВТО-СООБЩЕНИЯ
  // =========================
  playNextNPCMessage() {
    const msg = this.dialog[this.messageIndex];
    if (!msg) return; // больше сообщений нет
    if (msg.from === "Ангелёк") return;

    this.isWaitingReply = true;

    this.time.delayedCall(msg.delay || 800, () => {
      this.addMessage(msg.from, msg.text, msg);
      this.messageIndex++;
      this.isWaitingReply = false;

      // Проверка: если это было последнее сообщение NPC
      if (this.messageIndex >= this.dialog.length) {
        // Задержка 5000 мс (5 секунд)
        this.time.delayedCall(5000, () => {
          this.scene.start("Location_7"); // заменить на следующий уровень
        });
        return;
      }

      this.playNextNPCMessage();
    });
  }

  // =========================
  // ✉️ ТЕКСТ
  // =========================
  addMessage(from, text, data = {}) {
    if (data.type === "image") {
      this.addImageMessage(from, data.key);
      return;
    }

    const { width } = this.scale;
    const isPlayer = from === "Ангелёк";

    const time = new Date().toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const maxWidth = width * 0.6;
    const x = isPlayer ? width - this.PADDING_SIDE : this.PADDING_SIDE;
    const startX = isPlayer ? x + 120 : x - 120;

    const message = this.add.text(0, 0, `${from}  ${time}\n${text}`, {
      fontFamily: "IthacaFont",
      fontSize: `${this.FONT_SIZE}px`,
      color: "#ffffff",
      wordWrap: { width: maxWidth },
      align: isPlayer ? "right" : "left",
      lineSpacing: 12,
    });

    message.setOrigin(isPlayer ? 1 : 0, 0);
    message.setPosition(startX, this.getNextY());
    message.setAlpha(0);
    message.setScale(0.95);
    this.sound.play("mes", { volume: 0.2 });
    this.chatContainer.add(message);
    this.messages.push(message);

    this.tweens.add({
      targets: message,
      x,
      alpha: 1,
      scale: 1,
      duration: 320,
      ease: "Back.Out",
    });

    this.autoScroll();
  }

  // =========================
  // 📷 ФОТО
  // =========================
  addImageMessage(from, key) {
    const { width } = this.scale;
    const isPlayer = from === "Ангелёк";

    const x = isPlayer ? width - this.PADDING_SIDE : this.PADDING_SIDE;
    const startX = isPlayer ? x + 140 : x - 140;

    const img = this.add.image(0, 0, key);
    img.setOrigin(isPlayer ? 1 : 0, 0);

    const scale = (width * 0.25) / img.width;
    img.setScale(scale * 0.95);
    img.setAlpha(0);
    img.setPosition(startX, this.getNextY());

    this.chatContainer.add(img);
    this.messages.push(img);

    this.tweens.add({
      targets: img,
      x,
      alpha: 1,
      scale,
      duration: 380,
      ease: "Back.Out",
    });

    this.autoScroll();
  }

  // =========================
  // 📐 Y
  // =========================
  getNextY() {
    if (this.messages.length === 0) return 0;
    const last = this.messages[this.messages.length - 1];
    return last.y + last.displayHeight + this.MESSAGE_GAP;
  }

  // =========================
  // ⬆️ АВТОСКРОЛЛ ВНИЗ
  // =========================
  autoScroll() {
    const contentHeight =
      this.messages[this.messages.length - 1].y +
      this.messages[this.messages.length - 1].displayHeight;

    const viewHeight = this.scale.height - 140;

    if (contentHeight > viewHeight) {
      this.scrollY = viewHeight - contentHeight;
      this.updateScroll();
    }
  }

  // =========================
  // 🖱️ РУЧНОЙ СКРОЛЛ
  // =========================
  scroll(delta) {
    const contentHeight =
      this.messages.length > 0
        ? this.messages[this.messages.length - 1].y +
          this.messages[this.messages.length - 1].displayHeight
        : 0;

    const viewHeight = this.scale.height - 140;

    if (contentHeight <= viewHeight) return;

    this.scrollY -= delta;

    this.scrollY = Phaser.Math.Clamp(
      this.scrollY,
      viewHeight - contentHeight,
      0
    );

    this.updateScroll();
  }

  updateScroll() {
    this.chatContainer.y = 40 + this.scrollY;
  }
}
