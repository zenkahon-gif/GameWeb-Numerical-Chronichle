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
        sfxVolume: 0.75,
        bgmEnabled: true,
        bgmVolume: 0.35,
        bgmMode: 'town',
        bgmTimer: null,
        bgmStep: 0,

        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
        },

        playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.2) {
            if (!this.enabled || this.sfxVolume <= 0) return;
            try {
                this.init();
                if (this.ctx && this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
                const scaledGain = Math.max(0.001, gainVal * this.sfxVolume);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                gain.gain.setValueAtTime(scaledGain, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {
                // Audio might fail before user interaction
            }
        },

        playBgmNote(freq, type = 'sine', duration = 0.32, gainVal = 0.08) {
            if (!this.bgmEnabled || this.bgmVolume <= 0 || !freq) return;
            try {
                this.init();
                if (!this.ctx || this.ctx.state === 'suspended') return;
                const scaledGain = Math.max(0.001, gainVal * this.bgmVolume);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
                gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
                gain.gain.linearRampToValueAtTime(scaledGain, this.ctx.currentTime + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + duration + 0.02);
            } catch (e) {
                // Ignore audio autoplay block
            }
        },

        startBgm(mode) {
            if (mode) this.bgmMode = mode;
            if (!this.bgmEnabled || this.bgmVolume <= 0) {
                this.stopBgm();
                return;
            }
            this.stopBgm();
            const townNotes = [261.63, 329.63, 392.00, 493.88, 220.00, 261.63, 329.63, 392.00, 174.61, 220.00, 261.63, 329.63, 196.00, 246.94, 293.66, 392.00];
            const townBass = [130.81, 0, 0, 0, 110.00, 0, 0, 0, 87.31, 0, 0, 0, 98.00, 0, 0, 0];
            const battleNotes = [329.63, 392.00, 493.88, 659.25, 293.66, 369.99, 440.00, 587.33, 261.63, 329.63, 392.00, 523.25, 246.94, 293.66, 369.99, 493.88];
            const battleBass = [164.81, 0, 164.81, 0, 146.83, 0, 146.83, 0, 130.81, 0, 130.81, 0, 123.47, 0, 123.47, 0];

            const isBattle = this.bgmMode === 'battle';
            const stepMs = isBattle ? 215 : 340;
            this.bgmTimer = setInterval(() => {
                if (!this.bgmEnabled || this.bgmVolume <= 0) return;
                const idx = this.bgmStep % 16;
                const lead = isBattle ? battleNotes[idx] : townNotes[idx];
                const bass = isBattle ? battleBass[idx] : townBass[idx];
                this.playBgmNote(lead, isBattle ? 'triangle' : 'sine', isBattle ? 0.19 : 0.36, isBattle ? 0.065 : 0.06);
                if (bass) this.playBgmNote(bass, 'triangle', isBattle ? 0.22 : 0.55, 0.05);
                this.bgmStep = (this.bgmStep + 1) % 16;
            }, stepMs);
        },

        stopBgm() {
            if (this.bgmTimer) {
                clearInterval(this.bgmTimer);
                this.bgmTimer = null;
            }
        },

        setBgmMode(mode) {
            if (this.bgmMode === mode && this.bgmTimer) return;
            this.bgmMode = mode;
            if (this.bgmEnabled && this.bgmVolume > 0) {
                this.startBgm(mode);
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
        playComboHit(combo = 1, isCrit = false) {
            const c = Math.max(1, Math.min(12, Math.floor(Number(combo) || 1)));
            const baseFreq = 523.25 * Math.pow(1.06, c - 1);
            this.playTone(baseFreq, 'triangle', 0.1, 0.18);
            setTimeout(() => this.playTone(baseFreq * 1.25, 'sine', 0.13, 0.2), 65);
            if (isCrit || c >= 3) {
                setTimeout(() => this.playTone(baseFreq * 1.5, 'sine', 0.2, 0.22), 130);
            }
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

    // Ubah simbol vektor Unicode combining U+20D7 (sering tampil kotak □ di Windows) menjadi panah vektor CSS rapi
    function formatMathRawHtml(html) {
        return String(html ?? '').replace(/([A-Za-z\u0370-\u03FF])\u20d7/g, '<span class="vec-sym">$1</span>');
    }

    function formatMathHtml(str) {
        return formatMathRawHtml(escapeHtml(str));
    }

    const SAVE_SCHEMA_VERSION = 2;
    const MAX_MISTAKE_QUEUE = 30;
    let _saveInitialized = false;

    function createDefaultState() {
        return {
            schemaVersion: SAVE_SCHEMA_VERSION,
            characterId: 'alya',
            characterColor: '#4fc3f7',
            language: 'id',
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
            stats: {
                stagesCleared: 0,
                bossDefeats: 0,
                gachaSpins: 0,
                questsClaimed: 0
            },
            unlockedAchievements: [],
            audioSettings: {
                sfxEnabled: true,
                sfxVolume: 0.75,
                bgmEnabled: true,
                bgmVolume: 0.35
            },
            dailyChallenge: {
                lastCompletedDate: null,
                streak: 0,
                bestStreak: 0,
                totalCompleted: 0,
                lastScore: 0
            },
            mistakeQueue: [],
            topicStats: {},
            lastSeenVersion: null,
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
        const tr = Numeria.t ? Numeria.t : (k => k);
        if (lv >= 10) return Numeria.t ? tr('lv.10') : 'Legenda Numeria';
        if (lv >= 8) return Numeria.t ? tr('lv.8') : 'Master Logika';
        if (lv >= 5) return Numeria.t ? tr('lv.5') : 'Cendekia Numeria';
        if (lv >= 3) return Numeria.t ? tr('lv.3') : 'Analis Muda';
        return Numeria.t ? tr('lv.1') : 'Murid Baru';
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
            const msg = Numeria.t
                ? Numeria.t('toast.levelUp', { lv: playerState.level, title: getLevelTitle(playerState.level), gold: levelsGained * 50 })
                : `⭐ NAIK LEVEL! Lv.${playerState.level} (${getLevelTitle(playerState.level)}) • Bonus +${levelsGained * 50} Koin!`;
            showToast(msg, '#ffd152');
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
            const qTitle = Numeria.t ? Numeria.t(`quest.${def.id}.title`) : def.title;
            const msg = Numeria.t
                ? Numeria.t('toast.questDone', { title: qTitle })
                : `📜 Quest Selesai: "${qTitle}"! Klaim hadiahnya di Menu Cepat (TAB).`;
            showToast(msg, '#00e676');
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
        if (!playerState.stats) playerState.stats = { stagesCleared: 0, bossDefeats: 0, gachaSpins: 0, questsClaimed: 0 };
        playerState.stats.questsClaimed = (playerState.stats.questsClaimed || 0) + 1;
        AudioEngine.playSuccess();
        const qTitle = Numeria.t ? Numeria.t(`quest.${def.id}.title`) : def.title;
        const bonusTxt = def.rewardTokens > 0 ? `, +${def.rewardTokens} Token` : '';
        const msg = Numeria.t
            ? Numeria.t('toast.questClaimed', { title: qTitle, gold: def.rewardGold, exp: def.rewardExp, bonus: bonusTxt })
            : `🎁 Klaim "${qTitle}": +${def.rewardGold} Koin, +${def.rewardExp} EXP${bonusTxt}!`;
        showToast(msg, '#00e676');
        addExp(def.rewardExp);
        checkAchievements();
        return true;
    }

    const ACHIEVEMENT_DEFINITIONS = [
        {
            id: 'ach_first_step',
            icon: '🌱',
            title: 'Langkah Pertama',
            desc: 'Selesaikan minimal 1 Stage Matematika.',
            check: st => (st.maxUnlockedStage >= 2) || ((st.stats && st.stats.stagesCleared) >= 1)
        },
        {
            id: 'ach_bookworm',
            icon: '📖',
            title: 'Kutu Buku Arsip',
            desc: 'Baca minimal 2 buku di Perpustakaan Agung.',
            check: st => Array.isArray(st.readBooks) && st.readBooks.length >= 2
        },
        {
            id: 'ach_social',
            icon: '💬',
            title: 'Sahabat Numeria',
            desc: 'Berbicara dengan 4 NPC berbeda di Kota Numeria.',
            check: st => Array.isArray(st.talkedNpcs) && st.talkedNpcs.length >= 4
        },
        {
            id: 'ach_fisher',
            icon: '🎣',
            title: 'Pemancing Andal',
            desc: 'Tangkap minimal 3 ikan di Kolam Barat Laut.',
            check: st => (st.fishCaught || 0) >= 3
        },
        {
            id: 'ach_physicist',
            icon: '⚛️',
            title: 'Sarjana Fisika CLO 1',
            desc: 'Tuntaskan seluruh Stage Fisika F1, F2, dan F3.',
            check: st => Array.isArray(st.completedPhysicsStages) && ['F1', 'F2', 'F3'].every(id => st.completedPhysicsStages.includes(id))
        },
        {
            id: 'ach_endless5',
            icon: '🔥',
            title: 'Tak Terhentikan',
            desc: 'Capai minimal Wave 5 di Mode Endless.',
            check: st => (st.endlessBestWave || 0) >= 5
        },
        {
            id: 'ach_boss_slayer',
            icon: '🐉',
            title: 'Penakluk Penjaga',
            desc: 'Kalahkan Boss Stage 5 (Altar Kalkulus).',
            check: st => Boolean((st.stats && st.stats.bossDefeats >= 1) || (st.epiloguesSeen && st.epiloguesSeen.boss))
        },
        {
            id: 'ach_fashion',
            icon: '🎩',
            title: 'Gaya Cendekia',
            desc: 'Miliki minimal 2 Aksesoris Sprite Overworld.',
            check: st => Array.isArray(st.ownedAccessories) && st.ownedAccessories.filter(x => x !== 'none').length >= 2
        },
        {
            id: 'ach_level5',
            icon: '⭐',
            title: 'Cendekia Numeria',
            desc: 'Capai Level 5 pada profil karakter.',
            check: st => (st.level || 1) >= 5
        },
        {
            id: 'ach_quest_master',
            icon: '🏆',
            title: 'Pahlawan Akademi',
            desc: 'Klaim hadiah dari minimal 4 Quest Akademi.',
            check: st => ((st.stats && st.stats.questsClaimed) || 0) >= 4
        }
    ];

    let _checkingAch = false;
    function checkAchievements(silent = false) {
        if (_checkingAch) return [];
        _checkingAch = true;
        const newlyUnlocked = [];
        try {
            if (!Array.isArray(playerState.unlockedAchievements)) playerState.unlockedAchievements = [];
            ACHIEVEMENT_DEFINITIONS.forEach(ach => {
                if (!playerState.unlockedAchievements.includes(ach.id) && ach.check(playerState)) {
                    playerState.unlockedAchievements.push(ach.id);
                    newlyUnlocked.push(ach);
                }
            });
            if (newlyUnlocked.length > 0 && !silent) {
                AudioEngine.playSuccess();
                const aTitle = Numeria.t ? Numeria.t(`ach.${newlyUnlocked[0].id}.title`) : newlyUnlocked[0].title;
                const msg = Numeria.t
                    ? Numeria.t('toast.achUnlocked', { title: aTitle })
                    : `🏆 Prestasi Terbuka: "${aTitle}"!`;
                showToast(msg, '#ffd152');
            }
        } finally {
            _checkingAch = false;
        }
        return newlyUnlocked;
    }

    function syncAudioFromState() {
        const a = playerState.audioSettings || { sfxEnabled: true, sfxVolume: 0.75, bgmEnabled: true, bgmVolume: 0.35 };
        AudioEngine.enabled = Boolean(a.sfxEnabled);
        AudioEngine.sfxVolume = Math.max(0, Math.min(1, Number(a.sfxVolume ?? 0.75)));
        AudioEngine.bgmEnabled = Boolean(a.bgmEnabled);
        AudioEngine.bgmVolume = Math.max(0, Math.min(1, Number(a.bgmVolume ?? 0.35)));

        const sfxChk = document.getElementById('setting-sfx');
        if (sfxChk) sfxChk.checked = AudioEngine.enabled;
        const sfxVol = document.getElementById('setting-sfx-vol');
        if (sfxVol) sfxVol.value = Math.round(AudioEngine.sfxVolume * 100);
        const sfxLbl = document.getElementById('setting-sfx-vol-val');
        if (sfxLbl) sfxLbl.innerText = `${Math.round(AudioEngine.sfxVolume * 100)}%`;

        const bgmChk = document.getElementById('setting-bgm');
        if (bgmChk) bgmChk.checked = AudioEngine.bgmEnabled;
        const bgmVol = document.getElementById('setting-bgm-vol');
        if (bgmVol) bgmVol.value = Math.round(AudioEngine.bgmVolume * 100);
        const bgmLbl = document.getElementById('setting-bgm-vol-val');
        if (bgmLbl) bgmLbl.innerText = `${Math.round(AudioEngine.bgmVolume * 100)}%`;

        if (!AudioEngine.bgmEnabled || AudioEngine.bgmVolume <= 0) {
            AudioEngine.stopBgm();
        }
    }

    function exportSaveCode() {
        const json = JSON.stringify(playerState);
        const utf8Bytes = encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16)));
        return 'NUM1:' + btoa(utf8Bytes);
    }

    function importSaveCode(rawInput) {
        const tr = Numeria.t || (k => k);
        const trimmed = String(rawInput || '').trim();
        if (!trimmed) return { ok: false, error: tr('toast.importEmpty') };
        try {
            let jsonStr = trimmed;
            if (trimmed.startsWith('NUM1:')) {
                const bin = atob(trimmed.slice(5));
                jsonStr = decodeURIComponent(Array.from(bin).map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''));
            }
            const parsed = JSON.parse(jsonStr);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                return { ok: false, error: tr('toast.importInvalid') };
            }
            if (typeof parsed.gold !== 'number' && typeof parsed.characterId !== 'string') {
                return { ok: false, error: tr('toast.importWrongApp') };
            }
            const migrated = migrateSave(parsed);
            localStorage.setItem('numeria_save_p09', JSON.stringify(migrated.state));
            loadSave();
            syncAudioFromState();
            if (Numeria.applyI18n) Numeria.applyI18n();
            updateHUD();
            return { ok: true, fromVersion: migrated.fromVersion, toVersion: migrated.toVersion };
        } catch (e) {
            return { ok: false, error: tr('toast.importFail') };
        }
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

    function migrateSave(raw) {
        const base = createDefaultState();
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            return { state: base, fromVersion: 0, toVersion: SAVE_SCHEMA_VERSION, didMigrate: true };
        }

        const rawVer = Number(raw.schemaVersion);
        const fromVersion = (Number.isInteger(rawVer) && rawVer >= 1) ? rawVer : 1;
        const st = Object.assign({}, base, raw);

        // Normalisasi mendalam agar kompatibel 100% dengan save lama (v1 / Patch 1.0 & 1.1) maupun parsial
        st.gold = Number.isFinite(Number(st.gold)) ? Math.max(0, Math.floor(Number(st.gold))) : base.gold;
        st.tokens = Number.isFinite(Number(st.tokens)) ? Math.max(0, Math.floor(Number(st.tokens))) : base.tokens;
        st.maxUnlockedStage = Number.isFinite(Number(st.maxUnlockedStage)) ? Math.max(1, Math.floor(Number(st.maxUnlockedStage))) : 1;
        st.inventory = {
            books: Array.isArray(raw?.inventory?.books) ? [...raw.inventory.books] : [...base.inventory.books],
            tools: Array.isArray(raw?.inventory?.tools) ? [...raw.inventory.tools] : [...base.inventory.tools]
        };
        if (!Array.isArray(st.equippedSlots)) st.equippedSlots = [...base.equippedSlots];
        if (!Array.isArray(st.ownedAbilities)) st.ownedAbilities = [...base.ownedAbilities];
        if (!Array.isArray(st.completedPhysicsStages)) st.completedPhysicsStages = [];
        st.physicsNoTimer = Boolean(st.physicsNoTimer);
        st.consumables = Object.assign({ focusPotion: 0 }, raw && typeof raw.consumables === 'object' ? raw.consumables : {});
        st.physicsDynamicMode = (raw.physicsDynamicMode === undefined) ? true : Boolean(raw.physicsDynamicMode);
        st.endlessBestScore = Number.isFinite(Number(st.endlessBestScore)) ? Math.max(0, Math.floor(Number(st.endlessBestScore))) : 0;
        st.endlessBestWave = Number.isFinite(Number(st.endlessBestWave)) ? Math.max(0, Math.floor(Number(st.endlessBestWave))) : 0;
        st.level = Math.max(1, Math.floor(Number(st.level) || 1));
        st.exp = Math.max(0, Math.floor(Number(st.exp) || 0));
        if (!Array.isArray(st.ownedAccessories) || !st.ownedAccessories.includes('none')) {
            st.ownedAccessories = ['none', ...(Array.isArray(st.ownedAccessories) ? st.ownedAccessories.filter(x => x !== 'none') : [])];
        }
        if (!st.equippedAccessory || !st.ownedAccessories.includes(st.equippedAccessory)) {
            st.equippedAccessory = 'none';
        }
        if (!Array.isArray(st.talkedNpcs)) st.talkedNpcs = [];
        if (!Array.isArray(st.readBooks)) st.readBooks = [];
        st.fishCaught = Number.isFinite(Number(st.fishCaught)) ? Math.max(0, Math.floor(Number(st.fishCaught))) : 0;
        if (!st.quests || typeof st.quests !== 'object' || Array.isArray(st.quests)) st.quests = {};
        st.epiloguesSeen = Object.assign({ boss: false, physics: false }, raw && typeof raw.epiloguesSeen === 'object' ? raw.epiloguesSeen : {});

        // Sinkronkan progres quest dari save lama secara otomatis
        const ensureQuest = (id) => {
            if (!st.quests[id] || typeof st.quests[id] !== 'object') st.quests[id] = { progress: 0, claimed: false };
            return st.quests[id];
        };
        if (st.maxUnlockedStage >= 2) ensureQuest('q_clear_stage1').progress = Math.max(ensureQuest('q_clear_stage1').progress, 1);
        if (st.completedPhysicsStages.length >= 1) ensureQuest('q_clear_physics').progress = Math.max(ensureQuest('q_clear_physics').progress, 1);
        if (st.endlessBestWave >= 1) ensureQuest('q_endless_wave3').progress = Math.max(ensureQuest('q_endless_wave3').progress, Math.min(3, st.endlessBestWave));
        if (st.talkedNpcs.length >= 1) ensureQuest('q_talk_npcs').progress = Math.max(ensureQuest('q_talk_npcs').progress, Math.min(2, st.talkedNpcs.length));
        if (st.readBooks.length >= 1) ensureQuest('q_read_book').progress = Math.max(ensureQuest('q_read_book').progress, 1);
        if (st.fishCaught >= 1) ensureQuest('q_fish_catch').progress = Math.max(ensureQuest('q_fish_catch').progress, Math.min(3, st.fishCaught));

        st.stats = Object.assign({ stagesCleared: 0, bossDefeats: 0, gachaSpins: 0, questsClaimed: 0 }, raw && typeof raw.stats === 'object' ? raw.stats : {});
        if (!Array.isArray(st.unlockedAchievements)) st.unlockedAchievements = [];
        st.audioSettings = Object.assign({ sfxEnabled: true, sfxVolume: 0.75, bgmEnabled: true, bgmVolume: 0.35 }, raw && typeof raw.audioSettings === 'object' ? raw.audioSettings : {});
        st.language = (raw.language === 'en') ? 'en' : 'id';

        // Migrasi v1 -> v2 (Patch 1.2): siapkan slot Daily Challenge, Review Mistakes (FIFO cap 30), Topic Mastery, Patch Notes
        const dcRaw = (raw.dailyChallenge && typeof raw.dailyChallenge === 'object') ? raw.dailyChallenge : {};
        st.dailyChallenge = {
            lastCompletedDate: typeof dcRaw.lastCompletedDate === 'string' ? dcRaw.lastCompletedDate : null,
            streak: Number.isFinite(Number(dcRaw.streak)) ? Math.max(0, Math.floor(Number(dcRaw.streak))) : 0,
            bestStreak: Number.isFinite(Number(dcRaw.bestStreak)) ? Math.max(0, Math.floor(Number(dcRaw.bestStreak))) : 0,
            totalCompleted: Number.isFinite(Number(dcRaw.totalCompleted)) ? Math.max(0, Math.floor(Number(dcRaw.totalCompleted))) : 0,
            lastScore: Number.isFinite(Number(dcRaw.lastScore)) ? Math.max(0, Math.floor(Number(dcRaw.lastScore))) : 0
        };
        st.mistakeQueue = Array.isArray(raw.mistakeQueue) ? raw.mistakeQueue.slice(-MAX_MISTAKE_QUEUE) : [];
        st.topicStats = (raw.topicStats && typeof raw.topicStats === 'object' && !Array.isArray(raw.topicStats))
            ? Object.assign({}, raw.topicStats)
            : {};
        st.lastSeenVersion = typeof raw.lastSeenVersion === 'string' ? raw.lastSeenVersion : null;

        st.schemaVersion = SAVE_SCHEMA_VERSION;
        return {
            state: st,
            fromVersion,
            toVersion: SAVE_SCHEMA_VERSION,
            didMigrate: fromVersion < SAVE_SCHEMA_VERSION
        };
    }

    function getSaveSizeBytes() {
        try {
            const raw = localStorage.getItem('numeria_save_p09') || JSON.stringify(playerState);
            return new Blob([raw]).size;
        } catch (e) {
            return JSON.stringify(playerState).length;
        }
    }

    function loadSave() {
        const base = createDefaultState();
        try {
            const raw = localStorage.getItem('numeria_save_p09');
            if (raw) {
                const parsed = JSON.parse(raw);
                const migrated = migrateSave(parsed);
                replaceState(migrated.state);
                checkAchievements(true);
                if (migrated.didMigrate) {
                    try {
                        localStorage.setItem('numeria_save_p09', JSON.stringify(playerState));
                    } catch (err) {
                        console.warn('Gagal menyimpan hasil migrasi save:', err);
                    }
                }
            } else {
                replaceState(base);
            }
        } catch (e) {
            console.warn('Gagal memuat save, menggunakan default:', e);
            replaceState(base);
        }
        ensureFreePhysicsBooksInBag();
        _saveInitialized = true;
    }

    function saveGame(silent = false) {
        checkAchievements(Boolean(silent));
        playerState.schemaVersion = SAVE_SCHEMA_VERSION;
        if (Array.isArray(playerState.mistakeQueue) && playerState.mistakeQueue.length > MAX_MISTAKE_QUEUE) {
            playerState.mistakeQueue = playerState.mistakeQueue.slice(-MAX_MISTAKE_QUEUE);
        }
        try {
            localStorage.setItem('numeria_save_p09', JSON.stringify(playerState));
        } catch (e) {
            console.warn('Gagal menyimpan game:', e);
        }
    }

    // Autosave otomatis saat pengguna pindah tab / menutup halaman (penting untuk browser & HP)
    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden' && _saveInitialized) {
                saveGame(true);
            }
        });
    }
    if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', () => {
            if (_saveInitialized) {
                saveGame(true);
            }
        });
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

        AudioEngine.setBgmMode(screenId === 'screen-stage' ? 'battle' : 'town');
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
            qmQuestBadge.innerText = Numeria.t ? Numeria.t('qm.claimable', { n: claimable }) : `${claimable} Siap Klaim`;
        }

        // Indikator badge Daily Challenge & Review Mistakes di Menu Cepat (TAB)
        const qmDailyBadge = document.getElementById('qm-daily-badge');
        if (qmDailyBadge && Numeria.DailyReviewManager) {
            const done = Numeria.DailyReviewManager.isTodayCompleted();
            qmDailyBadge.style.display = 'inline-flex';
            qmDailyBadge.innerText = done ? Numeria.t('dr.doneTag') : Numeria.t('dr.readyTag');
            qmDailyBadge.classList.toggle('done', done);
        }
        const qmReviewBadge = document.getElementById('qm-review-badge');
        if (qmReviewBadge) {
            const mCount = Array.isArray(playerState.mistakeQueue) ? playerState.mistakeQueue.length : 0;
            qmReviewBadge.style.display = mCount > 0 ? 'inline-flex' : 'none';
            qmReviewBadge.innerText = mCount;
        }
        if (Numeria.PatchNotesManager) {
            Numeria.PatchNotesManager.updateNewDot();
        }

        // Update Lobby Hero Showcase
        renderCharacterPortrait(document.getElementById('lobby-hero-avatar'), char, {
            borderColor: glow,
            boxShadow: `0 0 22px ${glow}88`
        });
        document.getElementById('lobby-hero-name').innerText = char.name;
        const lobbyRoleEl = document.getElementById('lobby-hero-role');
        if (lobbyRoleEl) {
            const roleKey = `char.role.${char.id}`;
            const roleLoc = Numeria.t ? Numeria.t(roleKey) : char.role;
            lobbyRoleEl.innerText = (roleLoc && roleLoc !== roleKey) ? roleLoc : char.role;
            lobbyRoleEl.style.color = glow;
            lobbyRoleEl.style.borderColor = `${glow}66`;
        }
        const lobbyLvEl = document.getElementById('lobby-hero-level');
        if (lobbyLvEl) lobbyLvEl.innerText = `⭐ Lv.${lv} • ${getLevelTitle(lv)}`;
        const lobbyProgEl = document.getElementById('lobby-hero-progress');
        if (lobbyProgEl) lobbyProgEl.innerText = `🪙 ${playerState.gold} • 🏆 Stage ${playerState.maxUnlockedStage}`;
    }


    Object.assign(Numeria, {
        SAVE_SCHEMA_VERSION, MAX_MISTAKE_QUEUE, migrateSave, getSaveSizeBytes,
        AudioEngine, playerState, createDefaultState, replaceState, resetState, loadSave, saveGame,
        getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml, formatMathRawHtml, formatMathHtml, ensureFreePhysicsBooksInBag,
        showScreen, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD,
        isPrime, SPRITE_SIGNATURE_CAPTIONS,
        QUEST_DEFINITIONS, ACCESSORY_CATALOG, getExpNeeded, getLevelTitle, showToast,
        addExp, getQuestState, updateQuestProgress, getClaimableQuestCount, claimQuest,
        ACHIEVEMENT_DEFINITIONS, checkAchievements, syncAudioFromState, exportSaveCode, importSaveCode
    });
})();
