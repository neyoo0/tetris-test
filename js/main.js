// メインエントリーポイント

let audioManager;
let game;
let inputManager;
let uiManager;
let networkManager;

function init() {
    // オーディオマネージャーの初期化
    audioManager = new AudioManager();
    window.audioManager = audioManager;

    // ゲームの初期化
    game = new Game(audioManager);
    window.game = game;

    // 入力マネージャーの初期化
    inputManager = new InputManager(game);
    game.inputManager = inputManager;

    // UIマネージャーの初期化
    uiManager = new UIManager(game, audioManager);
    window.uiManager = uiManager;

    // ネットワークマネージャーの初期化
    networkManager = new NetworkManager();
    window.networkManager = networkManager;

    // 初期BGM再生
    audioManager.createBGM('title');

    // モバイル判定
    if (Utils.isMobile()) {
        document.getElementById('mobile-controls').style.display = 'flex';
        document.getElementById('key-settings').style.display = 'none';
    }

    console.log('Game initialized successfully');
}

// ページ読み込み完了時に初期化
window.addEventListener('DOMContentLoaded', init);

// ページ離脱時にネットワーク切断
window.addEventListener('beforeunload', () => {
    if (networkManager) {
        networkManager.disconnect();
    }
});

// エラーハンドリング
window.addEventListener('error', (e) => {
    console.error('Error:', e.error);
});

// モバイルのアドレスバー対策
function updateViewportHeight() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

window.addEventListener('resize', updateViewportHeight);
updateViewportHeight();
