(function() {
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
            clearInterval(this.timerInterval);
            clearTimeout(this.timeStopTimeout);
            this.timerInterval = null;
            this.timeStopTimeout = null;
            this.isTimeStopped = false;
            this.physicsAwaitingNext = false;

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
            this.activeTrack = track === 'physics' ? 'physics' : 'math';
            document.querySelectorAll('[data-stage-track]').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.stageTrack === this.activeTrack);
            });
            this.updatePhysicsModeBar();
            this.renderStageSelector();
        },

        updatePhysicsModeBar() {
            const bar = document.getElementById('physics-mode-bar');
            const desc = document.getElementById('physics-mode-desc');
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
            this.physicsNoTimer = Boolean(playerState.physicsNoTimer);
            this.physicsQuestionIndex = 0;
            this.physicsCorrectCount = 0;
            this.physicsWrongCount = 0;
            this.physicsAwaitingNext = false;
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

            showScreen('screen-stage');
            this.loadPhysicsQuestion();

            if (!this.physicsNoTimer) {
                this.startTimer();
            }
        },

        loadPhysicsQuestion() {
            const stage = this.currentStage;
            const total = stage.questions.length;
            const q = stage.questions[this.physicsQuestionIndex];
            if (!q) return;

            this.physicsAwaitingNext = false;

            document.getElementById('physics-analysis-panel').style.display = 'none';
            document.getElementById('stage-battle-center').style.display = 'flex';

            const avatarMap = { F1: '📏', F2: '🚀', F3: '⚙️' };
            document.getElementById('guardian-avatar').innerText = avatarMap[stage.id] || '⚛️';
            document.getElementById('stage-arena-title').innerText = stage.name;
            document.getElementById('stage-arena-subtitle').innerText = `Soal ${this.physicsQuestionIndex + 1} dari ${total} • ${stage.clo || 'Fisika 1'}`;

            const topicBadge = document.getElementById('stage-physics-topic-badge');
            topicBadge.style.display = 'inline-block';
            topicBadge.innerText = `Topik: ${q.topic}`;

            document.getElementById('stage-question-text').innerText = q.question;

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
                const total = this.currentStage ? this.currentStage.questions.length : 0;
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
                    this.endStage(false, 'Waktu habis! Kamu kehabisan waktu berpikir.');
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

            const hintFeed = document.getElementById('stage-hint-feed');
            const logEl = document.getElementById('stage-history-log');

            if (val === this.targetNumber) {
                AudioEngine.playSuccess();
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

            const q = this.currentStage.questions[this.physicsQuestionIndex];
            const tol = typeof q.tolerance === 'number' ? q.tolerance : 0.01;
            const isCorrect = Math.abs(val - q.answer) <= tol + 1e-9;

            if (isCorrect) {
                this.physicsCorrectCount++;
                AudioEngine.playSuccess();
            } else {
                this.physicsWrongCount++;
                AudioEngine.playWrong();
            }

            this.physicsHistory.push({
                questionId: q.id,
                userVal: raw,
                correct: isCorrect
            });

            this.physicsAwaitingNext = true;
            input.disabled = true;
            document.getElementById('btn-submit-guess').disabled = true;

            const total = this.currentStage.questions.length;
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

            document.getElementById('analysis-user-answer').innerText = `${userDisplayVal}${unitSuffix}`;
            document.getElementById('analysis-key-answer').innerText = analysis.jawabanAkhir || `${q.answer}${unitSuffix}`;

            document.getElementById('analysis-question-recap').innerHTML =
                `<b>Soal ${this.physicsQuestionIndex + 1}:</b> ${escapeHtml(q.question)}`;

            const renderList = (elId, items) => {
                const el = document.getElementById(elId);
                el.innerHTML = '';
                (Array.isArray(items) ? items : []).forEach(line => {
                    const li = document.createElement('li');
                    li.textContent = line;
                    el.appendChild(li);
                });
            };

            renderList('analysis-diketahui-list', analysis.diketahui);
            document.getElementById('analysis-ditanyakan-text').textContent = analysis.ditanyakan || '-';
            renderList('analysis-rumus-list', analysis.pemrosesanRumus);
            renderList('analysis-perhitungan-list', analysis.perhitunganBertahap);
            document.getElementById('analysis-jawaban-akhir').textContent =
                analysis.jawabanAkhir || `${q.answer}${unitSuffix}`;

            const timerNote = document.getElementById('analysis-timer-note');
            timerNote.innerText = this.physicsNoTimer
                ? '♾️ Mode Analisis (Tanpa Timer) aktif — pelajari langkahnya dengan santai.'
                : '⏸️ Timer dijeda sementara kamu membaca Analisis Penyelesaian.';

            const isLast = this.physicsQuestionIndex >= this.currentStage.questions.length - 1;
            const nextBtn = document.getElementById('btn-physics-next');
            nextBtn.innerText = isLast ? 'Selesai & Lihat Hasil Stage 🏁' : 'Lanjut Soal Berikutnya ➡️';

            const scrollBody = document.getElementById('analysis-scroll-body');
            if (scrollBody) scrollBody.scrollTop = 0;
        },

        nextPhysicsQuestion() {
            if (!this.isPhysicsMode || !this.physicsAwaitingNext || !this.currentStage) return;
            AudioEngine.playClick();

            const questions = this.currentStage.questions;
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

        useHint() {
            if (this.isPhysicsMode) {
                if (this.physicsAwaitingNext || this.hintsLeft <= 0 || !this.currentStage) return;
                const q = this.currentStage.questions[this.physicsQuestionIndex];
                if (!q) return;
                this.hintsLeft--;
                AudioEngine.playClick();
                document.getElementById('stage-hint-feed').innerText = `💡 Petunjuk Fisika: ${q.hint}`;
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
                const q = this.currentStage.questions[this.physicsQuestionIndex];
                if (!q) return;
                this.deepLeft--;
                AudioEngine.playSuccess();
                const steps = (q.analysis && Array.isArray(q.analysis.pemrosesanRumus)) ? q.analysis.pemrosesanRumus : [];
                const preview = steps.slice(0, 2).join(' → ');
                document.getElementById('stage-hint-feed').innerText =
                    `🔬 Deep Analysis Rumus: ${preview || q.hint}`;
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
                const q = this.currentStage.questions[this.physicsQuestionIndex];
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
                    const maxG = this.currentStage.maxGuesses || 7;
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
                    const q = this.currentStage.questions[this.physicsQuestionIndex];
                    const rumus = q && q.analysis && q.analysis.pemrosesanRumus;
                    formula = Array.isArray(rumus) && rumus.length ? rumus[rumus.length - 1] : (q ? q.hint : '');
                } else {
                    const m = this.puzzleMeta;
                    if (m && m.type === 'algebra') {
                        formula = `ax + b = c → x = (c − b) / a → x = (${m.c} − ${m.b}) / ${m.a}`;
                    } else if (m && m.type === 'pattern') {
                        const s = m.seq;
                        formula = `Pola Fibonacci: suku berikut = dua suku terakhir dijumlahkan → ${s[s.length - 2]} + ${s[s.length - 1]} = ?`;
                    } else if (m && m.type === 'calculus') {
                        formula = `f(x) = a·x² → f'(x) = 2·a·x → f'(${m.n}) = 2 × ${m.a} × ${m.n}`;
                    } else {
                        const mid = Math.round((this.minPossible + this.maxPossible) / 2);
                        formula = `Binary Search: tebak titik tengah (min + maks) / 2 = ${mid} pada rentang ${this.minPossible}–${this.maxPossible}`;
                    }
                }
                hintFeed.innerText = `📖 Formula Revelation: ${formula}`;
            }
            this.renderArenaHUD();
        },

        endStage(won, message) {
            this.cleanupStage();

            const modal = document.getElementById('modal-stage-result');
            const icon = document.getElementById('result-icon');
            const title = document.getElementById('result-title');
            const desc = document.getElementById('result-desc');
            const rewardsBox = document.getElementById('result-rewards');

            desc.innerText = message;

            if (won) {
                icon.innerText = '🏆';
                title.innerText = 'Kemenangan Luar Biasa!';
                title.style.color = 'var(--accent-green)';
                rewardsBox.style.display = 'flex';

                let goldWon = this.currentStage.rewardGold || 100;
                let tokensWon = this.currentStage.rewardTokens || 2;

                const char = getActiveCharacter();
                if (char.id === 'kanna') {
                    goldWon = Math.round(goldWon * 1.5);
                    if (Math.random() < 0.4) tokensWon += 1;
                }

                if (this.hasAb('double_token_blessing') && Math.random() < 0.5) {
                    tokensWon += 1;
                    desc.innerText += '\n🎟️ Token Magnet aktif (+1 Token)!';
                }

                document.getElementById('reward-gold-val').innerText = goldWon;
                document.getElementById('reward-tokens-val').innerText = tokensWon;

                playerState.gold += goldWon;
                playerState.tokens += tokensWon;

                if (this.isPhysicsMode) {
                    if (!Array.isArray(playerState.completedPhysicsStages)) {
                        playerState.completedPhysicsStages = [];
                    }
                    if (!playerState.completedPhysicsStages.includes(this.currentStage.id)) {
                        playerState.completedPhysicsStages.push(this.currentStage.id);
                    }
                } else if (this.currentStage.id >= playerState.maxUnlockedStage && playerState.maxUnlockedStage < window.GAME_DATA.stages.length) {
                    playerState.maxUnlockedStage++;
                }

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
