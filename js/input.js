// 入力管理

class InputManager {
    constructor(game) {
        this.game = game;
        this.keys = {};
        this.lastMoveTime = 0;
        this.moveDelay = 100;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.swipeThreshold = 30;
        
        // デフォルトのキーバインディング
        this.keyBindings = Utils.loadFromStorage('keyBindings', {
            left: ['KeyA', 'ArrowLeft'],
            right: ['KeyD', 'ArrowRight'],
            down: ['KeyS', 'ArrowDown'],
            rotate: ['KeyW', 'ArrowUp'],
            hardDrop: ['Space'],
            hold: ['KeyC'],
            pause: ['Escape'],
            fullscreen: ['KeyP']
        });

        this.init();
    }

    init() {
        // キーボードイベント
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));

        // タッチイベント
        const canvas = document.getElementById('game-canvas');
        canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
        canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
        canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));

        // モバイルボタン
        this.setupMobileControls();

        // タップで回転
        canvas.addEventListener('click', (e) => {
            if (Utils.isMobile() && this.game.isPlaying) {
                this.game.rotate();
            }
        });
    }

    setupMobileControls() {
        const buttons = document.querySelectorAll('.control-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const action = btn.dataset.action;
                this.handleMobileAction(action);
            });
        });
    }

    handleMobileAction(action) {
        if (!this.game.isPlaying) return;

        switch (action) {
            case 'left':
                this.game.moveLeft();
                break;
            case 'right':
                this.game.moveRight();
                break;
            case 'down':
                this.game.moveDown();
                break;
            case 'rotate':
                this.game.rotate();
                break;
            case 'hard-drop':
                this.game.hardDrop();
                break;
            case 'hold':
                this.game.holdPiece();
                break;
        }
    }

    onKeyDown(e) {
        if (this.keys[e.code]) return;
        this.keys[e.code] = true;

        if (!this.game.isPlaying) return;

        // キーアクションのマッピング
        if (this.isKeyBound('left', e.code)) {
            this.game.moveLeft();
            this.game.playSound('move');
        } else if (this.isKeyBound('right', e.code)) {
            this.game.moveRight();
            this.game.playSound('move');
        } else if (this.isKeyBound('down', e.code)) {
            this.game.moveDown();
            this.game.playSound('move');
        } else if (this.isKeyBound('rotate', e.code)) {
            this.game.rotate();
            this.game.playSound('rotate');
        } else if (this.isKeyBound('hardDrop', e.code)) {
            this.game.hardDrop();
            this.game.playSound('hardDrop');
        } else if (this.isKeyBound('hold', e.code)) {
            this.game.holdPiece();
            this.game.playSound('hold');
        } else if (this.isKeyBound('pause', e.code)) {
            this.game.togglePause();
        } else if (this.isKeyBound('fullscreen', e.code)) {
            this.toggleFullscreen();
        }
    }

    onKeyUp(e) {
        this.keys[e.code] = false;
    }

    onTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.touchStartX = touch.clientX;
        this.touchStartY = touch.clientY;
    }

    onTouchMove(e) {
        e.preventDefault();
    }

    onTouchEnd(e) {
        e.preventDefault();
        if (!this.game.isPlaying) return;

        const touch = e.changedTouches[0];
        const deltaX = touch.clientX - this.touchStartX;
        const deltaY = touch.clientY - this.touchStartY;

        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (Math.abs(deltaX) > this.swipeThreshold) {
                if (deltaX > 0) {
                    this.game.moveRight();
                } else {
                    this.game.moveLeft();
                }
            }
        } else {
            if (Math.abs(deltaY) > this.swipeThreshold) {
                if (deltaY > 0) {
                    this.game.moveDown();
                } else {
                    this.game.hardDrop();
                }
            }
        }
    }

    isKeyBound(action, code) {
        return this.keyBindings[action] && this.keyBindings[action].includes(code);
    }

    setKeyBinding(action, code) {
        if (!this.keyBindings[action]) {
            this.keyBindings[action] = [];
        }
        
        // 既存のバインディングから同じコードを削除
        Object.keys(this.keyBindings).forEach(key => {
            this.keyBindings[key] = this.keyBindings[key].filter(c => c !== code);
        });

        this.keyBindings[action] = [code];
        Utils.saveToStorage('keyBindings', this.keyBindings);
    }

    getKeyName(code) {
        const keyNames = {
            'KeyA': 'A', 'KeyB': 'B', 'KeyC': 'C', 'KeyD': 'D', 'KeyE': 'E',
            'KeyF': 'F', 'KeyG': 'G', 'KeyH': 'H', 'KeyI': 'I', 'KeyJ': 'J',
            'KeyK': 'K', 'KeyL': 'L', 'KeyM': 'M', 'KeyN': 'N', 'KeyO': 'O',
            'KeyP': 'P', 'KeyQ': 'Q', 'KeyR': 'R', 'KeyS': 'S', 'KeyT': 'T',
            'KeyU': 'U', 'KeyV': 'V', 'KeyW': 'W', 'KeyX': 'X', 'KeyY': 'Y',
            'KeyZ': 'Z',
            'ArrowLeft': '←', 'ArrowRight': '→', 'ArrowUp': '↑', 'ArrowDown': '↓',
            'Space': 'SPACE', 'Enter': 'ENTER', 'Escape': 'ESC',
            'ShiftLeft': 'SHIFT', 'ShiftRight': 'SHIFT',
            'ControlLeft': 'CTRL', 'ControlRight': 'CTRL'
        };
        return keyNames[code] || code;
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
}
