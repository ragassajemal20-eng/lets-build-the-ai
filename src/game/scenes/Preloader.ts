import Phaser from 'phaser';

export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  preload() {
    // Create simple shapes as textures
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });

    // Dough
    graphics.fillStyle(0xf5deb3); // Wheat color
    graphics.fillCircle(64, 64, 60);
    graphics.lineStyle(4, 0x8b4513);
    graphics.strokeCircle(64, 64, 60);
    graphics.generateTexture('dough', 128, 128);
    graphics.clear();

    // Pepperoni
    graphics.fillStyle(0xff0000);
    graphics.fillCircle(16, 16, 14);
    graphics.fillStyle(0x800000, 0.5);
    graphics.fillCircle(10, 10, 3);
    graphics.fillCircle(20, 20, 3);
    graphics.generateTexture('pepperoni', 32, 32);
    graphics.clear();

    // Olive
    graphics.fillStyle(0x000000);
    graphics.fillCircle(12, 12, 10);
    graphics.fillStyle(0xffffff, 0.5);
    graphics.fillCircle(12, 12, 4);
    graphics.generateTexture('olive', 24, 24);
    graphics.clear();

    // Mushroom
    graphics.fillStyle(0xeeeeee);
    graphics.fillRect(10, 16, 12, 14); // stem
    graphics.fillEllipse(16, 12, 28, 18); // cap
    graphics.generateTexture('mushroom', 32, 32);
    graphics.clear();

    // Bell Pepper (Green)
    graphics.lineStyle(4, 0x00ff00);
    graphics.strokeRect(4, 4, 24, 24);
    graphics.generateTexture('pepper', 32, 32);
    graphics.clear();

    // Particle
    graphics.fillStyle(0xffffff);
    graphics.fillCircle(4, 4, 4);
    graphics.generateTexture('particle', 8, 8);
  }

  create() {
    this.scene.start('MainScene');
  }
}