/**
 * Sistema de audio para el juego de dominó
 * Gestiona música de fondo y efectos de sonido usando Web Audio API
 * @module Audio
 */

/**
 * Clase para gestionar el audio del juego
 */
export class AudioManager {
    constructor() {
        this.context = null;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.7;
        this.musicSource = null;
        this.musicGain = null;
        this.isPlaying = false;

        this.initAudioContext();
        this.loadSettings();
    }

    /**
     * Inicializa el contexto de audio
     */
    initAudioContext() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            console.log('🎵 Audio Context inicializado');
        } catch (e) {
            console.warn('⚠️ Web Audio API no soportada:', e);
        }
    }

    /**
     * Carga la configuración desde localStorage
     */
    loadSettings() {
        try {
            const settings = localStorage.getItem('domino_audio_settings');
            if (settings) {
                const parsed = JSON.parse(settings);
                this.musicEnabled = parsed.musicEnabled ?? true;
                this.sfxEnabled = parsed.sfxEnabled ?? true;
                this.musicVolume = parsed.musicVolume ?? 0.3;
                this.sfxVolume = parsed.sfxVolume ?? 0.7;
                console.log('🎵 Configuración de audio cargada');
            }
        } catch (e) {
            console.warn('⚠️ Error cargando configuración de audio:', e);
        }
    }

    /**
     * Guarda la configuración en localStorage
     */
    saveSettings() {
        try {
            const settings = {
                musicEnabled: this.musicEnabled,
                sfxEnabled: this.sfxEnabled,
                musicVolume: this.musicVolume,
                sfxVolume: this.sfxVolume
            };
            localStorage.setItem('domino_audio_settings', JSON.stringify(settings));
            console.log('💾 Configuración de audio guardada');
        } catch (e) {
            console.warn('⚠️ Error guardando configuración de audio:', e);
        }
    }

    /**
     * Reproduce un tono simple
     * @param {number} frequency - Frecuencia en Hz
     * @param {number} duration - Duración en segundos
     * @param {string} type - Tipo de onda: 'sine', 'square', 'sawtooth', 'triangle'
     */
    playTone(frequency, duration, type = 'sine') {
        if (!this.sfxEnabled || !this.context) return;

        try {
            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = type;

            gainNode.gain.setValueAtTime(this.sfxVolume * 0.3, this.context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

            oscillator.start(this.context.currentTime);
            oscillator.stop(this.context.currentTime + duration);
        } catch (e) {
            console.warn('⚠️ Error reproduciendo tono:', e);
        }
    }

    /**
     * Reproduce múltiples tonos simultáneamente (acorde)
     * @param {number[]} frequencies - Array de frecuencias
     * @param {number} duration - Duración en segundos
     * @param {string} type - Tipo de onda
     */
    playChord(frequencies, duration, type = 'sine') {
        if (!this.sfxEnabled || !this.context) return;

        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, duration, type);
            }, index * 50); // Pequeño delay para efecto de arpegio
        });
    }

    /**
     * Reproduce un efecto de sonido específico
     * @param {string} name - Nombre del efecto: 'click', 'place', 'draw', 'win', 'lose', 'pass'
     */
    playSFX(name) {
        if (!this.sfxEnabled || !this.context) return;

        switch (name) {
            case 'click':
            case 'button':
                this.playTone(1000, 0.05, 'sine');
                break;

            case 'place':
                // Sonido de colocar ficha
                this.playTone(800, 0.1, 'square');
                setTimeout(() => this.playTone(400, 0.05, 'square'), 50);
                break;

            case 'draw':
                // Sonido de robar ficha (deslizar)
                this.playTone(400, 0.15, 'sawtooth');
                break;

            case 'win':
                // Acorde mayor ascendente (victoria)
                this.playChord([523, 659, 784], 0.2, 'sine'); // Do-Mi-Sol
                break;

            case 'lose':
                // Acorde menor descendente (derrota)
                this.playChord([440, 349, 293], 0.2, 'sine'); // La-Fa-Re
                break;

            case 'pass':
                // Sonido de pasar turno
                this.playTone(250, 0.15, 'triangle');
                break;

            case 'blocked':
                // Sonido de juego bloqueado
                this.playTone(200, 0.3, 'sawtooth');
                break;

            case 'invalid':
                // Sonido de jugada inválida
                this.playTone(150, 0.1, 'square');
                setTimeout(() => this.playTone(100, 0.1, 'square'), 100);
                break;

            default:
                console.warn('⚠️ Efecto de sonido desconocido:', name);
        }
    }

    /**
     * Sonido suave del barajado (0.26.4, petición de Petru):
     * fichas de verdad chocando flojito al remover, recoger y
     * repartir, sintetizado con ruido filtrado y golpecitos
     * cortos, sin archivos y a volumen bajo. Devuelve una
     * función para pararlo si el barajado se salta o se cancela.
     * Si el navegador bloquea el audio, falla en silencio.
     * @param {{gatherAt?: number, dealAt?: number, totalMs?: number}} fases
     *   Milisegundos de cada fase, como en la animación.
     * @returns {Function} Parar el sonido ya.
     */
    playShuffleSound({ gatherAt = 1180, dealAt = 1220, totalMs = 1650 } = {}) {
        const noop = () => {};
        if (!this.sfxEnabled || !this.context) return noop;
        try {
            const ctx = this.context;
            if (ctx.state === 'suspended') {
                // El barajado llega tras tocar un modo, así que el
                // navegador ya permite audio; si aun así lo
                // bloquea, al terminar la animación se desconecta
                // todo y no suena tarde de golpe.
                ctx.resume()?.catch?.(() => {});
            }
            const master = ctx.createGain();
            master.gain.value = Math.min(0.16, this.sfxVolume * 0.22);
            master.connect(ctx.destination);

            // Un segundo de ruido blanco reutilizable: cada choque
            // es un pellizco de ruido pasado por un filtro agudo.
            if (!this._noiseBuffer) {
                const len = ctx.sampleRate;
                this._noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
                const data = this._noiseBuffer.getChannelData(0);
                for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            }

            const t0 = ctx.currentTime + 0.03;
            let seed = 7;
            const rnd = () => {
                seed = (seed * 16807) % 2147483647;
                return seed / 2147483647;
            };
            const clack = (atMs, strength) => {
                const at = t0 + atMs / 1000;
                const src = ctx.createBufferSource();
                src.buffer = this._noiseBuffer;
                src.playbackRate.value = 0.8 + rnd() * 0.5;
                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.value = 1700 + rnd() * 1700;
                filter.Q.value = 1.1;
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(0, at);
                gain.gain.linearRampToValueAtTime(strength, at + 0.004);
                gain.gain.exponentialRampToValueAtTime(0.0008, at + 0.045);
                src.connect(filter).connect(gain).connect(master);
                src.start(at, rnd() * 0.7, 0.07);
                // Golpecito grave debajo, como la ficha contra la mesa.
                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.value = 620 + rnd() * 260;
                const og = ctx.createGain();
                og.gain.setValueAtTime(strength * 0.35, at);
                og.gain.exponentialRampToValueAtTime(0.0008, at + 0.05);
                osc.connect(og).connect(master);
                osc.start(at);
                osc.stop(at + 0.06);
            };

            // Remover: choques irregulares y flojos, cada vez más
            // seguidos hacia el final del removido.
            let at = 60;
            while (at < gatherAt - 140) {
                clack(at, 0.10 + rnd() * 0.14);
                at += 34 + rnd() * 52 - (at / gatherAt) * 18;
            }
            // Recoger en el montón: unos pocos choques más juntos.
            for (let i = 0; i < 5; i++) {
                clack(gatherAt - 110 + i * 26 + rnd() * 10, 0.16 + rnd() * 0.10);
            }
            // Repartir: un toque suave por ficha que sale volando.
            const dealSpan = Math.max(120, totalMs - dealAt - 90);
            for (let i = 0; i < 14; i++) {
                clack(dealAt + (dealSpan * i) / 14 + rnd() * 12, 0.07 + rnd() * 0.07);
            }

            let stopped = false;
            return () => {
                if (stopped) return;
                stopped = true;
                try {
                    master.gain.cancelScheduledValues(ctx.currentTime);
                    master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
                    setTimeout(() => master.disconnect(), 90);
                } catch (e) { /* silencio */ }
            };
        } catch (e) {
            return noop;
        }
    }

    /**
     * Inicia la música de fondo
     */
    startMusic() {
        if (!this.musicEnabled || !this.context || this.isPlaying) return;

        try {
            // Crear osciladores para música ambiental
            this.musicGain = this.context.createGain();
            this.musicGain.connect(this.context.destination);
            this.musicGain.gain.value = this.musicVolume;

            // Crear un tono base suave
            const oscillator1 = this.context.createOscillator();
            oscillator1.frequency.value = 220; // La
            oscillator1.type = 'sine';
            oscillator1.connect(this.musicGain);
            oscillator1.start();

            // Crear un tono armónico
            const oscillator2 = this.context.createOscillator();
            oscillator2.frequency.value = 330; // Mi
            oscillator2.type = 'sine';
            oscillator2.connect(this.musicGain);
            oscillator2.start();

            // Crear LFO para variación
            const lfo = this.context.createOscillator();
            const lfoGain = this.context.createGain();
            lfo.frequency.value = 0.5; // Variación lenta
            lfoGain.gain.value = 5;
            lfo.connect(lfoGain);
            lfoGain.connect(oscillator1.frequency);
            lfo.start();

            this.musicSource = { oscillator1, oscillator2, lfo };
            this.isPlaying = true;

            console.log('🎵 Música iniciada');
        } catch (e) {
            console.warn('⚠️ Error iniciando música:', e);
        }
    }

    /**
     * Detiene la música de fondo
     */
    stopMusic() {
        if (!this.musicSource || !this.isPlaying) return;

        try {
            if (this.musicGain) {
                // Fade out
                this.musicGain.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.context.currentTime + 0.5
                );
            }

            setTimeout(() => {
                if (this.musicSource) {
                    this.musicSource.oscillator1.stop();
                    this.musicSource.oscillator2.stop();
                    this.musicSource.lfo.stop();
                    this.musicSource = null;
                }
                this.isPlaying = false;
                console.log('🎵 Música detenida');
            }, 500);
        } catch (e) {
            console.warn('⚠️ Error deteniendo música:', e);
        }
    }

    /**
     * Alterna el estado de la música
     * @returns {boolean} Nuevo estado de la música
     */
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;

        if (this.musicEnabled) {
            this.startMusic();
        } else {
            this.stopMusic();
        }

        this.saveSettings();
        console.log('🎵 Música:', this.musicEnabled ? 'activada' : 'desactivada');
        return this.musicEnabled;
    }

    /**
     * Alterna el estado de los efectos de sonido
     * @returns {boolean} Nuevo estado de los efectos
     */
    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;
        this.saveSettings();
        console.log('🔊 Efectos:', this.sfxEnabled ? 'activados' : 'desactivados');
        return this.sfxEnabled;
    }

    /**
     * Establece el volumen de la música
     * @param {number} volume - Volumen (0-1)
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.musicGain) {
            this.musicGain.gain.value = this.musicVolume;
        }
        this.saveSettings();
    }

    /**
     * Establece el volumen de los efectos
     * @param {number} volume - Volumen (0-1)
     */
    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }

    /**
     * Obtiene el estado actual del audio
     * @returns {Object} Estado del audio
     */
    getState() {
        return {
            musicEnabled: this.musicEnabled,
            sfxEnabled: this.sfxEnabled,
            musicVolume: this.musicVolume,
            sfxVolume: this.sfxVolume,
            isPlaying: this.isPlaying,
            contextState: this.context?.state
        };
    }

    /**
     * Resume el contexto de audio si está suspendido
     * (necesario en algunos navegadores al hacer clic)
     */
    async resumeContext() {
        if (this.context && this.context.state === 'suspended') {
            try {
                await this.context.resume();
                console.log('🎵 Audio Context resumido');
            } catch (e) {
                console.warn('⚠️ Error resumiendo Audio Context:', e);
            }
        }
    }
}

// Instancia singleton del AudioManager
let audioManagerInstance = null;

/**
 * Obtiene la instancia del AudioManager (singleton)
 * @returns {AudioManager} Instancia del audio manager
 */
export function getAudioManager() {
    if (!audioManagerInstance) {
        audioManagerInstance = new AudioManager();
    }
    return audioManagerInstance;
}

/**
 * Inicializa el audio manager y lo retorna
 * @returns {AudioManager} Instancia del audio manager
 */
export function initAudio() {
    const manager = getAudioManager();

    // Resumir contexto al hacer clic en cualquier parte
    document.addEventListener('click', () => {
        manager.resumeContext();
    }, { once: true });

    console.log('🎵 Sistema de audio inicializado');
    return manager;
}
