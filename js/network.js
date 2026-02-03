// ネットワーク管理（マルチプレイ）

class NetworkManager {
    constructor() {
        this.socket = null;
        this.roomCode = null;
        this.nickname = null;
        this.isOwner = false;
        this.players = [];
        this.connected = false;
    }

    connect() {
        if (this.connected) return;

        this.socket = io();

        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.connected = true;
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.connected = false;
        });

        this.socket.on('roomCreated', (data) => {
            this.roomCode = data.roomCode;
            this.nickname = data.nickname;
            this.isOwner = true;
            if (window.uiManager) {
                window.uiManager.showWaitingRoom(data.roomCode);
            }
        });

        this.socket.on('roomJoined', (data) => {
            this.roomCode = data.roomCode;
            this.nickname = data.nickname;
            this.isOwner = false;
            if (window.uiManager) {
                window.uiManager.showWaitingRoom(data.roomCode);
            }
        });

        this.socket.on('playerListUpdate', (players) => {
            this.players = players;
            if (window.uiManager) {
                window.uiManager.updatePlayerList(players);
            }
        });

        this.socket.on('showGameSettings', () => {
            if (window.uiManager) {
                window.uiManager.showMultiSettings();
            }
        });

        this.socket.on('waitingForOwner', () => {
            if (window.uiManager) {
                window.uiManager.showWaitingForOwner();
            }
        });

        this.socket.on('gameStart', (settings) => {
            if (window.uiManager) {
                window.uiManager.startMultiplayerGame(settings);
            }
        });

        this.socket.on('receiveGarbage', (data) => {
            if (window.game && window.game.isPlaying) {
                window.game.receiveGarbage(data.lines);
            }
        });

        this.socket.on('playerEliminated', (data) => {
            console.log(`${data.nickname} was eliminated`);
            if (window.uiManager) {
                window.uiManager.showPlayerEliminated(data);
            }
        });

        this.socket.on('gameEnd', (data) => {
            if (window.game) {
                window.game.isPlaying = false;
            }
            if (window.uiManager) {
                if (data.winner.nickname === this.nickname) {
                    window.uiManager.showVictory(window.game.stats, window.game.score);
                } else {
                    window.uiManager.showGameOver(window.game.stats, window.game.score);
                }
            }
        });

        this.socket.on('revive', () => {
            if (window.game) {
                window.game.revive();
            }
        });

        this.socket.on('spectatorUpdate', (data) => {
            if (window.uiManager && window.game.isSpectating) {
                window.uiManager.updateSpectatorView(data);
            }
        });

        this.socket.on('error', (data) => {
            alert(data.message);
        });
    }

    createRoom(nickname) {
        if (!this.connected) {
            this.connect();
        }
        this.socket.emit('createRoom', { nickname });
    }

    joinRoom(roomCode, nickname) {
        if (!this.connected) {
            this.connect();
        }
        this.socket.emit('joinRoom', { roomCode, nickname });
    }

    playerReady() {
        if (this.socket) {
            this.socket.emit('playerReady');
        }
    }

    startGame(settings) {
        if (this.socket && this.isOwner) {
            this.socket.emit('startGame', settings);
        }
    }

    sendGarbage(lines) {
        if (this.socket) {
            this.socket.emit('sendGarbage', { lines });
        }
    }

    playerDied() {
        if (this.socket) {
            this.socket.emit('playerDied');
        }
    }

    sendGameState(gameState) {
        if (this.socket) {
            this.socket.emit('gameStateUpdate', gameState);
        }
    }

    leaveRoom() {
        if (this.socket) {
            this.socket.emit('leaveRoom');
            this.roomCode = null;
            this.isOwner = false;
            this.players = [];
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.connected = false;
        }
    }
}
