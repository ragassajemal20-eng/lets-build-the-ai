import Phaser from 'phaser';

export class MainScene extends Phaser.Scene {
  private pizza!: Phaser.GameObjects.Container;
  private ingredients!: Phaser.Physics.Arcade.Group;
  private score: number = 0;
  private lives: number = 3;
  private isGameOver: boolean = false;
  private pullForce: number = 500;
  private scoreText!: Phaser.GameObjects.Text;
  private emitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('MainScene');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x221100);
    
    // Particle for "Pull" effect
    this.emitter = this.add.particles(0, 0, 'particle', {
      speed: { min: 50, max: 100 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.5, end: 0 },
      lifespan: 500,
      emitting: false
    });

    // Pizza Group/Container
    this.pizza = this.add.container(width / 2, height / 2);
    const dough = this.add.sprite(0, 0, 'dough');
    this.pizza.add(dough);
    
    // Physics body for the pizza (static-like)
    const pizzaBody = this.add.circle(width / 2, height / 2, 60);
    this.physics.add.existing(pizzaBody, true);

    // Ingredients group
    this.ingredients = this.physics.add.group();

    // Collisions
    this.physics.add.overlap(this.ingredients, pizzaBody, (pizzaObj, ingredientObj) => {
      this.handleIngredientLand(ingredientObj as Phaser.Physics.Arcade.Sprite);
    });

    // Score Text
    this.scoreText = this.add.text(20, 20, 'Score: 0', {
      fontSize: '32px',
      color: '#ffffff',
      fontStyle: 'bold'
    });

    // Spawn loop
    this.time.addEvent({
      delay: 1500,
      callback: () => this.spawnIngredient(),
      loop: true
    });

    // Input
    this.input.on('pointerdown', () => {
      this.emitter.start();
    });
    this.input.on('pointerup', () => {
      this.emitter.stop();
    });
  }

  private spawnIngredient() {
    if (this.isGameOver) return;

    const { width, height } = this.scale;
    const types = ['pepperoni', 'olive', 'mushroom', 'pepper'];
    const type = Phaser.Utils.Array.GetRandom(types);

    // Spawn at random edge
    let x, y;
    const edge = Phaser.Math.Between(0, 3);
    if (edge === 0) { x = -50; y = Phaser.Math.Between(0, height); } // Left
    else if (edge === 1) { x = width + 50; y = Phaser.Math.Between(0, height); } // Right
    else if (edge === 2) { x = Phaser.Math.Between(0, width); y = -50; } // Top
    else { x = Phaser.Math.Between(0, width); y = height + 50; } // Bottom

    const ingredient = this.ingredients.create(x, y, type);
    ingredient.setCircle(12);
    ingredient.setBounce(0.5);
    ingredient.setDrag(50);
    
    // Initial slow drift
    const angle = Phaser.Math.Angle.Between(x, y, width / 2, height / 2);
    this.physics.velocityFromRotation(angle, Phaser.Math.Between(50, 100), ingredient.body.velocity);
    
    // Destroy if too far away
    this.time.addEvent({
      delay: 10000,
      callback: () => {
        if (ingredient.active) {
          ingredient.destroy();
          // Optional: penalty for missing
        }
      }
    });
  }

  private handleIngredientLand(ingredient: Phaser.Physics.Arcade.Sprite) {
    // Add to pizza container at local coordinates
    const localX = ingredient.x - this.pizza.x;
    const localY = ingredient.y - this.pizza.y;
    
    const staticIng = this.add.sprite(localX, localY, ingredient.texture.key);
    staticIng.setRotation(ingredient.rotation);
    this.pizza.add(staticIng);

    ingredient.destroy();
    
    this.score += 10;
    this.scoreText.setText(`Score: ${this.score}`);
    
    // SFX Trigger via event to React
    this.game.events.emit('sfx', 'pop');
    
    // Scale effect on pizza
    this.tweens.add({
      targets: this.pizza,
      scale: 1.1,
      duration: 100,
      yoyo: true
    });
  }

  update() {
    if (this.isGameOver) return;

    // Rotate the pizza
    this.pizza.rotation += 0.01;

    // Handle Pull Force
    if (this.input.activePointer.isDown) {
      const pointer = this.input.activePointer;
      this.emitter.setPosition(pointer.x, pointer.y);

      this.ingredients.children.iterate((child) => {
        const ingredient = child as Phaser.Physics.Arcade.Sprite;
        const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, ingredient.x, ingredient.y);
        
        if (dist < 300) {
          const angle = Phaser.Math.Angle.Between(ingredient.x, ingredient.y, pointer.x, pointer.y);
          this.physics.velocityFromRotation(angle, this.pullForce * (1 - dist / 300), ingredient.body.velocity);
        }
        return true;
      });
    }
  }

  public resetGame() {
    this.score = 0;
    this.scoreText.setText('Score: 0');
    this.isGameOver = false;
    this.pizza.removeAll(true);
    const dough = this.add.sprite(0, 0, 'dough');
    this.pizza.add(dough);
    this.ingredients.clear(true, true);
  }
}