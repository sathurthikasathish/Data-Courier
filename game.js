
const canvas = document.getElementById("gameCanvas");
const countdownScreen = document.getElementById("countdown-screen");
const countdownNumber = document.getElementById("countdown-number");
const ctx = canvas.getContext("2d");

const menuScreen = document.getElementById("menu-screen");
const startButton = document.getElementById("start-btn");
const instructionsButton = document.getElementById("instructions-btn");
const instructionsScreen = document.getElementById("instructions-screen");
const backButton = document.getElementById("back-btn");
const levelSelect = document.getElementById("level-select");
console.log("Level dropdown:", levelSelect);



const hud = document.querySelector(".game-hud");

const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const energyDisplay = document.getElementById("energy");
const energyFill = document.getElementById("energy-fill");
const packetDisplay = document.getElementById("packets");
const packetFill = document.getElementById("packet-fill");

const TILE = 50;

let gameStarted = false;
let countdownInterval = null;
let isPaused = false;
const pauseScreen = document.getElementById("pause-screen");
const resumeButton = document.getElementById("resume-btn");
const gameOverScreen = document.getElementById("game-over-screen");
const restartButton = document.getElementById("restart-btn");
const nextLevelButton = document.getElementById("next-level-btn");
const backToMenuButton = document.getElementById("back-to-menu-btn");
const playAgainButton = document.getElementById("play-again-btn");
const gameOverMessage = document.getElementById("game-over-message");
const finalScoreDisplay = document.getElementById("final-score");
const celebrationMessage = document.getElementById("celebration-message");
const finalPacketsDisplay = document.getElementById("final-packets");
const timerDisplay = document.getElementById("timer");
const highScoreDisplay = document.getElementById("high-score");
const collectSound = new Audio(
    "https://actions.google.com/sounds/v1/cartoon/pop.ogg"
);
collectSound.volume = 0.4;
const deliverySound = new Audio(
    "https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"
);
deliverySound.volume = 0.5;
const soundButton = document.getElementById("sound-btn");
let soundEnabled = true;

soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    collectSound.muted = !soundEnabled;
    deliverySound.muted = !soundEnabled;

    soundButton.textContent = soundEnabled
        ? "SOUND: ON"
        : "SOUND: OFF";
});
let highScore = Number(localStorage.getItem("dataCourierHighScore")) || 0;
highScoreDisplay.textContent = `HIGH SCORE: ${highScore}`;
let missionStartTime = 0;
let timerInterval = null;
let particles = [];
let trailParticles = [];
let flashUntil = 0;
let wasColliding = false;
let animationId;
let score = 0;
let currentLevel = 1;
let highestUnlockedLevel = Math.max(
    1,
    Number(localStorage.getItem("highestUnlockedLevel")) || 1
);
function updateLevelOptions() {
    Array.from(levelSelect.options).forEach(option => {
        option.disabled = Number(option.value) > highestUnlockedLevel;
    });
}

updateLevelOptions();

let energy = 100;
let collectedPackets = 0;
let lastEnergyUpdate = 0;

const player = {
    x: 75,
    y: 75,
    size: 28,
    speed: 5
};

const server = {
    x: 825,
    y: 475,
    size: 38
};

 let walls = [
    { x: 150, y: 0, width: 50, height: 200 },
    { x: 300, y: 150, width: 50, height: 250 },
    { x: 450, y: 0, width: 50, height: 200 },
    { x: 600, y: 150, width: 50, height: 250 },
    { x: 700, y: 350, width: 100, height: 50 },
    { x: 100, y: 350, width: 100, height: 50 }
];

let movingObstacles = [
    {
        x: 250,
        y: 200,
        width: 35,
        height: 35,
        speed: 2,
        direction: 1
    },
    {
        x: 550,
        y: 350,
        width: 35,
        height: 35,
        speed: 2.5,
        direction: -1
    }
];

const levelWallLayouts = [
    // LEVEL 1 - Easy
    [
        { x: 180, y: 0, width: 40, height: 170 },
        { x: 420, y: 180, width: 40, height: 220 },
        { x: 620, y: 0, width: 40, height: 240 }
    ],

    // LEVEL 2 - More obstacles
    [
        { x: 150, y: 150, width: 40, height: 350 },
        { x: 330, y: 0, width: 40, height: 260 },
        { x: 510, y: 180, width: 40, height: 370 },
        { x: 740, y: 0, width: 40, height: 300 }
    ],

    // LEVEL 3 - Zigzag route
    [
        { x: 160, y: 0, width: 40, height: 300 },
        { x: 330, y: 220, width: 40, height: 330 },
        { x: 500, y: 0, width: 40, height: 260 },
        { x: 670, y: 230, width: 40, height: 320 }
    ],

    // LEVEL 4 - Difficult route
    [
        { x: 140, y: 180, width: 40, height: 370 },
        { x: 300, y: 0, width: 40, height: 330 },
        { x: 460, y: 200, width: 40, height: 350 },
        { x: 620, y: 0, width: 40, height: 330 }
    ],

    // LEVEL 5 - Final challenge
    [
        { x: 130, y: 0, width: 40, height: 250 },
        { x: 260, y: 300, width: 40, height: 250 },
        { x: 390, y: 0, width: 40, height: 300 },
        { x: 520, y: 280, width: 40, height: 270 },
        { x: 650, y: 0, width: 40, height: 250 }
    ]
];

const packets = [
    { x: 250, y: 75, collected: false },
    { x: 400, y: 475, collected: false },
    { x: 700, y: 75, collected: false }
];

const keys = {};

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) {
        e.preventDefault();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});
document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "p" && gameStarted) {
        togglePause();
    }
});


startButton.addEventListener("click", () => {
    currentLevel = Number(levelSelect.value);
    startGame();
});
instructionsButton.addEventListener("click", () => {
    menuScreen.style.display = "none";
    instructionsScreen.style.display = "flex";
});

backButton.addEventListener("click", () => {
    instructionsScreen.style.display = "none";
    menuScreen.style.display = "flex";
});
resumeButton.addEventListener("click", () => {
    if (isPaused) togglePause();
});
restartButton.addEventListener("click", startGame);
nextLevelButton.addEventListener("click", () => {
    if (currentLevel < 5) {
        highestUnlockedLevel = Math.max(
            highestUnlockedLevel,
            currentLevel + 1
        );

        localStorage.setItem(
            "highestUnlockedLevel",
            highestUnlockedLevel
        );
        updateLevelOptions();

        currentLevel++;
        startGame();
    }
});

backToMenuButton.addEventListener("click", () => {
    gameOverScreen.style.display = "none";
    menuScreen.style.display = "flex";
    canvas.style.display = "none";
    hud.style.display = "none";
});

playAgainButton.addEventListener("click", () => {
    currentLevel = 1;
    startGame();
});


function updateTimer() {
    const elapsed = Math.floor((Date.now() - missionStartTime) / 1000);

    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    timerDisplay.textContent =
        `TIME: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
function createParticles(x, y) {
    for (let i = 0; i < 12; i++) {
        particles.push({
            x: x,
            y: y,
            size: Math.random() * 4 + 2,
            speedX: (Math.random() - 0.5) * 5,
            speedY: (Math.random() - 0.5) * 5,
            life: 30
        });
    }
}
function drawParticles() {
    particles.forEach((particle, index) => {
        ctx.fillStyle = "#00eaff";
        ctx.globalAlpha = particle.life / 30;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();

        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.life--;

        if (particle.life <= 0) {
            particles.splice(index, 1);
        }
    });

    ctx.globalAlpha = 1;
}
function drawTrail() {
    trailParticles.forEach((particle, index) => {
        ctx.fillStyle = "#00eaff";
        ctx.globalAlpha = particle.life / 15;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 4, 0, Math.PI * 2);
        ctx.fill();

        particle.life--;

        if (particle.life <= 0) {
            trailParticles.splice(index, 1);
        }
    });

    ctx.globalAlpha = 1;
}
function startGame() {
    clearInterval(countdownInterval);

    let count = 3;

    menuScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    pauseScreen.style.display = "none";
    canvas.style.display = "none";
    hud.style.display = "none";

    countdownScreen.style.display = "flex";
    countdownNumber.textContent = count;

    countdownInterval = setInterval(() => {
        count--;

        if (count > 0) {
            countdownNumber.textContent = count;
        } else {
            clearInterval(countdownInterval);
            countdownScreen.style.display = "none";
            beginMission();
        }
    }, 1000);
}
function beginMission() {
    walls = levelWallLayouts[currentLevel - 1];
    gameStarted = true;
    missionStartTime = Date.now();
    clearInterval(timerInterval);
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
    
    isPaused = false;
    pauseScreen.style.display = "none";
    gameOverScreen.style.display = "none";

    menuScreen.style.display = "none";
    canvas.style.display = "block";
    hud.style.display = "flex";

    player.x = 75;
    player.y = 75;

    movingObstacles = [
    {
        x: 250,
        y: 200,
        width: 35,
        height: 35,
        speed: 2,
        direction: 1
    },
    {
        x: 550,
        y: 350,
        width: 35,
        height: 35,
        speed: 2.5,
        direction: -1
    }
];

    score = 0;
    energy = 100;
    collectedPackets = 0;
    lastEnergyUpdate = performance.now();

    packets.forEach(packet => packet.collected = false);

    updateHUD();

    cancelAnimationFrame(animationId);
    drawGame();
    drawTrail();
}

function updateHUD() {
    scoreDisplay.textContent = score;
    levelDisplay.textContent = String(currentLevel).padStart(2, "0");

    if (score > highScore) {
         highScore = score;
        localStorage.setItem("dataCourierHighScore", highScore);
}
    highScoreDisplay.textContent = `HIGH SCORE: ${highScore}`;

    energyDisplay.textContent = Math.ceil(energy);
    energyFill.style.width = energy + "%";
    if (energy <= 25) {
    energyFill.style.background = "#ff4444";
} else if (energy <= 50) {
    energyFill.style.background = "#ffe66d";
} else {
    energyFill.style.background = "#00eaff";
}
    packetDisplay.textContent = collectedPackets;
    packetFill.style.width = (collectedPackets / 3) * 100 + "%";
}

function drawBackground() {
    const backgroundColors = [
    "#071321",
    "#16102b",
    "#10251f",
    "#29151a",
    "#20142f"
];

ctx.fillStyle = backgroundColors[currentLevel - 1] || "#071321";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const gridColors = [
    "rgba(0, 234, 255, 0.12)",
    "rgba(180, 100, 255, 0.16)",
    "rgba(0, 255, 150, 0.14)",
    "rgba(255, 100, 100, 0.15)",
    "rgba(255, 200, 50, 0.15)"
];

ctx.strokeStyle = gridColors[currentLevel - 1] || gridColors[0];
    ctx.lineWidth = 1;

    for (let x = 0; x <= canvas.width; x += TILE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += TILE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawNetwork() {
    ctx.strokeStyle = "#087b9d";
    ctx.lineWidth = 3;

    for (let x = 25; x < canvas.width; x += TILE * 2) {
        ctx.beginPath();
        ctx.moveTo(x, 25);
        ctx.lineTo(x, canvas.height - 25);
        ctx.stroke();
    }

    for (let y = 25; y < canvas.height; y += TILE * 2) {
        ctx.beginPath();
        ctx.moveTo(25, y);
        ctx.lineTo(canvas.width - 25, y);
        ctx.stroke();
    }
}

function drawWalls() {
    walls.forEach(wall => {
        ctx.fillStyle = "#172c43";
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);

        ctx.strokeStyle = "#ff3864";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#ff3864";
        ctx.shadowBlur = 12;
        ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
        ctx.shadowBlur = 0;
    });
}

function moveObstacles() {
    if (currentLevel < 3) return;

    let levelSpeed = 1;

    if (currentLevel === 4) {
        levelSpeed = 1.5;
    } else if (currentLevel === 5) {
        levelSpeed = 2;
    }

    movingObstacles.forEach(obstacle => {
        obstacle.y += obstacle.speed * levelSpeed * obstacle.direction;

        if (obstacle.y <= 50 || obstacle.y + obstacle.height >= canvas.height - 50) {
            obstacle.direction *= -1;
        }
    });
}

function drawMovingObstacles() {
    if (currentLevel < 3) return;

    movingObstacles.forEach(obstacle => {
        ctx.fillStyle = "#ff3864";
        ctx.shadowColor = "#ff3864";
        ctx.shadowBlur = 18;

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.shadowBlur = 0;
    });
}
function drawPlayer() {
    ctx.save();

    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;
    ctx.fillStyle = Date.now() < flashUntil ? "#ffffff" : "#00eaff";

    ctx.beginPath();
    ctx.arc(
        player.x + player.size / 2,
        player.y + player.size / 2,
        player.size / 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
}

function drawServer() {
    const serverColors = [
        "#00ff99",
        "#00eaff",
        "#ffd700",
        "#ff6464",
        "#c084fc"
    ];

    const serverColor = serverColors[currentLevel - 1] || "#00ff99";

    ctx.save();

    ctx.shadowColor = serverColor;
    ctx.shadowBlur = 25;
    ctx.fillStyle = serverColor;
    ctx.fillRect(server.x, server.y, server.size, server.size);

    ctx.restore();

    ctx.fillStyle = "#071321";
    ctx.font = "bold 12px Arial";
    ctx.fillText("DATA", server.x + 3, server.y + 23);
}

function drawPackets() {
    const packetColors = [
        "#ffd700",
        "#00eaff",
        "#00ff96",
        "#ff6464",
        "#c084fc"
    ];

    const packetColor = packetColors[currentLevel - 1] || "#ffd700";

    packets.forEach(packet => {
        if (packet.collected) return;

        ctx.save();

        ctx.shadowColor = packetColor;
        ctx.shadowBlur = 20;
        ctx.fillStyle = packetColor;

        ctx.fillRect(packet.x, packet.y, 18, 18);

        ctx.restore();
    });
}

function checkCollision(x, y) {
    if (
        x < 0 ||
        y < 0 ||
        x + player.size > canvas.width ||
        y + player.size > canvas.height
    ) {
        return true;
    }

    const wallCollision = walls.some(wall => (
        x < wall.x + wall.width &&
        x + player.size > wall.x &&
        y < wall.y + wall.height &&
        y + player.size > wall.y
    ));

    const obstacleCollision = currentLevel >= 3 &&
        movingObstacles.some(obstacle => (
            x < obstacle.x + obstacle.width &&
            x + player.size > obstacle.x &&
            y < obstacle.y + obstacle.height &&
            y + player.size > obstacle.y
        ));

    return wallCollision || obstacleCollision;
}

function movePlayer() {
    let nextX = player.x;
    let nextY = player.y;

    if (keys["arrowleft"] || keys["a"]) nextX -= player.speed;
    if (keys["arrowright"] || keys["d"]) nextX += player.speed;
    if (keys["arrowup"] || keys["w"]) nextY -= player.speed;
    if (keys["arrowdown"] || keys["s"]) nextY += player.speed;

    const hitX = checkCollision(nextX, player.y);

    if (!hitX) {
        player.x = nextX;
    }

    const hitY = checkCollision(player.x, nextY);

    if (!hitY) {
        player.y = nextY;
    }

    if (hitX || hitY) {
        if (!wasColliding) {
            flashUntil = Date.now() + 500;
        }
        wasColliding = true;
    } else {
        wasColliding = false;
    }
    if (nextX !== player.x || nextY !== player.y) {
    trailParticles.push({
        x: player.x + player.size / 2,
        y: player.y + player.size / 2,
        life: 15
    });
}
}

function collectPackets() {
    packets.forEach(packet => {
        if (packet.collected) return;

        const distance = Math.hypot(
            player.x + player.size / 2 - (packet.x + 9),
            player.y + player.size / 2 - (packet.y + 9)
        );

        if (distance < 28) {
            packet.collected = true;
            createParticles(packet.x, packet.y);
            collectedPackets++;

            collectSound.currentTime = 0;
            collectSound.play();

            score += 100;
            updateHUD();
        }
    });
}

function updateEnergy() {
    const now = performance.now();
    const elapsed = (now - lastEnergyUpdate) / 1000;

    energy = Math.max(0, energy - elapsed * 1.5);
    lastEnergyUpdate = now;

    updateHUD();

    if (energy <= 0) {
        endGame("ENERGY DEPLETED");
    }
}

function checkWin() {
    const playerX = player.x + player.size / 2;
    const playerY = player.y + player.size / 2;

    const serverX = server.x + server.size / 2;
    const serverY = server.y + server.size / 2;

    const distance = Math.hypot(
        playerX - serverX,
        playerY - serverY
    );

   if (distance < 40 && collectedPackets === 3) {
    deliverySound.currentTime = 0;
    deliverySound.play();

    endGame("MISSION COMPLETE!");
}
}
function endGame(message) {
    clearInterval(timerInterval);
    finalScoreDisplay.textContent = score;
    if (message === "MISSION COMPLETE!") {
    highestUnlockedLevel = Math.max(
        highestUnlockedLevel,
        currentLevel
    );

    localStorage.setItem(
        "highestUnlockedLevel",
        highestUnlockedLevel
    );
}
finalPacketsDisplay.textContent = collectedPackets;
    gameStarted = false;
    cancelAnimationFrame(animationId);

    setTimeout(() => {
        gameOverMessage.textContent = message;
        celebrationMessage.style.display =
    message === "MISSION COMPLETE!" ? "block" : "none";
       nextLevelButton.style.display =
    message === "MISSION COMPLETE!" && currentLevel < 5
        ? "block"
        : "none";
        backToMenuButton.style.display =
    message === "MISSION COMPLETE!" && currentLevel === 5
        ? "block"
        : "none";

playAgainButton.style.display =
    message === "MISSION COMPLETE!" && currentLevel === 5
        ? "block"
        : "none";

document.getElementById("restart-btn").style.display =
    message === "MISSION COMPLETE!" && currentLevel === 5
        ? "none"
        : "block";
        gameOverScreen.style.display = "flex";
        canvas.style.display = "none";
        hud.style.display = "none";
        menuScreen.style.display = "none";
        pauseScreen.style.display = "none";
    }, 100);
}

function drawGame() {
if (!gameStarted || isPaused) return;

    drawBackground();
    drawNetwork();
    drawWalls();
    moveObstacles();
    drawMovingObstacles();
    drawServer();
    drawPackets();
    drawParticles();

    movePlayer();
    drawPlayer();

    collectPackets();
    updateEnergy();
    checkWin();

    if (gameStarted) {
        animationId = requestAnimationFrame(drawGame);
    }
}
function togglePause() {
    isPaused = !isPaused;
    lastEnergyUpdate = performance.now();

    if (isPaused) {
        pauseScreen.style.display = "flex";
        canvas.style.display = "none";
    } else {
        pauseScreen.style.display = "none";
        canvas.style.display = "block";
        drawGame();
    }
}