export class Dialog {
  constructor(scene, options = {}) {
    this.scene = scene;

    this.x = options.x || scene.cameras.main.width / 2;
    this.y = options.y || 50;
    this.fontSize = options.fontSize || 64;
    this.fontColor = options.fontColor || "#ffffff";
    this.speed = options.speed || 80;

    // ---- Цветовые коды ----
    this.colorCodes = {
      "&1": "#b3b3b3ff",
      "&2": "#faa3ffff",
      "&3": "#654b0dff",
      "&4": "#495ebcff",
      "&5": "#3142aeff",
      "&6": "#c1b5f7ff",
      "&7": "#ab4b4bff",
      "&8": "#ff4747ff",
      "&9": "#dededeff",
      "&R": "#8c1db1ff",
      "&D": "#1d7321ff",
    };

    this.container = scene.add.container(this.x, this.y).setDepth(9999);
    this.container.setScrollFactor(0);

    this.text = scene.add
      .text(0, 0, "", {
        fontFamily: "IthacaFont, sans-serif",
        fontSize: this.fontSize + "px",
        color: this.fontColor,
        align: "center",
        stroke: "#000000ff",
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);
    this.container.add(this.text);

    this.isTyping = false;
    this.queue = [];

    this.currentEvent = null;
    this.nextLineCall = null;
  }

  // ---- Парсинг цветового кода ----
  _parseColor(line) {
    for (const key in this.colorCodes) {
      if (line.startsWith(key)) {
        return {
          text: line.substring(key.length),
          color: this.colorCodes[key],
        };
      }
    }
    return { text: line, color: this.fontColor };
  }

  show(lines = []) {
    if (!Array.isArray(lines)) lines = [lines];

    this._clearTimers();
    this.queue = [...lines];
    this.container.alpha = 0;
    this.text.setText("");

    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      duration: 300,
      ease: "Sine.easeInOut",
      onComplete: () => this._nextLine(),
    });
  }

  _nextLine() {
    if (this.queue.length === 0) {
      this.isTyping = false;
      this.scene.tweens.add({
        targets: this.container,
        alpha: 0,
        duration: 300,
        ease: "Sine.easeInOut",
        onComplete: () => this.text.setText(""),
      });
      return;
    }

    let rawLine = this.queue.shift();

    // ---- Определяем цвет ----
    const parsed = this._parseColor(rawLine);
    const fullLine = parsed.text;

    this.text.setColor(parsed.color);
    this.text.setText("");

    this.isTyping = true;
    let charIndex = 0;

    this.currentEvent = this.scene.time.addEvent({
      delay: this.speed,
      callback: () => {
        this.text.text += fullLine[charIndex];
        charIndex++;

        if (charIndex >= fullLine.length) {
          this.currentEvent.remove(false);
          this.currentEvent = null;
          this.isTyping = false;

          this.nextLineCall = this.scene.time.delayedCall(2000, () => {
            this.nextLineCall = null;
            this._nextLine();
          });
        }
      },
      loop: true,
    });
  }

  hide() {
    this._clearTimers();
    this.isTyping = false;
    this.queue = [];

    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 300,
      ease: "Sine.easeInOut",
      onComplete: () => this.text.setText(""),
    });
  }

  _clearTimers() {
    if (this.currentEvent) {
      this.currentEvent.remove(false);
      this.currentEvent = null;
    }
    if (this.nextLineCall) {
      this.nextLineCall.remove(false);
      this.nextLineCall = null;
    }
  }
}
