// ゲームロジック

class Board {
    constructor(rows = 20, cols = 10) {
        this.rows = rows;
        this.cols = cols;
        this.grid = Utils.create2DArray(rows, cols, null);
    }

    checkCollision(tetromino) {
        const blocks = tetromino.getBlocks();
        return blocks.some(block => {
            return (
                block.x < 0 ||
                block.x >= this.cols ||
                block.y >= this.rows ||
                (block.y >= 0 && this.grid[block.y][block.x])
            );
        });
    }

    placeTetromino(tetromino) {
        const blocks = tetromino.getBlocks();
        blocks.forEach(block => {
            if (block.y >= 0 && block.y < this.rows) {
                this.grid[block.y][block.x] = tetromino.color;
            }
        });
    }

    clearLines() {
        const clearedLines = [];
        for (let y = this.rows - 1; y >= 0; y--) {
            if (this.grid[y].every(cell => cell !== null)) {
                clearedLines.push(y);
            }
        }
        return clearedLines;
    }

    removeClearedLines(lines) {
        // 行番号を昇順にソート
        const sortedLines = [...lines].sort((a, b) => a - b);
        
        // 上から順に削除
        for (let i = sortedLines.length - 1; i >= 0; i--) {
            this.grid.splice(sortedLines[i], 1);
        }
        
        // 削除した分だけ上に空行を追加
        for (let i = 0; i < lines.length; i++) {
            this.grid.unshift(Array(this.cols).fill(null));
        }
    }

    addGarbageLines(count) {
        this.grid.splice(0, count);
        
        for (let i = 0; i < count; i++) {
            const line = Array(this.cols).fill('#808080');
            const holeIndex = Math.floor(Math.random() * this.cols);
            line[holeIndex] = null;
            this.grid.push(line);
        }
    }

    isGameOver() {
        return this.grid[0].some(cell => cell !== null);
    }

    clear() {
        this.grid = Utils.create2DArray(this.rows, this.cols, null);
    }

    // ボードの状態をディープコピー
    clone() {
        const cloned = new Board(this.rows, this.cols);
        cloned.grid = this.grid.map(row => [...row]);
        return cloned;
    }
}

class Game {
    constructor(audioManager) {
        this.audioManager = audioManager;
        this.board = new Board();
        this.renderer = new Renderer(document.getElementById('game-canvas'));
        this.tetrominoQueue = new TetrominoQueue();
        
        this.currentPiece = null;
        this.heldPiece = null;
        this.canHold = true;
        this.nextPieces = [];
        
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.combo = 0;
        this.blocksPlaced = 0;
        
        this.isPlaying = false;
        this.isPaused = false;
        this.isGameOver = false;
        this.isAnimating = false;
        
        this.dropTimer = 0;
        this.dropInterval = 1000;
        this.baseDropInterval = 1000;
        this.lastTime = 0;
        
        this.timeLimit = null;
        this.elapsedTime = 0;
        this.isUnlimited = false;
        
        this.isMultiplayer = false;
        this.lives = 2;
        this.isSpectating = false;
        
        this.garbageQueue = [];
        this.garbageMeter = document.getElementById('garbage-meter');
        this.garbageTimer = null;
        this.levelDisplay = document.getElementById('level-display');
        
        this.stats = {
            totalLines: 0,
            totalPieces: 0,
            singleLines: 0,
            doubleLines: 0,
            tripleLines: 0,
            tetrisLines: 0,
            maxCombo: 0
        };
    }

    start(settings = {}) {
        this.reset();
        this.isPlaying = true;
        this.timeLimit = settings.timeLimit;
        this.isUnlimited = settings.unlimited || false;
        this.isMultiplayer = settings.multiplayer || false;
        
        if (this.isMultiplayer) {
            this.lives = 2;
            this.garbageMeter.classList.add('active');
        }
        
        this.updateLevel();
        this.spawnPiece();
        this.updateNextPieces();
        this.lastTime = performance.now();
        this.gameLoop();
        
        this.audioManager.createBGM('game');
    }

    reset() {
        this.board.clear();
        this.tetrominoQueue = new TetrominoQueue(1);
        this.currentPiece = null;
        this.heldPiece = null;
        this.canHold = true;
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.combo = 0;
        this.blocksPlaced = 0;
        this.dropTimer = 0;
        this.dropInterval = this.baseDropInterval;
        this.elapsedTime = 0;
        this.isGameOver = false;
        this.isPaused = false;
        this.isAnimating = false;
        this.garbageQueue = [];
        this.lastCountdown = null;
        this.stats = {
            totalLines: 0,
            totalPieces: 0,
            singleLines: 0,
            doubleLines: 0,
            tripleLines: 0,
            tetrisLines: 0,
            maxCombo: 0
        };
        
        if (this.garbageTimer) {
            clearInterval(this.garbageTimer);
            this.garbageTimer = null;
        }
        
        // UI更新
        this.updateScore();
        this.updateTimer();
        this.updateLevel();
        this.updateHoldDisplay();
    }

    gameLoop(currentTime = 0) {
        if (!this.isPlaying || this.isPaused || this.isAnimating) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        if (!this.isUnlimited) {
            this.elapsedTime += deltaTime / 1000;
            if (this.timeLimit && this.elapsedTime >= this.timeLimit) {
                this.timeUp();
                return;
            }
            this.updateTimer();
        } else {
            this.elapsedTime += deltaTime / 1000;
            this.updateTimer();
        }

        this.dropTimer += deltaTime;
        if (this.dropTimer >= this.dropInterval) {
            this.dropTimer = 0;
            if (!this.moveDown(true)) {
                this.lockPiece();
            }
        }

        this.render();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    spawnPiece() {
        this.currentPiece = this.tetrominoQueue.next();
        this.canHold = true;
        this.stats.totalPieces++;
        
        if (this.board.checkCollision(this.currentPiece)) {
            this.gameOverHandler();
        }
        
        this.updateNextPieces();
    }

    updateNextPieces() {
        this.nextPieces = this.tetrominoQueue.peek(5);
        const container = document.getElementById('next-pieces');
        container.innerHTML = '';
        
        this.nextPieces.forEach((piece, i) => {
            const canvas = document.createElement('canvas');
            canvas.className = 'next-piece-canvas';
            canvas.width = 80;
            canvas.height = 80;
            this.renderer.drawMiniTetromino(piece, canvas, 0.6);
            container.appendChild(canvas);
        });
    }

    moveLeft() {
        if (!this.currentPiece || this.isPaused || this.isAnimating) return;
        this.currentPiece.x--;
        if (this.board.checkCollision(this.currentPiece)) {
            this.currentPiece.x++;
        } else {
            this.shakeBoard('left');
        }
    }

    moveRight() {
        if (!this.currentPiece || this.isPaused || this.isAnimating) return;
        this.currentPiece.x++;
        if (this.board.checkCollision(this.currentPiece)) {
            this.currentPiece.x--;
        } else {
            this.shakeBoard('right');
        }
    }

    moveDown(auto = false) {
        if (!this.currentPiece || this.isPaused || this.isAnimating) return true;
        this.currentPiece.y++;
        if (this.board.checkCollision(this.currentPiece)) {
            this.currentPiece.y--;
            return false;
        }
        if (!auto) {
            this.shakeBoard('down');
            this.score += Math.floor(1 * this.getScoreMultiplier());
            this.updateScore();
        }
        return true;
    }

    rotate() {
        if (!this.currentPiece || this.isPaused || this.isAnimating) return;
        this.currentPiece.rotate(this.board);
    }

    hardDrop() {
        if (!this.currentPiece || this.isPaused || this.isAnimating) return;
        let dropDistance = 0;
        while (this.moveDown(true)) {
            dropDistance++;
        }
        this.score += Math.floor(dropDistance * 2 * this.getScoreMultiplier());
        this.updateScore();
        this.lockPiece();
    }

    holdPiece() {
        if (!this.currentPiece || !this.canHold || this.isPaused || this.isAnimating) return;
        
        if (!this.heldPiece) {
            this.heldPiece = new Tetromino(this.currentPiece.type);
            this.spawnPiece();
        } else {
            const temp = this.heldPiece.type;
            this.heldPiece = new Tetromino(this.currentPiece.type);
            this.currentPiece = new Tetromino(temp);
        }
        
        this.canHold = false;
        this.updateHoldDisplay();
    }

    lockPiece() {
        if (this.isAnimating) return;
        
        this.board.placeTetromino(this.currentPiece);
        this.blocksPlaced++;
        this.score += Math.floor(10 * this.getScoreMultiplier());
        this.updateScore();
        
        const clearedLines = this.board.clearLines();
        
        if (clearedLines.length > 0) {
            this.isAnimating = true;
            this.renderer.animateLineClear(this.board, clearedLines, () => {
                this.board.removeClearedLines(clearedLines);
                this.handleLineClear(clearedLines);
                this.isAnimating = false;
                this.continueAfterLineClear();
            });
        } else {
            this.combo = 0;
            
            if (this.garbageQueue.length > 0) {
                const garbageCount = this.garbageQueue.reduce((a, b) => a + b, 0);
                this.board.addGarbageLines(garbageCount);
                this.garbageQueue = [];
                this.updateGarbageMeter();
                this.audioManager.playSound('garbageReceive');
            }
            
            this.continueAfterLineClear();
        }
    }

    continueAfterLineClear() {
        this.updateDropSpeed();
        this.checkLevelUp();
        
        if (this.board.isGameOver()) {
            this.gameOverHandler();
        } else {
            this.spawnPiece();
            // ゲームループを再開
            this.lastTime = performance.now();
            if (this.isPlaying && !this.isPaused) {
                requestAnimationFrame((time) => this.gameLoop(time));
            }
        }
    }

    handleLineClear(lines) {
        this.stats.totalLines += lines.length;
        this.lines += lines.length;
        this.combo++;
        
        if (this.combo > this.stats.maxCombo) {
            this.stats.maxCombo = this.combo;
        }
        
        let lineScore = 0;
        switch (lines.length) {
            case 1:
                lineScore = 100;
                this.stats.singleLines++;
                break;
            case 2:
                lineScore = 200;
                this.stats.doubleLines++;
                break;
            case 3:
                lineScore = 300;
                this.stats.tripleLines++;
                break;
            case 4:
                lineScore = 600;
                this.stats.tetrisLines++;
                break;
        }
        
        lineScore = Math.floor(lineScore * this.getScoreMultiplier());
        this.score += lineScore;
        
        if (this.combo > 1) {
            const comboScore = Math.floor(this.combo * 100 * this.getScoreMultiplier());
            this.score += comboScore;
            this.showComboPopup(this.combo);
            this.audioManager.playSound('combo');
        }
        
        this.updateScore();
        
        lines.forEach((lineY, index) => {
            setTimeout(() => {
                this.showScorePopup(lineScore / lines.length, lineY);
            }, index * 100);
        });
        
        this.audioManager.playSound('lineClear');
        
        if (this.board.grid.every(row => row.every(cell => cell === null))) {
            this.score += Math.floor(1000 * this.getScoreMultiplier());
            this.updateScore();
            this.flashBoard();
            this.audioManager.playSound('perfect');
        }
        
        if (this.isMultiplayer && window.networkManager) {
            const garbageLines = lines.length === 4 ? 4 : lines.length - 1;
            if (garbageLines > 0) {
                window.networkManager.sendGarbage(garbageLines);
            }
        }
    }

    getScoreMultiplier() {
        switch (this.level) {
            case 1: return 1;
            case 2: return 1.5;
            case 3: return 2;
            case 4: return 3;
            case 5: return 3;
            default: return 5;
        }
    }

    updateDropSpeed() {
        const cyclePosition = this.blocksPlaced % 90;
        
        const speedMultipliers = [
            { blocks: 20, multiplier: 1.7 },
            { blocks: 30, multiplier: 2.0 },
            { blocks: 40, multiplier: 3.0 },
            { blocks: 50, multiplier: 3.5 },
            { blocks: 60, multiplier: 4.0 },
            { blocks: 70, multiplier: 4.7 },
            { blocks: 75, multiplier: 5.0 },
            { blocks: 80, multiplier: 6.0 },
            { blocks: 83, multiplier: 7.0 },
            { blocks: 86, multiplier: 8.0 },
            { blocks: 88, multiplier: 9.0 }
        ];
        
        if (cyclePosition === 0 && this.blocksPlaced > 0) {
            this.dropInterval = this.baseDropInterval;
            this.showSpeedNotification('ノーマル速度!!');
            this.audioManager.playSound('speedUp');
            return;
        }
        
        for (const { blocks, multiplier } of speedMultipliers) {
            if (cyclePosition === blocks) {
                this.dropInterval = this.baseDropInterval / multiplier;
                this.showSpeedNotification('速度UP!!');
                this.audioManager.playSound('speedUp');
                break;
            }
        }
    }

    checkLevelUp() {
        const oldLevel = this.level;
        
        if (this.lines >= 300) {
            this.level = 6;
        } else if (this.lines >= 250) {
            this.level = 5;
        } else if (this.lines >= 200) {
            this.level = 4;
        } else if (this.lines >= 150) {
            this.level = 3;
        } else if (this.lines >= 100) {
            this.level = 2;
        } else if (this.lines >= 50) {
            this.level = 2;
        } else {
            this.level = 1;
        }
        
        if (this.level !== oldLevel) {
            this.onLevelUp(oldLevel, this.level);
        }
    }

    onLevelUp(oldLevel, newLevel) {
        this.updateLevel();
        this.tetrominoQueue.setLevel(newLevel);
        
        const levelName = newLevel === 6 ? 'MAX' : newLevel;
        this.showLevelUpNotification(`Level ${levelName}`);
        this.audioManager.playSound('levelUp');
        
        if (this.garbageTimer) {
            clearInterval(this.garbageTimer);
        }
        
        if (newLevel >= 2) {
            this.startGarbageTimer();
        }
    }

    startGarbageTimer() {
        const garbageConfig = {
            2: { interval: 5000, lines: 1 },
            3: { interval: 2500, lines: 1 },
            4: { interval: 1666, lines: 2 },
            5: { interval: 1000, lines: 1 },
            6: { interval: 714, lines: 1 }
        };
        
        const config = garbageConfig[this.level];
        if (!config) return;
        
        this.garbageTimer = setInterval(() => {
            if (this.isPlaying && !this.isPaused && !this.isMultiplayer && !this.isAnimating) {
                this.board.addGarbageLines(config.lines);
                this.audioManager.playSound('garbageReceive');
                this.render();
            }
        }, config.interval);
    }

    updateLevel() {
        if (this.levelDisplay) {
            const levelText = this.level === 6 ? 'MAX' : this.level;
            this.levelDisplay.textContent = `Level ${levelText}`;
        }
    }

    receiveGarbage(lines) {
        this.garbageQueue.push(lines);
        this.updateGarbageMeter();
    }

    updateGarbageMeter() {
        if (!this.isMultiplayer) return;
        
        const totalGarbage = this.garbageQueue.reduce((a, b) => a + b, 0);
        const meterHeight = this.garbageMeter.offsetHeight;
        const barHeight = Math.min((totalGarbage / 20) * meterHeight, meterHeight);
        
        let bar = this.garbageMeter.querySelector('.garbage-bar');
        if (!bar) {
            bar = document.createElement('div');
            bar.className = 'garbage-bar yellow';
            this.garbageMeter.appendChild(bar);
        }
        
        bar.style.height = `${barHeight}px`;
        
        if (totalGarbage > 10) {
            bar.className = 'garbage-bar red-solid';
        } else if (totalGarbage > 5) {
            bar.className = 'garbage-bar red-transparent';
        } else {
            bar.className = 'garbage-bar yellow';
        }
    }

    render() {
        this.renderer.clear();
        this.renderer.drawGrid(this.board.rows, this.board.cols);
        this.renderer.drawBoard(this.board);
        
        if (this.currentPiece) {
            this.renderer.drawGhostPiece(this.currentPiece, this.board);
            this.renderer.drawTetromino(this.currentPiece);
        }
    }

    updateScore() {
        const scoreEl = document.getElementById('score-display');
        scoreEl.textContent = Utils.formatScore(this.score);
        scoreEl.classList.add('animate');
        setTimeout(() => scoreEl.classList.remove('animate'), 400);
    }

    updateTimer() {
        const timerEl = document.getElementById('timer-display');
        if (this.isUnlimited) {
            timerEl.textContent = Utils.formatTime(Math.floor(this.elapsedTime));
        } else if (this.timeLimit) {
            const remaining = Math.max(0, this.timeLimit - this.elapsedTime);
            timerEl.textContent = Utils.formatTime(Math.ceil(remaining));
            
            if (remaining <= 5 && remaining > 0 && Math.ceil(remaining) !== this.lastCountdown) {
                this.lastCountdown = Math.ceil(remaining);
                this.showCountdown(Math.ceil(remaining));
                this.audioManager.playSound('countdown');
            }
        }
    }

    updateHoldDisplay() {
        const canvas = document.getElementById('hold-canvas');
        if (this.heldPiece) {
            this.renderer.drawMiniTetromino(this.heldPiece, canvas);
        } else {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    showScorePopup(score, lineY) {
        const container = document.getElementById('score-popup-container');
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = `+${Math.floor(score)}`;
        popup.style.left = '50%';
        popup.style.top = `${lineY * 30}px`;
        container.appendChild(popup);
        
        setTimeout(() => popup.remove(), 400);
    }

    showComboPopup(combo) {
        const canvas = document.getElementById('game-canvas');
        const popup = document.createElement('div');
        popup.className = 'combo-popup';
        popup.textContent = `${combo}コンボ`;
        canvas.parentElement.appendChild(popup);
        
        setTimeout(() => popup.remove(), 600);
    }

    showSpeedNotification(message) {
        const notification = document.getElementById('speed-notification');
        notification.textContent = message;
        notification.classList.remove('active');
        void notification.offsetWidth;
        notification.classList.add('active');
    }

    showLevelUpNotification(message) {
        const overlay = document.createElement('div');
        overlay.className = 'level-up-overlay';
        overlay.textContent = message;
        document.getElementById('game-screen').appendChild(overlay);
        
        setTimeout(() => {
            overlay.classList.add('fade-in');
        }, 10);
        
        setTimeout(() => {
            overlay.classList.add('fade-out');
            setTimeout(() => overlay.remove(), 500);
        }, 2000);
    }

    showCountdown(number) {
        const canvas = document.getElementById('game-canvas');
        const countdown = document.createElement('div');
        countdown.className = 'combo-popup';
        countdown.style.fontSize = '48px';
        countdown.style.color = '#ff0000';
        countdown.textContent = number;
        canvas.parentElement.appendChild(countdown);
        
        setTimeout(() => countdown.remove(), 1000);
    }

    shakeBoard(direction) {
        const canvas = document.getElementById('game-canvas');
        canvas.classList.remove('shake-left', 'shake-right', 'shake-down');
        void canvas.offsetWidth;
        canvas.classList.add(`shake-${direction}`);
        setTimeout(() => canvas.classList.remove(`shake-${direction}`), 400);
    }

    flashBoard() {
        const canvas = document.getElementById('game-canvas');
        let flashes = 0;
        const flashInterval = setInterval(() => {
            canvas.style.boxShadow = flashes % 2 === 0 
                ? '0 0 50px rgba(255, 215, 0, 1)'
                : '0 0 30px rgba(102, 126, 234, 0.5)';
            flashes++;
            if (flashes >= 6) {
                clearInterval(flashInterval);
                canvas.style.boxShadow = '';
            }
        }, 200);
    }

    gameOverHandler() {
        if (this.isMultiplayer && this.lives > 0) {
            this.lives--;
            if (window.networkManager) {
                window.networkManager.playerDied();
            }
            if (this.lives > 0) {
                this.revive();
                return;
            }
        }
        
        this.isPlaying = false;
        this.isGameOver = true;
        this.audioManager.stopBGM();
        this.audioManager.playSound('gameOver');
        
        if (this.garbageTimer) {
            clearInterval(this.garbageTimer);
            this.garbageTimer = null;
        }
        
        const canvas = document.getElementById('game-canvas');
        this.renderer.animateGameOver(canvas, () => {
            if (window.uiManager) {
                window.uiManager.showGameOver(this.stats, this.score);
            }
        });
    }

    revive() {
        this.board.clear();
        this.currentPiece = null;
        this.garbageQueue = [];
        this.updateGarbageMeter();
        
        const canvas = document.getElementById('game-canvas');
        canvas.style.transform = 'translateY(-100%)';
        canvas.style.opacity = '0';
        
        setTimeout(() => {
            canvas.style.transition = 'all 0.5s ease';
            canvas.style.transform = 'translateY(0)';
            canvas.style.opacity = '1';
            
            setTimeout(() => {
                canvas.style.transition = '';
                this.spawnPiece();
            }, 500);
        }, 100);
    }

    timeUp() {
        this.isPlaying = false;
        this.audioManager.stopBGM();
        
        if (this.garbageTimer) {
            clearInterval(this.garbageTimer);
            this.garbageTimer = null;
        }
        
        if (window.uiManager) {
            window.uiManager.showTimeUp(this.stats, this.score);
        }
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.audioManager.stopBGM();
            if (window.uiManager) {
                window.uiManager.showSettings(true);
            }
        } else {
            this.audioManager.createBGM('game');
            this.lastTime = performance.now();
            this.gameLoop();
        }
    }

    playSound(soundName) {
        this.audioManager.playSound(soundName);
    }
}
