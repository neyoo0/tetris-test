// 音声管理（Web Audio API）

class AudioManager {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.connect(this.audioContext.destination);
        
        this.bgmGain = this.audioContext.createGain();
        this.bgmGain.connect(this.masterGain);
        
        this.sfxGain = this.audioContext.createGain();
        this.sfxGain.connect(this.masterGain);

        this.currentBGM = null;
        this.bgmSource = null;

        // 音量設定を読み込み
        const settings = Utils.loadFromStorage('audioSettings', { bgm: 0.5, sfx: 0.7 });
        this.setBGMVolume(settings.bgm);
        this.setSFXVolume(settings.sfx);

        this.sounds = {};
        this.initSounds();
    }

    initSounds() {
        // 効果音の生成（プロシージャル）
        this.sounds = {
            buttonClick: () => this.createTone(400, 0.05, 'sine'),
            buttonHover: () => this.createTone(300, 0.03, 'sine'),
            move: () => this.createTone(200, 0.05, 'square'),
            rotate: () => this.createTone(300, 0.08, 'sine'),
            hardDrop: () => this.createImpact(),
            hold: () => this.createTone(350, 0.1, 'triangle'),
            lineClear: () => this.createSuccess(),
            combo: () => this.createCombo(),
            perfect: () => this.createPerfect(),
            gameOver: () => this.createGameOver(),
            victory: () => this.createVictory(),
            countdown: () => this.createCountdown(),
            speedUp: () => this.createSpeedUp(),
            garbageReceive: () => this.createGarbage(),
            levelUp: () => this.createLevelUp()
        };
    }

    createTone(frequency, duration, type = 'sine') {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);

        return oscillator;
    }

    createImpact() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.1);

        gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    createSuccess() {
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.15, 'sine');
            }, i * 50);
        });
    }

    createCombo() {
        const startFreq = 400;
        const endFreq = 800;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);

        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(startFreq, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(endFreq, this.audioContext.currentTime + 0.2);

        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }

    createPerfect() {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.3, 'sine');
            }, i * 80);
        });
    }

    createGameOver() {
        const notes = [392, 349.23, 329.63, 293.66]; // G4, F4, E4, D4
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.4, 'triangle');
            }, i * 100);
        });
    }

    createVictory() {
        const notes = [523.25, 587.33, 659.25, 783.99, 1046.50]; // C5, D5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.25, 'sine');
            }, i * 70);
        });
    }

    createCountdown() {
        this.createTone(800, 0.15, 'square');
    }

    createSpeedUp() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.createTone(400 + i * 100, 0.08, 'sawtooth');
            }, i * 50);
        }
    }

    createGarbage() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.sfxGain);

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.15);

        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.15);
    }

    createLevelUp() {
        const notes = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.50]; // C4-C6
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createTone(freq, 0.2, 'sine');
            }, i * 60);
        });
    }

    playSound(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }

    // BGM生成（プロシージャル音楽）
    createBGM(type = 'title') {
        this.stopBGM();

        const bpm = 120;
        const beatDuration = 60 / bpm;

        const melodies = {
            title: [
                { notes: [523.25, 587.33, 659.25, 783.99], duration: beatDuration },
                { notes: [659.25, 587.33, 523.25, 392], duration: beatDuration }
            ],
            game: [
                { notes: [392, 440, 493.88, 523.25], duration: beatDuration * 0.5 },
                { notes: [523.25, 587.33, 659.25, 698.46], duration: beatDuration * 0.5 }
            ],
            menu: [
                { notes: [329.63, 392, 440, 523.25], duration: beatDuration },
                { notes: [440, 392, 329.63, 293.66], duration: beatDuration }
            ]
        };

        const melody = melodies[type] || melodies.title;
        let currentBeat = 0;

        const playBeat = () => {
            if (!this.currentBGM) return;

            const pattern = melody[currentBeat % melody.length];
            pattern.notes.forEach((freq, i) => {
                setTimeout(() => {
                    if (!this.currentBGM) return;
                    
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(this.bgmGain);

                    oscillator.type = 'sine';
                    oscillator.frequency.value = freq;

                    gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + pattern.duration);

                    oscillator.start(this.audioContext.currentTime);
                    oscillator.stop(this.audioContext.currentTime + pattern.duration);
                }, i * (pattern.duration * 1000 / pattern.notes.length));
            });

            currentBeat++;
            this.currentBGM = setTimeout(playBeat, pattern.duration * 1000);
        };

        this.currentBGM = true;
        playBeat();
    }

    stopBGM() {
        if (this.currentBGM) {
            if (typeof this.currentBGM === 'number') {
                clearTimeout(this.currentBGM);
            }
            this.currentBGM = null;
        }
        if (this.bgmSource) {
            this.bgmSource.stop();
            this.bgmSource = null;
        }
    }

    setBGMVolume(value) {
        this.bgmGain.gain.value = value;
        const settings = Utils.loadFromStorage('audioSettings', {});
        settings.bgm = value;
        Utils.saveToStorage('audioSettings', settings);
    }

    setSFXVolume(value) {
        this.sfxGain.gain.value = value;
        const settings = Utils.loadFromStorage('audioSettings', {});
        settings.sfx = value;
        Utils.saveToStorage('audioSettings', settings);
    }

    getBGMVolume() {
        return this.bgmGain.gain.value;
    }

    getSFXVolume() {
        return this.sfxGain.gain.value;
    }
}
