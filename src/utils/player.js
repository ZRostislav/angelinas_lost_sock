//utils/player.js
import { GameState } from "./gameState.js";
export const PLAYER_CONFIG = {
  width: 70,
  height: 210,
  speed: 250,
  jumpVelocity: 550,
  bounce: 0.1,
};

export function createPlayer(scene, x, y) {
  // === СОЗДАЁМ СПРАЙТ ИЗ idle-кадра (первый файл) ===
  const player = scene.physics.add.sprite(x, y, "player_idle");

  player.setCollideWorldBounds(true);
  player.setBounce(PLAYER_CONFIG.bounce);

  // === Настройка hitbox под одежду ===
  if (GameState.clothes === true) {
    // player.setSize(80, 270); // hitbox
    player.setSize(80, 270); // hitbox
    // player.setOffset((player.width - 80) / 2, player.height - 240);
  } else {
    player.setSize(70, 210); // стандарт
    // player.setOffset((player.width - 70) / 2, player.height - 210);
  }

  // === Анимация idle ===

  if (!scene.anims.exists("player_idle_anim")) {
    scene.anims.create({
      key: "player_idle_anim",
      frames: scene.anims.generateFrameNames("playerStayAtlas", {
        prefix: "player",
        suffix: ".png",
        start: 0,
        end: 22,
        zeroPad: 4,
      }),
      frameRate: 20,
      repeat: -1,
    });
  }

  if (!scene.anims.exists("player_idle_anim_сlothes")) {
    scene.anims.create({
      key: "player_idle_anim_сlothes",
      frames: scene.anims.generateFrameNames("playerStayClothesAtlas", {
        prefix: "playerClothes",
        suffix: ".png",
        start: 0,
        end: 9,
        zeroPad: 4,
      }),
      frameRate: 10,
      repeat: -1,
    });
  }

  if (!scene.anims.exists("player_walk")) {
    scene.anims.create({
      key: "player_walk",
      frames: scene.anims.generateFrameNames("playerMoveAtlas", {
        prefix: "playerMove",
        suffix: ".png",
        start: 0,
        end: 21,
        zeroPad: 4,
      }),
      frameRate: 40,
      repeat: -1,
    });
  }

  if (!scene.anims.exists("player_walk_сlothes")) {
    scene.anims.create({
      key: "player_walk_сlothes",
      frames: scene.anims.generateFrameNames("playerMoveClothesAtlas", {
        prefix: "playerMoveClothes",
        suffix: ".png",
        start: 0,
        end: 20,
        zeroPad: 4,
      }),
      frameRate: 30,
      repeat: -1,
    });
  }

  // === Запуск idle по умолчанию ===
  if (GameState.clothes == true) {
    player.play("player_idle_anim_сlothes");
  } else {
    player.play("player_idle_anim");
  }

  return player;
}
