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
        playVoiceBlip(charId) {
            const profiles = {
                alya: { freq: 680, type: 'sine' },
                ren: { freq: 430, type: 'triangle' },
                kanna: { freq: 790, type: 'sine' },
                daisuke: { freq: 550, type: 'triangle' },
                elena: { freq: 610, type: 'sine' },
                kaito: { freq: 370, type: 'triangle' }
            };
            const p = profiles[charId] || { freq: 620, type: 'triangle' };
            const jitter = (Math.random() - 0.5) * 44;
            this.playTone(p.freq + jitter, p.type, 0.032, 0.032);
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
            level: 1,
            exp: 0,
            maxUnlockedStage: 1,
            completedPhysicsStages: [],
            physicsNoTimer: false,
            consumables: { focusPotion: 0 },
            physicsDynamicMode: true,
            endlessBestScore: 0,
            endlessBestWave: 0,
            ownedAccessories: ['none'],
            equippedAccessory: 'none',
            talkedNpcs: [],
            readBooks: [],
            fishCaught: 0,
            quests: {},
            epiloguesSeen: { boss: false, physics: false },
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

    const QUEST_DEFINITIONS = [
        {
            id: 'q_talk_npcs',
            icon: '💬',
            title: 'Sapa Teman Akademi',
            desc: 'Berbicara dengan 2 NPC karakter berbeda di Kota Numeria.',
            target: 2,
            rewardGold: 120,
            rewardExp: 70,
            rewardTokens: 0
        },
        {
            id: 'q_clear_stage1',
            icon: '📐',
            title: 'Pemanasan Logika',
            desc: 'Selesaikan Stage 1 di jalur Matematika.',
            target: 1,
            rewardGold: 150,
            rewardExp: 90,
            rewardTokens: 1
        },
        {
            id: 'q_read_book',
            icon: '📚',
            title: 'Pelajar Arsip Agung',
            desc: 'Baca minimal 1 buku materi di Perpustakaan Agung.',
            target: 1,
            rewardGold: 100,
            rewardExp: 60,
            rewardTokens: 0
        },
        {
            id: 'q_clear_physics',
            icon: '⚛️',
            title: 'Eksperimen Fisika',
            desc: 'Selesaikan 1 Stage di jalur Fisika CLO 1.',
            target: 1,
            rewardGold: 200,
            rewardExp: 120,
            rewardTokens: 1
        },
        {
            id: 'q_endless_wave3',
            icon: '🔥',
            title: 'Ketahanan Tanpa Batas',
            desc: 'Capai minimal Wave 3 dalam Mode Endless.',
            target: 3,
            rewardGold: 220,
            rewardExp: 130,
            rewardTokens: 1
        },
        {
            id: 'q_defeat_boss',
            icon: '🐉',
            title: 'Penakluk Penjaga Numeria',
            desc: 'Kalahkan Boss Stage 5 (Altar Kalkulus).',
            target: 1,
            rewardGold: 450,
            rewardExp: 240,
            rewardTokens: 3
        },
        {
            id: 'q_fish_catch',
            icon: '🎣',
            title: 'Pemancing Santai Numeria',
            desc: 'Tangkap 3 ikan di Kolam Barat Laut bersama Pak Kaito.',
            target: 3,
            rewardGold: 160,
            rewardExp: 85,
            rewardTokens: 1
        }
    ];

    const ACCESSORY_CATALOG = [
        { id: 'none', name: 'Polos', icon: '✨', cost: 0, reqLevel: 1, desc: 'Tampilan asli karakter' },
        { id: 'headband', name: 'Ikat Kepala', icon: '🎀', cost: 150, reqLevel: 1, desc: 'Ikat kepala merah Akademi' },
        { id: 'glasses_gold', name: 'Kacamata Emas', icon: '👓', cost: 250, reqLevel: 2, desc: 'Bingkai emas cendekia' },
        { id: 'hat_wizard', name: 'Topi Penyihir', icon: '🎩', cost: 400, reqLevel: 3, desc: 'Topi penyihir bintang Numeria' },
        { id: 'halo_crown', name: 'Mahkota Bintang', icon: '👑', cost: 650, reqLevel: 5, desc: 'Mahkota bercahaya legenda' }
    ];

    function getExpNeeded(level) {
        const lv = Math.max(1, Math.floor(Number(level) || 1));
        return 100 + (lv - 1) * 60;
    }

    function getLevelTitle(level) {
        const lv = Math.max(1, Math.floor(Number(level) || 1));
        if (lv >= 10) return 'Legenda Numeria';
        if (lv >= 8) return 'Master Logika';
        if (lv >= 5) return 'Cendekia Numeria';
        if (lv >= 3) return 'Analis Muda';
        return 'Murid Baru';
    }

    let toastTimer = null;
    function showToast(message, accent = '#4fc3f7') {
        const el = document.getElementById('game-toast');
        if (!el) return;
        el.innerText = message;
        el.style.borderColor = accent;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            el.classList.remove('show');
        }, 3200);
    }

    function addExp(amount) {
        const gain = Math.max(0, Math.floor(Number(amount) || 0));
        if (gain <= 0) return { leveledUp: false, levelsGained: 0 };
        playerState.level = Math.max(1, Math.floor(Number(playerState.level) || 1));
        playerState.exp = Math.max(0, Math.floor(Number(playerState.exp) || 0)) + gain;

        let levelsGained = 0;
        while (playerState.exp >= getExpNeeded(playerState.level)) {
            playerState.exp -= getExpNeeded(playerState.level);
            playerState.level += 1;
            playerState.gold += 50;
            levelsGained += 1;
        }

        if (levelsGained > 0) {
            AudioEngine.playSuccess();
            showToast(`⭐ NAIK LEVEL! Lv.${playerState.level} (${getLevelTitle(playerState.level)}) • Bonus +${levelsGained * 50} Koin!`, '#ffd152');
        }
        saveGame();
        updateHUD();
        return { leveledUp: levelsGained > 0, levelsGained };
    }

    function getQuestState(questId) {
        if (!playerState.quests || typeof playerState.quests !== 'object') {
            playerState.quests = {};
        }
        if (!playerState.quests[questId]) {
            playerState.quests[questId] = { progress: 0, claimed: false };
        }
        return playerState.quests[questId];
    }

    function updateQuestProgress(questId, value, mode = 'set') {
        const def = QUEST_DEFINITIONS.find(q => q.id === questId);
        if (!def) return false;
        const st = getQuestState(questId);
        const wasReady = st.progress >= def.target;
        const nextVal = mode === 'inc' ? st.progress + value : Math.max(st.progress, value);
        st.progress = Math.min(def.target, Math.max(0, Math.floor(nextVal)));
        const nowReady = st.progress >= def.target;
        if (!wasReady && nowReady && !st.claimed) {
            showToast(`📜 Quest Selesai: "${def.title}"! Klaim hadiahnya di Menu Cepat (TAB).`, '#00e676');
        }
        saveGame();
        updateHUD();
        return nowReady;
    }

    function getClaimableQuestCount() {
        return QUEST_DEFINITIONS.filter(def => {
            const st = getQuestState(def.id);
            return st.progress >= def.target && !st.claimed;
        }).length;
    }

    function claimQuest(questId) {
        const def = QUEST_DEFINITIONS.find(q => q.id === questId);
        if (!def) return false;
        const st = getQuestState(questId);
        if (st.claimed || st.progress < def.target) return false;

        st.claimed = true;
        playerState.gold += def.rewardGold;
        if (def.rewardTokens > 0) playerState.tokens += def.rewardTokens;
        AudioEngine.playSuccess();
        const bonusTxt = def.rewardTokens > 0 ? `, +${def.rewardTokens} Token` : '';
        showToast(`🎁 Klaim "${def.title}": +${def.rewardGold} Koin, +${def.rewardExp} EXP${bonusTxt}!`, '#00e676');
        addExp(def.rewardExp);
        return true;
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
                playerState.level = Math.max(1, Math.floor(Number(playerState.level) || 1));
                playerState.exp = Math.max(0, Math.floor(Number(playerState.exp) || 0));
                if (!Array.isArray(playerState.ownedAccessories) || !playerState.ownedAccessories.includes('none')) {
                    playerState.ownedAccessories = ['none', ...(Array.isArray(playerState.ownedAccessories) ? playerState.ownedAccessories : [])];
                }
                if (!playerState.equippedAccessory || !playerState.ownedAccessories.includes(playerState.equippedAccessory)) {
                    playerState.equippedAccessory = 'none';
                }
                if (!Array.isArray(playerState.talkedNpcs)) playerState.talkedNpcs = [];
                if (!Array.isArray(playerState.readBooks)) playerState.readBooks = [];
                playerState.fishCaught = Number.isFinite(Number(playerState.fishCaught)) ? Math.max(0, Math.floor(Number(playerState.fishCaught))) : 0;
                if (!playerState.quests || typeof playerState.quests !== 'object') playerState.quests = {};
                playerState.epiloguesSeen = Object.assign({ boss: false, physics: false }, parsed && parsed.epiloguesSeen);
                // Sinkronkan progres quest dari save lama secara otomatis
                if (playerState.maxUnlockedStage >= 2) getQuestState('q_clear_stage1').progress = Math.max(getQuestState('q_clear_stage1').progress, 1);
                if (playerState.completedPhysicsStages.length >= 1) getQuestState('q_clear_physics').progress = Math.max(getQuestState('q_clear_physics').progress, 1);
                if (playerState.endlessBestWave >= 1) getQuestState('q_endless_wave3').progress = Math.max(getQuestState('q_endless_wave3').progress, Math.min(3, playerState.endlessBestWave));
                if (playerState.talkedNpcs.length >= 1) getQuestState('q_talk_npcs').progress = Math.max(getQuestState('q_talk_npcs').progress, Math.min(2, playerState.talkedNpcs.length));
                if (playerState.readBooks.length >= 1) getQuestState('q_read_book').progress = Math.max(getQuestState('q_read_book').progress, 1);
                if (playerState.fishCaught >= 1) getQuestState('q_fish_catch').progress = Math.max(getQuestState('q_fish_catch').progress, Math.min(3, playerState.fishCaught));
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

        // Level & EXP mini bar di HUD Overworld
        const lv = Math.max(1, Math.floor(Number(playerState.level) || 1));
        const exp = Math.max(0, Math.floor(Number(playerState.exp) || 0));
        const need = getExpNeeded(lv);
        const pct = Math.min(100, Math.round((exp / need) * 100));
        const lvBadge = document.getElementById('hud-level-badge');
        if (lvBadge) lvBadge.innerText = `⭐ Lv.${lv} • ${getLevelTitle(lv)}`;
        const expFill = document.getElementById('hud-exp-bar-fill');
        if (expFill) expFill.style.width = `${pct}%`;

        // Indikator badge quest siap klaim di tombol Menu Cepat & kartu Quest
        const claimable = getClaimableQuestCount();
        const hudQuestDot = document.getElementById('hud-quest-dot');
        if (hudQuestDot) {
            hudQuestDot.style.display = claimable > 0 ? 'inline-flex' : 'none';
            hudQuestDot.innerText = claimable;
        }
        const qmQuestBadge = document.getElementById('qm-quest-badge');
        if (qmQuestBadge) {
            qmQuestBadge.style.display = claimable > 0 ? 'inline-flex' : 'none';
            qmQuestBadge.innerText = `${claimable} Siap Klaim`;
        }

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
        isPrime, SPRITE_SIGNATURE_CAPTIONS,
        QUEST_DEFINITIONS, ACCESSORY_CATALOG, getExpNeeded, getLevelTitle, showToast,
        addExp, getQuestState, updateQuestProgress, getClaimableQuestCount, claimQuest
    });
})();
