// テトリミノの定義と管理

class Tetromino {
    static SHAPES = {
        // Level 1 (基本7種類)
        I: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 1, 1],
                [0, 0, 0, 0],
                [0, 0, 0, 0]
            ],
            color: '#00f0f0',
            level: 1
        },
        O: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 1, 0],
                [0, 1, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#f0f000',
            level: 1
        },
        T: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 0, 0],
                [1, 1, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#a000f0',
            level: 1
        },
        S: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 1, 0],
                [1, 1, 0, 0],
                [0, 0, 0, 0]
            ],
            color: '#00f000',
            level: 1
        },
        Z: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 0, 0],
                [0, 1, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#f00000',
            level: 1
        },
        J: {
            shape: [
                [0, 0, 0, 0],
                [1, 0, 0, 0],
                [1, 1, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#0000f0',
            level: 1
        },
        L: {
            shape: [
                [0, 0, 0, 0],
                [0, 0, 1, 0],
                [1, 1, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#f0a000',
            level: 1
        },
        // Level 2 追加 (5種類)
        P: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 0, 0],
                [1, 1, 0, 0],
                [1, 0, 0, 0]
            ],
            color: '#ff1493',
            level: 2
        },
        Q: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 1, 0],
                [0, 1, 1, 0],
                [0, 0, 1, 0]
            ],
            color: '#00ced1',
            level: 2
        },
        U: {
            shape: [
                [0, 0, 0, 0],
                [1, 0, 1, 0],
                [1, 1, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#ff8c00',
            level: 2
        },
        V: {
            shape: [
                [0, 0, 0, 0],
                [1, 0, 0, 0],
                [1, 0, 0, 0],
                [1, 1, 1, 0]
            ],
            color: '#9370db',
            level: 2
        },
        W: {
            shape: [
                [0, 0, 0, 0],
                [0, 0, 1, 0],
                [0, 1, 1, 0],
                [1, 1, 0, 0]
            ],
            color: '#20b2aa',
            level: 2
        },
        // Level 3 追加 (5種類)
        X: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 0, 0],
                [1, 1, 1, 0],
                [0, 1, 0, 0]
            ],
            color: '#ff6347',
            level: 3
        },
        Y: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 0, 0],
                [1, 1, 0, 0],
                [0, 1, 0, 0]
            ],
            color: '#4169e1',
            level: 3
        },
        F: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 1, 0],
                [1, 1, 0, 0],
                [0, 1, 0, 0]
            ],
            color: '#32cd32',
            level: 3
        },
        N: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 0, 0],
                [0, 1, 1, 0],
                [0, 0, 1, 0]
            ],
            color: '#ffa500',
            level: 3
        },
        H: {
            shape: [
                [0, 0, 0, 0],
                [1, 0, 1, 0],
                [1, 1, 1, 0],
                [1, 0, 1, 0]
            ],
            color: '#ff69b4',
            level: 3
        },
        // Level 4 追加 (5種類)
        R: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 0, 0],
                [0, 1, 1, 0],
                [0, 0, 1, 0]
            ],
            color: '#dc143c',
            level: 4
        },
        G: {
            shape: [
                [0, 0, 0, 0],
                [0, 1, 1, 0],
                [1, 1, 0, 0],
                [1, 0, 0, 0]
            ],
            color: '#00ff7f',
            level: 4
        },
        B: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 1, 0],
                [1, 0, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#1e90ff',
            level: 4
        },
        M: {
            shape: [
                [0, 0, 0, 0],
                [1, 1, 1, 0],
                [0, 1, 0, 0],
                [0, 1, 0, 0]
            ],
            color: '#ff1493',
            level: 4
        },
        K: {
            shape: [
                [0, 0, 0, 0],
                [1, 0, 0, 0],
                [1, 1, 1, 0],
                [1, 0, 0, 0]
            ],
            color: '#ffd700',
            level: 4
        },
        // Level 5 追加 (5種類)
        A: {
            shape: [
                [0, 1, 0, 0],
                [1, 1, 1, 0],
                [1, 0, 1, 0],
                [0, 0, 0, 0]
            ],
            color: '#ff4500',
            level: 5
        },
        C: {
            shape: [
                [0, 1, 1, 0],
                [1, 0, 0, 0],
                [1, 0, 0, 0],
                [0, 1, 1, 0]
            ],
            color: '#7fff00',
            level: 5
        },
        D: {
            shape: [
                [1, 1, 0, 0],
                [1, 0, 1, 0],
                [1, 0, 1, 0],
                [1, 1, 0, 0]
            ],
            color: '#da70d6',
            level: 5
        },
        E: {
            shape: [
                [1, 1, 1, 0],
                [1, 0, 0, 0],
                [1, 1, 0, 0],
                [1, 0, 0, 0]
            ],
            color: '#00bfff',
            level: 5
        },
        PLUS: {
            shape: [
                [0, 1, 0, 0],
                [1, 1, 1, 0],
                [0, 1, 0, 0],
                [0, 0, 0, 0]
            ],
            color: '#ffff00',
            level: 5
        }
    };

    static WALL_KICKS = {
        JLSTZ: {
            '0->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
            '1->0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
            '1->2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
            '2->1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
            '2->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
            '3->2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
            '3->0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
            '0->3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]
        },
        I: {
            '0->1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
            '1->0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
            '1->2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
            '2->1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
            '2->3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
            '3->2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
            '3->0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
            '0->3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]
        }
    };

    static getAvailableTypes(level) {
        const types = Object.keys(Tetromino.SHAPES).filter(key => {
            return Tetromino.SHAPES[key].level <= level;
        });
        return types;
    }

    static getRandomType(level = 1) {
        const types = Tetromino.getAvailableTypes(level);
        return types[Math.floor(Math.random() * types.length)];
    }

    constructor(type) {
        this.type = type;
        this.shape = Utils.deepCopy(Tetromino.SHAPES[type].shape);
        this.color = Tetromino.SHAPES[type].color;
        this.rotation = 0;
        this.x = 3;
        this.y = 0;
    }

    rotate(board, clockwise = true) {
        const oldRotation = this.rotation;
        const newRotation = clockwise ? (this.rotation + 1) % 4 : (this.rotation + 3) % 4;
        const oldShape = this.shape;
        const oldX = this.x;
        const oldY = this.y;
        
        // 回転後の形状を生成
        const newShape = this.getRotatedShape(clockwise);
        this.shape = newShape;
        this.rotation = newRotation;

        // まず基本位置で試行
        if (!board.checkCollision(this)) {
            return true;
        }

        // Oピース以外はWall kickを試行
        if (this.type !== 'O') {
            const kickData = this.type === 'I' ? Tetromino.WALL_KICKS.I : Tetromino.WALL_KICKS.JLSTZ;
            const kickKey = `${oldRotation}->${newRotation}`;
            const kicks = kickData[kickKey] || [];

            // Wall kickを全て試行
            for (const [offsetX, offsetY] of kicks) {
                this.x = oldX + offsetX;
                this.y = oldY + offsetY;

                if (!board.checkCollision(this)) {
                    return true; // 回転成功
                }
            }

            // Wall kickでもダメなら追加のオフセットを試行（壁際対応強化）
            const additionalKicks = [
                [-2, 0], [2, 0], [0, -1], [0, 1],
                [-1, -1], [1, -1], [-1, 1], [1, 1],
                [-2, -1], [2, -1], [-2, 1], [2, 1]
            ];

            for (const [offsetX, offsetY] of additionalKicks) {
                this.x = oldX + offsetX;
                this.y = oldY + offsetY;

                if (!board.checkCollision(this)) {
                    return true; // 回転成功
                }
            }
        }

        // 回転失敗、元に戻す
        this.shape = oldShape;
        this.rotation = oldRotation;
        this.x = oldX;
        this.y = oldY;
        return false;
    }

    getRotatedShape(clockwise = true) {
        const size = this.shape.length;
        const newShape = Utils.create2DArray(size, size, 0);

        if (clockwise) {
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    newShape[x][size - 1 - y] = this.shape[y][x];
                }
            }
        } else {
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    newShape[size - 1 - x][y] = this.shape[y][x];
                }
            }
        }

        return newShape;
    }

    getBlocks() {
        const blocks = [];
        for (let y = 0; y < this.shape.length; y++) {
            for (let x = 0; x < this.shape[y].length; x++) {
                if (this.shape[y][x]) {
                    blocks.push({ x: this.x + x, y: this.y + y });
                }
            }
        }
        return blocks;
    }

    clone() {
        const cloned = new Tetromino(this.type);
        cloned.shape = Utils.deepCopy(this.shape);
        cloned.rotation = this.rotation;
        cloned.x = this.x;
        cloned.y = this.y;
        return cloned;
    }
}

class TetrominoQueue {
    constructor(level = 1) {
        this.queue = [];
        this.level = level;
        this.refillQueue();
    }

    setLevel(level) {
        this.level = level;
    }

    refillQueue() {
        const bag = Tetromino.getAvailableTypes(this.level);
        const shuffled = Utils.shuffle(bag);
        this.queue.push(...shuffled);
    }

    next() {
        if (this.queue.length < 7) {
            this.refillQueue();
        }
        return new Tetromino(this.queue.shift());
    }

    peek(count = 1) {
        while (this.queue.length < count) {
            this.refillQueue();
        }
        return this.queue.slice(0, count).map(type => new Tetromino(type));
    }
}
