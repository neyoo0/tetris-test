// ユーティリティ関数

const Utils = {
    // 配列からランダムに要素を取得
    randomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    // 配列をシャッフル
    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    // 時間をフォーマット (秒 → MM:SS)
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    // スコアをフォーマット
    formatScore(score) {
        return score.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    // ローカルストレージにデータを保存
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error('Storage save error:', e);
        }
    },

    // ローカルストレージからデータを取得
    loadFromStorage(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Storage load error:', e);
            return defaultValue;
        }
    },

    // デバイスがモバイルかチェック
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // 範囲内の値にクランプ
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    // ディープコピー
    deepCopy(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    // 2D配列を作成
    create2DArray(rows, cols, fillValue = 0) {
        return Array(rows).fill(null).map(() => Array(cols).fill(fillValue));
    }
};
