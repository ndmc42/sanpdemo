const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const box = 24; // 每格大小
let canvasSize = 20; // 預設 20x20
canvas.width = box * canvasSize;
canvas.height = box * canvasSize;

let snake, direction, food, score, highScore, gameInterval, isPaused, isGameOver, gameSpeed = 120;

function initGame() {
    // 根據地圖範圍設定 canvasSize
    const mapSize = document.getElementById('mapSize').value;
    if (mapSize === 'small') canvasSize = 12;
    else if (mapSize === 'medium') canvasSize = 20;
    else if (mapSize === 'large') canvasSize = 32;

    canvas.width = box * canvasSize;
    canvas.height = box * canvasSize;

    // 蛇初始位置置中
    const startPos = Math.floor(canvasSize / 2);
    snake = [{ x: startPos, y: startPos }];
    direction = 'RIGHT';
    score = 0;
    isPaused = false;
    isGameOver = false;
    placeFood();
    document.getElementById('score').textContent = score;
    document.getElementById('highScore').textContent = getHighScore();
    draw();
}

function placeFood() {
    let valid = false;
    while (!valid) {
        food = {
            x: Math.floor(Math.random() * canvasSize),
            y: Math.floor(Math.random() * canvasSize)
        };
        valid = !snake.some(seg => seg.x === food.x && seg.y === food.y);
    }
}

function draw() {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 畫食物
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(food.x * box, food.y * box, box, box);

    // 畫蛇
    for (let i = 0; i < snake.length; i++) {
        ctx.fillStyle = i === 0 ? '#2ecc40' : '#27ae60';
        ctx.fillRect(snake[i].x * box, snake[i].y * box, box, box);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(snake[i].x * box, snake[i].y * box, box, box);
    }
}

function move() {
    if (isPaused || isGameOver) return;
    let head = { ...snake[0] };
    if (direction === 'LEFT') head.x--;
    if (direction === 'RIGHT') head.x++;
    if (direction === 'UP') head.y--;
    if (direction === 'DOWN') head.y++;

    // 撞牆或撞自己
    if (
        head.x < 0 || head.x >= canvasSize ||
        head.y < 0 || head.y >= canvasSize ||
        snake.some(seg => seg.x === head.x && seg.y === head.y)
    ) {
        endGame();
        return;
    }

    snake.unshift(head);
    // 吃到食物
    if (head.x === food.x && head.y === food.y) {
        score++;
        document.getElementById('score').textContent = score;
        if (score > getHighScore()) {
            setHighScore(score);
            document.getElementById('highScore').textContent = score;
        }
        placeFood();
    } else {
        snake.pop();
    }
    draw();
}

function getHighScore() {
    return localStorage.getItem('snakeHighScore') || 0;
}
function setHighScore(val) {
    localStorage.setItem('snakeHighScore', val);
}

function endGame() {
    isGameOver = true;
    clearInterval(gameInterval);
    document.getElementById('menu').style.display = 'flex';
    document.getElementById('gameArea').style.display = 'none';
}


function startGame() {
    // 依據難度選擇速度
    const diff = document.getElementById('difficulty').value;
    if (diff === 'easy') gameSpeed = 180;
    else if (diff === 'medium') gameSpeed = 120;
    else if (diff === 'hard') gameSpeed = 70;

    document.getElementById('menu').style.display = 'none';
    document.getElementById('gameArea').style.display = 'block';
    initGame();
    clearInterval(gameInterval);
    gameInterval = setInterval(move, gameSpeed);
}

function pauseGame() {
    if (isGameOver) return;
    isPaused = !isPaused;
    document.getElementById('pauseBtn').textContent = isPaused ? '繼續' : '暫停';
}

window.addEventListener('keydown', function (e) {
    if (isGameOver) return;
    if (e.key === 'ArrowLeft' && direction !== 'RIGHT') direction = 'LEFT';
    if (e.key === 'ArrowRight' && direction !== 'LEFT') direction = 'RIGHT';
    if (e.key === 'ArrowUp' && direction !== 'DOWN') direction = 'UP';
    if (e.key === 'ArrowDown' && direction !== 'UP') direction = 'DOWN';
    if (e.key.toLowerCase() === 'p') pauseGame();
});

document.getElementById('startBtn').onclick = startGame;
document.getElementById('pauseBtn').onclick = pauseGame;

// 自動回主選單
function showMenu() {
    document.getElementById('menu').style.display = 'flex';
    document.getElementById('gameArea').style.display = 'none';
}

// 初始顯示主選單
showMenu();
