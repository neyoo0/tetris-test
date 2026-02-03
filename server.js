const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

app.use(express.static(__dirname));

const rooms = new Map();
let anonymousCounter = 1;

// 4桁のランダムな部屋番号を生成
function generateRoomCode() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // 部屋を作成
    socket.on('createRoom', (data) => {
        const roomCode = generateRoomCode();
        const nickname = data.nickname || `匿名${anonymousCounter++}`;
        
        rooms.set(roomCode, {
            owner: socket.id,
            players: [{
                id: socket.id,
                nickname: nickname,
                ready: false,
                alive: true,
                lives: 2
            }],
            gameSettings: null,
            gameStarted: false
        });

        socket.join(roomCode);
        socket.roomCode = roomCode;
        socket.nickname = nickname;

        socket.emit('roomCreated', {
            roomCode: roomCode,
            nickname: nickname
        });

        io.to(roomCode).emit('playerListUpdate', rooms.get(roomCode).players);
    });

    // 部屋に参加
    socket.on('joinRoom', (data) => {
        const { roomCode, nickname } = data;
        const room = rooms.get(roomCode);

        if (!room) {
            socket.emit('error', { message: '部屋が見つかりません' });
            return;
        }

        if (room.gameStarted) {
            socket.emit('error', { message: 'ゲームが既に開始されています' });
            return;
        }

        const playerName = nickname || `匿名${anonymousCounter++}`;
        
        room.players.push({
            id: socket.id,
            nickname: playerName,
            ready: false,
            alive: true,
            lives: 2
        });

        socket.join(roomCode);
        socket.roomCode = roomCode;
        socket.nickname = playerName;

        socket.emit('roomJoined', {
            roomCode: roomCode,
            nickname: playerName
        });

        io.to(roomCode).emit('playerListUpdate', room.players);
    });

    // プレイヤー準備完了
    socket.on('playerReady', () => {
        const room = rooms.get(socket.roomCode);
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (player) {
            player.ready = !player.ready;
            io.to(socket.roomCode).emit('playerListUpdate', room.players);

            // 全員が準備完了かチェック
            const allReady = room.players.every(p => p.ready);
            if (allReady) {
                if (socket.id === room.owner) {
                    socket.emit('showGameSettings');
                } else {
                    socket.emit('waitingForOwner');
                }
            }
        }
    });

    // ゲーム開始
    socket.on('startGame', (settings) => {
        const room = rooms.get(socket.roomCode);
        if (!room || socket.id !== room.owner) return;

        room.gameSettings = settings;
        room.gameStarted = true;

        io.to(socket.roomCode).emit('gameStart', settings);
    });

    // お邪魔ブロック送信
    socket.on('sendGarbage', (data) => {
        const room = rooms.get(socket.roomCode);
        if (!room) return;

        // 生きている他のプレイヤー全員に送信
        room.players.forEach(player => {
            if (player.id !== socket.id && player.alive) {
                io.to(player.id).emit('receiveGarbage', {
                    from: socket.nickname,
                    lines: data.lines
                });
            }
        });
    });

    // プレイヤーゲームオーバー
    socket.on('playerDied', () => {
        const room = rooms.get(socket.roomCode);
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (!player) return;

        player.lives--;
        
        if (player.lives <= 0) {
            player.alive = false;
            io.to(socket.roomCode).emit('playerEliminated', {
                playerId: socket.id,
                nickname: player.nickname
            });

            // 生き残りプレイヤー数をチェック
            const alivePlayers = room.players.filter(p => p.alive);
            if (alivePlayers.length === 1) {
                io.to(socket.roomCode).emit('gameEnd', {
                    winner: alivePlayers[0]
                });
            }
        } else {
            socket.emit('revive');
        }
    });

    // ゲーム状態更新（観戦用）
    socket.on('gameStateUpdate', (gameState) => {
        const room = rooms.get(socket.roomCode);
        if (!room) return;

        socket.to(socket.roomCode).emit('spectatorUpdate', {
            playerId: socket.id,
            nickname: socket.nickname,
            gameState: gameState
        });
    });

    // 部屋から退出
    socket.on('leaveRoom', () => {
        handlePlayerLeave(socket);
    });

    // 切断
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        handlePlayerLeave(socket);
    });

    function handlePlayerLeave(socket) {
        const room = rooms.get(socket.roomCode);
        if (!room) return;

        room.players = room.players.filter(p => p.id !== socket.id);

        if (room.players.length === 0) {
            rooms.delete(socket.roomCode);
        } else {
            // オーナーが退出した場合、新しいオーナーを設定
            if (room.owner === socket.id) {
                room.owner = room.players[0].id;
            }
            io.to(socket.roomCode).emit('playerListUpdate', room.players);
        }

        socket.leave(socket.roomCode);
    }
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
