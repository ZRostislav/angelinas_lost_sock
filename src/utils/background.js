// utils/background.js

export function preloadBackground(scene, key, path) {
  scene.load.image(key, path);
}

export function createBackground(scene, key, worldWidth, worldHeight) {
  const bg = scene.add.image(0, 0, key).setOrigin(0, 0).setDepth(-1000);

  bg.setDisplaySize(worldWidth, worldHeight);

  // Поддержка освещения
  bg.setPipeline("Light2D");

  return bg;
}
