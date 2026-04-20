import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Show a simple loading progress
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    const loadingText = this.make.text({
      x: width / 2,
      y: height / 2 - 50,
      text: 'Loading...',
      style: { font: '20px monospace', color: '#ffffff' }
    });
    loadingText.setOrigin(0.5, 0.5);

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2, 320, 50);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0xffff00, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 + 10, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      this.scene.start('MainScene');
    });

    // Generate procedural textures
    this.createProceduralTextures();
  }

  createProceduralTextures() {
    // Player
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff);
    g.fillCircle(16, 16, 16);
    g.lineStyle(2, 0xffff00);
    g.strokeCircle(16, 16, 14);
    g.generateTexture('player', 32, 32);

    // Obstacle
    g.clear();
    g.fillStyle(0x475569);
    g.fillRect(0, 0, 64, 64);
    g.lineStyle(4, 0x1e293b);
    g.strokeRect(2, 2, 60, 60);
    g.generateTexture('block', 64, 64);

    // Goal
    g.clear();
    g.lineStyle(4, 0xffff00);
    g.strokeCircle(32, 32, 30);
    g.fillStyle(0xffff00, 0.3);
    g.fillCircle(32, 32, 20);
    g.generateTexture('goal', 64, 64);

    // Star/Gem
    g.clear();
    g.fillStyle(0x22d3ee);
    g.beginPath();
    g.moveTo(16, 0);
    g.lineTo(32, 16);
    g.lineTo(16, 32);
    g.lineTo(0, 16);
    g.closePath();
    g.fill();
    g.generateTexture('gem', 32, 32);
    
    // Bounce Pad
    g.clear();
    g.fillStyle(0xf43f5e);
    g.fillRect(0, 0, 64, 20);
    g.lineStyle(2, 0xffffff);
    g.strokeRect(2, 2, 60, 16);
    g.generateTexture('bouncer', 64, 20);
  }
}