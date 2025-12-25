// Phaser 3 Platformer Game - game.js
// Main game configuration
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1000 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    },
    pixelArt: true,
    backgroundColor: '#5C94FC'
};

// Initialize the game
const game = new Phaser.Game(config);

// Global game variables
let player;
let cursors;
let wasd;
let platforms;
let fruits;
let traps;
let boxes;
let checkpoint;
let score = 0;
let lives = 3;
let scoreText;
let livesText;
let levelText;
let level = 1;
let hasDoubleJumped = false;
let isGameOver = false;
let checkpointReached = false;

/**
 * Preload all game assets
 */
function preload() {
    // Background images
    this.load.image('bg-blue', 'assets/Background/Blue.png');
    this.load.image('bg-brown', 'assets/Background/Brown.png');
    this.load.image('bg-green', 'assets/Background/Green.png');
    this.load.image('bg-gray', 'assets/Background/Gray.png');
    this.load.image('bg-pink', 'assets/Background/Pink.png');
    this.load.image('bg-purple', 'assets/Background/Purple.png');
    this.load.image('bg-yellow', 'assets/Background/Yellow.png');
    
    // Terrain tileset
    this.load.spritesheet('terrain', 'assets/Terrain/Terrain (16x16).png', {
        frameWidth: 16,
        frameHeight: 16
    });
    
    // Player spritesheets - Mask Dude
    this.load.spritesheet('player-idle', 'assets/Main Characters/Mask Dude/Idle (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    this.load.spritesheet('player-run', 'assets/Main Characters/Mask Dude/Run (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    this.load.spritesheet('player-jump', 'assets/Main Characters/Mask Dude/Jump (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    this.load.spritesheet('player-fall', 'assets/Main Characters/Mask Dude/Fall (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    this.load.spritesheet('player-double-jump', 'assets/Main Characters/Mask Dude/Double Jump (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    this.load.spritesheet('player-hit', 'assets/Main Characters/Mask Dude/Hit (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    this.load.spritesheet('player-wall-jump', 'assets/Main Characters/Mask Dude/Wall Jump (32x32).png', {
        frameWidth: 32,
        frameHeight: 32
    });
    
    // Fruit items
    this.load.image('apple', 'assets/Items/Fruits/Apple.png');
    this.load.image('banana', 'assets/Items/Fruits/Bananas.png');
    this.load.image('cherry', 'assets/Items/Fruits/Cherries.png');
    this.load.image('kiwi', 'assets/Items/Fruits/Kiwi.png');
    this.load.image('melon', 'assets/Items/Fruits/Melon.png');
    this.load.image('orange', 'assets/Items/Fruits/Orange.png');
    this.load.image('pineapple', 'assets/Items/Fruits/Pineapple.png');
    this.load.image('strawberry', 'assets/Items/Fruits/Strawberry.png');
    this.load.spritesheet('collected', 'assets/Items/Fruits/Collected.png', {
        frameWidth: 32,
        frameHeight: 32
    });
    
    // Traps
    this.load.image('spike', 'assets/Traps/Spikes/Idle.png');
    this.load.spritesheet('saw', 'assets/Traps/Saw/On (38x38).png', {
        frameWidth: 38,
        frameHeight: 38
    });
    this.load.spritesheet('fire', 'assets/Traps/Fire/On (16x32).png', {
        frameWidth: 16,
        frameHeight: 32
    });
    
    // Boxes
    this.load.image('box1', 'assets/Items/Boxes/Box1/Idle.png');
    this.load.image('box2', 'assets/Items/Boxes/Box2/Idle.png');
    this.load.image('box3', 'assets/Items/Boxes/Box3/Idle.png');
    this.load.spritesheet('box-break', 'assets/Items/Boxes/Box1/Break.png', {
        frameWidth: 28,
        frameHeight: 24
    });
    
    // Checkpoints
    this.load.spritesheet('checkpoint', 'assets/Items/Checkpoints/Checkpoint/Checkpoint (Flag Idle)(64x64).png', {
        frameWidth: 64,
        frameHeight: 64
    });
    this.load.spritesheet('checkpoint-flag', 'assets/Items/Checkpoints/Checkpoint/Checkpoint (Flag Out) (64x64).png', {
        frameWidth: 64,
        frameHeight: 64
    });
    this.load.image('checkpoint-no-flag', 'assets/Items/Checkpoints/Checkpoint/Checkpoint (No Flag).png');
    
    // Effects
    this.load.image('confetti', 'assets/Other/Confetti (16x16).png');
    this.load.image('dust', 'assets/Other/Dust Particle.png');
}

/**
 * Create game objects and initialize the scene
 */
function create() {
    // Add tiled background
    createBackground(this);
    
    // Initialize physics groups
    platforms = this.physics.add.staticGroup();
    fruits = this.physics.add.group();
    traps = this.physics.add.staticGroup();
    boxes = this.physics.add.staticGroup();
    
    // Build the level
    buildLevel(this, level);
    
    // Create player sprite
    player = this.physics.add.sprite(100, 450, 'player-idle');
    player.setBounce(0.1);
    player.setCollideWorldBounds(true);
    player.body.setSize(20, 28);
    player.body.setOffset(6, 4);
    
    // Create all animations
    createAnimations(this);
    
    // Set up physics collisions
    this.physics.add.collider(player, platforms, () => {
        hasDoubleJumped = false;
    });
    this.physics.add.collider(fruits, platforms);
    this.physics.add.collider(player, boxes);
    
    // Set up overlap events
    this.physics.add.overlap(player, fruits, collectFruit, null, this);
    this.physics.add.overlap(player, traps, hitTrap, null, this);
    
    if (checkpoint) {
        this.physics.add.overlap(player, checkpoint, reachCheckpoint, null, this);
    }
    
    // Setup input controls
    cursors = this.input.keyboard.createCursorKeys();
    wasd = {
        up: this.input.keyboard.addKey('W'),
        left: this.input.keyboard.addKey('A'),
        down: this.input.keyboard.addKey('S'),
        right: this.input.keyboard.addKey('D')
    };
    this.spaceKey = this.input.keyboard.addKey('SPACE');
    
    // Create UI elements
    createUI(this);
}

/**
 * Game loop - runs every frame
 */
function update() {
    if (isGameOver) return;
    
    handlePlayerMovement(this);
    handlePlayerAnimations();
    checkBoundaries(this);
    checkLevelCompletion(this);
}

/**
 * Create tiled background
 */
function createBackground(scene) {
    const bgKey = level === 1 ? 'bg-blue' : level === 2 ? 'bg-green' : 'bg-purple';
    for (let y = 0; y < 600; y += 64) {
        for (let x = 0; x < 800; x += 64) {
            scene.add.image(x, y, bgKey).setOrigin(0, 0).setScale(0.25);
        }
    }
}

/**
 * Create all sprite animations
 */
function createAnimations(scene) {
    // Player animations
    scene.anims.create({
        key: 'idle',
        frames: scene.anims.generateFrameNumbers('player-idle', { start: 0, end: 10 }),
        frameRate: 10,
        repeat: -1
    });
    
    scene.anims.create({
        key: 'run',
        frames: scene.anims.generateFrameNumbers('player-run', { start: 0, end: 11 }),
        frameRate: 15,
        repeat: -1
    });
    
    scene.anims.create({
        key: 'jump',
        frames: scene.anims.generateFrameNumbers('player-jump', { start: 0, end: 0 }),
        frameRate: 10
    });
    
    scene.anims.create({
        key: 'fall',
        frames: scene.anims.generateFrameNumbers('player-fall', { start: 0, end: 0 }),
        frameRate: 10
    });
    
    scene.anims.create({
        key: 'double-jump',
        frames: scene.anims.generateFrameNumbers('player-double-jump', { start: 0, end: 5 }),
        frameRate: 15
    });
    
    scene.anims.create({
        key: 'hit',
        frames: scene.anims.generateFrameNumbers('player-hit', { start: 0, end: 6 }),
        frameRate: 15
    });
    
    // Collectible animation
    scene.anims.create({
        key: 'fruit-collected',
        frames: scene.anims.generateFrameNumbers('collected', { start: 0, end: 5 }),
        frameRate: 15
    });
    
    // Trap animations
    scene.anims.create({
        key: 'saw-spin',
        frames: scene.anims.generateFrameNumbers('saw', { start: 0, end: 7 }),
        frameRate: 15,
        repeat: -1
    });
    
    scene.anims.create({
        key: 'fire-burn',
        frames: scene.anims.generateFrameNumbers('fire', { start: 0, end: 3 }),
        frameRate: 10,
        repeat: -1
    });
    
    // Checkpoint animations
    scene.anims.create({
        key: 'checkpoint-idle',
        frames: scene.anims.generateFrameNumbers('checkpoint', { start: 0, end: 9 }),
        frameRate: 10,
        repeat: -1
    });
    
    scene.anims.create({
        key: 'checkpoint-out',
        frames: scene.anims.generateFrameNumbers('checkpoint-flag', { start: 0, end: 25 }),
        frameRate: 20
    });
}

/**
 * Create UI text elements
 */
function createUI(scene) {
    scoreText = scene.add.text(16, 16, 'Score: 0', {
        fontSize: '28px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6,
        fontFamily: 'Arial Black'
    });
    
    livesText = scene.add.text(16, 52, '❤️ × 3', {
        fontSize: '28px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6,
        fontFamily: 'Arial Black'
    });
    
    levelText = scene.add.text(400, 16, 'LEVEL ' + level, {
        fontSize: '28px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5, 0);
    
    scene.add.text(400, 580, 'ARROW KEYS or WASD • SPACE/UP/W to JUMP', {
        fontSize: '16px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
        fontFamily: 'Arial'
    }).setOrigin(0.5);
}

/**
 * Handle player movement input
 */
function handlePlayerMovement(scene) {
    const isLeftPressed = cursors.left.isDown || wasd.left.isDown;
    const isRightPressed = cursors.right.isDown || wasd.right.isDown;
    const isJumpPressed = Phaser.Input.Keyboard.JustDown(cursors.up) || 
                          Phaser.Input.Keyboard.JustDown(wasd.up) ||
                          Phaser.Input.Keyboard.JustDown(scene.spaceKey);
    
    // Horizontal movement
    if (isLeftPressed) {
        player.setVelocityX(-200);
        player.flipX = true;
    } else if (isRightPressed) {
        player.setVelocityX(200);
        player.flipX = false;
    } else {
        player.setVelocityX(0);
    }
    
    // Jump and double jump
    if (isJumpPressed) {
        if (player.body.touching.down) {
            player.setVelocityY(-450);
            hasDoubleJumped = false;
        } else if (!hasDoubleJumped) {
            player.setVelocityY(-450);
            hasDoubleJumped = true;
        }
    }
}

/**
 * Handle player animation states
 */
function handlePlayerAnimations() {
    const isMoving = Math.abs(player.body.velocity.x) > 0;
    const isGrounded = player.body.touching.down;
    const isFalling = player.body.velocity.y > 0;
    const isJumping = player.body.velocity.y < 0;
    
    if (isGrounded) {
        if (isMoving) {
            player.anims.play('run', true);
        } else {
            player.anims.play('idle', true);
        }
    } else {
        if (isJumping) {
            if (hasDoubleJumped) {
                player.anims.play('double-jump', true);
            } else {
                player.anims.play('jump', true);
            }
        } else if (isFalling) {
            player.anims.play('fall', true);
        }
    }
}

/**
 * Check if player fell off the map
 */
function checkBoundaries(scene) {
    if (player.y > 650) {
        loseLife(scene);
    }
}

/**
 * Check if level is complete
 */
function checkLevelCompletion(scene) {
    if (checkpointReached && fruits.countActive(true) === 0 && fruits.getLength() > 0) {
        completeLevel(scene);
    }
}

/**
 * Build level layout
 */
function buildLevel(scene, levelNum) {
    // Clear existing objects
    platforms.clear(true, true);
    fruits.clear(true, true);
    traps.clear(true, true);
    boxes.clear(true, true);
    checkpoint = null;
    checkpointReached = false;
    
    // Create ground
    for (let i = 0; i < 50; i++) {
        platforms.create(i * 16 + 8, 584, 'terrain', 0).setScale(1).refreshBody();
    }
    
    if (levelNum === 1) {
        buildLevel1(scene);
    } else if (levelNum === 2) {
        buildLevel2(scene);
    } else if (levelNum === 3) {
        buildLevel3(scene);
    }
    
    // Setup fruit physics
    fruits.children.iterate((fruit) => {
        if (fruit) {
            fruit.setBounce(0.3);
            fruit.setCollideWorldBounds(true);
        }
    });
}

/**
 * Level 1 layout - Tutorial
 */
function buildLevel1(scene) {
    // Platforms
    createPlatformRow(220, 450, 9);
    createPlatformRow(420, 350, 9);
    createPlatformRow(600, 280, 10);
    createPlatformRow(320, 180, 15);
    
    // Fruits
    addFruit(scene, 260, 280, 'apple');
    addFruit(scene, 460, 480, 'banana');
    addFruit(scene, 650, 680, 'cherry');
    addFruit(scene, 420, 180, 'strawberry');
    addFruit(scene, 550, 180, 'orange');
    
    // Decorative boxes
    boxes.create(130, 552, 'box1');
    boxes.create(680, 552, 'box2');
    
    // Traps
    traps.create(360, 564, 'spike');
    traps.create(540, 564, 'spike');
    
    // Checkpoint
    checkpoint = scene.physics.add.sprite(720, 515, 'checkpoint');
    checkpoint.anims.play('checkpoint-idle', true);
    checkpoint.body.setAllowGravity(false);
    checkpoint.body.immovable = true;
}

/**
 * Level 2 layout - Intermediate
 */
function buildLevel2(scene) {
    // Platforms
    createPlatformRow(120, 500, 6);
    createPlatformRow(280, 440, 6);
    createPlatformRow(460, 380, 6);
    createPlatformRow(620, 320, 6);
    createPlatformRow(480, 220, 9);
    createPlatformRow(220, 140, 10);
    
    // Fruits
    addFruit(scene, 150, 470, 'orange');
    addFruit(scene, 310, 410, 'kiwi');
    addFruit(scene, 490, 350, 'melon');
    addFruit(scene, 650, 290, 'pineapple');
    addFruit(scene, 520, 190, 'apple');
    addFruit(scene, 280, 110, 'cherry');
    addFruit(scene, 360, 110, 'banana');
    
    // Animated traps
    const saw1 = traps.create(220, 564, 'saw');
    saw1.anims.play('saw-spin', true);
    const saw2 = traps.create(380, 564, 'saw');
    saw2.anims.play('saw-spin', true);
    const saw3 = traps.create(560, 564, 'saw');
    saw3.anims.play('saw-spin', true);
    
    const fire1 = traps.create(400, 552, 'fire');
    fire1.anims.play('fire-burn', true);
    
    // Checkpoint
    checkpoint = scene.physics.add.sprite(720, 515, 'checkpoint');
    checkpoint.anims.play('checkpoint-idle', true);
    checkpoint.body.setAllowGravity(false);
    checkpoint.body.immovable = true;
}

/**
 * Level 3 layout - Advanced
 */
function buildLevel3(scene) {
    // Platforms
    createPlatformRow(100, 520, 5);
    createPlatformRow(240, 460, 4);
    createPlatformRow(380, 400, 4);
    createPlatformRow(520, 340, 4);
    createPlatformRow(660, 280, 5);
    createPlatformRow(580, 200, 7);
    createPlatformRow(380, 140, 7);
    createPlatformRow(150, 80, 10);
    
    // Fruits
    addFruit(scene, 130, 490, 'apple');
    addFruit(scene, 260, 430, 'banana');
    addFruit(scene, 400, 370, 'cherry');
    addFruit(scene, 540, 310, 'orange');
    addFruit(scene, 690, 250, 'kiwi');
    addFruit(scene, 620, 170, 'melon');
    addFruit(scene, 420, 110, 'strawberry');
    addFruit(scene, 220, 50, 'pineapple');
    
    // Heavy traps
    const saw1 = traps.create(180, 564, 'saw');
    saw1.anims.play('saw-spin', true);
    const saw2 = traps.create(320, 564, 'saw');
    saw2.anims.play('saw-spin', true);
    const saw3 = traps.create(460, 564, 'saw');
    saw3.anims.play('saw-spin', true);
    const saw4 = traps.create(600, 564, 'saw');
    saw4.anims.play('saw-spin', true);
    
    const fire1 = traps.create(250, 552, 'fire');
    fire1.anims.play('fire-burn', true);
    const fire2 = traps.create(390, 552, 'fire');
    fire2.anims.play('fire-burn', true);
    const fire3 = traps.create(530, 552, 'fire');
    fire3.anims.play('fire-burn', true);
    
    // Checkpoint
    checkpoint = scene.physics.add.sprite(720, 515, 'checkpoint');
    checkpoint.anims.play('checkpoint-idle', true);
    checkpoint.body.setAllowGravity(false);
    checkpoint.body.immovable = true;
}

/**
 * Helper function to create platform rows
 */
function createPlatformRow(x, y, tiles) {
    for (let i = 0; i < tiles; i++) {
        platforms.create(x + i * 16, y, 'terrain', 0).setScale(1).refreshBody();
    }
}

/**
 * Helper function to add fruits
 */
function addFruit(scene, x, y, type) {
    fruits.create(x, y, type);
}

/**
 * Collect fruit callback
 */
function collectFruit(player, fruit) {
    const x = fruit.x;
    const y = fruit.y;
    
    fruit.disableBody(true, true);
    
    // Play collection animation
    const collected = this.add.sprite(x, y, 'collected');
    collected.anims.play('fruit-collected', true);
    collected.on('animationcomplete', () => {
        collected.destroy();
    });
    
    // Spawn confetti particles
    const particles = this.add.particles(x, y, 'confetti', {
        speed: { min: 50, max: 150 },
        angle: { min: 0, max: 360 },
        scale: { start: 1, end: 0 },
        lifespan: 600,
        gravityY: 200,
        quantity: 15
    });
    
    this.time.delayedCall(600, () => particles.destroy());
    
    // Update score
    score += 100;
    scoreText.setText('Score: ' + score);
}

/**
 * Hit trap callback
 */
function hitTrap(player, trap) {
    if (!player.getData('isInvulnerable')) {
        loseLife(this);
    }
}

/**
 * Reach checkpoint callback
 */
function reachCheckpoint(player, checkpoint) {
    if (!checkpointReached && checkpoint.anims.currentAnim.key === 'checkpoint-idle') {
        checkpointReached = true;
        checkpoint.anims.play('checkpoint-out', true);
        
        // Celebration confetti
        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 100, () => {
                const particles = this.add.particles(checkpoint.x, checkpoint.y - 20, 'confetti', {
                    speed: { min: 100, max: 200 },
                    angle: { min: -120, max: -60 },
                    scale: { start: 1.5, end: 0 },
                    lifespan: 1000,
                    gravityY: 300,
                    quantity: 20
                });
                this.time.delayedCall(1000, () => particles.destroy());
            });
        }
        
        score += 200;
        scoreText.setText('Score: ' + score);
    }
}

/**
 * Player loses a life
 */
function loseLife(scene) {
    lives--;
    livesText.setText('❤️ × ' + lives);
    
    player.setData('isInvulnerable', true);
    
    if (lives <= 0) {
        gameOver(scene);
    } else {
        // Hit animation
        player.anims.play('hit', true);
        player.setTint(0xff0000);
        
        // Reset after delay
        scene.time.delayedCall(800, () => {
            player.setPosition(100, 450);
            player.setVelocity(0, 0);
            player.clearTint();
            player.setData('isInvulnerable', false);
            hasDoubleJumped = false;
        });
        
        // Camera flash
        scene.cameras.main.flash(300, 255, 0, 0);
    }
}

/**
 * Complete the current level
 */
function completeLevel(scene) {
    scene.physics.pause();
    isGameOver = true;
    
    level++;
    
    if (level > 3) {
        // Game completed
        showVictoryScreen(scene);
    } else {
        // Next level
        showLevelCompleteScreen(scene);
    }
}

/**
 * Show level complete screen
 */
function showLevelCompleteScreen(scene) {
    const overlay = scene.add.rectangle(400, 300, 600, 280, 0x000000, 0.85);
    
    const title = scene.add.text(400, 220, '✅ LEVEL COMPLETE!', {
        fontSize: '48px',
        fill: '#4CAF50',
        stroke: '#000',
        strokeThickness: 8,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    const scoreInfo = scene.add.text(400, 290, 'Score: ' + score, {
        fontSize: '32px',
        fill: '#FFD700',
        stroke: '#000',
        strokeThickness: 6,
        fontFamily: 'Arial'
    }).setOrigin(0.5);
    
    const continueBtn = scene.add.text(400, 360, '➡️ NEXT LEVEL', {
        fontSize: '28px',
        fill: '#ffffff',
        stroke: '#000',
        strokeThickness: 5,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5).setInteractive();
    
    continueBtn.on('pointerover', () => continueBtn.setScale(1.1));
    continueBtn.on('pointerout', () => continueBtn.setScale(1));
    continueBtn.on('pointerdown', () => {
        isGameOver = false;
        scene.scene.restart();
    });
}

/**
 * Show victory screen
 */
function showVictoryScreen(scene) {
    const overlay = scene.add.rectangle(400, 300, 650, 320, 0x000000, 0.9);
    
    const title = scene.add.text(400, 200, '🎉 VICTORY! 🎉', {
        fontSize: '64px',
        fill: '#FFD700',
        stroke: '#000',
        strokeThickness: 10,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    const subtitle = scene.add.text(400, 270, 'You completed all levels!', {
        fontSize: '28px',
        fill: '#ffffff',
        stroke: '#000',
        strokeThickness: 5,
        fontFamily: 'Arial'
    }).setOrigin(0.5);
    
    const finalScore = scene.add.text(400, 280, 'Final Score: ' + score, {
        fontSize: '36px',
        fill: '#ffffff',
        stroke: '#000',
        strokeThickness: 6,
        fontFamily: 'Arial'
    }).setOrigin(0.5);
    
    const restartBtn = scene.add.text(400, 360, '🔄 TRY AGAIN', {
        fontSize: '28px',
        fill: '#4CAF50',
        stroke: '#000',
        strokeThickness: 5,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5).setInteractive();
    
    restartBtn.on('pointerover', () => restartBtn.setScale(1.1));
    restartBtn.on('pointerout', () => restartBtn.setScale(1));
    restartBtn.on('pointerdown', () => {
        score = 0;
        lives = 3;
        level = 1;
        isGameOver = false;
        scene.scene.restart();
    });
}

/**
 * Show game over screen
 */
function gameOver(scene) {
    scene.physics.pause();
    isGameOver = true;
    
    player.anims.play('hit', true);
    player.setTint(0xff0000);
    
    const overlay = scene.add.rectangle(400, 300, 650, 320, 0x000000, 0.9);
    
    const title = scene.add.text(400, 200, '💀 GAME OVER 💀', {
        fontSize: '64px',
        fill: '#ff0000',
        stroke: '#000',
        strokeThickness: 10,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    const finalScore = scene.add.text(400, 270, 'Final Score: ' + score, {
        fontSize: '36px',
        fill: '#4CAF50',
        stroke: '#000',
        strokeThickness: 6,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5);
    
    const restartBtn = scene.add.text(400, 360, '🔄 TRY AGAIN', {
        fontSize: '28px',
        fill: '#ff0000',
        stroke: '#000',
        strokeThickness: 5,
        fontFamily: 'Arial Black'
    }).setOrigin(0.5).setInteractive();
    
    restartBtn.on('pointerover', () => restartBtn.setScale(1.1));
    restartBtn.on('pointerout', () => restartBtn.setScale(1));
    restartBtn.on('pointerdown', () => {
        score = 0;
        lives = 3;
        level = 1;
        isGameOver = false;
        scene.scene.restart();
    });
}
    