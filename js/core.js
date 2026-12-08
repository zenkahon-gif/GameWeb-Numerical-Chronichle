// ===================================================
// NUMERIA CHRONICLES - CORE (audio, state, save, UI helpers)
// ===================================================
window.Numeria = window.Numeria || {};

(function() {
    'use strict';
    const Numeria = window.Numeria;
    Numeria.ui = { previewCharId: 'alya' };

    // -------------------------------------------------------------
    // 1. AUDIO SYNTHESIZER (WEB AUDIO API - ZERO EXTERNAL ASSETS)
    // -------------------------------------------------------------
    const AudioEngine = {
        ctx: null,
        enabled: true,

        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
        },

        playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.2) {
            if (!this.enabled) return;
            try {
                this.init();
                if (this.ctx && this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {
                // Audio might fail before user interaction
            }
        },

        playClick() { this.playTone(540, 'triangle', 0.08, 0.15); },
        playSuccess() {
            this.playTone(523.25, 'sine', 0.1, 0.2);
            setTimeout(() => this.playTone(659.25, 'sine', 0.12, 0.2), 90);
            setTimeout(() => this.playTone(783.99, 'sine', 0.25, 0.25), 200);
        },
        playWrong() {
            this.playTone(280, 'sawtooth', 0.15, 0.2);
            setTimeout(() => this.playTone(220, 'sawtooth', 0.22, 0.2), 110);
        },
        playTimeStop() {
            this.playTone(880, 'sine', 0.35, 0.3);
            setTimeout(() => this.playTone(440, 'triangle', 0.45, 0.25), 140);
        },
        playSpin() {
            for (let i = 0; i < 7; i++) {
                setTimeout(() => this.playTone(420 + i * 85, 'sine', 0.08, 0.18), i * 65);
            }
        },
        playIntercomBell() {
            const notes = [659.25, 523.25, 587.33, 392.00];
            notes.forEach((freq, idx) => {
                setTimeout(() => this.playTone(freq, 'sine', 0.28, 0.18), idx * 210);
            });
        },
        playLabyrinthTransform() {
            this.playTone(95, 'sawtooth', 0.55, 0.2);
            setTimeout(() => this.playTone(62, 'triangle', 0.6, 0.22), 140);
            const shimmer = [392.00, 523.25, 659.25, 783.99, 1046.50];
            shimmer.forEach((freq, idx) => {
                setTimeout(() => this.playTone(freq, 'sine', 0.22, 0.14), 220 + idx * 90);
            });
        },
        playTypeTick() {
            this.playTone(720, 'triangle', 0.025, 0.025);
        },
        playHit(isCrit = false) {
            this.playTone(isCrit ? 1046.5 : 740, 'square', 0.09, 0.16);
            setTimeout(() => this.playTone(isCrit ? 1318.5 : 554, 'triangle', 0.14, 0.2), 60);
            if (isCrit) setTimeout(() => this.playTone(1568, 'sine', 0.22, 0.22), 130);
        },
        playBossDefeat() {
            [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                setTimeout(() => this.playTone(f, 'triangle', 0.3, 0.25), i * 140);
            });
        }
    };

    // -------------------------------------------------------------
    // 2. PLAYER STATE & STORAGE
    // -------------------------------------------------------------
    function getPhysicsBooks() {
        return window.PHYSICS_BOOKS || (window.GAME_DATA && window.GAME_DATA.physicsBooks) || [];
    }

    function getPhysicsStages() {
        return window.PHYSICS_STAGES || (window.GAME_DATA && window.GAME_DATA.PHYSICS_STAGES) || [];
    }

    function getAllBooks() {
        const mathBooks = (window.GAME_DATA && window.GAME_DATA.libraryBooks) || [];
        return [...mathBooks, ...getPhysicsBooks()];
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function createDefaultState() {
        return {
            characterId: 'alya',
            characterColor: '#4fc3f7',
            gold: 250,
            tokens: 5,
            maxUnlockedStage: 1,
            completedPhysicsStages: [],
            physicsNoTimer: false,
            consumables: { focusPotion: 0 },
            physicsDynamicMode: true,
            endlessBestScore: 0,
            endlessBestWave: 0,
            // 3 slot ekstra yang bisa dipasang (2 slot awal adalah innate karakter)
            equippedSlots: ['extra_hint_1', null, null],
            ownedAbilities: ['extra_hint_1'],
            inventory: {
                books: [
                    'book_math_basics',
                    'book_algebra_mystery',
                    'book_physics_f1',
                    'book_physics_f2',
                    'book_physics_f3'
                ],
                tools: ['item_calculator']
            }
        };
    }

    const playerState = createDefaultState();

    // playerState adalah objek tunggal yang tidak pernah di-assign ulang (aman dibagikan antar modul)
    function replaceState(next) {
        Object.keys(playerState).forEach(k => delete playerState[k]);
        Object.assign(playerState, next);
    }

    function resetState() {
        replaceState(createDefaultState());
    }

    function isPrime(n) {
        n = Math.floor(Number(n));
        if (!Number.isFinite(n) || n < 2) return false;
        for (let i = 2; i * i <= n; i++) {
            if (n % i === 0) return false;
        }
        return true;
    }

    function ensureFreePhysicsBooksInBag() {
        if (!playerState.inventory) playerState.inventory = { books: [], tools: ['item_calculator'] };
        if (!Array.isArray(playerState.inventory.books)) playerState.inventory.books = [];
        getPhysicsBooks().forEach(book => {
            if (!book.locked && !playerState.inventory.books.includes(book.id)) {
                playerState.inventory.books.push(book.id);
            }
        });
    }

    function loadSave() {
        const base = createDefaultState();
        try {
            const raw = localStorage.getItem('numeria_save_p09');
            if (raw) {
                const parsed = JSON.parse(raw);
                replaceState(Object.assign({}, base, parsed));
                playerState.inventory = {
                    books: Array.isArray(parsed?.inventory?.books) ? [...parsed.inventory.books] : [...base.inventory.books],
                    tools: Array.isArray(parsed?.inventory?.tools) ? [...parsed.inventory.tools] : [...base.inventory.tools]
                };
                if (!Array.isArray(playerState.equippedSlots)) playerState.equippedSlots = [...base.equippedSlots];
                if (!Array.isArray(playerState.ownedAbilities)) playerState.ownedAbilities = [...base.ownedAbilities];
                if (!Array.isArray(playerState.completedPhysicsStages)) playerState.completedPhysicsStages = [];
                playerState.physicsNoTimer = Boolean(playerState.physicsNoTimer);
                playerState.consumables = Object.assign({ focusPotion: 0 }, parsed && parsed.consumables);
                playerState.physicsDynamicMode = (parsed && parsed.physicsDynamicMode === undefined) ? true : Boolean(playerState.physicsDynamicMode);
                playerState.endlessBestScore = Number.isFinite(Number(playerState.endlessBestScore)) ? Math.max(0, Math.floor(Number(playerState.endlessBestScore))) : 0;
                playerState.endlessBestWave = Number.isFinite(Number(playerState.endlessBestWave)) ? Math.max(0, Math.floor(Number(playerState.endlessBestWave))) : 0;
            } else {
                replaceState(base);
            }
        } catch (e) {
            console.warn('Gagal memuat save, menggunakan default:', e);
            replaceState(base);
        }
        ensureFreePhysicsBooksInBag();
    }

    function saveGame() {
        try {
            localStorage.setItem('numeria_save_p09', JSON.stringify(playerState));
        } catch (e) {
            console.warn('Gagal menyimpan game:', e);
        }
    }

    // -------------------------------------------------------------
    // 3. UI SCREEN MANAGEMENT & MODALS
    // -------------------------------------------------------------
    function showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
        }

        if (screenId === 'screen-overworld') {
            updateHUD();
            // Allow container to render before sizing canvas
            setTimeout(() => {
                Numeria.Overworld.start();
            }, 30);
        } else {
            Numeria.Overworld.stop();
        }

        if (screenId === 'screen-roster') {
            Numeria.RosterPreview.start();
        } else {
            Numeria.RosterPreview.stop();
        }
    }

    function openModal(modalId) {
        AudioEngine.playClick();
        const m = document.getElementById(modalId);
        if (m) m.classList.add('active');
    }

    function closeModal(modalId) {
        AudioEngine.playClick();
        const m = document.getElementById(modalId);
        if (m) m.classList.remove('active');
    }

    function getActiveCharacter() {
        return window.GAME_DATA.characters.find(c => c.id === playerState.characterId) || window.GAME_DATA.characters[0];
    }

    const SPRITE_SIGNATURE_CAPTIONS = {
        alya: 'Pita & trim blazer cyan • Jepit bunga sakura',
        ren: 'Kerah tinggi ungu-emas • Jubah pengendali waktu',
        kanna: 'Rambut twintail • Pita & aksen hijau-emas + klover',
        daisuke: 'Rambut kuning runcing • Hoodie & aksen kuning-petir',
        elena: 'Kacamata • Jubah kecil & aksen merah-emas'
    };

    function renderCharacterPortrait(containerEl, char, options = {}) {
        if (!containerEl || !char) return;
        const glowColor = options.borderColor || char.color || '#4fc3f7';
        containerEl.innerHTML = '';
        containerEl.style.borderColor = glowColor;
        containerEl.style.boxShadow = options.boxShadow || `0 0 14px ${glowColor}66`;

        const showFallback = () => {
            containerEl.innerHTML = '';
            const span = document.createElement('span');
            span.className = 'portrait-fallback-emoji';
            span.textContent = char.avatar || '✨';
            containerEl.appendChild(span);
        };

        if (char.portrait) {
            const img = document.createElement('img');
            img.className = options.imgClass || 'char-portrait-img';
            img.src = encodeURI(char.portrait);
            img.alt = char.name;
            img.decoding = 'async';
            img.addEventListener('error', showFallback, { once: true });
            containerEl.appendChild(img);
        } else {
            showFallback();
        }
    }

    function updateHUD() {
        const char = getActiveCharacter();
        const glow = char.color || '#4fc3f7';
        document.getElementById('hud-name').innerText = char.name.split(' ')[0];
        renderCharacterPortrait(document.getElementById('hud-avatar'), char, {
            borderColor: glow,
            boxShadow: `0 0 12px ${glow}77`
        });
        document.getElementById('hud-gold').innerText = playerState.gold;
        document.getElementById('hud-tokens').innerText = playerState.tokens;
        document.getElementById('hud-stage-tracker').innerText = `Stage ${playerState.maxUnlockedStage}`;

        // Update Lobby Avatar
        renderCharacterPortrait(document.getElementById('lobby-hero-avatar'), char, {
            borderColor: glow,
            boxShadow: `0 0 14px ${glow}77`
        });
        document.getElementById('lobby-hero-name').innerText = char.name;
    }


    Object.assign(Numeria, {
        AudioEngine, playerState, createDefaultState, replaceState, resetState, loadSave, saveGame,
        getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml, ensureFreePhysicsBooksInBag,
        showScreen, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD,
        isPrime, SPRITE_SIGNATURE_CAPTIONS
    });
})();
