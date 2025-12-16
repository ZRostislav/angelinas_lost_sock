// utils/UIManager.js

export class UIManager {
  constructor(scene) {
    this.scene = scene;
    this.panels = {};
  }

  addPanel(name, panel) {
    this.panels[name] = panel;
  }

  show(name) {
    if (this.panels[name]) {
      this.panels[name].show();
    }
  }

  hide(name) {
    if (this.panels[name]) {
      this.panels[name].hide();
    }
  }

  hideAll() {
    Object.values(this.panels).forEach((p) => p.hide());
  }
}
