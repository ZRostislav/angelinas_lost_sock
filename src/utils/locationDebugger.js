export class LocationDebugger {
  constructor(scene, locations = []) {
    this.scene = scene;
    this.locations = locations;

    // Клавиши
    this.keyNext = scene.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.NINE
    );
    this.keyPrev = scene.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.ZERO
    );

    this.keyNext.on("down", () => this.goNext());
    this.keyPrev.on("down", () => this.goPrev());
  }

  // Получаем индекс текущей локации
  getCurrentIndex() {
    const current = this.scene.scene.key;
    return this.locations.indexOf(current);
  }

  goNext() {
    const index = this.getCurrentIndex();
    if (index === -1) return;

    const next = this.locations[index + 1];
    if (next) {
      this.scene.scene.start(next);
    }
  }

  goPrev() {
    const index = this.getCurrentIndex();
    if (index === -1) return;

    const prev = this.locations[index - 1];
    if (prev) {
      this.scene.scene.start(prev);
    }
  }
}
