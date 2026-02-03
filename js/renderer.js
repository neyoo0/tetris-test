// 描画を管理

class Renderer {
    constructor(canvas, cellSize = 30) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = cellSize;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid(rows, cols) {
        this.ctx.strokeStyle = 'rgba(102, 126, 234, 0.6)';
        this.ctx.lineWidth = 1;

        for (let y = 0; y <= rows; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(cols * this.cellSize, y * this.cellSize);
            this.ctx.stroke();
        }

        for (let x = 0; x <= cols; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, rows * this.cellSize);
            this.ctx.stroke();
        }
    }

    drawBlock(x, y, color, alpha = 1, isGlass = true, scale = 1, offsetX = 0, offsetY = 0) {
        const px = x * this.cellSize + offsetX;
        const py = y * this.cellSize + offsetY;
        const size = this.cellSize * scale;
        const centerOffset = (this.cellSize - size) / 2;

        if (isGlass) {
            const gradient = this.ctx.createLinearGradient(
                px + centerOffset, 
                py + centerOffset, 
                px + centerOffset + size, 
                py + centerOffset + size
            );
            gradient.addColorStop(0, this.lightenColor(color, 40));
            gradient.addColorStop(0.5, color);
            gradient.addColorStop(1, this.darkenColor(color, 30));

            this.ctx.fillStyle = gradient;
            this.ctx.globalAlpha = alpha;
            this.ctx.fillRect(px + centerOffset + 1, py + centerOffset + 1, size - 2, size - 2);

            if (size > 10) {
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
                this.ctx.fillRect(px + centerOffset + 2, py + centerOffset + 2, Math.max(0, size - 10), Math.max(0, size - 10));
            }

            this.ctx.strokeStyle = this.darkenColor(color, 50);
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(px + centerOffset + 1, py + centerOffset + 1, size - 2, size - 2);

            this.ctx.globalAlpha = 1;
        } else {
            this.ctx.fillStyle = color;
            this.ctx.globalAlpha = alpha;
            this.ctx.fillRect(px + centerOffset + 1, py + centerOffset + 1, size - 2, size - 2);
            this.ctx.globalAlpha = 1;
        }
    }

    drawBoard(board, excludeLines = []) {
        for (let y = 0; y < board.rows; y++) {
            if (!excludeLines.includes(y)) {
                for (let x = 0; x < board.cols; x++) {
                    if (board.grid[y][x]) {
                        this.drawBlock(x, y, board.grid[y][x]);
                    }
                }
            }
        }
    }

    drawTetromino(tetromino, ghost = false) {
        const blocks = tetromino.getBlocks();
        blocks.forEach(block => {
            if (block.y >= 0) {
                this.drawBlock(block.x, block.y, tetromino.color, ghost ? 0.2 : 1, !ghost);
            }
        });
    }

    drawGhostPiece(tetromino, board) {
        const ghost = tetromino.clone();
        while (!board.checkCollision(ghost)) {
            ghost.y++;
        }
        ghost.y--;
        this.drawTetromino(ghost, true);
    }

    drawMiniTetromino(tetromino, canvas, scale = 0.7) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const miniCellSize = this.cellSize * scale;
        const offsetX = (canvas.width - 4 * miniCellSize) / 2;
        const offsetY = (canvas.height - 4 * miniCellSize) / 2;

        for (let y = 0; y < tetromino.shape.length; y++) {
            for (let x = 0; x < tetromino.shape[y].length; x++) {
                if (tetromino.shape[y][x]) {
                    const px = offsetX + x * miniCellSize;
                    const py = offsetY + y * miniCellSize;

                    const gradient = ctx.createLinearGradient(px, py, px + miniCellSize, py + miniCellSize);
                    gradient.addColorStop(0, this.lightenColor(tetromino.color, 40));
                    gradient.addColorStop(0.5, tetromino.color);
                    gradient.addColorStop(1, this.darkenColor(tetromino.color, 30));

                    ctx.fillStyle = gradient;
                    ctx.fillRect(px, py, miniCellSize - 1, miniCellSize - 1);

                    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    ctx.fillRect(px + 1, py + 1, miniCellSize - 6, miniCellSize - 6);

                    ctx.strokeStyle = this.darkenColor(tetromino.color, 50);
                    ctx.lineWidth = 1;
                    ctx.strokeRect(px, py, miniCellSize - 1, miniCellSize - 1);
                }
            }
        }
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    darkenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, (num >> 8 & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    animateLineClear(board, lines, callback) {
        const duration = 400; // 0.4秒
        const startTime = Date.now();
        const cols = board.cols;
        
        // 揃った列のブロックデータを保存（色情報も含む）
        const lineBlocksData = [];
        lines.forEach(lineY => {
            const rowBlocks = [];
            for (let x = 0; x < cols; x++) {
                if (board.grid[lineY][x]) {
                    rowBlocks.push({
                        x: x,
                        y: lineY,
                        color: board.grid[lineY][x]
                    });
                }
            }
            lineBlocksData.push(rowBlocks);
        });

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // 画面をクリア
            this.clear();
            this.drawGrid(board.rows, board.cols);
            
            // 揃った列以外を描画
            this.drawBoard(board, lines);

            // 揃った列のブロックを左から順に縮小してフェードアウト
            lineBlocksData.forEach(rowBlocks => {
                rowBlocks.forEach((block, index) => {
                    // 左から順番に消えるようにディレイを設定
                    const blockDelay = (index / cols) * 0.3; // 30%の時間をディレイに使用
                    const adjustedProgress = (progress - blockDelay) / (1 - blockDelay);
                    const blockProgress = Math.max(0, Math.min(adjustedProgress, 1));
                    
                    if (blockProgress < 1) {
                        const scale = 1 - blockProgress;
                        const alpha = 1 - blockProgress;
                        
                        if (scale > 0.01 && alpha > 0.01) {
                            // ブロックの中心を基準に縮小
                            this.drawBlock(block.x, block.y, block.color, alpha, true, scale);
                        }
                    }
                });
            });

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // アニメーション終了後にコールバック実行
                this.clear();
                callback();
            }
        };

        animate();
    }

    animateGameOver(canvas, callback) {
        const rows = 20;
        const cols = 10;
        let currentRow = 0;
        const rowDelay = 50;

        const animate = () => {
            if (currentRow < rows) {
                this.ctx.clearRect(0, currentRow * this.cellSize, cols * this.cellSize, this.cellSize);
                currentRow++;
                setTimeout(animate, rowDelay);
            } else {
                const duration = 500;
                const startTime = Date.now();

                const shrink = () => {
                    const elapsed = Date.now() - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const scale = 1 - progress;

                    canvas.style.transform = `scale(${scale})`;
                    canvas.style.opacity = scale;

                    if (progress < 1) {
                        requestAnimationFrame(shrink);
                    } else {
                        canvas.style.transform = '';
                        canvas.style.opacity = '';
                        callback();
                    }
                };
                shrink();
            }
        };

        animate();
    }
}

class StarsBackground {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.stars = [];
        this.shootingStars = [];
        this.resize();
        this.init();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 1.5,
                opacity: Math.random(),
                twinkleSpeed: Math.random() * 0.02
            });
        }

        setInterval(() => this.createShootingStar(), 2000);
    }

    createShootingStar() {
        this.shootingStars.push({
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height / 2,
            length: Math.random() * 80 + 50,
            speed: Math.random() * 3 + 2,
            angle: Math.PI / 4,
            opacity: 1
        });
    }

    update() {
        this.stars.forEach(star => {
            star.opacity += star.twinkleSpeed;
            if (star.opacity >= 1 || star.opacity <= 0) {
                star.twinkleSpeed = -star.twinkleSpeed;
            }
        });

        this.shootingStars = this.shootingStars.filter(star => {
            star.x += Math.cos(star.angle) * star.speed;
            star.y += Math.sin(star.angle) * star.speed;
            star.opacity -= 0.01;
            return star.opacity > 0;
        });
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.stars.forEach(star => {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.shootingStars.forEach(star => {
            const gradient = this.ctx.createLinearGradient(
                star.x, star.y,
                star.x - Math.cos(star.angle) * star.length,
                star.y - Math.sin(star.angle) * star.length
            );
            gradient.addColorStop(0, `rgba(255, 255, 255, ${star.opacity})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(star.x, star.y);
            this.ctx.lineTo(
                star.x - Math.cos(star.angle) * star.length,
                star.y - Math.sin(star.angle) * star.length
            );
            this.ctx.stroke();
        });
    }

    animate() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}
