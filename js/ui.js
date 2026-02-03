// UI管理

class UIManager {
    constructor(game, audioManager) {
        this.game = game;
        this.audioManager = audioManager;
        this.currentScreen = 'title';
        this.screens = {};
        this.mobileControls = document.getElementById('mobile-controls');
        this.initScreens();
        this.initButtons();
        this.initStarsBackground();
    }

    initScreens() {
        const screenIds = [
            'title-screen', 'solo-menu-screen', 'multi-menu-screen',
            'nickname-screen', 'room-code-screen', 'waiting-room-screen',
            'multi-settings-screen', 'game-screen', 'game-over-screen',
            'time-up-screen', 'victory-screen', 'settings-screen'
        ];

        screenIds.forEach(id => {
            this.screens[id] = document.getElementById(id);
        });
    }

    initButtons() {
        // タイトル画面
        document.getElementById('solo-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('solo-menu-screen');
        });

        document.getElementById('multi-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('multi-menu-screen');
        });

        document.getElementById('settings-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showSettings();
        });

        // ソロプレイメニュー
        this.initTimeSlider('time-slider', 'time-value');
        
        document.getElementById('unlimited-check').addEventListener('change', (e) => {
            this.playSound('buttonClick');
            const slider = document.getElementById('time-slider');
            slider.disabled = e.target.checked;
        });

        document.getElementById('solo-start-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.startSoloGame();
        });

        document.getElementById('solo-back-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('title-screen');
        });

        // マルチプレイメニュー
        document.getElementById('create-room-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('nickname-screen');
            document.getElementById('nickname-input').dataset.action = 'create';
        });

        document.getElementById('join-room-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('nickname-screen');
            document.getElementById('nickname-input').dataset.action = 'join';
        });

        document.getElementById('multi-back-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('title-screen');
        });

        // ニックネーム入力
        document.getElementById('nickname-confirm-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            const input = document.getElementById('nickname-input');
            const nickname = input.value.trim();
            const action = input.dataset.action;

            if (action === 'create') {
                window.networkManager.createRoom(nickname);
            } else if (action === 'join') {
                this.showScreen('room-code-screen');
                document.getElementById('room-code-input').dataset.nickname = nickname;
            }
        });

        // 部屋番号入力
        document.getElementById('room-join-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            const roomCode = document.getElementById('room-code-input').value.trim();
            const nickname = document.getElementById('room-code-input').dataset.nickname;

            if (roomCode.length === 4) {
                window.networkManager.joinRoom(roomCode, nickname);
            } else {
                alert('4桁の部屋番号を入力してください');
            }
        });

        document.getElementById('room-code-back-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('multi-menu-screen');
        });

        // 待機ルーム
        document.getElementById('ready-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            window.networkManager.playerReady();
            const btn = document.getElementById('ready-btn');
            if (btn.textContent === '決定') {
                btn.textContent = '準備完了';
                btn.style.background = 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)';
            } else {
                btn.textContent = '決定';
                btn.style.background = '';
            }
        });

        document.getElementById('leave-room-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showConfirmDialog('本当に退出しますか？', () => {
                window.networkManager.leaveRoom();
                this.showScreen('title-screen');
            });
        });

        // マルチプレイ設定
        this.initTimeSlider('multi-time-slider', 'multi-time-value');

        document.getElementById('multi-unlimited-check').addEventListener('change', (e) => {
            this.playSound('buttonClick');
            const slider = document.getElementById('multi-time-slider');
            slider.disabled = e.target.checked;
        });

        document.getElementById('multi-start-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            const timeLimit = document.getElementById('multi-unlimited-check').checked 
                ? null 
                : parseInt(document.getElementById('multi-time-slider').value) * 60;
            
            window.networkManager.startGame({
                timeLimit: timeLimit,
                unlimited: document.getElementById('multi-unlimited-check').checked,
                multiplayer: true
            });
        });

        document.getElementById('multi-settings-back-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.showScreen('waiting-room-screen');
        });

        // ゲーム画面
        document.getElementById('game-settings-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            if (!this.game.isMultiplayer || !this.game.isPlaying) {
                this.game.togglePause();
            }
        });

        // リザルト画面
        const resultButtons = [
            { id: 'game-over-title-btn', screen: 'title' },
            { id: 'game-over-retry-btn', screen: 'retry' },
            { id: 'time-up-title-btn', screen: 'title' },
            { id: 'time-up-retry-btn', screen: 'retry' },
            { id: 'victory-title-btn', screen: 'title' },
            { id: 'victory-retry-btn', screen: 'retry' }
        ];

        resultButtons.forEach(({ id, screen }) => {
            document.getElementById(id).addEventListener('click', () => {
                this.playSound('buttonClick');
                if (screen === 'title') {
                    this.showScreen('title-screen');
                } else if (screen === 'retry') {
                    if (this.game.isMultiplayer) {
                        this.showScreen('waiting-room-screen');
                    } else {
                        this.showScreen('solo-menu-screen');
                    }
                }
            });
        });

        // 設定画面
        this.initSettingsControls();
    }

    initTimeSlider(sliderId, valueId) {
        const slider = document.getElementById(sliderId);
        const valueDisplay = document.getElementById(valueId);

        slider.addEventListener('input', (e) => {
            valueDisplay.textContent = e.target.value;
        });

        slider.addEventListener('mouseenter', () => this.playSound('buttonHover'));
    }

    initSettingsControls() {
        const bgmSlider = document.getElementById('bgm-volume');
        const bgmValue = document.getElementById('bgm-volume-value');
        const sfxSlider = document.getElementById('sfx-volume');
        const sfxValue = document.getElementById('sfx-volume-value');

        bgmSlider.value = this.audioManager.getBGMVolume() * 100;
        bgmValue.textContent = Math.round(bgmSlider.value);
        sfxSlider.value = this.audioManager.getSFXVolume() * 100;
        sfxValue.textContent = Math.round(sfxSlider.value);

        bgmSlider.addEventListener('input', (e) => {
            const value = e.target.value / 100;
            bgmValue.textContent = e.target.value;
            this.audioManager.setBGMVolume(value);
        });

        sfxSlider.addEventListener('input', (e) => {
            const value = e.target.value / 100;
            sfxValue.textContent = e.target.value;
            this.audioManager.setSFXVolume(value);
        });

        const keyButtons = document.querySelectorAll('.key-btn');
        keyButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.playSound('buttonClick');
                this.startKeyBinding(btn);
            });
        });

        document.getElementById('settings-title-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            if (this.game.isPlaying) {
                this.showConfirmDialog('タイトルに戻りますか？ゲームは終了します。', () => {
                    this.game.isPlaying = false;
                    this.showScreen('title-screen');
                });
            } else {
                this.showScreen('title-screen');
            }
        });

        document.getElementById('settings-retry-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            this.game.reset();
            this.showScreen('game-screen');
            this.startCountdown(() => {
                this.game.start({
                    timeLimit: this.game.timeLimit,
                    unlimited: this.game.isUnlimited,
                    multiplayer: this.game.isMultiplayer
                });
            });
        });

        document.getElementById('settings-back-btn').addEventListener('click', () => {
            this.playSound('buttonClick');
            if (this.game.isPlaying && this.game.isPaused) {
                this.game.togglePause();
                this.showScreen('game-screen');
            } else {
                this.showScreen(this.previousScreen || 'title-screen');
            }
        });

        document.querySelectorAll('button, .menu-button').forEach(btn => {
            btn.addEventListener('mouseenter', () => this.playSound('buttonHover'));
        });
    }

    startKeyBinding(button) {
        const action = button.dataset.action;
        button.textContent = '...';
        button.classList.add('listening');

        const handleKey = (e) => {
            e.preventDefault();
            this.game.inputManager.setKeyBinding(action, e.code);
            button.textContent = this.game.inputManager.getKeyName(e.code);
            button.classList.remove('listening');
            document.removeEventListener('keydown', handleKey);
            this.playSound('buttonClick');
        };

        document.addEventListener('keydown', handleKey);
    }

    initStarsBackground() {
        const canvas = document.getElementById('stars-canvas');
        this.starsBackground = new StarsBackground(canvas);
        this.starsBackground.animate();

        window.addEventListener('resize', () => {
            this.starsBackground.resize();
        });
    }

    showScreen(screenId) {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });

        if (this.screens[screenId]) {
            this.screens[screenId].classList.add('active');
            this.currentScreen = screenId;
            this.updateBGM(screenId);
            
            // モバイルコントロールの表示制御
            this.updateMobileControlsVisibility(screenId);
        }
    }

    updateMobileControlsVisibility(screenId) {
        if (!this.mobileControls) return;
        
        // ゲームプレイ画面のみ表示
        if (screenId === 'game-screen') {
            this.mobileControls.style.display = Utils.isMobile() ? 'flex' : 'none';
        } else {
            this.mobileControls.style.display = 'none';
        }
    }

    updateBGM(screenId) {
        const bgmMap = {
            'title-screen': 'title',
            'solo-menu-screen': 'menu',
            'multi-menu-screen': 'menu',
            'settings-screen': 'menu',
            'game-screen': 'game'
        };

        const bgmType = bgmMap[screenId];
        if (bgmType && screenId !== 'game-screen') {
            this.audioManager.createBGM(bgmType);
        }
    }

    startSoloGame() {
        const unlimited = document.getElementById('unlimited-check').checked;
        const timeLimit = unlimited ? null : parseInt(document.getElementById('time-slider').value) * 60;

        this.showScreen('game-screen');
        this.startCountdown(() => {
            this.game.start({
                timeLimit: timeLimit,
                unlimited: unlimited,
                multiplayer: false
            });
        });
    }

    startMultiplayerGame(settings) {
        this.showScreen('game-screen');
        this.startCountdown(() => {
            this.game.start({
                timeLimit: settings.timeLimit,
                unlimited: settings.unlimited,
                multiplayer: true
            });
        });
    }

    startCountdown(callback) {
        const overlay = document.getElementById('countdown-overlay');
        let count = 3;

        overlay.textContent = count;
        overlay.classList.add('active');
        this.audioManager.playSound('countdown');

        const interval = setInterval(() => {
            count--;
            if (count > 0) {
                overlay.textContent = count;
                this.audioManager.playSound('countdown');
            } else {
                clearInterval(interval);
                overlay.classList.remove('active');
                callback();
            }
        }, 1000);
    }

    showWaitingRoom(roomCode) {
        document.getElementById('room-number').textContent = roomCode;
        this.showScreen('waiting-room-screen');
    }

    updatePlayerList(players) {
        const container = document.getElementById('player-list');
        container.innerHTML = '';

        players.forEach(player => {
            const card = document.createElement('div');
            card.className = 'player-card' + (player.ready ? ' ready' : '');
            card.textContent = player.nickname;
            container.appendChild(card);
        });
    }

    showWaitingForOwner() {
        document.getElementById('waiting-status').textContent = '待機中...';
    }

    showMultiSettings() {
        this.showScreen('multi-settings-screen');
    }

    showGameOver(stats, score) {
        this.displayStats('game-over-stats', stats, score);
        this.showScreen('game-over-screen');
    }

    showTimeUp(stats, score) {
        this.displayStats('time-up-stats', stats, score);
        this.showScreen('time-up-screen');
    }

    showVictory(stats, score) {
        this.displayStats('victory-stats', stats, score);
        this.showScreen('victory-screen');
        this.audioManager.playSound('victory');
    }

    displayStats(containerId, stats, score) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        const statsData = [
            { label: 'スコア', value: Utils.formatScore(score) },
            { label: 'ライン数', value: stats.totalLines },
            { label: 'ピース数', value: stats.totalPieces },
            { label: 'シングル', value: stats.singleLines },
            { label: 'ダブル', value: stats.doubleLines },
            { label: 'トリプル', value: stats.tripleLines },
            { label: 'テトリス', value: stats.tetrisLines },
            { label: '最大コンボ', value: stats.maxCombo }
        ];

        statsData.forEach(({ label, value }) => {
            const row = document.createElement('div');
            row.className = 'stat-row';
            row.innerHTML = `
                <span class="stat-label">${label}</span>
                <span class="stat-value">${value}</span>
            `;
            container.appendChild(row);
        });
    }

    showSettings(fromGame = false) {
        this.previousScreen = this.currentScreen;
        this.showScreen('settings-screen');

        const retryBtn = document.getElementById('settings-retry-btn');
        if (fromGame && this.game.isPlaying) {
            retryBtn.classList.remove('hidden');
        } else {
            retryBtn.classList.add('hidden');
        }
    }

    showConfirmDialog(message, onConfirm) {
        const dialog = document.getElementById('confirm-dialog');
        const messageEl = document.getElementById('confirm-message');
        const yesBtn = document.getElementById('confirm-yes');
        const noBtn = document.getElementById('confirm-no');

        messageEl.textContent = message;
        dialog.classList.remove('hidden');

        const handleYes = () => {
            this.playSound('buttonClick');
            dialog.classList.add('hidden');
            onConfirm();
            cleanup();
        };

        const handleNo = () => {
            this.playSound('buttonClick');
            dialog.classList.add('hidden');
            cleanup();
        };

        const cleanup = () => {
            yesBtn.removeEventListener('click', handleYes);
            noBtn.removeEventListener('click', handleNo);
        };

        yesBtn.addEventListener('click', handleYes);
        noBtn.addEventListener('click', handleNo);
    }

    showPlayerEliminated(data) {
        console.log(`${data.nickname} eliminated`);
    }

    updateSpectatorView(data) {
        console.log('Spectator update:', data);
    }

    playSound(soundName) {
        this.audioManager.playSound(soundName);
    }
}
