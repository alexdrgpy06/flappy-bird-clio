const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score-display');
const finalScoreSpan = document.getElementById('final-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');

// Game constants
const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 600;
const BIRD_WIDTH = 34;
const BIRD_HEIGHT = 24;
const GRAVITY = 0.25;
const FLAP_STRENGTH = -5.5;
const PIPE_WIDTH = 60;
const PIPE_GAP = 160;
const PIPE_SPEED = 2;
const SPAWN_INTERVAL = 1500; // ms

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

// Game state
let gameRunning = false;
let score = 0;
let birdY = CANVAS_HEIGHT / 2;
let birdVelocity = 0;
let pipes = [];
let lastPipeTime = 0;
let animationId;

function startGame() {
    gameRunning = true;
    score = 0;
    birdY = CANVAS_HEIGHT / 2;
    birdVelocity = 0;
    pipes = [];
    lastPipeTime = Date.now();
    scoreDisplay.innerText = '0';
    scoreDisplay.style.display = 'block';
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    
    if (animationId) cancelAnimationFrame(animationId);
    requestAnimationFrame(gameLoop);
}

function gameOver() {
    gameRunning = false;
    scoreDisplay.style.display = 'none';
    finalScoreSpan.innerText = score;
    gameOverScreen.style.display = 'block';
}

function flap() {
    if (!gameRunning) return;
    birdVelocity = FLAP_STRENGTH;
}

// Controls
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') flap();
});
canvas.addEventListener('mousedown', flap);
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    flap();
});

function createPipe() {
    const minHeight = 50;
    const maxHeight = CANVAS_HEIGHT - PIPE_GAP - minHeight;
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
    
    pipes.push({
        x: CANVAS_WIDTH,
        topHeight: topHeight,
        passed: false
    });
}

function update(deltaTime) {
    if (!gameRunning) return;

    // Bird physics
    birdVelocity += GRAVITY;
    birdY += birdVelocity;

    // Boundary check
    if (birdY < 0) birdY = 0;
    if (birdY + BIRD_HEIGHT > CANVAS_HEIGHT - 20) { // Check collision with the ground line (20px)
        gameOver();
    }

    // Pipe generation
    if (Date.now() - lastPipeTime > SPAWN_INTERVAL) {
        createPipe();
        lastPipeTime = Date.now();
    }

    // Pipe movement and collision
    for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= PIPE_SPEED;

        // Score
        if (!p.passed && p.x + PIPE_WIDTH < CANVAS_WIDTH / 4) {
            score++;
            p.passed = true;
            scoreDisplay.innerText = score;
        }

        // Collision check
        const birdX = CANVAS_WIDTH / 4;
        if (birdX + BIRD_WIDTH > p.x && birdX < p.x + PIPE_WIDTH) {
            if (birdY < p.topHeight || birdY + BIRD_HEIGHT > p.topHeight + PIPE_GAP) {
                gameOver();
            }
        }

        // Remove off-screen pipes
        if (p.x + PIPE_WIDTH < 0) {
            pipes.splice(i, 1);
        }
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#70c5ce';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw pipes
    ctx.fillStyle = '#2e7d32';
    pipes.forEach(p => {
        // Top pipe
        ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topHeight);
        ctx.strokeRect(p.x, 0, PIPE_WIDTH, p.topHeight);
        
        // Bottom pipe
        ctx.fillRect(p.x, p.topHeight + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - (p.topHeight + PIPE_GAP));
        ctx.strokeRect(p.x, p.topHeight + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - (p.topHeight + PIPE_GAP));
    });

    // Draw bird
    ctx.fillStyle = '#f7d417';
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH / 4, birdY, BIRD_WIDTH, BIRD_HEIGHT, 5);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.stroke();
    
    // Bird eye
    ctx.fillStyle = 'white';
    ctx.fillRect(CANVAS_WIDTH / 4 + 20, birdY + 4, 8, 8);
    ctx.fillStyle = 'black';
    ctx.fillRect(CANVAS_WIDTH / 4 + 24, birdY + 6, 4, 4);

    // Ground line
    ctx.fillStyle = '#ded895';
    ctx.fillRect(0, CANVAS_HEIGHT - 20, CANVAS_WIDTH, 20);
}

function gameLoop() {
    if (!gameRunning) return;
    update();
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

// Initial draw
draw();