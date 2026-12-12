(function () {
    'use strict';
    const Numeria = window.Numeria;
    const { AudioEngine, playerState, createDefaultState, loadSave, saveGame, getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml, ensureFreePhysicsBooksInBag, showScreen, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD, isPrime, SPRITE_SIGNATURE_CAPTIONS } = Numeria;

    // -------------------------------------------------------------
    // 10. STAGE PUZZLE / GUESSING ARENA CONTROLLER
    // -------------------------------------------------------------
    const StageManager = Numeria.StageManager = {
        activeTrack: 'math',
        currentStage: null,
        targetNumber: 0,
        guessesLeft: 7,
        timeLeft: 45,
        timerInterval: null,
        isTimeStopped: false,
        timeStopTimeout: null,
        minPossible: 1,
        maxPossible: 100,

        hintsLeft: 1,
        deepLeft: 1,
        timeStopsLeft: 1,

        // State ability tambahan (Tahap 1)
        shieldCharges: 0,
        lensLeft: 0,
        charSpecLeft: 0,
        puzzleMeta: null,

        // State Tahap 2: Boss Battle, Mode Endless & Soal Fisika Dinamis
        isBossMode: false,
        bossHp: 100,
        bossMaxHp: 100,
        bossPhase: 1,
        bossBonusGold: 0,
        questionStartTime: 0,
        isEndlessMode: false,
        endlessWave: 1,
        endlessScore: 0,
        combo: 0,
        maxCombo: 0,
        activePhysicsQuestions: [],
        fxTimeout: null,
        hitTimeout: null,

        physicsQuestions() {
            if (Array.isArray(this.activePhysicsQuestions) && this.activePhysicsQuestions.length) {
                return this.activePhysicsQuestions;
            }
            return (this.currentStage && Array.isArray(this.currentStage.questions)) ? this.currentStage.questions : [];
        },

        hasAb(id) {
            return Array.isArray(playerState.equippedSlots) && playerState.equippedSlots.includes(id);
        },

        potionCount() {
            return (playerState.consumables && playerState.consumables.focusPotion) || 0;
        },

        initAbilityState() {
            const char = getActiveCharacter();
            this.shieldCharges = this.hasAb('shield_mistake') ? 1 : 0;
            this.lensLeft = this.hasAb('omniscient_lens') ? 1 : 0;
            this.charSpecLeft = (char.id === 'daisuke' || char.id === 'elena') ? 1 : 0;
        },

        syncNote() {
            return this.hasAb('calculator_sync') ? ' | 🧮 Kalkulator Sync aktif: buka kalkulator ilmiah kapan saja!' : '';
        },

        lensSuffix() {
            if (this.isPhysicsMode || !playerState.inventory.tools.includes('item_lens')) return '';
            return ` | 🔍 Sisa kemungkinan: ${Math.max(0, this.maxPossible - this.minPossible + 1)} angka (${this.minPossible}–${this.maxPossible})`;
        },

        refreshAbilityButtons() {
            const char = getActiveCharacter();
            const lock = this.isPhysicsMode && this.physicsAwaitingNext;
            const timed = !(this.isPhysicsMode && this.physicsNoTimer);

            const lensBtn = document.getElementById('btn-ability-lens');
            if (lensBtn) {
                lensBtn.style.display = this.hasAb('omniscient_lens') ? '' : 'none';
                document.getElementById('count-lens-left').innerText = this.lensLeft;
                lensBtn.disabled = this.lensLeft <= 0 || lock;
            }

            const potionBtn = document.getElementById('btn-ability-potion');
            if (potionBtn) {
                const n = this.potionCount();
                potionBtn.style.display = (n > 0 && timed) ? '' : 'none';
                document.getElementById('count-potion-left').innerText = n;
                potionBtn.disabled = n <= 0 || lock;
            }

            const specBtn = document.getElementById('btn-ability-char-special');
            if (specBtn) {
                const isDaisuke = char.id === 'daisuke';
                const isElena = char.id === 'elena';
                specBtn.style.display = (isDaisuke || isElena) ? '' : 'none';
                document.getElementById('charspec-icon').innerText = isDaisuke ? '⚡' : '📖';
                document.getElementById('charspec-label').innerText = isDaisuke ? 'Instant Recovery (+1❤️/+5s)' : 'Formula Revelation';
                document.getElementById('count-charspec-left').innerText = this.charSpecLeft;
                specBtn.disabled = this.charSpecLeft <= 0 || lock;
            }

            const calcBtn = document.getElementById('btn-toggle-stage-calc');
            if (calcBtn) {
                const sync = this.hasAb('calculator_sync');
                calcBtn.classList.toggle('sync-active', sync);
                calcBtn.innerHTML = sync ? '<span>🧮</span> Kalkulator Ilmiah (Sync)' : '<span>🧮</span> Kalkulator Ilmiah';
            }
        },

        // State khusus Jalur Fisika (CLO 1)
        isPhysicsMode: false,
        physicsNoTimer: false,
        physicsQuestionIndex: 0,
        physicsCorrectCount: 0,
        physicsWrongCount: 0,
        physicsAwaitingNext: false,
        physicsHistory: [],

        cleanupStage() {
            this.isBossMode = false;
            this.isEndlessMode = false;
            this.activePhysicsQuestions = [];
            clearTimeout(this.fxTimeout);
            clearTimeout(this.hitTimeout);
            ['boss-hud-panel', 'battle-status-strip'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            const fxEl = document.getElementById('battle-float-fx');
            if (fxEl) fxEl.className = 'battle-float-fx';
            const guardianEl = document.getElementById('guardian-avatar');
            if (guardianEl) guardianEl.classList.remove('guardian-hit');
            const arenaEl = document.getElementById('stage-battle-center');
            if (arenaEl) arenaEl.classList.remove('arena-shake');

            clearInterval(this.timerInterval);
            clearTimeout(this.timeStopTimeout);
            this.timerInterval = null;
            this.timeStopTimeout = null;
            this.isTimeStopped = false;
            this.physicsAwaitingNext = false;
            this.physicsPaidHintTier = 0;
            this.updatePhysicsPaidHintBtn();

            const timerBox = document.getElementById('stage-timer-display');
            if (timerBox) {
                timerBox.classList.remove('time-stopped', 'analysis-mode');
            }
            const analysisPanel = document.getElementById('physics-analysis-panel');
            if (analysisPanel) analysisPanel.style.display = 'none';
            const battleCenter = document.getElementById('stage-battle-center');
            if (battleCenter) battleCenter.style.display = 'flex';
        },

        openStageSelector() {
            document.querySelectorAll('[data-stage-track]').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.stageTrack === this.activeTrack);
            });

            const noTimerCheckbox = document.getElementById('toggle-physics-notimer');
            if (noTimerCheckbox) {
                noTimerCheckbox.checked = Boolean(playerState.physicsNoTimer);
            }

            this.updatePhysicsModeBar();
            this.renderStageSelector();
            openModal('modal-stage-select');
        },

        setTrack(track) {
            const valid = ['math', 'physics', 'boss', 'endless'];
            this.activeTrack = valid.includes(track) ? track : 'math';
            document.querySelectorAll('[data-stage-track]').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.stageTrack === this.activeTrack);
            });
            this.updatePhysicsModeBar();
            this.renderStageSelector();
        },

        updatePhysicsModeBar() {
            const bar = document.getElementById('physics-mode-bar');
            const desc = document.getElementById('physics-mode-desc');
            const dynBar = document.getElementById('physics-dynamic-bar');
            const dynToggle = document.getElementById('toggle-physics-dynamic');
            if (dynBar) dynBar.style.display = this.activeTrack === 'physics' ? 'flex' : 'none';
            if (dynToggle) dynToggle.checked = Boolean(playerState.physicsDynamicMode);
            if (!bar) return;

            if (this.activeTrack !== 'physics') {
                bar.style.display = 'none';
                return;
            }

            bar.style.display = 'flex';
            const noTimer = Boolean(playerState.physicsNoTimer);
            bar.classList.toggle('active-notimer', noTimer);
            if (desc) {
                desc.innerText = noTimer
                    ? 'Mode Analisis AKTIF — Kerjakan soal fisika dengan santai tanpa batas waktu (♾️).'
                    : 'Timer aktif sesuai bawaan stage (180–240 detik). Aktifkan untuk mengerjakan soal fisika dengan santai tanpa batas waktu.';
            }
        },

        renderStageSelector() {
            const listEl = document.getElementById('stage-select-list');
            listEl.innerHTML = '';

            if (this.activeTrack === 'boss') {
                const bossCard = document.createElement('div');
                bossCard.className = 'boss-hero-card';
                bossCard.innerHTML = `
                    <h4>🐉 Boss Battle — Altar Boss Kalkulus</h4>
                    <div style="font-size:13px; color:var(--text-muted);">Hadapi Penjaga Altar dalam pertarungan 3 fase. Setiap jawaban benar melukai Boss, setiap jawaban salah memutus combo dan mengurangi nyawa.</div>
                    <ul class="endless-rules">
                        <li><b>Fase 1</b> (HP 100–66): Aljabar & Pola Deret → <b>Fase 2</b> (HP 65–36): Kalkulus Dasar → <b>Fase 3</b> (HP ≤35): Murka, Kalkulus Lanjut.</li>
                        <li>Boss punya ❤️ 100 HP. Damage 25, atau <b>KRITIKAL 35</b> jika menjawab ≤12 detik (atau lewat peluang stat Intuisi).</li>
                        <li>Kamu punya ❤️ x5 nyawa dan ⏱️ 75 detik; tiap serangan berhasil menambah +6 detik.</li>
                        <li>Hadiah: 🪙 450 Koin + 🎟️ 4 Token + bonus koin sesuai Combo terbaik.</li>
                    </ul>
                    <div class="stage-meta-row">
                        <span class="stage-meta-pill boss">🐉 3 Fase</span>
                        <span class="stage-meta-pill">❤️ Boss 100 HP</span>
                        <span class="stage-meta-pill">⚡ Kritikal ≤12 detik</span>
                    </div>
                    <button type="button" class="menu-btn primary boss-start-btn" style="width:auto; align-self:flex-start; padding:10px 20px;">🐉 Tantang Boss Sekarang ➡️</button>
                `;
                bossCard.querySelector('.boss-start-btn').addEventListener('click', () => {
                    closeModal('modal-stage-select');
                    this.startStage(5);
                });
                listEl.appendChild(bossCard);
                return;
            }

            if (this.activeTrack === 'endless') {
                const card = document.createElement('div');
                card.className = 'endless-hero-card';
                card.innerHTML = `
                    <h4>🔥 Mode Endless — Time Attack</h4>
                    <div style="font-size:13px; color:var(--text-muted);">Jawab gelombang soal tanpa henti selama nyawa dan waktu masih ada. Makin cepat dan berurutan, makin besar skornya!</div>
                    <ul class="endless-rules">
                        <li>Mulai dengan ❤️ x5 dan ⏱️ 45 detik (tambah +8 detik tiap jawaban benar).</li>
                        <li>Combo naik tiap jawaban benar berurutan: skor = 100 × combo. Salah menjawab mengulang combo.</li>
                        <li>Kesulitan naik bertahap: Hi-Lo → Aljabar → Pola Deret → Kalkulus.</li>
                        <li>Hadiah: 🪙 35 Koin per gelombang & 🎟️ 1 Token tiap 3 gelombang.</li>
                    </ul>
                    <div class="stage-meta-row">
                        <span class="stage-meta-pill">🏆 Skor Terbaik: ${playerState.endlessBestScore || 0}</span>
                        <span class="stage-meta-pill">🌊 Gelombang Terbaik: ${playerState.endlessBestWave || 0}</span>
                    </div>
                    <button type="button" class="menu-btn primary endless-start-btn" style="width:auto; align-self:flex-start; padding:10px 20px;">🔥 Mulai Mode Endless ➡️</button>
                `;
                card.querySelector('.endless-start-btn').addEventListener('click', () => {
                    closeModal('modal-stage-select');
                    this.startEndlessMode();
                });
                listEl.appendChild(card);
                return;
            }
            if (this.activeTrack === 'physics') {
                const physicsStages = getPhysicsStages();
                const noTimer = Boolean(playerState.physicsNoTimer);

                physicsStages.forEach(st => {
                    const isCompleted = Array.isArray(playerState.completedPhysicsStages) &&
                        playerState.completedPhysicsStages.includes(st.id);
                    const totalQ = Array.isArray(st.questions) ? st.questions.length : 0;

                    const card = document.createElement('div');
                    card.className = 'stage-select-card physics-card';
                    card.innerHTML = `
                        <div style="flex:1;">
                            <div style="font-weight:800; font-size:16px; color:#fff; display:flex; align-items:center; gap:8px;">
                                ⚛️ ${escapeHtml(st.name)}
                            </div>
                            <div style="font-size:13px; color:var(--text-muted); margin-top:4px;">${escapeHtml(st.desc)}</div>
                            <div class="stage-meta-row">
                                <span class="stage-meta-pill">📝 ${totalQ} Soal</span>
                                <span class="stage-meta-pill ${noTimer ? 'notimer' : ''}">
                                    ${noTimer ? '♾️ Tanpa Timer (Mode Analisis)' : `⏱️ ${st.timeLimit} detik`}
                                </span>
                                ${isCompleted ? '<span class="stage-meta-pill completed">✅ Selesai</span>' : ''}
                                ${playerState.physicsDynamicMode ? '<span class="stage-meta-pill dynamic">🎲 Dinamis</span>' : ''}
                            </div>
                            <div style="font-size:12px; color:var(--accent-gold); margin-top:6px;">
                                Hadiah: 🪙 ${st.rewardGold} Koin &bull; 🎟️ ${st.rewardTokens} Token Spin
                            </div>
                        </div>
                        <div class="stage-card-actions">
                            ${st.relatedBookId ? '<button type="button" class="hud-btn stage-guide-btn">📖 Guidebook</button>' : ''}
                            <button type="button" class="menu-btn primary stage-start-btn" style="padding:10px 18px; font-size:14px; width:auto;">
                                Mulai Stage ➡️
                            </button>
                        </div>
                    `;

                    const guideBtn = card.querySelector('.stage-guide-btn');
                    if (guideBtn) {
                        guideBtn.addEventListener('click', () => {
                            closeModal('modal-stage-select');
                            Numeria.LibraryManager.openBookById(st.relatedBookId);
                        });
                    }

                    card.querySelector('.stage-start-btn').addEventListener('click', () => {
                        closeModal('modal-stage-select');
                        this.startPhysicsStage(st.id);
                    });

                    listEl.appendChild(card);
                });
                return;
            }

            window.GAME_DATA.stages.forEach(st => {
                const isLocked = st.id > playerState.maxUnlockedStage;
                const card = document.createElement('div');
                card.className = `stage-select-card ${isLocked ? 'locked' : ''}`;
                card.innerHTML = `
                    <div>
                        <div style="font-weight:800; font-size:16px; color:#fff; display:flex; align-items:center; gap:8px;">
                            ${isLocked ? '🔒' : '⚔️'} ${st.name}
                        </div>
                        ${st.id === 5 ? '<div class="stage-meta-row"><span class="stage-meta-pill boss">🐉 BOSS BATTLE • 3 Fase</span></div>' : ''}
                        <div style="font-size:13px; color:var(--text-muted); margin-top:4px;">${st.desc}</div>
                        <div style="font-size:12px; color:var(--accent-gold); margin-top:6px;">
                            Hadiah: 🪙 ${st.rewardGold} Koin &bull; 🎟️ ${st.rewardTokens} Token Spin
                        </div>
                    </div>
                    <button class="menu-btn primary" style="padding:10px 18px; font-size:14px; width:auto;" ${isLocked ? 'disabled style="opacity:0.4; cursor:not-allowed;"' : ''}>
                        ${isLocked ? 'Terkunci' : 'Mulai Stage ➡️'}
                    </button>
                `;

                if (!isLocked) {
                    card.querySelector('button').addEventListener('click', () => {
                        closeModal('modal-stage-select');
                        this.startStage(st.id);
                    });
                }
                listEl.appendChild(card);
            });
        },

        startStage(stageId = 1) {
            const stage = window.GAME_DATA.stages.find(s => s.id === stageId) || window.GAME_DATA.stages[0];
            this.cleanupStage();
            this.isPhysicsMode = false;
            this.currentStage = stage;

            const topicBadge = document.getElementById('stage-physics-topic-badge');
            if (topicBadge) topicBadge.style.display = 'none';
            const unitBadge = document.getElementById('stage-unit-badge');
            if (unitBadge) unitBadge.style.display = 'none';
            const bookBtn = document.getElementById('btn-stage-physics-book');
            if (bookBtn) bookBtn.style.display = 'none';
            const paidHintBtn = document.getElementById('btn-physics-paid-hint');
            if (paidHintBtn) paidHintBtn.style.display = 'none';

            const inputEl = document.getElementById('stage-guess-input');
            inputEl.type = 'number';
            inputEl.setAttribute('step', '1');
            inputEl.removeAttribute('inputmode');
            inputEl.placeholder = '00';
            inputEl.disabled = false;
            inputEl.classList.remove('physics-input');

            const submitBtn = document.getElementById('btn-submit-guess');
            submitBtn.innerText = 'Tebak! 🎯';
            submitBtn.disabled = false;

            const char = getActiveCharacter();

            this.minPossible = stage.minRange || 1;
            this.maxPossible = stage.maxRange || 100;
            this.guessesLeft = stage.maxGuesses || 7;
            this.timeLeft = stage.timeLimit || 45;

            // Extra ability effects from equipped slots
            this.hintsLeft = playerState.equippedSlots.includes('extra_hint_1') ? 2 : 1;
            this.timeStopsLeft = (char.id === 'ren') ? 2 : 1;
            this.deepLeft = (char.id === 'alya') ? 2 : 1; // Deep Analysis adalah signature Alya

            if (this.hasAb('time_hourglass')) this.timeLeft += 10; // Hourglass of Chronos
            this.initAbilityState();

            this.setupPuzzleData(stage);
            if (stage.id === 5) this.beginBoss(stage); // Stage 5 = Boss Battle

            showScreen('screen-stage');
            this.renderArenaHUD();
            this.startTimer();

            inputEl.value = '';
            inputEl.focus();
            document.getElementById('stage-history-log').innerText = 'Riwayat: Belum ada tebakan.' + this.lensSuffix();
        },

        startPhysicsStage(stageId) {
            const physicsStages = getPhysicsStages();
            const stage = physicsStages.find(s => s.id === stageId) || physicsStages[0];
            if (!stage || !Array.isArray(stage.questions) || stage.questions.length === 0) return;

            this.cleanupStage();
            this.isPhysicsMode = true;
            this.currentStage = stage;

            // Soal Dinamis: angka diacak tiap stage dimulai (fallback ke soal tetap)
            let qs = stage.questions;
            if (playerState.physicsDynamicMode && Numeria.PhysicsGenerator) {
                const gen = Numeria.PhysicsGenerator.generateStageQuestions(stage.id);
                if (Array.isArray(gen) && gen.length) qs = gen;
            }
            this.activePhysicsQuestions = qs;
            this.physicsNoTimer = Boolean(playerState.physicsNoTimer);
            this.physicsQuestionIndex = 0;
            this.physicsCorrectCount = 0;
            this.physicsWrongCount = 0;
            this.physicsAwaitingNext = false;
            this.physicsPaidHintTier = 0;
            this.updatePhysicsPaidHintBtn();
            this.physicsHistory = [];

            const char = getActiveCharacter();
            this.timeLeft = stage.timeLimit || 180;
            this.guessesLeft = stage.maxGuesses || 5;

            this.hintsLeft = playerState.equippedSlots.includes('extra_hint_1') ? 3 : 2;
            this.deepLeft = 2;
            this.timeStopsLeft = (char.id === 'ren') ? 2 : 1;

            if (this.hasAb('time_hourglass')) this.timeLeft += 10; // Hourglass of Chronos
            this.initAbilityState();

            const inputEl = document.getElementById('stage-guess-input');
            inputEl.type = 'text';
            inputEl.removeAttribute('step');
            inputEl.setAttribute('inputmode', 'decimal');
            inputEl.placeholder = 'cth: 34.17';
            inputEl.classList.add('physics-input');

            const submitBtn = document.getElementById('btn-submit-guess');
            submitBtn.innerText = 'Jawab & Analisis 🔬';

            const bookBtn = document.getElementById('btn-stage-physics-book');
            if (bookBtn) bookBtn.style.display = stage.relatedBookId ? 'flex' : 'none';
            const paidHintBtn = document.getElementById('btn-physics-paid-hint');
            if (paidHintBtn) paidHintBtn.style.display = 'flex';

            showScreen('screen-stage');
            this.loadPhysicsQuestion();

            if (!this.physicsNoTimer) {
                this.startTimer();
            }
        },

        loadPhysicsQuestion() {
            const stage = this.currentStage;
            const qList = this.physicsQuestions();
            const total = qList.length;
            const q = qList[this.physicsQuestionIndex];
            if (!q) return;

            this.physicsAwaitingNext = false;
            this.physicsPaidHintTier = 0;
            this.updatePhysicsPaidHintBtn();

            document.getElementById('physics-analysis-panel').style.display = 'none';
            document.getElementById('stage-battle-center').style.display = 'flex';

            const avatarMap = { F1: '📏', F2: '🚀', F3: '⚙️' };
            document.getElementById('guardian-avatar').innerText = avatarMap[stage.id] || '⚛️';
            document.getElementById('stage-arena-title').innerText = stage.name;
            document.getElementById('stage-arena-subtitle').innerText = `Soal ${this.physicsQuestionIndex + 1} dari ${total} • ${stage.clo || 'Fisika 1'}`;

            const topicBadge = document.getElementById('stage-physics-topic-badge');
            topicBadge.style.display = 'inline-block';
            topicBadge.innerText = `Topik: ${q.topic}`;

            const qEl = document.getElementById('stage-question-text');
            qEl.innerHTML = Numeria.formatMathHtml ? Numeria.formatMathHtml(q.question) : escapeHtml(q.question);

            const unitBadge = document.getElementById('stage-unit-badge');
            if (q.unit) {
                unitBadge.style.display = 'inline-block';
                unitBadge.innerText = q.unit;
            } else {
                unitBadge.style.display = 'none';
            }

            const char = getActiveCharacter();
            const hintFeed = document.getElementById('stage-hint-feed');
            if (char.id === 'alya') {
                hintFeed.innerText = `🌸 Formula Sight (Alya): Perhatikan satuan target (${q.unit || 'skalar'}) dan aturan Angka Penting pada soal!`;
            } else {
                hintFeed.innerText = '💡 Masukkan angka jawaban (desimal gunakan titik atau koma, negatif pakai -) lalu klik Jawab & Analisis!';
            }
            hintFeed.innerText += this.syncNote();

            const inputEl = document.getElementById('stage-guess-input');
            inputEl.disabled = false;
            inputEl.value = '';
            inputEl.focus();

            document.getElementById('btn-submit-guess').disabled = false;
            document.getElementById('stage-history-log').innerText =
                `Soal ${this.physicsQuestionIndex + 1}/${total} • Benar: ${this.physicsCorrectCount} • Salah: ${this.physicsWrongCount}`;

            this.renderArenaHUD();
        },

        setupPuzzleData(stage) {
            const titleEl = document.getElementById('stage-arena-title');
            const subEl = document.getElementById('stage-arena-subtitle');
            const qEl = document.getElementById('stage-question-text');
            const hintFeed = document.getElementById('stage-hint-feed');
            const guardianEl = document.getElementById('guardian-avatar');
            const char = getActiveCharacter();

            titleEl.innerText = stage.name;
            subEl.innerText = stage.desc;
            this.puzzleMeta = null;

            if (stage.mode === 'classic_hilo') {
                guardianEl.innerText = '👾';
                this.targetNumber = Math.floor(Math.random() * (this.maxPossible - this.minPossible + 1)) + this.minPossible;
                qEl.innerText = `"Aku memikirkan angka antara ${this.minPossible} dan ${this.maxPossible}. Tebaklah angkaku!"`;
            } else if (stage.mode === 'algebra') {
                guardianEl.innerText = '🗿';
                const xVal = Math.floor(Math.random() * 20) + 1;
                const a = Math.floor(Math.random() * 4) + 2;
                const b = Math.floor(Math.random() * 15) + 3;
                const c = a * xVal + b;
                this.targetNumber = xVal;
                this.minPossible = 1;
                this.maxPossible = 25;
                this.puzzleMeta = { type: 'algebra', a, b, c };
                qEl.innerText = `Pecahkan nilai X: "${a}x + ${b} = ${c}". Berapakah nilai x?`;
            } else if (stage.mode === 'pattern') {
                guardianEl.innerText = '🦊';
                const fib = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
                const startIdx = Math.floor(Math.random() * 4);
                const seq = fib.slice(startIdx, startIdx + 4);
                this.targetNumber = fib[startIdx + 4];
                this.minPossible = 1;
                this.maxPossible = 100;
                this.puzzleMeta = { type: 'pattern', seq };
                qEl.innerText = `Lengkapi barisan angka deret ini: "${seq.join(', ')}, ?"`;
            } else if (stage.mode === 'calculus') {
                guardianEl.innerText = '🐉';
                const a = Math.floor(Math.random() * 3) + 2;
                const n = Math.floor(Math.random() * 5) + 2;
                this.targetNumber = 2 * a * n;
                this.minPossible = 1;
                this.maxPossible = 100;
                this.puzzleMeta = { type: 'calculus', a, n };
                qEl.innerText = `Jika f(x) = ${a}x², hitung nilai turunan f'(${n})! (Gunakan trik rumus di Perpustakaan)`;
            }

            if (char.id === 'alya') {
                const isEven = this.targetNumber % 2 === 0;
                const div5 = this.targetNumber % 5 === 0;
                hintFeed.innerText = `🌸 Formula Sight (Alya): Target adalah angka ${isEven ? 'GENAP' : 'GANJIL'}${div5 ? ' dan kelipatan 5!' : '.'}`;
            } else {
                hintFeed.innerText = '💡 Masukkan angka tebakan pertamamu di bawah!';
            }

            if (this.hasAb('prime_sensor')) {
                hintFeed.innerText += isPrime(this.targetNumber)
                    ? ' | 🔍 Sensor Prima: Bilangan PRIMA!'
                    : ' | 🔍 Sensor Prima: Bilangan KOMPOSIT / bukan prima.';
            }
            if (stage.mode === 'algebra' || stage.mode === 'calculus') {
                hintFeed.innerText += this.syncNote();
            }
        },

        renderArenaHUD() {
            this.refreshAbilityButtons();
            this.renderBattleStatus();
            const timerBox = document.getElementById('stage-timer-display');
            const timerIcon = document.getElementById('stage-timer-icon');
            const secondsEl = document.getElementById('stage-seconds-left');
            const timerUnit = document.getElementById('stage-timer-unit');

            if (this.isPhysicsMode && this.physicsNoTimer) {
                if (timerIcon) timerIcon.innerText = '♾️';
                secondsEl.innerText = 'Tanpa Timer';
                if (timerUnit) timerUnit.innerText = '';
                timerBox.classList.add('analysis-mode');
            } else {
                if (timerIcon) timerIcon.innerText = '⏱️';
                secondsEl.innerText = this.timeLeft;
                if (timerUnit) timerUnit.innerText = 's';
                timerBox.classList.remove('analysis-mode');
            }

            if (this.isPhysicsMode) {
                const total = this.currentStage ? this.physicsQuestions().length : 0;
                document.getElementById('stage-hearts-display').innerText =
                    `📝 ${this.physicsQuestionIndex + 1}/${total} • ✅ ${this.physicsCorrectCount}`;

                document.getElementById('count-hint-left').innerText = this.hintsLeft;
                document.getElementById('count-deep-left').innerText = this.deepLeft;
                document.getElementById('count-timestop-left').innerText = this.timeStopsLeft;

                document.getElementById('btn-ability-hint').disabled = this.hintsLeft <= 0 || this.physicsAwaitingNext;
                document.getElementById('btn-ability-deep').disabled = this.deepLeft <= 0 || this.physicsAwaitingNext;
                document.getElementById('btn-ability-timestop').disabled =
                    this.physicsNoTimer || this.timeStopsLeft <= 0 || this.physicsAwaitingNext;
                return;
            }

            let hearts = '';
            for (let i = 0; i < this.guessesLeft; i++) hearts += '❤️';
            if (this.shieldCharges > 0) hearts += ' 🛡️';
            document.getElementById('stage-hearts-display').innerText = hearts || '💔';

            document.getElementById('count-hint-left').innerText = this.hintsLeft;
            document.getElementById('count-deep-left').innerText = this.deepLeft;
            document.getElementById('count-timestop-left').innerText = this.timeStopsLeft;

            document.getElementById('btn-ability-hint').disabled = this.hintsLeft <= 0;
            document.getElementById('btn-ability-deep').disabled = this.deepLeft <= 0;
            document.getElementById('btn-ability-timestop').disabled = this.timeStopsLeft <= 0;
        },

        startTimer() {
            clearInterval(this.timerInterval);
            const char = getActiveCharacter();
            const intervalSpeed = (char.id === 'ren') ? 1200 : 1000;

            this.timerInterval = setInterval(() => {
                if (this.isTimeStopped || this.physicsAwaitingNext) return;
                this.timeLeft--;
                document.getElementById('stage-seconds-left').innerText = this.timeLeft;

                if (this.timeLeft <= 0) {
                    if (this.isEndlessMode) {
                        this.endEndlessMode('Waktu habis!');
                    } else {
                        this.endStage(false, 'Waktu habis! Kamu kehabisan waktu berpikir.');
                    }
                }
            }, intervalSpeed);
        },

        submitGuess() {
            if (this.isPhysicsMode) {
                this.submitPhysicsGuess();
                return;
            }

            const input = document.getElementById('stage-guess-input');
            const val = parseInt(input.value, 10);
            if (isNaN(val)) return;

            if (this.isBossMode) { this.submitBossGuess(val); return; }
            if (this.isEndlessMode) { this.submitEndlessGuess(val); return; }

            const hintFeed = document.getElementById('stage-hint-feed');
            const logEl = document.getElementById('stage-history-log');

            if (val === this.targetNumber) {
                if (AudioEngine.playComboHit) AudioEngine.playComboHit(2, true);
                else AudioEngine.playSuccess();
                this.showFx('✨ TEPAT!', 'crit');
                this.spawnSparkBurst(true);
                this.hitFx('hit');
                this.endStage(true, `Hebat! Angka rahasia yang tepat adalah ${this.targetNumber}!`);
                return;
            }

            // Wrong guess
            AudioEngine.playWrong();
            const char = getActiveCharacter();

            // Kanna's innate special
            let mistakeNullified = false;
            if (char.id === 'kanna' && Math.random() < 0.4) {
                mistakeNullified = true;
                hintFeed.innerText = '🎰 Lucky Blessing! Kesalahan tebakan tidak mengurangi nyawamu!';
            }

            let shieldNote = '';
            if (!mistakeNullified) {
                if (this.shieldCharges > 0) {
                    this.shieldCharges--;
                    shieldNote = ' 🛡️ Calculated Shield menahan penalti kesalahan! Nyawa tidak berkurang.';
                } else {
                    this.guessesLeft--;
                }
            }

            this.hitFx('shake');
            this.showFx(
                mistakeNullified ? '🎰 LUCKY!' : (shieldNote ? '🛡️ SHIELD!' : '❌ -1 ❤️'),
                (mistakeNullified || shieldNote) ? 'crit' : 'bad'
            );

            let clue = '';
            if (val < this.targetNumber) {
                clue = `Angka ${val} TERLALU KECIL! ⬆️`;
                this.minPossible = Math.max(this.minPossible, val + 1);
            } else {
                clue = `Angka ${val} TERLALU BESAR! ⬇️`;
                this.maxPossible = Math.min(this.maxPossible, val - 1);
            }

            hintFeed.innerText = `${clue} (Rentang saat ini: ${this.minPossible} - ${this.maxPossible})${shieldNote}`;
            logEl.innerText = `Tebakan: ${val} -> ${clue}${this.lensSuffix()}`;

            this.renderArenaHUD();
            input.value = '';
            input.focus();

            if (this.guessesLeft <= 0) {
                this.endStage(false, `Kesempatan habis! Angka rahasia sebenarnya adalah ${this.targetNumber}.`);
            }
        },

        submitPhysicsGuess() {
            if (this.physicsAwaitingNext || !this.currentStage) return;

            const input = document.getElementById('stage-guess-input');
            const raw = input.value.trim().replace(',', '.');
            const hintFeed = document.getElementById('stage-hint-feed');

            if (!/^-?\d+(\.\d+)?$/.test(raw)) {
                AudioEngine.playWrong();
                hintFeed.innerText = '⚠️ Masukkan angka yang valid terlebih dahulu (contoh: 34.17 atau -5)!';
                input.focus();
                return;
            }

            const val = parseFloat(raw);
            if (!Number.isFinite(val)) return;

            const q = this.physicsQuestions()[this.physicsQuestionIndex];
            const tol = typeof q.tolerance === 'number' ? q.tolerance : 0.01;
            const isCorrect = Math.abs(val - q.answer) <= tol + 1e-9;

            if (isCorrect) {
                this.physicsCorrectCount++;
                if (AudioEngine.playComboHit) AudioEngine.playComboHit(this.physicsCorrectCount, true);
                else AudioEngine.playSuccess();
                this.showFx(`✅ TEPAT! (${this.physicsCorrectCount})`, 'crit');
                this.spawnSparkBurst(true);
            } else {
                this.physicsWrongCount++;
                AudioEngine.playWrong();
                this.hitFx('shake');
                this.showFx('❌ Kurang Tepat', 'bad');
            }

            // Patch 1.2B: Catat ke Topic Mastery & Antrean Ulas Kesalahan
            if (Numeria.recordStudyAttempt) {
                Numeria.recordStudyAttempt(q, isCorrect);
            }

            this.physicsHistory.push({
                questionId: q.id,
                userVal: raw,
                correct: isCorrect
            });

            this.physicsAwaitingNext = true;
            this.updatePhysicsPaidHintBtn();
            input.disabled = true;
            document.getElementById('btn-submit-guess').disabled = true;

            const total = this.physicsQuestions().length;
            document.getElementById('stage-history-log').innerText =
                `Soal ${this.physicsQuestionIndex + 1}/${total} • Jawabanmu: ${raw}${q.unit ? ' ' + q.unit : ''} (${isCorrect ? 'Benar' : 'Kurang Tepat'})`;

            this.renderArenaHUD();
            this.showPhysicsAnalysis(q, raw, isCorrect);
        },

        showPhysicsAnalysis(q, userDisplayVal, isCorrect) {
            const analysis = q.analysis || {};
            const unitSuffix = q.unit ? ` ${q.unit}` : '';

            document.getElementById('stage-battle-center').style.display = 'none';
            const panel = document.getElementById('physics-analysis-panel');
            panel.style.display = 'flex';

            const banner = document.getElementById('analysis-status-banner');
            banner.classList.remove('correct', 'wrong');
            banner.classList.add(isCorrect ? 'correct' : 'wrong');

            document.getElementById('analysis-status-icon').innerText = isCorrect ? '✅' : '❌';
            document.getElementById('analysis-status-title').innerText = isCorrect
                ? 'Jawaban Tepat! — Analisis Penyelesaian'
                : 'Belum Tepat — Pelajari Analisis Penyelesaian';
            document.getElementById('analysis-topic-label').innerText = `Topik: ${q.topic}`;

            const fmtMath = Numeria.formatMathHtml || escapeHtml;
            document.getElementById('analysis-user-answer').innerText = `${userDisplayVal}${unitSuffix}`;
            document.getElementById('analysis-key-answer').innerHTML = fmtMath(analysis.jawabanAkhir || `${q.answer}${unitSuffix}`);

            document.getElementById('analysis-question-recap').innerHTML =
                `<b>Soal ${this.physicsQuestionIndex + 1}:</b> ${fmtMath(q.question)}`;

            const renderList = (elId, items) => {
                const el = document.getElementById(elId);
                el.innerHTML = '';
                (Array.isArray(items) ? items : []).forEach(line => {
                    const li = document.createElement('li');
                    li.innerHTML = fmtMath(line);
                    el.appendChild(li);
                });
            };

            renderList('analysis-diketahui-list', analysis.diketahui);
            document.getElementById('analysis-ditanyakan-text').innerHTML = fmtMath(analysis.ditanyakan || '-');
            renderList('analysis-rumus-list', analysis.pemrosesanRumus);
            renderList('analysis-perhitungan-list', analysis.perhitunganBertahap);
            document.getElementById('analysis-jawaban-akhir').innerHTML =
                fmtMath(analysis.jawabanAkhir || `${q.answer}${unitSuffix}`);

            const timerNote = document.getElementById('analysis-timer-note');
            timerNote.innerText = this.physicsNoTimer
                ? '♾️ Mode Analisis (Tanpa Timer) aktif — pelajari langkahnya dengan santai.'
                : '⏸️ Timer dijeda sementara kamu membaca Analisis Penyelesaian.';

            const isLast = this.physicsQuestionIndex >= this.physicsQuestions().length - 1;
            const nextBtn = document.getElementById('btn-physics-next');
            nextBtn.innerText = isLast ? 'Selesai & Lihat Hasil Stage 🏁' : 'Lanjut Soal Berikutnya ➡️';

            const scrollBody = document.getElementById('analysis-scroll-body');
            if (scrollBody) scrollBody.scrollTop = 0;
        },

        nextPhysicsQuestion() {
            if (!this.isPhysicsMode || !this.physicsAwaitingNext || !this.currentStage) return;
            AudioEngine.playClick();

            const questions = this.physicsQuestions();
            if (this.physicsQuestionIndex < questions.length - 1) {
                this.physicsQuestionIndex++;
                this.loadPhysicsQuestion();
                return;
            }

            const total = questions.length;
            const passMin = Math.ceil(total * 0.6);
            const won = this.physicsCorrectCount >= passMin;
            const msg = won
                ? `Hebat! Kamu menjawab benar ${this.physicsCorrectCount} dari ${total} soal di ${this.currentStage.name} (minimal lulus ${passMin} benar).`
                : `Skor akhir: ${this.physicsCorrectCount} dari ${total} soal benar (minimal ${passMin} benar untuk lulus). Pelajari kembali Guidebook & analisisnya!`;

            this.endStage(won, msg);
        },

        updatePhysicsPaidHintBtn() {
            const btn = document.getElementById('btn-physics-paid-hint');
            if (!btn) return;
            if (!this.isPhysicsMode) {
                btn.style.display = 'none';
                return;
            }
            btn.style.display = 'flex';
            const tier = this.physicsPaidHintTier || 0;
            if (this.physicsAwaitingNext || tier >= 2) {
                btn.disabled = true;
                btn.innerText = Numeria.t ? Numeria.t('hint.maxUsed') : '💡 Hint Berbayar (Maks)';
            } else if (tier === 0) {
                btn.disabled = false;
                btn.innerText = Numeria.t ? Numeria.t('hint.tier1Btn', { cost: 20 }) : '💡 Rumus Kunci (20 🪙)';
            } else {
                btn.disabled = false;
                btn.innerText = Numeria.t ? Numeria.t('hint.tier2Btn', { cost: 35 }) : '💡 Langkah Awal (35 🪙)';
            }
        },

        usePhysicsPaidHint() {
            if (!this.isPhysicsMode || this.physicsAwaitingNext || !this.currentStage) return;
            const tier = this.physicsPaidHintTier || 0;
            if (tier >= 2) return;
            const cost = tier === 0 ? 20 : 35;
            if (playerState.gold < cost) {
                AudioEngine.playWrong();
                if (Numeria.showToast) {
                    Numeria.showToast(Numeria.t ? Numeria.t('hint.noGold', { cost }) : `Koin tidak cukup (butuh ${cost} Koin)!`, '#ff6584');
                }
                return;
            }
            const q = this.physicsQuestions()[this.physicsQuestionIndex];
            if (!q) return;

            playerState.gold -= cost;
            this.physicsPaidHintTier = tier + 1;
            AudioEngine.playClick();
            saveGame(true);
            updateHUD();

            const analysis = q.analysis || {};
            const fmt = Numeria.formatMathHtml || escapeHtml;
            const hintFeed = document.getElementById('stage-hint-feed');
            if (this.physicsPaidHintTier === 1) {
                const formula = (Array.isArray(analysis.pemrosesanRumus) && analysis.pemrosesanRumus[0]) || q.hint;
                const lbl = Numeria.t ? Numeria.t('hint.tier1Label') : 'Rumus Kunci';
                hintFeed.innerHTML = `🪙 <b>${escapeHtml(lbl)}:</b> ${fmt(formula)}`;
            } else {
                const step = (Array.isArray(analysis.perhitunganBertahap) && analysis.perhitunganBertahap[0]) || q.hint;
                const lbl = Numeria.t ? Numeria.t('hint.tier2Label') : 'Langkah Awal';
                hintFeed.innerHTML = `🪙 <b>${escapeHtml(lbl)}:</b> ${fmt(step)}`;
            }
            this.updatePhysicsPaidHintBtn();
        },

        useHint() {
            if (this.isPhysicsMode) {
                if (this.physicsAwaitingNext || this.hintsLeft <= 0 || !this.currentStage) return;
                const q = this.physicsQuestions()[this.physicsQuestionIndex];
                if (!q) return;
                this.hintsLeft--;
                AudioEngine.playClick();
                document.getElementById('stage-hint-feed').innerHTML = (Numeria.formatMathHtml || escapeHtml)(`💡 Petunjuk Fisika: ${q.hint}`);
                this.renderArenaHUD();
                return;
            }

            if (this.hintsLeft <= 0) return;
            this.hintsLeft--;
            AudioEngine.playClick();
            const hintFeed = document.getElementById('stage-hint-feed');
            hintFeed.innerText = `💡 Petunjuk Ekstra: Angka rahasia berada di rentang ${this.minPossible} s.d ${this.maxPossible}.`;
            this.renderArenaHUD();
        },

        useDeepAnalysis() {
            if (this.isPhysicsMode) {
                if (this.physicsAwaitingNext || this.deepLeft <= 0 || !this.currentStage) return;
                const q = this.physicsQuestions()[this.physicsQuestionIndex];
                if (!q) return;
                this.deepLeft--;
                AudioEngine.playSuccess();
                const steps = (q.analysis && Array.isArray(q.analysis.pemrosesanRumus)) ? q.analysis.pemrosesanRumus : [];
                const preview = steps.slice(0, 2).join(' → ');
                document.getElementById('stage-hint-feed').innerHTML =
                    (Numeria.formatMathHtml || escapeHtml)(`🔬 Deep Analysis Rumus: ${preview || q.hint}`);
                this.renderArenaHUD();
                return;
            }

            if (this.deepLeft <= 0) return;
            this.deepLeft--;
            AudioEngine.playSuccess();
            const hintFeed = document.getElementById('stage-hint-feed');

            const mid = Math.round((this.minPossible + this.maxPossible) / 2);
            if (this.targetNumber <= mid) {
                this.maxPossible = mid;
            } else {
                this.minPossible = mid;
            }

            hintFeed.innerText = `🔬 Deep Analysis: Rentang dipotong separuh! Sekarang target di antara ${this.minPossible} dan ${this.maxPossible}!`;
            this.renderArenaHUD();
        },

        useTimeStop() {
            if (this.isPhysicsMode && (this.physicsNoTimer || this.physicsAwaitingNext)) return;
            if (this.timeStopsLeft <= 0 || this.isTimeStopped) return;
            this.timeStopsLeft--;
            this.isTimeStopped = true;
            AudioEngine.playTimeStop();

            const timerBox = document.getElementById('stage-timer-display');
            timerBox.classList.add('time-stopped');
            document.getElementById('stage-hint-feed').innerText = '⏳ TIME STOP! Waktu dihentikan selama 5 detik penuh!';

            this.renderArenaHUD();

            clearTimeout(this.timeStopTimeout);
            this.timeStopTimeout = setTimeout(() => {
                this.isTimeStopped = false;
                timerBox.classList.remove('time-stopped');
                document.getElementById('stage-hint-feed').innerText = '⏳ Waktu kembali berjalan normal!';
            }, 5000);
        },

        useOmniscientLens() {
            if (this.lensLeft <= 0 || !this.currentStage) return;
            if (this.isPhysicsMode && this.physicsAwaitingNext) return;
            const hintFeed = document.getElementById('stage-hint-feed');

            if (this.isPhysicsMode) {
                const q = this.physicsQuestions()[this.physicsQuestionIndex];
                if (!q) return;
                this.lensLeft--;
                AudioEngine.playSuccess();
                const sign = q.answer < 0 ? 'NEGATIF' : (q.answer === 0 ? 'NOL' : 'POSITIF');
                const digits = String(Math.abs(q.answer)).replace('.', '').replace(/^0+/, '');
                const first = digits ? digits[0] : '0';
                hintFeed.innerText = `🔮 Omniscient Lens: jawaban bernilai ${sign}, digit signifikan pertamanya adalah ${first}.`;
            } else {
                this.lensLeft--;
                AudioEngine.playSuccess();
                const t = this.targetNumber;
                const lo = Math.max(this.minPossible, t - Math.floor(Math.random() * 3));
                const hi = Math.min(this.maxPossible, lo + 2);
                this.minPossible = lo;
                this.maxPossible = hi;
                hintFeed.innerText = `🔮 Omniscient Lens: digit pertama angka rahasia adalah ${String(t)[0]}! Kini hanya tersisa rentang ${lo} – ${hi}.`;
                document.getElementById('stage-history-log').innerText += this.lensSuffix();
            }
            this.renderArenaHUD();
        },

        useFocusPotion() {
            if (this.potionCount() <= 0) return;
            if (this.isPhysicsMode && (this.physicsNoTimer || this.physicsAwaitingNext)) return;
            playerState.consumables.focusPotion--;
            this.timeLeft += 15;
            AudioEngine.playSuccess();
            saveGame();
            updateHUD();
            document.getElementById('stage-hint-feed').innerText = '🧪 Ramuan Fokus diminum! +15 detik ditambahkan ke timer stage.';
            this.renderArenaHUD();
        },

        useCharSpecial() {
            if (this.charSpecLeft <= 0 || !this.currentStage) return;
            if (this.isPhysicsMode && this.physicsAwaitingNext) return;
            const char = getActiveCharacter();
            const hintFeed = document.getElementById('stage-hint-feed');

            if (char.id === 'daisuke') {
                this.charSpecLeft--;
                AudioEngine.playSuccess();
                let msg = '⚡ Instant Recovery!';
                if (!this.isPhysicsMode) {
                    const maxG = this.isBossMode ? 5 : (this.currentStage.maxGuesses || 7);
                    this.guessesLeft = Math.min(maxG, this.guessesLeft + 1);
                    msg += ' +1 nyawa pulih';
                }
                if (!(this.isPhysicsMode && this.physicsNoTimer)) {
                    this.timeLeft += 5;
                    msg += ' & +5 detik.';
                }
                hintFeed.innerText = msg;
            } else if (char.id === 'elena') {
                this.charSpecLeft--;
                AudioEngine.playSuccess();
                let formula = '';
                if (this.isPhysicsMode) {
                    const q = this.physicsQuestions()[this.physicsQuestionIndex];
                    const rumus = q && q.analysis && q.analysis.pemrosesanRumus;
                    formula = Array.isArray(rumus) && rumus.length ? rumus[rumus.length - 1] : (q ? q.hint : '');
                } else {
                    const m = this.puzzleMeta;
                    if (m && m.type === 'algebra') {
                        formula = `ax + b = c → x = (c − b) / a → x = (${m.c} − ${m.b}) / ${m.a}`;
                    } else if (m && m.type === 'pattern') {
                        const s = m.seq;
                        if (m.rule === 'aritmetika') {
                            formula = `Barisan aritmetika: beda = ${m.d}; suku berikut = ${s[s.length - 1]} + ${m.d} = ?`;
                        } else if (m.rule === 'geometri') {
                            formula = `Barisan geometri: rasio = ${m.r}; suku berikut = ${s[s.length - 1]} × ${m.r} = ?`;
                        } else {
                            formula = `Pola Fibonacci: suku berikut = dua suku terakhir dijumlahkan → ${s[s.length - 2]} + ${s[s.length - 1]} = ?`;
                        }
                    } else if (m && m.type === 'calculus') {
                        if (m.variant === 2) {
                            formula = `f(x) = a·x² + b·x → f'(x) = 2·a·x + b → f'(${m.n}) = 2 × ${m.a} × ${m.n} + ${m.b}`;
                        } else if (m.variant === 3) {
                            formula = `f(x) = a·x³ → f'(x) = 3·a·x² → f'(${m.n}) = 3 × ${m.a} × ${m.n}²`;
                        } else {
                            formula = `f(x) = a·x² → f'(x) = 2·a·x → f'(${m.n}) = 2 × ${m.a} × ${m.n}`;
                        }
                    } else {
                        const mid = Math.round((this.minPossible + this.maxPossible) / 2);
                        formula = `Binary Search: tebak titik tengah (min + maks) / 2 = ${mid} pada rentang ${this.minPossible}–${this.maxPossible}`;
                    }
                }
                hintFeed.innerHTML = (Numeria.formatMathHtml || escapeHtml)(`📖 Formula Revelation: ${formula}`);
            }
            this.renderArenaHUD();
        },

        // =====================================================
        // TAHAP 2: Generator puzzle, Boss Battle & Mode Endless
        // =====================================================
        rand(a, b) {
            return Math.floor(Math.random() * (b - a + 1)) + a;
        },

        genPuzzle(kind) {
            const r = (a, b) => this.rand(a, b);
            if (kind === 'hilo') {
                const max = 30;
                return {
                    guardian: '👾', target: r(1, max), min: 1, max, meta: { type: 'hilo' },
                    text: `"Aku memikirkan angka antara 1 dan ${max}. Tebaklah angkaku!"`
                };
            }
            if (kind === 'algebra') {
                const x = r(1, 20), a = r(2, 5), b = r(3, 17), c = a * x + b;
                return {
                    guardian: '🗿', target: x, min: 1, max: 25, meta: { type: 'algebra', a, b, c },
                    text: `Pecahkan nilai X: "${a}x + ${b} = ${c}". Berapakah nilai x?`
                };
            }
            if (kind === 'arith') {
                const s = r(2, 9), d = r(2, 6);
                const seq = [s, s + d, s + 2 * d, s + 3 * d];
                return {
                    guardian: '🦊', target: s + 4 * d, min: 1, max: 100, meta: { type: 'pattern', rule: 'aritmetika', seq, d },
                    text: `Lengkapi barisan aritmetika ini: "${seq.join(', ')}, ?"`
                };
            }
            if (kind === 'geom') {
                const s = r(1, 3), q = r(2, 3);
                const seq = [s, s * q, s * q * q, s * q * q * q];
                return {
                    guardian: '🦊', target: s * Math.pow(q, 4), min: 1, max: 300, meta: { type: 'pattern', rule: 'geometri', seq, r: q },
                    text: `Lengkapi barisan geometri ini: "${seq.join(', ')}, ?"`
                };
            }
            if (kind === 'fib') {
                const fib = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
                const i = r(0, 3);
                const seq = fib.slice(i, i + 4);
                return {
                    guardian: '🦊', target: fib[i + 4], min: 1, max: 100, meta: { type: 'pattern', rule: 'fibonacci', seq },
                    text: `Lengkapi barisan deret ini: "${seq.join(', ')}, ?"`
                };
            }
            if (kind === 'calc2') {
                const a = r(1, 4), b = r(1, 9), n = r(2, 6);
                return {
                    guardian: '🐉', target: 2 * a * n + b, min: 1, max: 100, meta: { type: 'calculus', variant: 2, a, b, n },
                    text: `Jika f(x) = ${a === 1 ? '' : a}x² + ${b}x, hitung nilai turunan f'(${n})!`
                };
            }
            if (kind === 'calc3') {
                const a = r(1, 3), n = r(2, 4);
                return {
                    guardian: '🐉', target: 3 * a * n * n, min: 1, max: 200, meta: { type: 'calculus', variant: 3, a, n },
                    text: `Jika f(x) = ${a === 1 ? '' : a}x³, hitung nilai turunan f'(${n})!`
                };
            }
            // calc1 (default)
            const a = r(2, 4), n = r(2, 6);
            return {
                guardian: '🐉', target: 2 * a * n, min: 1, max: 100, meta: { type: 'calculus', variant: 1, a, n },
                text: `Jika f(x) = ${a}x², hitung nilai turunan f'(${n})!`
            };
        },

        applyPuzzle(p) {
            const char = getActiveCharacter();
            const hintFeed = document.getElementById('stage-hint-feed');
            this.targetNumber = p.target;
            this.minPossible = p.min;
            this.maxPossible = p.max;
            this.puzzleMeta = p.meta;
            document.getElementById('guardian-avatar').innerText = p.guardian;
            document.getElementById('stage-question-text').innerText = p.text;

            if (char.id === 'alya') {
                const isEven = this.targetNumber % 2 === 0;
                const div5 = this.targetNumber % 5 === 0;
                hintFeed.innerText = `🌸 Formula Sight (Alya): Target adalah angka ${isEven ? 'GENAP' : 'GANJIL'}${div5 ? ' dan kelipatan 5!' : '.'}`;
            } else {
                hintFeed.innerText = '💡 Masukkan angka tebakanmu di bawah!';
            }
            if (this.hasAb('prime_sensor')) {
                hintFeed.innerText += isPrime(this.targetNumber)
                    ? ' | 🔍 Sensor Prima: Bilangan PRIMA!'
                    : ' | 🔍 Sensor Prima: Bilangan KOMPOSIT / bukan prima.';
            }
            if (p.meta && (p.meta.type === 'algebra' || p.meta.type === 'calculus')) {
                hintFeed.innerText += this.syncNote();
            }

            this.questionStartTime = Date.now();
            const input = document.getElementById('stage-guess-input');
            input.value = '';
            input.disabled = false;
            input.focus();
            document.getElementById('stage-history-log').innerText = 'Riwayat: Belum ada tebakan.' + this.lensSuffix();
        },

        applyWrongGuess(val) {
            AudioEngine.playWrong();
            const char = getActiveCharacter();
            let note = '';
            let nullified = false;
            if (char.id === 'kanna' && Math.random() < 0.4) {
                nullified = true;
                note = ' 🎰 Lucky Blessing! Nyawa tidak berkurang.';
            }
            if (!nullified) {
                if (this.shieldCharges > 0) {
                    this.shieldCharges--;
                    note = ' 🛡️ Calculated Shield menahan penalti kesalahan! Nyawa tidak berkurang.';
                } else {
                    this.guessesLeft--;
                }
            }
            let clue;
            if (val < this.targetNumber) {
                clue = `Angka ${val} TERLALU KECIL! ⬆️`;
                this.minPossible = Math.max(this.minPossible, val + 1);
            } else {
                clue = `Angka ${val} TERLALU BESAR! ⬇️`;
                this.maxPossible = Math.min(this.maxPossible, val - 1);
            }
            document.getElementById('stage-hint-feed').innerText =
                `${clue} (Rentang saat ini: ${this.minPossible} - ${this.maxPossible})${note}`;
            document.getElementById('stage-history-log').innerText = `Tebakan: ${val} -> ${clue}${this.lensSuffix()}`;
            const input = document.getElementById('stage-guess-input');
            input.value = '';
            input.focus();
        },

        showFx(text, cls = '') {
            const el = document.getElementById('battle-float-fx');
            if (!el) return;
            clearTimeout(this.fxTimeout);
            el.className = 'battle-float-fx';
            void el.offsetWidth;
            el.textContent = text;
            el.className = 'battle-float-fx show' + (cls ? ' ' + cls : '');
            this.fxTimeout = setTimeout(() => { el.className = 'battle-float-fx'; }, 1200);
        },

        spawnSparkBurst(isCrit = false) {
            const particlesToggle = document.getElementById('setting-particles');
            if (particlesToggle && !particlesToggle.checked) return;
            const host = document.getElementById('stage-battle-center');
            if (!host) return;
            const count = isCrit ? 12 : 7;
            const colors = isCrit ? ['#ffd152', '#00f2fe', '#ff6584', '#00e676'] : ['#4fc3f7', '#b388ff', '#ffffff'];
            for (let i = 0; i < count; i++) {
                const sp = document.createElement('span');
                sp.className = 'battle-spark';
                const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
                const dist = 48 + Math.random() * (isCrit ? 64 : 36);
                sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
                sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
                sp.style.background = colors[i % colors.length];
                host.appendChild(sp);
                setTimeout(() => sp.remove(), 620);
            }
        },

        hitFx(kind) {
            const guardianEl = document.getElementById('guardian-avatar');
            const arenaEl = document.getElementById('stage-battle-center');
            clearTimeout(this.hitTimeout);
            if (kind === 'hit' && guardianEl) {
                guardianEl.classList.remove('guardian-hit');
                void guardianEl.offsetWidth;
                guardianEl.classList.add('guardian-hit');
            } else if (kind === 'heavy') {
                if (guardianEl) {
                    guardianEl.classList.remove('guardian-hit');
                    void guardianEl.offsetWidth;
                    guardianEl.classList.add('guardian-hit');
                }
                if (arenaEl) {
                    arenaEl.classList.remove('arena-shake');
                    void arenaEl.offsetWidth;
                    arenaEl.classList.add('arena-shake');
                }
            } else if (kind === 'shake' && arenaEl) {
                arenaEl.classList.remove('arena-shake');
                void arenaEl.offsetWidth;
                arenaEl.classList.add('arena-shake');
            }
            this.hitTimeout = setTimeout(() => {
                if (guardianEl) guardianEl.classList.remove('guardian-hit');
                if (arenaEl) arenaEl.classList.remove('arena-shake');
            }, 450);
        },

        renderBattleStatus() {
            const strip = document.getElementById('battle-status-strip');
            const bossPanel = document.getElementById('boss-hud-panel');
            if (!strip || !bossPanel) return;
            if (!this.isBossMode && !this.isEndlessMode) {
                strip.style.display = 'none';
                bossPanel.style.display = 'none';
                return;
            }
            strip.style.display = 'flex';
            const comboEl = document.getElementById('battle-combo-badge');
            const scoreEl = document.getElementById('battle-score-badge');
            comboEl.innerText = `🔥 COMBO x${this.combo}`;
            comboEl.classList.remove('hot');
            if (this.combo >= 2) {
                void comboEl.offsetWidth;
                comboEl.classList.add('hot');
            }
            scoreEl.innerText = this.isEndlessMode
                ? `⭐ Skor: ${this.endlessScore} • 🌊 Gelombang ${this.endlessWave}`
                : `🎯 Combo Terbaik: x${this.maxCombo}`;

            if (this.isBossMode) {
                bossPanel.style.display = 'flex';
                const phaseNames = { 1: 'PENJAGA', 2: 'PENGUASA', 3: 'MURKA 🔥' };
                const badge = document.getElementById('boss-phase-badge');
                badge.innerText = `🐉 FASE ${this.bossPhase}/3 • ${phaseNames[this.bossPhase] || 'BOSS'}`;
                badge.classList.toggle('enraged', this.bossPhase === 3);
                const fill = document.getElementById('boss-hp-fill');
                fill.style.width = `${Math.max(0, (this.bossHp / this.bossMaxHp) * 100)}%`;
                fill.classList.toggle('enraged', this.bossPhase === 3);
                document.getElementById('boss-hp-text').innerText = `${Math.max(0, this.bossHp)} / ${this.bossMaxHp} HP`;
            } else {
                bossPanel.style.display = 'none';
            }
        },

        // ---------- Boss Battle (Stage 5) ----------
        beginBoss(stage) {
            this.isBossMode = true;
            this.isEndlessMode = false;
            this.bossMaxHp = 100;
            this.bossHp = 100;
            this.bossPhase = 1;
            this.combo = 0;
            this.maxCombo = 0;
            this.bossBonusGold = 0;
            this.guessesLeft = 5;
            this.timeLeft = 75 + (this.hasAb('time_hourglass') ? 10 : 0);
            this.loadBossRound();
        },

        loadBossRound() {
            const phase = this.bossHp > 65 ? 1 : (this.bossHp > 35 ? 2 : 3);
            const prevPhase = this.bossPhase;
            this.bossPhase = phase;
            const pick = arr => arr[this.rand(0, arr.length - 1)];
            const kind = phase === 1 ? pick(['algebra', 'arith', 'fib'])
                : (phase === 2 ? 'calc1' : pick(['calc2', 'calc3']));
            const p = this.genPuzzle(kind);
            p.guardian = { 1: '🗿', 2: '🐉', 3: '👹' }[phase];
            this.applyPuzzle(p);

            document.getElementById('stage-arena-subtitle').innerText =
                `Fase ${phase}/3 • Jawab benar untuk melukai Boss! Cepat (≤12 detik) = serangan KRITIKAL!`;
            if (phase > prevPhase) {
                const hintFeed = document.getElementById('stage-hint-feed');
                hintFeed.innerText = (phase === 3 ? '🔥 BOSS MENGAMUK! Fase 3 dimulai — soal makin sulit! ' : '⚠️ Fase 2 dimulai — Boss berganti ke soal Kalkulus! ') + hintFeed.innerText;
            }
            this.renderBattleStatus();
        },

        submitBossGuess(val) {
            if (val === this.targetNumber) {
                const elapsed = (Date.now() - this.questionStartTime) / 1000;
                const char = getActiveCharacter();
                const isCrit = elapsed <= 12 || Math.random() < ((char.stats && char.stats.intuisi) || 0) / 250;
                this.combo++;
                this.maxCombo = Math.max(this.maxCombo, this.combo);
                const dmg = isCrit ? 35 : 25;
                this.bossHp = Math.max(0, this.bossHp - dmg);
                this.timeLeft += 6;
                if (AudioEngine.playComboHit) AudioEngine.playComboHit(this.combo, isCrit);
                else AudioEngine.playHit(isCrit);
                this.showFx(isCrit ? `⚡ CRIT -${dmg} HP! (x${this.combo})` : `-${dmg} HP (x${this.combo})`, isCrit ? 'crit' : '');
                this.spawnSparkBurst(isCrit);
                this.hitFx(isCrit ? 'heavy' : 'hit');

                if (this.bossHp <= 0) {
                    this.renderBattleStatus();
                    AudioEngine.playBossDefeat();
                    this.bossBonusGold = this.maxCombo * 15;
                    this.endStage(true, `Boss tumbang! Combo terbaik x${this.maxCombo} (bonus +${this.bossBonusGold} Koin).`);
                    return;
                }
                this.renderArenaHUD();
                this.loadBossRound();
                return;
            }

            this.applyWrongGuess(val);
            this.combo = 0;
            this.hitFx('shake');
            this.showFx('Combo putus!', 'bad');
            this.renderArenaHUD();
            if (this.guessesLeft <= 0) {
                this.endStage(false, `Kesempatan habis! Boss masih memiliki ${this.bossHp} HP. Angka rahasia tadi adalah ${this.targetNumber}.`);
            }
        },

        // ---------- Mode Endless ----------
        startEndlessMode() {
            this.cleanupStage();
            this.isPhysicsMode = false;
            this.isBossMode = false;
            this.isEndlessMode = true;
            this.currentStage = { id: 'endless', name: '🔥 Mode Endless', maxGuesses: 5, timeLimit: 45, rewardGold: 0, rewardTokens: 0 };

            ['stage-physics-topic-badge', 'stage-unit-badge', 'btn-stage-physics-book', 'btn-physics-paid-hint'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            const inputEl = document.getElementById('stage-guess-input');
            inputEl.type = 'number';
            inputEl.setAttribute('step', '1');
            inputEl.removeAttribute('inputmode');
            inputEl.placeholder = '00';
            inputEl.disabled = false;
            inputEl.classList.remove('physics-input');
            const submitBtn = document.getElementById('btn-submit-guess');
            submitBtn.innerText = 'Tebak! 🎯';
            submitBtn.disabled = false;

            const char = getActiveCharacter();
            this.guessesLeft = 5;
            this.timeLeft = 45 + (this.hasAb('time_hourglass') ? 10 : 0);
            this.hintsLeft = this.hasAb('extra_hint_1') ? 2 : 1;
            this.timeStopsLeft = (char.id === 'ren') ? 2 : 1;
            this.deepLeft = (char.id === 'alya') ? 2 : 1;
            this.initAbilityState();

            this.endlessWave = 1;
            this.endlessScore = 0;
            this.combo = 0;
            this.maxCombo = 0;

            document.getElementById('stage-arena-title').innerText = this.currentStage.name;
            this.loadEndlessWave();

            showScreen('screen-stage');
            this.renderArenaHUD();
            this.startTimer();
            inputEl.value = '';
            inputEl.focus();
        },

        loadEndlessWave() {
            const w = this.endlessWave;
            const pick = arr => arr[this.rand(0, arr.length - 1)];
            let kind;
            if (w <= 2) kind = pick(['hilo', 'hilo', 'algebra']);
            else if (w <= 4) kind = pick(['algebra', 'arith', 'geom', 'fib']);
            else kind = pick(['calc1', 'calc2', 'calc3', 'algebra', 'arith', 'fib']);
            this.applyPuzzle(this.genPuzzle(kind));
            document.getElementById('stage-arena-subtitle').innerText = `🌊 Gelombang ${w} • Tebak cepat untuk combo!`;
            this.renderBattleStatus();
        },

        submitEndlessGuess(val) {
            if (val === this.targetNumber) {
                this.combo++;
                this.maxCombo = Math.max(this.maxCombo, this.combo);
                const pts = 100 * this.combo;
                this.endlessScore += pts;
                this.timeLeft += 8;
                this.endlessWave++;
                if (AudioEngine.playComboHit) AudioEngine.playComboHit(this.combo, this.combo >= 3);
                else AudioEngine.playHit(this.combo >= 3);
                this.showFx(`🔥 +${pts} pts (x${this.combo}) • +8s`, this.combo >= 3 ? 'crit' : '');
                this.spawnSparkBurst(this.combo >= 3);
                this.hitFx(this.combo >= 3 ? 'heavy' : 'hit');
                this.renderArenaHUD();
                this.loadEndlessWave();
                return;
            }

            this.applyWrongGuess(val);
            this.combo = 0;
            this.hitFx('shake');
            this.showFx('Combo putus!', 'bad');
            this.renderArenaHUD();
            if (this.guessesLeft <= 0) {
                this.endEndlessMode('Kesempatan habis!');
            }
        },

        endEndlessMode(reason) {
            if (!this.isEndlessMode) return;
            const waves = Math.max(0, this.endlessWave - 1);
            const goldWon = waves * 35;
            const tokensWon = Math.floor(waves / 3);
            const score = this.endlessScore;
            const bestBefore = playerState.endlessBestScore || 0;
            const newScoreRecord = score > bestBefore;
            if (newScoreRecord) playerState.endlessBestScore = score;
            if (waves > (playerState.endlessBestWave || 0)) playerState.endlessBestWave = waves;
            saveGame();

            this.currentStage.rewardGold = goldWon;
            this.currentStage.rewardTokens = tokensWon;
            const msg = `${reason} Gelombang selesai: ${waves} • Skor: ${score} • Combo terbaik: x${this.maxCombo}. ` +
                (newScoreRecord && score > 0 ? '🏆 Rekor skor baru!' : `(Rekor skor: ${playerState.endlessBestScore})`);
            this.endStage(waves > 0, msg);

            document.getElementById('result-icon').innerText = '🔥';
            const titleEl = document.getElementById('result-title');
            titleEl.innerText = 'Mode Endless Selesai!';
            titleEl.style.color = 'var(--accent-gold)';
        },

        endStage(won, message) {
            const wasBossMode = this.isBossMode;
            const wasEndlessMode = this.isEndlessMode;
            const wasEndlessWave = this.endlessWave || 0;
            this.cleanupStage();

            const modal = document.getElementById('modal-stage-result');
            const icon = document.getElementById('result-icon');
            const title = document.getElementById('result-title');
            const desc = document.getElementById('result-desc');
            const rewardsBox = document.getElementById('result-rewards');

            desc.innerText = message;

            if (won) {
                icon.innerText = '🏆';
                title.innerText = Numeria.t ? Numeria.t('stage.winTitle') : 'Kemenangan Luar Biasa!';
                title.style.color = 'var(--accent-green)';
                rewardsBox.style.display = 'flex';

                let goldWon = (typeof this.currentStage.rewardGold === 'number') ? this.currentStage.rewardGold : 100;
                let tokensWon = (typeof this.currentStage.rewardTokens === 'number') ? this.currentStage.rewardTokens : 2;

                const char = getActiveCharacter();
                if (char.id === 'kanna') {
                    goldWon = Math.round(goldWon * 1.5);
                    if (Math.random() < 0.4) tokensWon += 1;
                }

                if (this.hasAb('double_token_blessing') && Math.random() < 0.5) {
                    tokensWon += 1;
                    desc.innerText += '\n🎟️ Token Magnet aktif (+1 Token)!';
                }

                if (this.bossBonusGold > 0) {
                    goldWon += this.bossBonusGold;
                    this.bossBonusGold = 0;
                }

                document.getElementById('reward-gold-val').innerText = goldWon;
                document.getElementById('reward-tokens-val').innerText = tokensWon;

                playerState.gold += goldWon;
                playerState.tokens += tokensWon;
                if (!playerState.stats) playerState.stats = { stagesCleared: 0, bossDefeats: 0, gachaSpins: 0, questsClaimed: 0 };
                playerState.stats.stagesCleared = (playerState.stats.stagesCleared || 0) + 1;
                if (wasBossMode) {
                    playerState.stats.bossDefeats = (playerState.stats.bossDefeats || 0) + 1;
                }

                // Hitung EXP & update Quest + cek Epilog VN pertama kali
                let expWon = 65;
                if (wasEndlessMode) {
                    expWon = Math.max(25, (wasEndlessWave || 1) * 25);
                    if (Numeria.updateQuestProgress) {
                        Numeria.updateQuestProgress('q_endless_wave3', wasEndlessWave, 'set');
                    }
                } else if (wasBossMode) {
                    expWon = 140;
                    if (Numeria.updateQuestProgress) {
                        Numeria.updateQuestProgress('q_defeat_boss', 1, 'set');
                    }
                    if (!playerState.epiloguesSeen) playerState.epiloguesSeen = { boss: false, physics: false };
                    if (!playerState.epiloguesSeen.boss) {
                        playerState.epiloguesSeen.boss = true;
                        Numeria.pendingEpilogue = 'boss';
                    }
                } else if (this.isPhysicsMode) {
                    expWon = 90;
                    if (!Array.isArray(playerState.completedPhysicsStages)) {
                        playerState.completedPhysicsStages = [];
                    }
                    if (!playerState.completedPhysicsStages.includes(this.currentStage.id)) {
                        playerState.completedPhysicsStages.push(this.currentStage.id);
                    }
                    if (Numeria.updateQuestProgress) {
                        Numeria.updateQuestProgress('q_clear_physics', playerState.completedPhysicsStages.length, 'set');
                    }
                    const allPhysIds = getPhysicsStages().map(s => s.id);
                    const allPhysDone = allPhysIds.length > 0 && allPhysIds.every(id => playerState.completedPhysicsStages.includes(id));
                    if (!playerState.epiloguesSeen) playerState.epiloguesSeen = { boss: false, physics: false };
                    if (allPhysDone && !playerState.epiloguesSeen.physics) {
                        playerState.epiloguesSeen.physics = true;
                        Numeria.pendingEpilogue = 'physics';
                    }
                } else {
                    if (this.currentStage.id === 1 && Numeria.updateQuestProgress) {
                        Numeria.updateQuestProgress('q_clear_stage1', 1, 'set');
                    }
                    if (this.currentStage.id === playerState.maxUnlockedStage && playerState.maxUnlockedStage < window.GAME_DATA.stages.length) {
                        playerState.maxUnlockedStage++;
                    }
                }

                const expRewardEl = document.getElementById('reward-exp-val');
                if (expRewardEl) expRewardEl.innerText = expWon;
                if (Numeria.addExp) Numeria.addExp(expWon);

                saveGame();
                updateHUD();
            } else {
                icon.innerText = '💀';
                title.innerText = 'Tantangan Gagal!';
                title.style.color = 'var(--accent-pink)';
                rewardsBox.style.display = 'none';
            }

            openModal('modal-stage-result');
        }
    };

})();
