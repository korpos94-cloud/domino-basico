/**
 * Sistema de audio para el juego de dominó
 * Gestiona música de fondo y efectos de sonido usando Web Audio API
 * @module Audio
 */
import { CASCABELES_PETRU_MP3 } from './tonos-audio.js';

/**
 * Clase para gestionar el audio del juego
 */
export class AudioManager {
    constructor() {
        this.context = null;
        this.musicEnabled = false; // apagada por defecto (0.30.7)
        this.sfxEnabled = true;
        this.musicVolume = 0.5;
        this.sfxVolume = 0.7;
        this.musicSource = null;
        this.musicGain = null;
        this.isPlaying = false;
        this.musicTheme = 'clasico';
        this.musicAmbience = 'auto'; // auto = sigue al tema visual
        this.tileTone = 'auto'; // auto = cascabeles de Petru en Navidad, clásico fuera
        this.drawTone = 'auto'; // auto = sonido de robo según el tema (0.30.9)
        this._petruBellsBuffer = null;
        this._petruBellsLoading = null;
        this._fileMusicBuffers = {}; // bucles de Petru por tema
        this._fileMusicLoading = {};
        this._fileMusicSource = null;
        this._fileMusicGain = null;
        this._fileMusicFactor = 0;
        this._riffBuffers = null; // solos y riffs de Petru (0.35.0)
        this._riffLoading = null;
        this._riffDadoTurno = 0;
        this._hohohoBuffer = null; // «ho ho ho» de Navidad (0.42.0)
        this._hohohoLoading = null;
        this._riffBarajadoTurno = 0;
        this._cochesBuffers = null; // bocina/barajado coches (0.43.0)
        this._cochesLoading = null;
        this._musicToken = 0;
        this.musicTimer = null;
        this.musicStep = 0;
        this.musicNextTime = 0;

        this.initAudioContext();
        // Sin guardado propio (0.40.0): los ajustes de sonido
        // viven solo en domino_settings_v1 (ajustes.js) y llegan
        // aquí ya aplicados desde menu.js (applySound/applyMusic).
        // La clave vieja domino_audio_settings se migra allí una
        // sola vez y ya no se lee ni se escribe en audio.js.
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

    /** Tema visual actual, para adaptar los sonidos (0.30.11). */
    currentTheme() {
        const tema = typeof document !== 'undefined'
            ? document.documentElement.dataset.theme : 'clasico';
        return ['clasico','madera','oscuro','navidad','zoo', 'rock90', 'coches'].includes(tema)
            ? tema : 'clasico';
    }

    /**
     * Paleta sonora de cada tema (0.30.11, petición de Petru:
     * mejorar y adaptar por temas TODOS los sonidos). La misma
     * melodía suena en la «voz» del tema: Clásico cálida y
     * redonda, Madera grave con golpecito de madera, Oscuro
     * tenue y espaciada, Navidad brillante con cascabel.
     */
    sfxPalette() {
        return {
            clasico: { base: 523, type: 'triangle', level: 0.10, decay: 1, knock: 900, bell: 0 },
            madera:  { base: 392, type: 'triangle', level: 0.11, decay: 1.1, knock: 620, bell: 0 },
            oscuro:  { base: 440, type: 'sine',     level: 0.08, decay: 1.7, knock: 0,   bell: 0 },
            navidad: { base: 659, type: 'sine',     level: 0.09, decay: 1.15, knock: 0,  bell: 1 },
            zoo:     { base: 440, type: 'triangle', level: 0.10, decay: 1.05, knock: 520, bell: 0 },
            rock90:  { base: 329.63, type: 'triangle', level: 0.10, decay: 0.9, knock: 1400, bell: 0 },
            coches:  { base: 392, type: 'triangle', level: 0.10, decay: 1.0, knock: 760, bell: 0 }
        }[this.currentTheme()];
    }

    /** Una nota suave de efecto, con paneo opcional. */
    softNote(semitones, delay, duration, levelMul = 1, pan = 0) {
        const ctx = this.context;
        const pal = this.sfxPalette();
        const t0 = ctx.currentTime + 0.01 + delay;
        const dur = duration * pal.decay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = pal.type;
        osc.frequency.value = pal.base * Math.pow(2, semitones / 12);
        const nivel = this.sfxVolume * pal.level * levelMul;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(Math.max(nivel, 0.0002), t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        let destino = ctx.destination;
        if (pan && ctx.createStereoPanner) {
            const panner = ctx.createStereoPanner();
            panner.pan.value = pan;
            panner.connect(ctx.destination);
            destino = panner;
        }
        osc.connect(gain).connect(destino);
        osc.start(t0);
        osc.stop(t0 + dur + 0.05);
    }

    /** Golpecito de madera / roce suave, según el tema. */
    softKnock(delay = 0, levelMul = 1) {
        const pal = this.sfxPalette();
        if (!pal.knock) return;
        try {
            const ctx = this.context;
            if (!this._noiseBuffer) {
                const len = ctx.sampleRate;
                this._noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
                const data = this._noiseBuffer.getChannelData(0);
                for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            }
            const t0 = ctx.currentTime + 0.01 + delay;
            const src = ctx.createBufferSource();
            src.buffer = this._noiseBuffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = pal.knock;
            filter.Q.value = 1.3;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(this.sfxVolume * 0.10 * levelMul, t0);
            gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.05);
            src.connect(filter).connect(gain).connect(ctx.destination);
            src.start(t0, Math.random() * 0.5, 0.07);
        } catch (e) { /* silencio */ }
    }

    /** Cascabelito navideño de adorno, muy flojo. */
    softBell(delay = 0) {
        if (!this.sfxPalette().bell) return;
        const ctx = this.context;
        [6593, 8800].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const at = ctx.currentTime + 0.01 + delay + i * 0.04;
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(this.sfxVolume * 0.016, at);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
            osc.connect(gain).connect(ctx.destination);
            osc.start(at);
            osc.stop(at + 0.12);
        });
    }

    /**
     * Mapa de sonidos de la interfaz (0.30.11). Cada acción
     * tiene su melodía corta y reconocible, en la voz del
     * tema: seleccionar ficha, poder ponerla en ambos lados
     * (una nota a cada oído y otra en el centro), pasar,
     * pista, deshacer, volver al menú, abrir y cerrar
     * paneles, preguntar antes de rendirse o reiniciar,
     * confirmar, cancelar, empezar, tu turno, victoria,
     * derrota, cierre, dado y trineo. Todo suave, sin ondas
     * cuadradas ni de sierra, y respetando sonido sí/no y
     * el volumen de efectos.
     */
    playThemedSFX(name) {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            // [semitonos, espera, duración, fuerza, paneo]
            const MAPA = {
                click:       [[12, 0, 0.07, 0.5]],
                button:      [[12, 0, 0.07, 0.5]],
                tick:        [[9, 0, 0.06, 0.4]],
                toggle:      [[9, 0, 0.08, 0.5], [12, 0.06, 0.09, 0.45]],
                select:      [[7, 0, 0.09, 0.7], [12, 0.05, 0.11, 0.6]],
                selectBoth:  [[7, 0, 0.10, 0.75, -0.6], [7, 0.10, 0.10, 0.75, 0.6], [12, 0.20, 0.14, 0.6, 0]],
                deselect:    [[12, 0, 0.08, 0.5], [7, 0.06, 0.11, 0.45]],
                pass:        [[4, 0, 0.14, 0.6], [0, 0.11, 0.20, 0.55]],
                hint:        [[12, 0, 0.12, 0.55], [16, 0.07, 0.12, 0.55], [19, 0.14, 0.20, 0.6]],
                hintNone:    [[0, 0, 0.13, 0.55], [-2, 0.10, 0.16, 0.5]],
                invalid:     [[0, 0, 0.12, 0.6], [-2, 0.09, 0.15, 0.5]],
                undo:        [[12, 0, 0.10, 0.55], [7, 0.07, 0.10, 0.5], [4, 0.14, 0.15, 0.5]],
                menu:        [[7, 0, 0.12, 0.6], [4, 0.09, 0.12, 0.55], [0, 0.18, 0.24, 0.65]],
                panelOpen:   [[7, 0, 0.08, 0.5], [12, 0.06, 0.11, 0.5]],
                panelClose:  [[12, 0, 0.08, 0.45], [7, 0.06, 0.11, 0.45]],
                ask:         [[0, 0, 0.15, 0.6], [3, 0.12, 0.18, 0.55]],
                confirm:     [[7, 0, 0.10, 0.6], [12, 0.08, 0.17, 0.65]],
                confirmDanger: [[0, 0, 0.16, 0.65], [-4, 0.13, 0.26, 0.6]],
                cancel:      [[7, 0, 0.09, 0.45], [4, 0.07, 0.13, 0.45]],
                start:       [[0, 0, 0.12, 0.55], [7, 0.09, 0.12, 0.55], [12, 0.18, 0.22, 0.6]],
                turn:        [[7, 0, 0.10, 0.55], [12, 0.09, 0.17, 0.6]],
                soundOn:     [[12, 0, 0.10, 0.55], [19, 0.08, 0.15, 0.5]],
                unlock:      [[0, 0, 0.12, 0.55], [7, 0.09, 0.12, 0.55], [12, 0.18, 0.14, 0.6], [19, 0.27, 0.24, 0.6]],
                win:         [[0, 0, 0.16, 0.6], [4, 0.11, 0.16, 0.6], [7, 0.22, 0.16, 0.6], [12, 0.33, 0.34, 0.7]],
                lose:        [[7, 0, 0.18, 0.55], [3, 0.15, 0.18, 0.55], [0, 0.30, 0.22, 0.55], [-5, 0.47, 0.34, 0.5]],
                blocked:     [[0, 0, 0.20, 0.65], [0, 0.20, 0.30, 0.6]]
            };
            if (name === 'dice') {
                this.softKnock(0, 1.2);
                this.softKnock(0.09, 1);
                this.softKnock(0.19, 0.8);
                this.softNote(12, 0.24, 0.12, 0.5);
                return;
            }
            if (name === 'elefantes') {
                this.playElephants();
                return;
            }
            if (name === 'mantenimiento') {
                this.playMaintenance();
                return;
            }
            if (name === 'riff') {
                this.playRockRiff();
                return;
            }
            if (name === 'hohoho') {
                this.playHoHoHo();
                return;
            }
            if (name === 'bocina') {
                this.playCochesBocina();
                return;
            }
            // Coches clásicos: seleccionar suena a intermitente
            // (tic-tac del archivo CC0) en vez de las notas.
            if ((name === 'select' || name === 'selectBoth') &&
                this.currentTheme() === 'coches') {
                this.playCochesIntermitente();
                this.softKnock(0, 0.7);
                return;
            }
            if (name === 'sleigh') {
                this.playSleighBells();
                this.softNote(12, 0.05, 0.16, 0.45);
                this.softNote(19, 0.16, 0.22, 0.45);
                return;
            }
            const notas = MAPA[name];
            if (!notas) return;
            notas.forEach(([semi, espera, dur, fuerza, paneo]) =>
                this.softNote(semi, espera, dur, fuerza, paneo || 0));
            // Adornos por tema: madera golpea flojito al
            // seleccionar, confirmar y volver al menú; Navidad
            // pone un cascabelito en los momentos alegres.
            if (['select','selectBoth','confirm','menu','blocked'].includes(name)) {
                this.softKnock(0, name === 'blocked' ? 1.4 : 0.8);
            }
            if (['selectBoth','hint','start','unlock','win','turn'].includes(name)) {
                this.softBell(notas[notas.length - 1][1]);
            }
        } catch (e) { /* silencio */ }
    }

    /**
     * Elefantes del tema Zoo (0.32.0): trompetazo suave
     * sintetizado —sube y baja con vibrato, sin estridencia—
     * sobre pasos graves y polvo (ruido filtrado muy flojo).
     */
    playElephants() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            const ctx = this.context;
            if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {});
            const t0 = ctx.currentTime + 0.01;
            const vol = this.sfxVolume;
            // Pasos: golpes graves espaciados, como patas grandes.
            [0, 0.42, 0.84, 1.26, 1.68].forEach((espera, i) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(72, t0 + espera);
                osc.frequency.exponentialRampToValueAtTime(46, t0 + espera + 0.22);
                g.gain.setValueAtTime(0.0001, t0 + espera);
                g.gain.exponentialRampToValueAtTime(vol * (0.16 - i * 0.014), t0 + espera + 0.03);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + espera + 0.3);
                osc.connect(g).connect(ctx.destination);
                osc.start(t0 + espera);
                osc.stop(t0 + espera + 0.34);
            });
            // Trompetazo: dos voces con vibrato que suben y caen.
            [[392, 0.1, 0.075], [523, 0.16, 0.05]].forEach(([base, espera, nivel]) => {
                const osc = ctx.createOscillator();
                const vib = ctx.createOscillator();
                const vibGain = ctx.createGain();
                const filtro = ctx.createBiquadFilter();
                const g = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(base * 0.82, t0 + espera);
                osc.frequency.exponentialRampToValueAtTime(base * 1.18, t0 + espera + 0.34);
                osc.frequency.exponentialRampToValueAtTime(base * 0.9, t0 + espera + 0.85);
                vib.type = 'sine';
                vib.frequency.value = 11;
                vibGain.gain.value = base * 0.035;
                vib.connect(vibGain).connect(osc.frequency);
                filtro.type = 'lowpass';
                filtro.frequency.value = 1500;
                g.gain.setValueAtTime(0.0001, t0 + espera);
                g.gain.exponentialRampToValueAtTime(vol * nivel, t0 + espera + 0.12);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + espera + 0.95);
                osc.connect(filtro).connect(g).connect(ctx.destination);
                osc.start(t0 + espera);
                vib.start(t0 + espera);
                osc.stop(t0 + espera + 1.0);
                vib.stop(t0 + espera + 1.0);
            });
            // Polvo: soplido flojo de ruido filtrado.
            if (!this._noiseBuffer) {
                const len = ctx.sampleRate;
                this._noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
                const data = this._noiseBuffer.getChannelData(0);
                for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            }
            const src = ctx.createBufferSource();
            src.buffer = this._noiseBuffer;
            const filtroPolvo = ctx.createBiquadFilter();
            filtroPolvo.type = 'bandpass';
            filtroPolvo.Q.value = 0.7;
            filtroPolvo.frequency.setValueAtTime(500, t0);
            filtroPolvo.frequency.exponentialRampToValueAtTime(1100, t0 + 1.4);
            const gPolvo = ctx.createGain();
            gPolvo.gain.setValueAtTime(0.0001, t0);
            gPolvo.gain.exponentialRampToValueAtTime(vol * 0.035, t0 + 0.5);
            gPolvo.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);
            src.connect(filtroPolvo).connect(gPolvo).connect(ctx.destination);
            src.start(t0, Math.random() * 0.5, 2.2);
        } catch (e) { /* silencio */ }
    }

    /**
     * Mantenimiento del zoo: silbato breve de dos notas y
     * golpecitos de herramientas al enderezar los botones.
     */
    playMaintenance() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            const ctx = this.context;
            if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {});
            const t0 = ctx.currentTime + 0.01;
            [1568, 2093].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                const at = t0 + i * 0.16;
                g.gain.setValueAtTime(0.0001, at);
                g.gain.exponentialRampToValueAtTime(this.sfxVolume * 0.045, at + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
                osc.connect(g).connect(ctx.destination);
                osc.start(at);
                osc.stop(at + 0.17);
            });
            this.softKnock(0.42, 1.1);
            this.softKnock(0.68, 0.9);
            this.softKnock(0.94, 1.2);
            this.softNote(12, 1.15, 0.16, 0.5);
        } catch (e) { /* silencio */ }
    }

    /**
     * Reproduce un efecto de sonido específico. Colocar y
     * robar tienen su propio sistema elegible en Ajustes;
     * el resto sale del mapa temático de arriba.
     */
    playSFX(name) {
        if (!this.sfxEnabled || !this.context) return;
        if (name === 'place') { this.playTileTone(); return; }
        if (name === 'draw') { this.playDrawSound(); return; }
        this.playThemedSFX(name);
    }

    /**
     * Tono al colocar ficha elegido en Ajustes > Sonido
     * (0.30.8). Automático: los cascabeles de Petru en el
     * tema Navidad y el tono clásico en los demás. También
     * se puede fijar cualquiera en todos los temas.
     */
    playTileTone() {
        if (!this.sfxEnabled || !this.context) return;
        const temaFicha = typeof document !== 'undefined'
            ? document.documentElement.dataset.theme : 'clasico';
        const tono = this.tileTone === 'auto'
            ? (temaFicha === 'navidad' ? 'petru'
                : temaFicha === 'zoo' ? 'madera' : temaFicha === 'rock90' ? 'rock'
                : temaFicha === 'coches' ? 'freno' : 'clasico')
            : this.tileTone;
        if (tono === 'freno') this.playCochesFreno();
        else if (tono === 'rock') this.playRockChug();
        else if (tono === 'petru') this.playPetruBells();
        else if (tono === 'sintetizados') this.playSleighBells();
        else if (tono === 'madera') this.playWoodenClack();
        else {
            // Clásico pulido (0.30.11): golpecito cálido de
            // ficha sobre la mesa, sin la onda cuadrada áspera
            // de antes, en la voz del tema si no es Navidad.
            this.softKnock(0, 1.3);
            this.softNote(0, 0, 0.10, 0.8);
            this.softNote(-5, 0.045, 0.09, 0.55);
        }
    }

    /** Escucha previa al cambiar el tono en Ajustes. */
    previewTileTone() {
        this.resumeContext?.();
        this.playTileTone();
    }

    /**
     * Sonido al robar del pozo (0.30.9, petición de Petru:
     * el anterior, un tono de sierra a 400 Hz, era ruidoso
     * y feo). Ahora son sonidos suaves sintetizados, a
     * volumen bajo, elegibles en Ajustes > Sonido:
     * automático según el tema (cascabel flojito en Navidad,
     * deslizar suave en Clásico, madera en Madera y un
     * barrido grave y tenue en Oscuro) o cualquiera fijo.
     */
    playDrawSound() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            const ctx = this.context;
            if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {});
            const tema = typeof document !== 'undefined'
                ? document.documentElement.dataset.theme : 'clasico';
            const porTema = { navidad: 'cascabel', clasico: 'deslizar',
                              madera: 'madera', oscuro: 'noche', zoo: 'madera', rock90: 'pua', coches: 'deslizar' };
            const tipo = this.drawTone === 'auto'
                ? (porTema[tema] || 'deslizar') : this.drawTone;
            const t0 = ctx.currentTime + 0.01;
            const vol = this.sfxVolume;
            if (!this._noiseBuffer) {
                const len = ctx.sampleRate;
                this._noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
                const data = this._noiseBuffer.getChannelData(0);
                for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            }
            // Deslizamiento de la ficha sobre la mesa: ruido
            // filtrado que sube y baja, muy flojo.
            const deslizar = (freqIni, freqFin, dur, nivel, q) => {
                const src = ctx.createBufferSource();
                src.buffer = this._noiseBuffer;
                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.Q.value = q;
                filter.frequency.setValueAtTime(freqIni, t0);
                filter.frequency.exponentialRampToValueAtTime(freqFin, t0 + dur);
                const g = ctx.createGain();
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(vol * nivel, t0 + dur * 0.35);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
                src.connect(filter).connect(g).connect(ctx.destination);
                src.start(t0, Math.random() * 0.5, dur + 0.05);
            };
            if (tipo === 'cascabel') {
                deslizar(2400, 3400, 0.16, 0.035, 2.2);
                [6593, 8800].forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.value = freq;
                    const at = t0 + 0.05 + i * 0.045;
                    g.gain.setValueAtTime(vol * 0.018, at);
                    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
                    osc.connect(g).connect(ctx.destination);
                    osc.start(at);
                    osc.stop(at + 0.1);
                });
            } else if (tipo === 'madera') {
                deslizar(700, 1100, 0.18, 0.05, 1.6);
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(260, t0 + 0.1);
                osc.frequency.exponentialRampToValueAtTime(170, t0 + 0.2);
                g.gain.setValueAtTime(0.0001, t0 + 0.1);
                g.gain.exponentialRampToValueAtTime(vol * 0.07, t0 + 0.13);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
                osc.connect(g).connect(ctx.destination);
                osc.start(t0 + 0.1);
                osc.stop(t0 + 0.24);
            } else if (tipo === 'noche') {
                deslizar(500, 900, 0.22, 0.03, 2.6);
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(330, t0);
                osc.frequency.exponentialRampToValueAtTime(440, t0 + 0.2);
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(vol * 0.045, t0 + 0.08);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
                osc.connect(g).connect(ctx.destination);
                osc.start(t0);
                osc.stop(t0 + 0.26);
            } else if (tipo === 'pua') {
                // Roce de púa sobre la cuerda al robar.
                deslizar(2600, 1500, 0.14, 0.04, 3.2);
                deslizar(900, 1600, 0.18, 0.035, 1.8);
            } else {
                deslizar(900, 1600, 0.18, 0.045, 1.8);
            }
        } catch (e) { /* silencio */ }
    }

    /** Escucha previa al cambiar el sonido de robo. */
    previewDrawSound() {
        this.resumeContext?.();
        this.playDrawSound();
    }

    /** Fija el sonido de robo elegido (lo guarda ajustes.js). */
    setDrawTone(tone) {
        if (['auto','deslizar','madera','cascabel','noche', 'pua'].includes(tone)) {
            this.drawTone = tone;
        }
    }

    /**
     * Cascabeles de Petru: su audio de ElevenLabs incrustado
     * como texto en tonos-audio.js. Se decodifica una sola
     * vez; si algo falla, caen los sintetizados para que
     * colocar ficha nunca se quede sin sonido.
     */
    async playPetruBells() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                await this.context.resume();
            }
            if (!this._petruBellsBuffer) {
                if (!this._petruBellsLoading) {
                    const bin = atob(CASCABELES_PETRU_MP3.split(',')[1]);
                    const bytes = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) {
                        bytes[i] = bin.charCodeAt(i);
                    }
                    this._petruBellsLoading =
                        this.context.decodeAudioData(bytes.buffer);
                }
                this._petruBellsBuffer = await this._petruBellsLoading;
            }
            const src = this.context.createBufferSource();
            const gain = this.context.createGain();
            src.buffer = this._petruBellsBuffer;
            gain.gain.value = Math.min(0.85, this.sfxVolume);
            src.connect(gain).connect(this.context.destination);
            src.start();
        } catch (e) {
            this._petruBellsLoading = null;
            this.playSleighBells();
        }
    }

    /**
     * Tono nuevo «Madera suave» (0.30.8): golpecito cálido
     * de ficha de madera sobre la mesa, sintetizado con
     * ruido filtrado y un cuerpo grave corto, sin archivos.
     * Runway pedía plan de pago para generar el efecto, así
     * que de momento nace por código y se podrá sustituir.
     */
    playWoodenClack() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            const ctx = this.context;
            if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {});
            const t0 = ctx.currentTime + 0.01;
            if (!this._noiseBuffer) {
                const len = ctx.sampleRate;
                this._noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
                const data = this._noiseBuffer.getChannelData(0);
                for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
            }
            const src = ctx.createBufferSource();
            src.buffer = this._noiseBuffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1150;
            filter.Q.value = 1.4;
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(this.sfxVolume * 0.28, t0);
            ng.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.055);
            src.connect(filter).connect(ng).connect(ctx.destination);
            src.start(t0, Math.random() * 0.5, 0.07);
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(310, t0);
            osc.frequency.exponentialRampToValueAtTime(185, t0 + 0.09);
            const og = ctx.createGain();
            og.gain.setValueAtTime(this.sfxVolume * 0.22, t0);
            og.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.11);
            osc.connect(og).connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.12);
        } catch (e) { /* silencio */ }
    }

    /** Fija el tono de ficha elegido (lo guarda ajustes.js). */
    setTileTone(tone) {
        if (['auto','clasico','petru','sintetizados','madera', 'rock'].includes(tone)) {
            this.tileTone = tone;
        }
    }

    /** Ambiente que suena: el fijado o, en automático, el tema. */
    effectiveMusicTheme() {
        return this.musicAmbience === 'auto'
            ? this.musicTheme
            : this.musicAmbience;
    }

    /** Fija el ambiente musical; si suena, cambia al momento. */
    setMusicAmbience(ambience) {
        if (!['auto','navidad','clasico','madera','oscuro','zoo', 'rock90', 'coches'].includes(ambience)) return;
        if (ambience === this.musicAmbience) return;
        this.musicAmbience = ambience;
        if (this.isPlaying) {
            this.stopMusic();
            this.startMusic(this.musicTheme);
        }
    }

    /**
     * Acorde de potencia de guitarra sintetizado (0.33.0):
     * dos o tres notas con un poco de saturación suave
     * (WaveShaper) y filtro grave, a volumen bajo. Es la voz
     * del tema Rock de los 90 sin archivos de audio.
     */
    playPowerChord(freqs, delay, duration, level, cutoff) {
        const ctx = this.context;
        const t0 = ctx.currentTime + 0.01 + delay;
        const shaper = ctx.createWaveShaper();
        const curva = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
            const x = (i / 128) - 1;
            curva[i] = Math.tanh(2.2 * x);
        }
        shaper.curve = curva;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = cutoff;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(
            Math.max(this.sfxVolume * level, 0.0002), t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
        shaper.connect(filter).connect(gain).connect(ctx.destination);
        freqs.forEach((freq) => {
            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;
            osc.connect(shaper);
            osc.start(t0);
            osc.stop(t0 + duration + 0.05);
        });
    }

    /**
     * Carga los riffs de guitarra de Petru (0.35.0, sus dos
     * pistas «Three Riffs, One Loop» de Suno recortadas en
     * riffs-audio.js) solo la primera vez que suenan, para no
     * pesar en los demás temas. Devuelve { dado, barajado }
     * con los buffers ya decodificados.
     */
    loadRiffs() {
        if (!this._riffLoading) {
            this._riffLoading = (async () => {
                const { RIFFS_DADO, RIFFS_BARAJADO } =
                    await import('./riffs-audio.js');
                const decodificar = async (dataUri) => {
                    const bin = atob(dataUri.split(',')[1]);
                    const bytes = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) {
                        bytes[i] = bin.charCodeAt(i);
                    }
                    return this.context.decodeAudioData(bytes.buffer);
                };
                const [dado, barajado] = await Promise.all([
                    Promise.all(RIFFS_DADO.map(decodificar)),
                    Promise.all(RIFFS_BARAJADO.map(decodificar))
                ]);
                this._riffBuffers = { dado, barajado };
                return this._riffBuffers;
            })().catch((e) => {
                this._riffLoading = null;
                throw e;
            });
        }
        return this._riffLoading;
    }

    /** Toca un buffer de riff con su ganancia; devuelve cómo pararlo. */
    playRiffBuffer(buffer, nivel) {
        const src = this.context.createBufferSource();
        src.buffer = buffer;
        const gain = this.context.createGain();
        gain.gain.value = Math.max(nivel, 0.0002);
        src.connect(gain).connect(this.context.destination);
        src.start();
        let parado = false;
        return () => {
            if (parado) return;
            parado = true;
            try {
                gain.gain.setTargetAtTime(0, this.context.currentTime, 0.02);
                setTimeout(() => { try { src.stop(); } catch {} }, 90);
            } catch {}
        };
    }

    /**
     * Solo de guitarra eléctrica al pulsar el dado en el tema
     * Rock (0.35.0, petición de Petru): uno de sus tres riffs
     * de 4 segundos, rotando en cada concierto, sobre la
     * música de fondo si está sonando. Respeta sonido sí/no y
     * el volumen de efectos. Si el audio no pudiera cargarse,
     * cae al riff sintetizado de antes.
     */
    playRockRiff() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            const turno = this._riffDadoTurno++;
            this.loadRiffs().then(({ dado }) => {
                if (!this.sfxEnabled) return;
                this.playRiffBuffer(
                    dado[turno % dado.length], 0.5 * this.sfxVolume);
            }).catch(() => this.playRockRiffSintetizado());
        } catch (e) { /* silencio */ }
    }

    /**
     * «Ho ho ho» clásico con cascabeles al cruzar Papá Noel
     * en el tema Navidad (0.42.0, elegido por Petru entre
     * tres candidatos CC0 de Freesound; Cloud-10, id 536245,
     * 4,32 s, en navidad-hohoho-audio.js). Suena sobre la
     * música de fondo, una vez por vuelo —lo pide
     * navidad-fondo.js solo al empezar el cruce, también con
     * «menos movimiento»— y respeta sonido sí/no y el
     * volumen de efectos. Si no pudiera cargarse, cae a los
     * cascabeles sintetizados de siempre.
     */
    playHoHoHo() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            if (!this._hohohoLoading) {
                this._hohohoLoading = (async () => {
                    const { HOHOHO_NAVIDAD_MP3 } =
                        await import('./navidad-hohoho-audio.js');
                    const bin = atob(HOHOHO_NAVIDAD_MP3.split(',')[1]);
                    const bytes = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) {
                        bytes[i] = bin.charCodeAt(i);
                    }
                    this._hohohoBuffer =
                        await this.context.decodeAudioData(bytes.buffer);
                    return this._hohohoBuffer;
                })().catch((e) => {
                    this._hohohoLoading = null;
                    throw e;
                });
            }
            this._hohohoLoading.then((buffer) => {
                if (!this.sfxEnabled) return;
                this.playRiffBuffer(buffer, 0.55 * this.sfxVolume);
            }).catch(() => {
                this.playSleighBells();
                this.softNote(12, 0.05, 0.16, 0.45);
                this.softNote(19, 0.16, 0.22, 0.45);
            });
        } catch (e) { /* silencio */ }
    }

    /**
     * Carga bocina, barajado e intermitente de Coches
     * clásicos (0.43.0, archivos CC0 de Freesound recortados
     * en coches-audio.js) solo la primera vez que suenan.
     */
    loadCoches() {
        if (!this._cochesLoading) {
            this._cochesLoading = (async () => {
                const mod = await import('./coches-audio.js');
                const decodificar = async (dataUri) => {
                    if (!dataUri) return null;
                    const bin = atob(dataUri.split(',')[1]);
                    const bytes = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) {
                        bytes[i] = bin.charCodeAt(i);
                    }
                    return this.context.decodeAudioData(bytes.buffer);
                };
                const [bocina, barajado, intermitente] = await Promise.all([
                    decodificar(mod.COCHES_BOCINA_MP3),
                    decodificar(mod.COCHES_BARAJADO_MP3),
                    decodificar(mod.COCHES_INTERMITENTE_MP3)
                ]);
                this._cochesBuffers = { bocina, barajado, intermitente };
                return this._cochesBuffers;
            })().catch((e) => {
                this._cochesLoading = null;
                throw e;
            });
        }
        return this._cochesLoading;
    }

    /** Bocina «ahooga» al cruzar el dos caballos (dado). */
    playCochesBocina() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            this.loadCoches().then(({ bocina }) => {
                if (!this.sfxEnabled || !bocina) return;
                // El archivo ya va normalizado (subido de nivel
                // en la biblioteca); ganancia alta pero sin tapar.
                this.playRiffBuffer(bocina, 0.85 * this.sfxVolume);
            }).catch(() => {
                this.softNote(0, 0, 0.22, 0.8);
                this.softNote(-4, 0.24, 0.3, 0.8);
            });
        } catch (e) { /* silencio */ }
    }

    /** Tic-tac de intermitente al seleccionar ficha. */
    playCochesIntermitente() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            this.loadCoches().then(({ intermitente }) => {
                if (!this.sfxEnabled || !intermitente) return;
                this.playRiffBuffer(intermitente, 0.7 * this.sfxVolume);
            }).catch(() => {
                this.softKnock(0, 0.9);
                this.softKnock(0.18, 0.9);
            });
        } catch (e) { /* silencio */ }
    }

    /**
     * Colocar ficha en Coches clásicos: carraca breve de
     * freno de mano sintetizada (tres clics) con golpecito,
     * corta para no cambiar el ritmo de la partida.
     */
    playCochesFreno() {
        if (!this.sfxEnabled || !this.context) return;
        this.softKnock(0, 1.1);
        this.softKnock(0.055, 0.9);
        this.softKnock(0.11, 0.75);
        this.softNote(-5, 0.02, 0.09, 0.5);
    }

    /**
     * Riff corto sintetizado de respaldo: tres golpes en Mi,
     * uno en Sol y uno en La. Solo suena si los riffs de
     * Petru no pudieran cargarse.
     */
    playRockRiffSintetizado() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            const mi = [82.41, 123.47, 164.81];
            const sol = [98.0, 146.83, 196.0];
            const la = [110.0, 164.81, 220.0];
            this.playPowerChord(mi, 0, 0.15, 0.055, 1900);
            this.playPowerChord(mi, 0.17, 0.15, 0.055, 1900);
            this.playPowerChord(mi, 0.34, 0.15, 0.06, 2000);
            this.playPowerChord(sol, 0.51, 0.18, 0.06, 2000);
            this.playPowerChord(la, 0.70, 0.34, 0.065, 2100);
        } catch (e) { /* silencio */ }
    }

    /**
     * Golpe corto y apagado al colocar ficha en el tema Rock
     * (tono automático): un acorde de potencia muy breve y
     * flojo, para no cambiar el ritmo de la partida.
     */
    playRockChug() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            this.playPowerChord([82.41, 123.47], 0, 0.10, 0.04, 950);
            this.softKnock(0, 0.9);
        } catch (e) { /* silencio */ }
    }

    /**
     * Cascabeles navideños al colocar ficha (0.30.7, idea de
     * la novia de Petru): tres golpecitos metálicos muy cortos
     * sintetizados con parciales agudos de caída rápida, sin
     * archivos. Duran en total unos 0,15 segundos, como el
     * sonido normal de colocar, para no cambiar el ritmo de
     * la partida, y a volumen suave. Respeta el ajuste de
     * efectos porque solo se llama desde playSFX.
     */
    playSleighBells() {
        if (!this.sfxEnabled || !this.context) return;
        try {
            const ctx = this.context;
            if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {});
            const t0 = ctx.currentTime + 0.01;
            // Parciales inarmónicos típicos de un cascabel
            // pequeño, con su peso relativo.
            const parciales = [
                [5233, 0.5], [6985, 0.35], [8372, 0.25], [10465, 0.15]
            ];
            // Tres sacudidas seguidas, cada una más floja.
            [0, 0.04, 0.08].forEach((desfase, golpe) => {
                const inicio = t0 + desfase;
                const fuerza = this.sfxVolume * 0.10 * (1 - golpe * 0.25);
                parciales.forEach(([freq, peso]) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    // Ligera variación para que no suene a
                    // campana perfecta de laboratorio.
                    osc.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.01);
                    gain.gain.setValueAtTime(fuerza * peso, inicio);
                    gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.07);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(inicio);
                    osc.stop(inicio + 0.08);
                });
            });
        } catch (e) {
            console.warn('⚠️ Error reproduciendo cascabeles:', e);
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
        // Tema Rock (0.35.0, petición de Petru): el barajado
        // suena a riff de guitarra de sus pistas, uno de tres
        // rotando, en vez de choques de fichas. Dura lo que la
        // animación (1,65 s) y se puede parar igual al saltarla.
        // Tema Coches clásicos (0.43.0): el barajado suena
        // a palanca de cambios/llaves (archivo CC0 o síntesis
        // de la biblioteca) en vez de choques de fichas.
        if (this.currentTheme() === 'coches') {
            let parar = null;
            let cancelado = false;
            try {
                if (this.context.state === 'suspended') {
                    this.context.resume()?.catch?.(() => {});
                }
                this.loadCoches().then(({ barajado }) => {
                    if (cancelado || !this.sfxEnabled || !barajado) return;
                    parar = this.playRiffBuffer(barajado, 0.55 * this.sfxVolume);
                }).catch(() => {});
            } catch (e) { /* silencio */ }
            return () => {
                cancelado = true;
                if (parar) parar();
            };
        }
        if (this.currentTheme() === 'rock90') {
            let parar = null;
            let cancelado = false;
            try {
                if (this.context.state === 'suspended') {
                    this.context.resume()?.catch?.(() => {});
                }
                const turno = this._riffBarajadoTurno++;
                this.loadRiffs().then(({ barajado }) => {
                    if (cancelado || !this.sfxEnabled) return;
                    parar = this.playRiffBuffer(
                        barajado[turno % barajado.length],
                        0.32 * this.sfxVolume);
                }).catch(() => {});
            } catch (e) { /* silencio */ }
            return () => {
                cancelado = true;
                if (parar) parar();
            };
        }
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
     * Ambientes musicales por tema (0.30.7, petición de
     * Petru): cada tema tiene su melodía suave sintetizada,
     * sin archivos. Notas en Hz (0 = silencio), un paso por
     * nota; el bajo acompaña cada cuatro pasos. Volumen muy
     * bajo para que acompañe sin tapar los efectos.
     */
    musicThemes() {
        return {
            // Navidad: villancico tranquilo en Do mayor con
            // aire de cajita de música y cascabel lejano.
            navidad: {
                step: 0.42, type: 'sine', level: 0.045,
                notes: [659, 784, 1047, 784, 880, 784, 659, 587,
                        523, 659, 784, 659, 587, 523, 0, 0,
                        659, 784, 1047, 1175, 1047, 880, 784, 659,
                        587, 659, 523, 0, 523, 0, 0, 0],
                bass: [131, 175, 196, 131]
            },
            // Clásico: ambiente cálido y sereno, como una
            // partida tranquila en la mesa de siempre.
            clasico: {
                step: 0.55, type: 'triangle', level: 0.04,
                notes: [392, 494, 587, 494, 440, 587, 659, 587,
                        494, 440, 392, 0, 330, 392, 440, 0],
                bass: [98, 147, 110, 98]
            },
            // Madera y marfil: tonos graves y redondos, aire
            // de guitarra suave en una habitación de madera.
            madera: {
                step: 0.62, type: 'triangle', level: 0.05,
                notes: [330, 392, 494, 392, 294, 370, 440, 370,
                        262, 330, 392, 330, 294, 0, 247, 0],
                bass: [82, 110, 98, 82]
            },
            // Zoo: marimba suave de sabana en pentatónica,
            // con pasos de elefante graves y espaciados.
            zoo: {
                step: 0.5, type: 'triangle', level: 0.045,
                notes: [523, 0, 587, 659, 0, 587, 523, 440,
                        523, 0, 659, 784, 0, 659, 587, 0],
                bass: [98, 0, 110, 87]
            },
            // Oscuro moderno: notas espaciadas en menor, muy
            // suaves, como una luz tenue de noche.
            oscuro: {
                step: 0.8, type: 'sine', level: 0.035,
                notes: [440, 0, 523, 0, 659, 0, 523, 0,
                        392, 0, 494, 0, 587, 0, 494, 0],
                bass: [110, 87, 98, 110]
            },
            // Coches clásicos: carretera tranquila años 50,
            // acordes I–vi–IV–V en Do, sin prisa.
            coches: {
                step: 0.46, type: 'triangle', level: 0.042,
                notes: [523, 659, 784, 659, 440, 523, 659, 523,
                        349, 440, 523, 440, 392, 494, 587, 494,
                        523, 659, 784, 880, 784, 659, 587, 523,
                        440, 392, 349, 392, 523, 0, 0, 0],
                bass: [131, 110, 87, 98]
            },
            // Rock de los 90: riff en Mi menor, tranquilo y
            // redondo, sin saturar: acompaña, no tapa.
            rock90: {
                step: 0.34, type: 'triangle', level: 0.042,
                notes: [330, 0, 330, 392, 440, 0, 392, 330,
                        294, 0, 294, 370, 392, 0, 0, 0,
                        330, 0, 330, 392, 494, 0, 440, 392,
                        370, 330, 294, 0, 247, 0, 0, 0],
                bass: [82, 98, 110, 82]
            }
        };
    }

    /** Una nota suave de la música, con entrada y salida dulces. */
    playMusicNote(freq, when, duration, type, level) {
        if (!freq) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(level, when + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(when);
        osc.stop(when + duration + 0.05);
        // Armónico tenue, como el brillo de una cajita.
        if (type === 'sine') {
            const arm = this.context.createOscillator();
            const armGain = this.context.createGain();
            arm.type = 'sine';
            arm.frequency.value = freq * 2;
            armGain.gain.setValueAtTime(0.0001, when);
            armGain.gain.exponentialRampToValueAtTime(level * 0.18, when + 0.03);
            armGain.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.7);
            arm.connect(armGain);
            armGain.connect(this.musicGain);
            arm.start(when);
            arm.stop(when + duration);
        }
    }

    /** Programa las notas que tocan en los próximos instantes. */
    scheduleMusic() {
        if (!this.isPlaying || !this.context) return;
        const theme = this.musicThemes()[this.effectiveMusicTheme()] ||
            this.musicThemes().clasico;
        while (this.musicNextTime < this.context.currentTime + 0.6) {
            const step = this.musicStep;
            const note = theme.notes[step % theme.notes.length];
            this.playMusicNote(note, this.musicNextTime,
                theme.step * 1.9, theme.type,
                theme.level * this.musicVolume * 2);
            if (step % 8 === 0) {
                const bass = theme.bass[(step / 8) % theme.bass.length];
                this.playMusicNote(bass, this.musicNextTime,
                    theme.step * 7, 'sine',
                    theme.level * 0.8 * this.musicVolume * 2);
            }
            this.musicStep += 1;
            this.musicNextTime += theme.step;
        }
    }

    /**
     * Inicia la música de fondo del tema indicado. Solo suena
     * si está activada en Ajustes y la pestaña se ve; al
     * ocultarse se pausa sola (ver applyMusic en menu.js y
     * el aviso de visibilidad de initAudio).
     */
    startMusic(theme) {
        if (theme) this.musicTheme = theme;
        if (!this.musicEnabled || !this.context || this.isPlaying) return;
        if (typeof document !== 'undefined' && document.hidden) return;
        try {
            if (this.context.state === 'suspended') {
                this.context.resume()?.catch?.(() => {});
            }
            this.musicGain = this.context.createGain();
            this.musicGain.gain.value = 1;
            this.musicGain.connect(this.context.destination);
            this.isPlaying = true;
            if (this.fileMusicThemes()[this.effectiveMusicTheme()]) {
                // Ambientes con tema de Petru (Rock 0.34.0, Zoo
                // 0.36.0, Navidad 0.37.0): suena su pista de
                // Suno en bucle, no la
                // melodía sintetizada, que queda de respaldo.
                this.startFileMusic(this.effectiveMusicTheme());
            } else {
                this.startSynthMusic();
            }
        } catch (e) {
            console.warn('⚠️ Error iniciando música:', e);
        }
    }

    /** Arranca el programador de notas sintetizadas. */
    startSynthMusic() {
        this.musicStep = 0;
        this.musicNextTime = this.context.currentTime + 0.08;
        this.scheduleMusic();
        this.musicTimer = setInterval(() => this.scheduleMusic(), 250);
    }

    /**
     * Ambientes con pista de Petru generada con Suno: Rock
     * (0.34.0, «Raw Energy Riff», bucle de 24 s), Zoo
     * (0.36.0, «Savanna Morning», bucle de 29,62 s) y
     * Navidad (0.37.0, «Cozy Fireside Motif», bucle de
     * 34,3 s). Cada
     * bucle va incrustado como texto en su archivo y se carga
     * solo la primera vez que suena ese ambiente, para no
     * pesar en los demás temas. El factor atenúa la pista
     * original, que suena fuerte, a volumen suave de fondo
     * ligado al ajuste de música. Si la carga o la
     * decodificación fallan, cae a la melodía sintetizada
     * para que el ambiente nunca se quede mudo.
     */
    /**
     * Pista de Coches clásicos de esta sesión: alterna entre
     * el bucle años 50-60 y el rock años 50, ambos CC0,
     * porque a Petru le gustaron las dos opciones.
     */
    cochesMusicTrack() {
        if (this._cochesMusicTrack) return this._cochesMusicTrack;
        let ultima = null;
        try {
            ultima = localStorage.getItem('domino_coches_musica_ultima');
        } catch (e) { /* sin memoria, empieza por el bucle */ }
        this._cochesMusicTrack =
            ultima === 'bucle' ? 'rock50' : 'bucle';
        try {
            localStorage.setItem('domino_coches_musica_ultima',
                this._cochesMusicTrack);
        } catch (e) { /* silencio */ }
        return this._cochesMusicTrack;
    }

    fileMusicThemes() {
        return {
            rock90: {
                // 0.39.0: Petru lo oyó en su móvil más alto
                // que los demás ambientes y tapando los
                // sonidos de la interfaz; se suaviza un poco
                // (0,44 -> 0,36) y además ahora hay
                // deslizadores de volumen en Ajustes.
                factor: 0.36,
                cargar: async () => {
                    const { ROCK_PETRU_MP3 } =
                        await import('./rock-audio.js');
                    return ROCK_PETRU_MP3;
                }
            },
            zoo: {
                factor: 0.5,
                cargar: async () => {
                    const { ZOO_PETRU_MP3 } =
                        await import('./zoo-audio.js');
                    return ZOO_PETRU_MP3;
                }
            },
            coches: {
                factor: 0.42,
                // Petru aprobó las dos pistas CC0: alternan
                // por sesión. La elección se hace una vez por
                // carga de página y se guarda cuál sonó para
                // que la próxima sesión suene la otra.
                clave: () => 'coches:' + this.cochesMusicTrack(),
                cargar: async () => {
                    const mod = await import('./coches-audio.js');
                    const pista = this.cochesMusicTrack() === 'rock50'
                        ? mod.COCHES_MUSICA_ROCK50_MP3
                        : mod.COCHES_MUSICA_MP3;
                    if (!pista) throw new Error('sin pista');
                    return pista;
                }
            },
            navidad: {
                factor: 0.45,
                cargar: async () => {
                    const { NAVIDAD_PETRU_MP3 } =
                        await import('./navidad-audio.js');
                    return NAVIDAD_PETRU_MP3;
                }
            }
        };
    }

    async startFileMusic(theme) {
        const config = this.fileMusicThemes()[theme];
        if (!config) { this.startSynthMusic(); return; }
        const token = ++this._musicToken;
        // Coches tiene dos pistas que alternan: cada una con
        // su propio búfer; los demás ambientes, uno por tema.
        const clave = config.clave ? config.clave() : theme;
        try {
            if (!this._fileMusicBuffers[clave]) {
                if (!this._fileMusicLoading[clave]) {
                    this._fileMusicLoading[clave] = (async () => {
                        const dataUrl = await config.cargar();
                        const bin = atob(dataUrl.split(',')[1]);
                        const bytes = new Uint8Array(bin.length);
                        for (let i = 0; i < bin.length; i++) {
                            bytes[i] = bin.charCodeAt(i);
                        }
                        return this.context.decodeAudioData(bytes.buffer);
                    })();
                }
                this._fileMusicBuffers[clave] =
                    await this._fileMusicLoading[clave];
            }
            // Si mientras cargaba se paró la música o se cambió
            // de ambiente, este arranque ya no vale.
            if (token !== this._musicToken || !this.isPlaying ||
                this.effectiveMusicTheme() !== theme) return;
            const src = this.context.createBufferSource();
            src.buffer = this._fileMusicBuffers[clave];
            src.loop = true;
            const gain = this.context.createGain();
            const destino = config.factor * this.musicVolume;
            gain.gain.setValueAtTime(0.0001, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(
                Math.max(destino, 0.0002),
                this.context.currentTime + 1.2);
            src.connect(gain).connect(this.musicGain);
            src.start();
            this._fileMusicSource = src;
            this._fileMusicGain = gain;
            this._fileMusicFactor = config.factor;
        } catch (e) {
            this._fileMusicLoading[clave] = null;
            if (token === this._musicToken && this.isPlaying &&
                this.effectiveMusicTheme() === theme) {
                this.startSynthMusic();
            }
        }
    }

    /** Detiene la música de fondo con una salida suave. */
    stopMusic() {
        this._musicToken += 1;
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
        if (this._fileMusicSource) {
            const src = this._fileMusicSource;
            this._fileMusicSource = null;
            this._fileMusicGain = null;
            // La salida suave la hace musicGain, como con las
            // notas sintetizadas; la fuente se para después.
            setTimeout(() => { try { src.stop(); } catch {} }, 700);
        }
        this.isPlaying = false;
        if (this.musicGain && this.context) {
            const gain = this.musicGain;
            try {
                gain.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.12);
                setTimeout(() => { try { gain.disconnect(); } catch {} }, 600);
            } catch {}
            this.musicGain = null;
        }
    }

    /** Cambia el ambiente al cambiar de tema, si está sonando. */
    setMusicTheme(theme) {
        if (!theme || theme === this.musicTheme) return;
        this.musicTheme = theme;
        // Con ambiente fijado, cambiar de tema visual no cambia
        // la música; en automático sí, y se reinicia suave.
        if (this.isPlaying && this.musicAmbience === 'auto') {
            this.stopMusic();
            this.startMusic(theme);
        }
    }

    /**
     * Alterna el estado de la música
     * @returns {boolean} Nuevo estado de la música
     */
    toggleMusic(theme) {
        this.musicEnabled = !this.musicEnabled;
        if (this.musicEnabled) this.startMusic(theme);
        else this.stopMusic();
        return this.musicEnabled;
    }

    /**
     * Alterna el estado de los efectos de sonido
     * @returns {boolean} Nuevo estado de los efectos
     */
    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;
        console.log('🔊 Efectos:', this.sfxEnabled ? 'activados' : 'desactivados');
        return this.sfxEnabled;
    }

    /**
     * Establece el volumen de la música
     * @param {number} volume - Volumen (0-1)
     */
    setMusicVolume(volume) {
        // Mínimo 0,001 y no 0: las rampas exponenciales de
        // Web Audio no admiten llegar a cero y lanzarían un
        // error con el deslizador al mínimo. A 0,001 es
        // silencio en la práctica.
        this.musicVolume = Math.max(0.001, Math.min(1, volume));
        // Las notas sintetizadas ya se escalan con musicVolume
        // al programarse; aquí solo se ajusta en vivo el bucle
        // de Petru que suene (rock, zoo o Navidad), continuo.
        // (Antes
        // también se tocaba musicGain y el volumen se aplicaba
        // dos veces.)
        if (this._fileMusicGain && this.context) {
            this._fileMusicGain.gain.setTargetAtTime(
                Math.max(this._fileMusicFactor * this.musicVolume, 0.0002),
                this.context.currentTime, 0.08);
        }
    }

    /**
     * Establece el volumen de los efectos
     * @param {number} volume - Volumen (0-1)
     */
    setSFXVolume(volume) {
        // Como en la música: mínimo 0,001, silencio práctico
        // sin rampas exponenciales a cero.
        this.sfxVolume = Math.max(0.001, Math.min(1, volume));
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
            musicAmbience: this.musicAmbience,
            tileTone: this.tileTone,
            drawTone: this.drawTone,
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
        manager.resumeContext().then(() => {
            // Si la música estaba activada, arranca tras el
            // primer toque, que es cuando el navegador deja.
            if (manager.musicEnabled && !manager.isPlaying) {
                manager.startMusic();
            }
        });
    }, { once: true });

    // La música se pausa al ocultar la pestaña y vuelve al
    // regresar, si estaba activada en Ajustes.
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) manager.stopMusic();
        else if (manager.musicEnabled) manager.startMusic();
    });

    console.log('🎵 Sistema de audio inicializado');
    return manager;
}
