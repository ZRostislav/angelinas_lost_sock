//utils/gameControls.js
import { GameState } from "./gameState.js";

export function setupCamera(scene, target, lerpX = 0.02, lerpY = 0.02) {
  scene.cameras.main.startFollow(target, false, lerpX, lerpY);
}

export function setupControls(scene, player, playerConfig, buttonSprites = {}) {
  scene.cursors = scene.input.keyboard.createCursorKeys();

  // === ФЛАГИ КНОПОК ===
  scene.leftPressed = false;
  scene.rightPressed = false;
  scene.jumpPressed = false;

  // === ГЛАВНАЯ ФУНКЦИЯ ДВИЖЕНИЯ С УСКОРЕНИЕМ ===
  scene.updatePlayerMovement = function () {
    let moving = false;

    const accel = 900; // ускорение
    const maxSpeed = playerConfig.speed; // максимальная скорость (как твоя)
    const drag = 900; // сила замедления

    // включаем замедление (как тормоза)
    player.setDragX(drag);

    // ----------- Горизонтальное движение ----------------
    const left = scene.cursors.left.isDown || scene.leftPressed;
    const right = scene.cursors.right.isDown || scene.rightPressed;

    if (left) {
      player.setAccelerationX(-accel); // плавный разгон влево
      player.setMaxVelocity(maxSpeed, 600);
      player.setFlipX(true);
      moving = true;
    } else if (right) {
      player.setAccelerationX(accel); // плавный разгон вправо
      player.setMaxVelocity(maxSpeed, 600);
      player.setFlipX(false);
      moving = true;
    } else {
      player.setAccelerationX(0); // отпустили — ускорение 0 → dragX замедляет
    }

    // ----------- Прыжок ----------------
    if (
      (scene.cursors.up.isDown || scene.jumpPressed) &&
      player.body.blocked.down
    ) {
      scene.sound.play("jump");
      player.setVelocityY(-playerConfig.jumpVelocity);
      scene.jumpPressed = false;
    }

    // ----------- Анимации ----------------
    if (moving) {
      if (GameState.clothes == true) {
        player.anims.play("player_walk_сlothes", true);
      } else {
        player.anims.play("player_walk", true);
      }
    } else {
      if (GameState.clothes == true) {
        player.anims.play("player_idle_anim_сlothes", true);
      } else {
        player.anims.play("player_idle_anim", true);
      }
    }
  };

  setupMobileButtons(scene, buttonSprites);
}

function setupMobileButtons(scene, buttonSprites) {
  const width = scene.scale.width;
  const height = scene.scale.height;

  const buttonSize = 200;
  const margin = 20;
  const spacing = 20;

  // ===================== ЛЕВО =====================
  const leftBtn = scene.add
    .image(
      margin + buttonSize / 2,
      height - margin - buttonSize / 2,
      buttonSprites.left
    )
    .setDisplaySize(buttonSize, buttonSize)
    .setScrollFactor(0)
    .setInteractive();

  leftBtn.on("pointerdown", () => {
    scene.leftPressed = true;
    leftBtn.alpha = 0.5;
    scene.sound.play("ui");
  });
  leftBtn.on("pointerup", () => {
    scene.leftPressed = false;
    leftBtn.alpha = 1;
  });
  leftBtn.on("pointerout", () => {
    scene.leftPressed = false;
    leftBtn.alpha = 1;
  });

  // ===================== ПРАВО =====================
  const rightBtn = scene.add
    .image(
      margin + buttonSize * 1.5 + spacing,
      height - margin - buttonSize / 2,
      buttonSprites.right
    )
    .setDisplaySize(buttonSize, buttonSize)
    .setScrollFactor(0)
    .setInteractive();

  rightBtn.on("pointerdown", () => {
    scene.rightPressed = true;
    rightBtn.alpha = 0.5;
    scene.sound.play("ui");
  });
  rightBtn.on("pointerup", () => {
    scene.rightPressed = false;
    rightBtn.alpha = 1;
  });
  rightBtn.on("pointerout", () => {
    scene.rightPressed = false;
    rightBtn.alpha = 1;
  });

  // ===================== ПРЫЖОК И ДЕЙСТВИЕ =====================
  const btnY = height - margin - buttonSize / 2;
  const actionBtnX = width - margin - buttonSize / 2;
  const jumpBtnX = actionBtnX - buttonSize - spacing;

  const jumpBtn = scene.add
    .image(jumpBtnX, btnY, buttonSprites.jump)
    .setDisplaySize(buttonSize, buttonSize)
    .setScrollFactor(0)
    .setInteractive();

  jumpBtn.on("pointerdown", () => {
    scene.jumpPressed = true;
    jumpBtn.alpha = 0.5;
    scene.sound.play("ui");
  });
  jumpBtn.on("pointerup", () => (jumpBtn.alpha = 1));
  jumpBtn.on("pointerout", () => (jumpBtn.alpha = 1));

  const actionBtn = scene.add
    .image(actionBtnX, btnY, buttonSprites.action)
    .setDisplaySize(buttonSize, buttonSize)
    .setScrollFactor(0)
    .setInteractive();

  actionBtn.on("pointerdown", () => {
    if (scene.onAction) scene.onAction();
    actionBtn.alpha = 0.5;
    scene.sound.play("ui");
  });
  actionBtn.on("pointerup", () => (actionBtn.alpha = 1));
  actionBtn.on("pointerout", () => (actionBtn.alpha = 1));
}
