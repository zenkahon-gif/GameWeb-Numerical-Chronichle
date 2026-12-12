// ===================================================
// NUMERIA CHRONICLES - PATCH 1.2B
// 1. Daily Challenge (2 Matematika/Kalkulus + 3 Fisika CLO 1, Date-Seeded Offline)
// 2. Mode Ulas Kesalahan (Review Mistakes, FIFO max 30)
// 3. Topic Mastery Recording & Patch Notes Manager (ID & EN)
// ===================================================
(function() {
    'use strict';
    const Numeria = window.Numeria;
    const {
        AudioEngine, playerState, saveGame, openModal, closeModal,
        escapeHtml, formatMathHtml, updateHUD, addExp, showToast
    } = Numeria;

    const APP_VERSION = '1.2';

    const TOPIC_CATALOG = [
        { key: 'algebra', icon: '📐', labelKey: 'topic.algebra' },
        { key: 'calculus', icon: '📈', labelKey: 'topic.calculus' },
        { key: 'units', icon: '📏', labelKey: 'topic.units' },
        { key: 'vectors', icon: '🧭', labelKey: 'topic.vectors' },
        { key: 'kinematics', icon: '🚀', labelKey: 'topic.kinematics' },
        { key: 'dynamics', icon: '⚙️', labelKey: 'topic.dynamics' }
    ];

    function inferTopicKey(q) {
        if (q && q.topicKey && TOPIC_CATALOG.some(t => t.key === q.topicKey)) {
            return q.topicKey;
        }
        const raw = String((q && (q.topic || q.id)) || '').toLowerCase();
        if (/vektor|dot-product|magnitudo/.test(raw)) return 'vectors';
        if (/satuan|suhu|kelvin|angka penting|kecepatan & 4/.test(raw)) return 'units';
        if (/kinematika|posisi|percepatan sesaat|kecepatan sesaat|gerak|f2_/.test(raw)) return 'kinematics';
        if (/newton|balok|katrol|elevator|lift|miring|dinamika|f3_/.test(raw)) return 'dynamics';
        if (/turunan|integral|kalkulus|deriv/.test(raw)) return 'calculus';
        return 'algebra';
    }

    function compactMistakeSnapshot(q, topicKey) {
        const analysis = q.analysis || {};
        return {
            id: q.id || ('mk_' + Date.now()),
            subject: q.subject || (['algebra', 'calculus'].includes(topicKey) ? 'math' : 'physics'),
            topicKey,
            topic: String(q.topic || 'Latihan Numeria'),
            question: String(q.question || ''),
            unit: String(q.unit || ''),
            answer: Number(q.answer),
            tolerance: typeof q.tolerance === 'number' ? q.tolerance : 0.02,
            hint: String(q.hint || ''),
            analysis: {
                diketahui: Array.isArray(analysis.diketahui) ? analysis.diketahui.slice(0, 4) : [],
                ditanyakan: String(analysis.ditanyakan || ''),
                pemrosesanRumus: Array.isArray(analysis.pemrosesanRumus) ? analysis.pemrosesanRumus.slice(0, 4) : [],
                perhitunganBertahap: Array.isArray(analysis.perhitunganBertahap) ? analysis.perhitunganBertahap.slice(0, 4) : [],
                jawabanAkhir: String(analysis.jawabanAkhir || `${q.answer}${q.unit ? ' ' + q.unit : ''}`)
            }
        };
    }

    function recordStudyAttempt(q, isCorrect, options = {}) {
        if (!q || typeof q.answer !== 'number' || !Number.isFinite(q.answer)) return;
        const topicKey = inferTopicKey(q);
        if (!playerState.topicStats || typeof playerState.topicStats !== 'object') {
            playerState.topicStats = {};
        }
        if (!playerState.topicStats[topicKey]) {
            playerState.topicStats[topicKey] = { correct: 0, wrong: 0 };
        }
        if (isCorrect) {
            playerState.topicStats[topicKey].correct = (playerState.topicStats[topicKey].correct || 0) + 1;
        } else {
            playerState.topicStats[topicKey].wrong = (playerState.topicStats[topicKey].wrong || 0) + 1;
            if (!options.skipQueue) {
                if (!Array.isArray(playerState.mistakeQueue)) playerState.mistakeQueue = [];
                const snap = compactMistakeSnapshot(q, topicKey);
                // Deduplicate by question text so repeated mistakes stay fresh without bloating
                const existingIdx = playerState.mistakeQueue.findIndex(item => item.question === snap.question);
                if (existingIdx !== -1) {
                    playerState.mistakeQueue.splice(existingIdx, 1);
                }
                playerState.mistakeQueue.push(snap);
                const maxQ = Numeria.MAX_MISTAKE_QUEUE || 30;
                if (playerState.mistakeQueue.length > maxQ) {
                    playerState.mistakeQueue = playerState.mistakeQueue.slice(-maxQ);
                }
            }
        }
        saveGame(true);
        if (Numeria.updateHUD) updateHUD();
    }

    // -------------------------------------------------------------
    // GENERATOR MATEMATIKA & KALKULUS PROSEDURAL (SEEDED OFFLINE)
    // -------------------------------------------------------------
    function createRng(seed) {
        if (Numeria.PhysicsGenerator && Numeria.PhysicsGenerator.createSeededRng) {
            return Numeria.PhysicsGenerator.createSeededRng(seed);
        }
        let s = 123456789;
        const str = String(seed || '0');
        for (let i = 0; i < str.length; i++) s = (Math.imul(s ^ str.charCodeAt(i), 16777619)) >>> 0;
        return function() {
            s = (s + 0x6D2B79F5) >>> 0;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    const MathDailyGenerator = Numeria.MathDailyGenerator = {
        generateDailyMath(seed, count = 2) {
            const rng = typeof seed === 'function' ? seed : createRng(`math_${seed}`);
            const pick = arr => arr[Math.floor(rng() * arr.length)];
            const isEn = Numeria.getLang && Numeria.getLang() === 'en';

            const templates = [
                // 1. Persamaan Linear
                () => {
                    const a = pick([2, 3, 4, 5, 6, 7]);
                    const x = pick([-6, -4, -3, 2, 3, 4, 5, 6, 8, 9]);
                    const b = pick([-12, -8, -5, 4, 6, 9, 12]);
                    const c = a * x + b;
                    const eq = `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${c}`;
                    return {
                        subject: 'math',
                        topicKey: 'algebra',
                        topic: isEn ? 'Linear Equation' : 'Persamaan Linear Satu Variabel',
                        question: isEn
                            ? `Solve the linear equation ${eq}. What is the value of x?`
                            : `Selesaikan persamaan linear ${eq}. Berapakah nilai x?`,
                        unit: '',
                        answer: x,
                        tolerance: 0.01,
                        hint: isEn
                            ? `Move the constant term first, then divide both sides by ${a}.`
                            : `Pindahkan konstanta ke ruas kanan terlebih dahulu, lalu bagi kedua ruas dengan ${a}.`,
                        analysis: {
                            diketahui: [`${eq}`],
                            ditanyakan: isEn ? 'Value of x.' : 'Nilai variabel x.',
                            pemrosesanRumus: ['ax + b = c', 'ax = c - b', 'x = (c - b) / a'],
                            perhitunganBertahap: [
                                `${a}x = ${c} ${b < 0 ? '+' : '-'} ${Math.abs(b)} = ${c - b}`,
                                `x = ${c - b} / ${a} = ${x}`
                            ],
                            jawabanAkhir: `${x}`
                        }
                    };
                },
                // 2. Akar Persamaan Kuadrat (Akar Terbesar)
                () => {
                    const r1 = pick([1, 2, 3, 4]);
                    const r2 = r1 + pick([2, 3, 4, 5]);
                    const sum = r1 + r2;
                    const prod = r1 * r2;
                    const eq = `x² - ${sum}x + ${prod} = 0`;
                    return {
                        subject: 'math',
                        topicKey: 'algebra',
                        topic: isEn ? 'Quadratic Equation Roots' : 'Akar Persamaan Kuadrat',
                        question: isEn
                            ? `Given the quadratic equation ${eq}, find the LARGER root (x_max)!`
                            : `Diketahui persamaan kuadrat ${eq}. Tentukan nilai akar yang LEBIH BESAR (x_maks)!`,
                        unit: '',
                        answer: r2,
                        tolerance: 0.01,
                        hint: isEn
                            ? `Factor into (x - p)(x - q) = 0 where p + q = ${sum} and p × q = ${prod}.`
                            : `Faktorkan menjadi (x - p)(x - q) = 0 dengan p + q = ${sum} dan p × q = ${prod}.`,
                        analysis: {
                            diketahui: [`${eq}`],
                            ditanyakan: isEn ? 'Larger root x_max.' : 'Akar persamaan yang lebih besar (x_maks).',
                            pemrosesanRumus: ['x² - (p + q)x + (p · q) = (x - p)(x - q) = 0', `Cari p + q = ${sum} dan p · q = ${prod}`],
                            perhitunganBertahap: [
                                `Faktorisasi: (x - ${r1})(x - ${r2}) = 0`,
                                `Akar-akarnya: x₁ = ${r1} dan x₂ = ${r2}`,
                                `Nilai terbesar: ${r2}`
                            ],
                            jawabanAkhir: `${r2}`
                        }
                    };
                },
                // 3. Turunan Polinomial (Kalkulus Dasar)
                () => {
                    const a = pick([1, 2, 3, 4]);
                    const b = pick([-7, -5, -3, 2, 4, 6]);
                    const c = pick([1, 3, 5, 8]);
                    const x0 = pick([2, 3, 4, 5]);
                    const ans = 2 * a * x0 + b;
                    const fx = `${a === 1 ? '' : a}x² ${b < 0 ? '-' : '+'} ${Math.abs(b)}x + ${c}`;
                    const dfx = `${2 * a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
                    return {
                        subject: 'math',
                        topicKey: 'calculus',
                        topic: isEn ? 'Polynomial Derivative' : 'Turunan Fungsi Polinomial',
                        question: isEn
                            ? `Given f(x) = ${fx}, compute the first derivative value f'(${x0})!`
                            : `Diketahui fungsi f(x) = ${fx}. Hitung nilai turunan pertama f'(${x0})!`,
                        unit: '',
                        answer: ans,
                        tolerance: 0.01,
                        hint: isEn
                            ? `Use power rule d(axⁿ)/dx = n·a·xⁿ⁻¹ to find f'(x), then plug in x = ${x0}.`
                            : `Gunakan aturan pangkat d(axⁿ)/dx = n·a·xⁿ⁻¹ untuk mencari f'(x), lalu substitusi x = ${x0}.`,
                        analysis: {
                            diketahui: [`f(x) = ${fx}`, `x = ${x0}`],
                            ditanyakan: `f'(${x0})`,
                            pemrosesanRumus: ["Aturan pangkat: d(ax²)/dx = 2ax, d(bx)/dx = b, d(c)/dx = 0", `f'(x) = ${dfx}`],
                            perhitunganBertahap: [
                                `f'(${x0}) = ${2 * a}(${x0}) ${b < 0 ? '-' : '+'} ${Math.abs(b)}`,
                                `f'(${x0}) = ${2 * a * x0} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${ans}`
                            ],
                            jawabanAkhir: `${ans}`
                        }
                    };
                },
                // 4. Integral Tentu Sederhana (Kalkulus Dasar)
                () => {
                    const a = pick([1, 2, 3]);
                    const c = pick([2, 4, 6]);
                    const b = pick([2, 3, 4]);
                    // ∫_0^b (2a·x + c) dx = a·b² + c·b (selalu bulat bersih!)
                    const ans = a * b * b + c * b;
                    const integrand = `${2 * a}x + ${c}`;
                    return {
                        subject: 'math',
                        topicKey: 'calculus',
                        topic: isEn ? 'Definite Integral' : 'Integral Tentu Sederhana',
                        question: isEn
                            ? `Evaluate the definite integral ∫₀^${b} (${integrand}) dx!`
                            : `Hitung nilai integral tentu ∫ dari 0 sampai ${b} untuk (${integrand}) dx!`,
                        unit: '',
                        answer: ans,
                        tolerance: 0.01,
                        hint: isEn
                            ? `Antiderivative of (${integrand}) is F(x) = ${a === 1 ? '' : a}x² + ${c}x. Compute F(${b}) - F(0).`
                            : `Antiturunan dari (${integrand}) adalah F(x) = ${a === 1 ? '' : a}x² + ${c}x. Hitung F(${b}) - F(0).`,
                        analysis: {
                            diketahui: [`Integran: ${integrand}`, `Batas bawah = 0, Batas atas = ${b}`],
                            ditanyakan: `Nilai ∫₀^${b} (${integrand}) dx`,
                            pemrosesanRumus: [
                                `∫(${integrand}) dx = ${a === 1 ? '' : a}x² + ${c}x`,
                                `Teorema Dasar Kalkulus: F(${b}) - F(0)`
                            ],
                            perhitunganBertahap: [
                                `F(${b}) = ${a}(${b})² + ${c}(${b}) = ${a * b * b} + ${c * b} = ${ans}`,
                                `F(0) = 0 → Hasil = ${ans} - 0 = ${ans}`
                            ],
                            jawabanAkhir: `${ans}`
                        }
                    };
                }
            ];

            // Pastikan 1 soal Aljabar + 1 soal Kalkulus bila count >= 2
            const algebraPool = [templates[0], templates[1]];
            const calcPool = [templates[2], templates[3]];
            const picked = [];
            for (let i = 0; i < count; i++) {
                const fn = (i % 2 === 0) ? pick(algebraPool) : pick(calcPool);
                const q = fn();
                q.id = `daily_math_q${i + 1}`;
                picked.push(q);
            }
            return picked;
        }
    };

    // -------------------------------------------------------------
    // DAILY CHALLENGE & REVIEW MISTAKES MANAGER
    // -------------------------------------------------------------
    function formatDateKey(dateObj) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    const DailyReviewManager = Numeria.DailyReviewManager = {
        mode: 'daily', // 'daily' | 'review'
        questions: [],
        index: 0,
        correctCount: 0,
        awaitingNext: false,
        hintTier: 0, // 0 -> none, 1 -> formula (20g), 2 -> first step (35g)
        sessionFinished: false,

        getTodayKey() {
            return formatDateKey(new Date());
        },

        getYesterdayKey() {
            const d = new Date();
            d.setDate(d.getDate() - 1);
            return formatDateKey(d);
        },

        isTodayCompleted() {
            return Boolean(playerState.dailyChallenge && playerState.dailyChallenge.lastCompletedDate === this.getTodayKey());
        },

        buildDailyQuestions(dateKey) {
            const seed = String(dateKey || this.getTodayKey()).replace(/-/g, '');
            const mathQs = MathDailyGenerator.generateDailyMath(seed, 2);
            const physQs = (Numeria.PhysicsGenerator && Numeria.PhysicsGenerator.generateDailyPhysics)
                ? Numeria.PhysicsGenerator.generateDailyPhysics(seed, 3).map(q => Object.assign({ subject: 'physics' }, q))
                : [];
            return [...mathQs, ...physQs];
        },

        isOpen() {
            const m = document.getElementById('modal-daily-review');
            return Boolean(m && m.classList.contains('active'));
        },

        open(mode = 'daily') {
            openModal('modal-daily-review');
            this.switchTab(mode);
        },

        switchTab(mode) {
            this.mode = mode === 'review' ? 'review' : 'daily';
            document.querySelectorAll('[data-dr-tab]').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.drTab === this.mode);
            });
            this.updateTabBadges();
            this.startSession();
        },

        updateTabBadges() {
            const reviewBadge = document.getElementById('dr-review-count-badge');
            const mCount = Array.isArray(playerState.mistakeQueue) ? playerState.mistakeQueue.length : 0;
            if (reviewBadge) reviewBadge.innerText = mCount;

            const dailyDot = document.getElementById('dr-daily-status-pill');
            if (dailyDot) {
                const done = this.isTodayCompleted();
                dailyDot.innerText = done ? Numeria.t('dr.doneTag') : Numeria.t('dr.readyTag');
                dailyDot.classList.toggle('done', done);
            }
        },

        startSession() {
            this.index = 0;
            this.correctCount = 0;
            this.awaitingNext = false;
            this.hintTier = 0;
            this.sessionFinished = false;

            const summaryEl = document.getElementById('dr-summary-panel');
            const playEl = document.getElementById('dr-play-panel');
            const emptyEl = document.getElementById('dr-empty-panel');
            if (summaryEl) summaryEl.style.display = 'none';
            if (emptyEl) emptyEl.style.display = 'none';
            if (playEl) playEl.style.display = 'none';

            this.renderHeaderMeta();

            if (this.mode === 'daily') {
                if (this.isTodayCompleted()) {
                    this.showDailyAlreadyDone();
                    return;
                }
                this.questions = this.buildDailyQuestions(this.getTodayKey());
            } else {
                const queue = Array.isArray(playerState.mistakeQueue) ? playerState.mistakeQueue : [];
                if (queue.length === 0) {
                    if (emptyEl) {
                        emptyEl.style.display = 'flex';
                        emptyEl.innerHTML = `
                            <div style="font-size:44px;">🌟</div>
                            <h4>${escapeHtml(Numeria.t('dr.reviewEmptyTitle'))}</h4>
                            <p>${escapeHtml(Numeria.t('dr.reviewEmptyDesc'))}</p>
                        `;
                    }
                    return;
                }
                this.questions = queue.map(item => Object.assign({}, item));
            }

            if (playEl) playEl.style.display = 'flex';
            this.renderQuestion();
        },

        renderHeaderMeta() {
            const dc = playerState.dailyChallenge || { streak: 0, bestStreak: 0, totalCompleted: 0 };
            const streakEl = document.getElementById('dr-streak-badge');
            const dateEl = document.getElementById('dr-date-badge');
            if (streakEl) streakEl.innerText = Numeria.t('dr.streakBadge', { n: dc.streak || 0, best: dc.bestStreak || 0 });
            if (dateEl) dateEl.innerText = `📅 ${this.getTodayKey()}`;
        },

        showDailyAlreadyDone() {
            const dc = playerState.dailyChallenge || {};
            const summaryEl = document.getElementById('dr-summary-panel');
            if (!summaryEl) return;
            summaryEl.style.display = 'flex';
            summaryEl.innerHTML = `
                <div style="font-size:46px;">✅</div>
                <h3>${escapeHtml(Numeria.t('dr.alreadyDoneTitle'))}</h3>
                <p>${escapeHtml(Numeria.t('dr.alreadyDoneDesc', { score: dc.lastScore || 0, streak: dc.streak || 1 }))}</p>
                <div class="dr-summary-pills">
                    <span class="dr-stat-pill">🔥 Streak: <b>${dc.streak || 1}</b></span>
                    <span class="dr-stat-pill">🏆 Best: <b>${dc.bestStreak || 1}</b></span>
                    <span class="dr-stat-pill">📅 ${escapeHtml(Numeria.t('dr.totalDone'))}: <b>${dc.totalCompleted || 1}</b></span>
                </div>
                <button type="button" class="hud-btn dr-practice-again-btn" style="margin-top:8px;">
                    ${escapeHtml(Numeria.t('dr.practiceAgain'))}
                </button>
            `;
            const practiceBtn = summaryEl.querySelector('.dr-practice-again-btn');
            if (practiceBtn) {
                practiceBtn.addEventListener('click', () => {
                    AudioEngine.playClick();
                    this.questions = this.buildDailyQuestions(this.getTodayKey());
                    this.index = 0;
                    this.correctCount = 0;
                    this.awaitingNext = false;
                    this.hintTier = 0;
                    summaryEl.style.display = 'none';
                    document.getElementById('dr-play-panel').style.display = 'flex';
                    this.renderQuestion();
                });
            }
        },

        renderQuestion() {
            const q = this.questions[this.index];
            if (!q) return;
            this.awaitingNext = false;
            this.hintTier = 0;

            const isMath = q.subject === 'math' || ['algebra', 'calculus'].includes(q.topicKey);
            const subjBadge = document.getElementById('dr-subject-badge');
            if (subjBadge) {
                subjBadge.innerText = isMath ? Numeria.t('dr.subjMath') : Numeria.t('dr.subjPhysics');
                subjBadge.className = `dr-subject-pill ${isMath ? 'math' : 'physics'}`;
            }

            const progEl = document.getElementById('dr-progress-badge');
            if (progEl) progEl.innerText = `${this.index + 1} / ${this.questions.length}`;

            const topicEl = document.getElementById('dr-topic-label');
            if (topicEl) topicEl.innerText = q.topic || '';

            const qText = document.getElementById('dr-question-text');
            if (qText) qText.innerHTML = formatMathHtml(q.question);

            const unitEl = document.getElementById('dr-unit-badge');
            if (unitEl) {
                if (q.unit) {
                    unitEl.style.display = 'inline-block';
                    unitEl.innerText = q.unit;
                } else {
                    unitEl.style.display = 'none';
                }
            }

            const hintBox = document.getElementById('dr-hint-box');
            if (hintBox) {
                hintBox.style.display = 'none';
                hintBox.innerHTML = '';
            }
            const fbBox = document.getElementById('dr-feedback-box');
            if (fbBox) {
                fbBox.style.display = 'none';
                fbBox.innerHTML = '';
            }

            const input = document.getElementById('dr-answer-input');
            const submitBtn = document.getElementById('btn-dr-submit');
            const nextBtn = document.getElementById('btn-dr-next');
            if (input) {
                input.disabled = false;
                input.value = '';
                input.focus();
            }
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.style.display = 'inline-flex';
            }
            if (nextBtn) nextBtn.style.display = 'none';

            this.updatePaidHintButton();
        },

        updatePaidHintButton() {
            const btn = document.getElementById('btn-dr-paid-hint');
            if (!btn) return;
            if (this.awaitingNext || this.hintTier >= 2) {
                btn.disabled = true;
                btn.innerText = Numeria.t('hint.maxUsed');
                return;
            }
            btn.disabled = false;
            if (this.hintTier === 0) {
                btn.innerText = Numeria.t('hint.tier1Btn', { cost: 20 });
            } else {
                btn.innerText = Numeria.t('hint.tier2Btn', { cost: 35 });
            }
        },

        buyPaidHint() {
            if (this.awaitingNext || this.hintTier >= 2) return;
            const q = this.questions[this.index];
            if (!q) return;
            const cost = this.hintTier === 0 ? 20 : 35;
            if (playerState.gold < cost) {
                AudioEngine.playWrong();
                showToast(Numeria.t('hint.noGold', { cost }), '#ff6584');
                return;
            }
            playerState.gold -= cost;
            this.hintTier++;
            AudioEngine.playClick();
            saveGame(true);
            updateHUD();

            const analysis = q.analysis || {};
            const lines = [];
            if (this.hintTier >= 1) {
                const formula = (Array.isArray(analysis.pemrosesanRumus) && analysis.pemrosesanRumus[0]) || q.hint;
                lines.push(`<b>${escapeHtml(Numeria.t('hint.tier1Label'))}:</b> ${formatMathHtml(formula)}`);
            }
            if (this.hintTier >= 2) {
                const step = (Array.isArray(analysis.perhitunganBertahap) && analysis.perhitunganBertahap[0]) || q.hint;
                lines.push(`<b>${escapeHtml(Numeria.t('hint.tier2Label'))}:</b> ${formatMathHtml(step)}`);
            }
            const hintBox = document.getElementById('dr-hint-box');
            if (hintBox) {
                hintBox.style.display = 'block';
                hintBox.innerHTML = lines.join('<br>');
            }
            this.updatePaidHintButton();
        },

        submitAnswer() {
            if (this.awaitingNext) return;
            const q = this.questions[this.index];
            if (!q) return;

            const input = document.getElementById('dr-answer-input');
            const raw = (input ? input.value : '').trim().replace(',', '.');
            if (!/^-?\d+(\.\d+)?$/.test(raw)) {
                AudioEngine.playWrong();
                showToast(Numeria.t('dr.invalidInput'), '#ff6584');
                if (input) input.focus();
                return;
            }

            const val = parseFloat(raw);
            const tol = typeof q.tolerance === 'number' ? q.tolerance : 0.02;
            const isCorrect = Math.abs(val - q.answer) <= tol + 1e-9;

            this.awaitingNext = true;
            if (input) input.disabled = true;
            const submitBtn = document.getElementById('btn-dr-submit');
            if (submitBtn) submitBtn.disabled = true;

            if (isCorrect) {
                this.correctCount++;
                if (AudioEngine.playComboHit) AudioEngine.playComboHit(this.correctCount, false);
                else AudioEngine.playSuccess();
            } else {
                AudioEngine.playWrong();
            }

            // Record topic stats & mistake queue
            recordStudyAttempt(q, isCorrect, { skipQueue: this.mode === 'review' });

            // If in Review mode and answered correctly -> remove from mistakeQueue + reward!
            let reviewNote = '';
            if (this.mode === 'review' && isCorrect) {
                if (Array.isArray(playerState.mistakeQueue)) {
                    const idx = playerState.mistakeQueue.findIndex(item => item.question === q.question);
                    if (idx !== -1) playerState.mistakeQueue.splice(idx, 1);
                }
                playerState.gold += 25;
                addExp(20);
                saveGame(true);
                updateHUD();
                this.updateTabBadges();
                reviewNote = `<div class="dr-review-cleared">✨ ${escapeHtml(Numeria.t('dr.reviewCleared'))} (+25 🪙, +20 EXP)</div>`;
            }

            const analysis = q.analysis || {};
            const stepsHtml = (Array.isArray(analysis.perhitunganBertahap) ? analysis.perhitunganBertahap : [])
                .map(s => `<li>${formatMathHtml(s)}</li>`).join('');
            const formulaHtml = (Array.isArray(analysis.pemrosesanRumus) ? analysis.pemrosesanRumus : [])
                .map(s => `<li>${formatMathHtml(s)}</li>`).join('');

            const fbBox = document.getElementById('dr-feedback-box');
            if (fbBox) {
                fbBox.style.display = 'block';
                fbBox.className = `dr-feedback-box ${isCorrect ? 'correct' : 'wrong'}`;
                fbBox.innerHTML = `
                    <div class="dr-fb-head">
                        <span>${isCorrect ? '✅' : '❌'} <b>${escapeHtml(isCorrect ? Numeria.t('dr.correctTitle') : Numeria.t('dr.wrongTitle'))}</b></span>
                        <span>${escapeHtml(Numeria.t('dr.keyLabel'))}: <b>${formatMathHtml(analysis.jawabanAkhir || `${q.answer}${q.unit ? ' ' + q.unit : ''}`)}</b></span>
                    </div>
                    ${reviewNote}
                    ${formulaHtml ? `<div class="dr-fb-sub"><b>📐 ${escapeHtml(Numeria.t('dr.formulaTitle'))}:</b><ul>${formulaHtml}</ul></div>` : ''}
                    ${stepsHtml ? `<div class="dr-fb-sub"><b>🔢 ${escapeHtml(Numeria.t('dr.stepsTitle'))}:</b><ol>${stepsHtml}</ol></div>` : ''}
                `;
            }

            const nextBtn = document.getElementById('btn-dr-next');
            if (nextBtn) {
                const isLast = this.index >= this.questions.length - 1;
                nextBtn.innerText = isLast ? Numeria.t('dr.finishBtn') : Numeria.t('dr.nextBtn');
                nextBtn.style.display = 'inline-flex';
            }
            this.updatePaidHintButton();
        },

        nextQuestion() {
            if (!this.awaitingNext) return;
            AudioEngine.playClick();
            if (this.index < this.questions.length - 1) {
                this.index++;
                this.renderQuestion();
                return;
            }
            this.finishSession();
        },

        finishSession() {
            this.sessionFinished = true;
            const playEl = document.getElementById('dr-play-panel');
            const summaryEl = document.getElementById('dr-summary-panel');
            if (playEl) playEl.style.display = 'none';
            if (!summaryEl) return;

            const total = this.questions.length;
            const score = this.correctCount;

            if (this.mode === 'daily') {
                const alreadyDone = this.isTodayCompleted();
                let rewardHtml = '';
                if (!alreadyDone) {
                    const today = this.getTodayKey();
                    const yesterday = this.getYesterdayKey();
                    const dc = playerState.dailyChallenge || (playerState.dailyChallenge = { lastCompletedDate: null, streak: 0, bestStreak: 0, totalCompleted: 0, lastScore: 0 });
                    dc.streak = (dc.lastCompletedDate === yesterday) ? (dc.streak + 1) : 1;
                    dc.bestStreak = Math.max(dc.bestStreak || 0, dc.streak);
                    dc.totalCompleted = (dc.totalCompleted || 0) + 1;
                    dc.lastCompletedDate = today;
                    dc.lastScore = score;

                    const streakBonus = Math.min(150, (dc.streak - 1) * 30);
                    const goldReward = 80 + score * 25 + streakBonus;
                    const expReward = 50 + score * 20;
                    const tokenReward = score >= 3 ? 1 : 0;

                    playerState.gold += goldReward;
                    playerState.tokens += tokenReward;
                    addExp(expReward);
                    saveGame();
                    updateHUD();
                    AudioEngine.playSuccess();

                    rewardHtml = `
                        <div class="dr-summary-pills">
                            <span class="dr-stat-pill gold">+${goldReward} 🪙</span>
                            <span class="dr-stat-pill cyan">+${expReward} EXP ⭐</span>
                            ${tokenReward ? `<span class="dr-stat-pill pink">+${tokenReward} 🎟️</span>` : ''}
                            <span class="dr-stat-pill">🔥 Streak: <b>${dc.streak}</b></span>
                        </div>
                    `;
                } else {
                    rewardHtml = `<p style="color:var(--text-muted);font-size:12.5px;">${escapeHtml(Numeria.t('dr.practiceDoneNote'))}</p>`;
                }

                this.renderHeaderMeta();
                this.updateTabBadges();

                summaryEl.style.display = 'flex';
                summaryEl.innerHTML = `
                    <div style="font-size:48px;">${score >= 4 ? '🏆' : score >= 3 ? '🎉' : '📘'}</div>
                    <h3>${escapeHtml(Numeria.t('dr.dailyFinishTitle'))}</h3>
                    <p>${escapeHtml(Numeria.t('dr.dailyFinishScore', { score, total }))}</p>
                    ${rewardHtml}
                    <button type="button" class="menu-btn primary dr-finish-close-btn" style="min-width:200px;margin-top:8px;">
                        ${escapeHtml(Numeria.t('dr.closeBtn'))}
                    </button>
                `;
                const closeBtn = summaryEl.querySelector('.dr-finish-close-btn');
                if (closeBtn) closeBtn.addEventListener('click', () => closeModal('modal-daily-review'));
            } else {
                const remaining = Array.isArray(playerState.mistakeQueue) ? playerState.mistakeQueue.length : 0;
                this.updateTabBadges();
                summaryEl.style.display = 'flex';
                summaryEl.innerHTML = `
                    <div style="font-size:46px;">${remaining === 0 ? '🌟' : '🔁'}</div>
                    <h3>${escapeHtml(Numeria.t('dr.reviewFinishTitle'))}</h3>
                    <p>${escapeHtml(Numeria.t('dr.reviewFinishDesc', { score, total, remaining }))}</p>
                    <button type="button" class="menu-btn primary dr-finish-close-btn" style="min-width:200px;margin-top:8px;">
                        ${escapeHtml(Numeria.t('dr.closeBtn'))}
                    </button>
                `;
                const closeBtn = summaryEl.querySelector('.dr-finish-close-btn');
                if (closeBtn) closeBtn.addEventListener('click', () => closeModal('modal-daily-review'));
            }
        }
    };

    // -------------------------------------------------------------
    // PATCH NOTES MANAGER (BILINGUAL ID & EN + BADGE "NEW")
    // -------------------------------------------------------------
    const PATCH_NOTES_DATA = [
        {
            version: '1.2',
            date: '2026-12-12',
            tag: { id: 'TERBARU', en: 'LATEST' },
            title: { id: 'Patch 1.2 — Retensi, Pembelajaran Adaptif & Polish', en: 'Patch 1.2 — Retention, Adaptive Study & Polish' },
            items: {
                id: [
                    '📅 Tantangan Harian Offline (2 Matematika/Kalkulus + 3 Fisika CLO 1) dengan seed tanggal & sistem Streak harian.',
                    '🔁 Mode Ulas Kesalahan (Review Mistakes) + Bar Penguasaan per Topik di Trophy Room.',
                    '💡 Sistem Hint Bertahap berbiaya Koin (Rumus Kunci → Langkah Awal) khusus Fisika & Tantangan Harian.',
                    '⚡ Battle Juice: efek getar arena, angka melayang (+DMG / Combo), dan nada SFX naik sesuai combo.',
                    '🎨 Lobby 2 Kolom Anime RPG, panah vektor CSS tajam (0 kotak □), dan kecepatan jalan Overworld berbasis deltaTime.',
                    '📱 Mobile-Friendly Polish: tata letak responsif HP (Portrait & Landscape), D-Pad 4 arah + tombol Interaksi sentuh, dan minimap adaptif.',
                    '🧱 Modularisasi Overworld, skema Save v2 + migrasi otomatis, autosave pindah tab, & uji 12.000+ soal Fisika.'
                ],
                en: [
                    '📅 Offline Daily Challenge (2 Math/Calculus + 3 Physics CLO 1) powered by date seed & daily Streak bonuses.',
                    '🔁 Review Mistakes mode + per-Topic Mastery accuracy bars inside the Trophy Room.',
                    '💡 Tiered Gold Hint system (Key Formula → First Step) tailored for Physics Arena & Daily Challenge.',
                    '⚡ Battle Juice: arena screen shake, floating damage/combo callouts, and ascending combo pitch SFX.',
                    '🎨 Split 2-Column Anime RPG Lobby, crisp CSS vector arrows (0 broken boxes), and framerate-independent Overworld walking speed.',
                    '📱 Mobile-Friendly Polish: responsive smartphone layouts (Portrait & Landscape), 4-way Touch D-Pad + Interact button, and adaptive minimap placement.',
                    '🧱 Modularized Overworld engine, Save Schema v2 with auto-migration, tab-switch autosave, & 12,000+ Physics fuzz-test coverage.'
                ]
            }
        },
        {
            version: '1.1',
            date: '2026-12-09',
            tag: { id: 'BILINGUAL', en: 'BILINGUAL' },
            title: { id: 'Patch 1.1 — Dukungan 2 Bahasa (Indonesia & English)', en: 'Patch 1.1 — Full Bilingual Support (ID & EN)' },
            items: {
                id: [
                    '🌐 Pengalih bahasa instan (ID ⇄ EN) di Lobby & Pengaturan dengan penyimpanan otomatis.',
                    '💬 Terjemahan lengkap UI, Menu Cepat, Overworld, Quest, Trophy Room, Mancing, Dialog NPC 2 Arah, Toast, Prolog & Epilog VN.'
                ],
                en: [
                    '🌐 Instant language switcher (ID ⇄ EN) in Lobby & Settings with persistent preference.',
                    '💬 Translated core UI, Quick Menu, Overworld, Quests, Trophy Room, Fishing, 2-Way NPC Dialogues, Toasts, VN Prologues & Epilogues.'
                ]
            }
        },
        {
            version: '1.0',
            date: '2026-12-09',
            tag: { id: 'RILIS AWAL', en: 'LAUNCH' },
            title: { id: 'Patch 1.0 — Rilis Penuh Kota Numeria', en: 'Patch 1.0 — Full Numeria Town Release' },
            items: {
                id: [
                    '🗺️ Overworld 2D 2000×1400 berbasis grid 32px dengan kamera halus, minimap klik, kolisi AABB, 5 sprite chibi + 5 aksesoris.',
                    '🎣 Mini-game Mancing Pak Kaito, Dialog NPC 2 arah bergaya Visual Novel, 7 Quest Akademi, 10 Prestasi Trophy Room.',
                    '🎵 BGM Web Audio (Lo-Fi Kota & Chiptune Battle) + Export/Import Save kode NUM1: & file .json.'
                ],
                en: [
                    '🗺️ 2000×1400 32px-grid 2D Overworld with smooth camera, clickable minimap, AABB collisions, 5 chibi sprites + 5 accessories.',
                    '🎣 Pak Kaito Fishing mini-game, 2-way animated NPC dialogues, 7 Academy Quests, and 10 Trophy Room Achievements.',
                    '🎵 Procedural Web Audio BGM (Town Lo-Fi & Battle Chiptune) + NUM1: / .json Save Export & Import.'
                ]
            }
        }
    ];

    const PatchNotesManager = Numeria.PatchNotesManager = {
        updateNewDot() {
            const dot = document.getElementById('patch-notes-new-dot');
            if (!dot) return;
            const unseen = playerState.lastSeenVersion !== APP_VERSION;
            dot.style.display = unseen ? 'inline-flex' : 'none';
        },

        open() {
            openModal('modal-patch-notes');
            if (playerState.lastSeenVersion !== APP_VERSION) {
                playerState.lastSeenVersion = APP_VERSION;
                saveGame(true);
            }
            this.updateNewDot();
            this.render();
        },

        render() {
            const listEl = document.getElementById('patch-notes-list');
            if (!listEl) return;
            const lang = (Numeria.getLang && Numeria.getLang() === 'en') ? 'en' : 'id';
            listEl.innerHTML = PATCH_NOTES_DATA.map((entry, idx) => `
                <div class="patch-note-card ${idx === 0 ? 'latest' : ''}">
                    <div class="patch-note-head">
                        <div>
                            <span class="patch-note-ver">v${escapeHtml(entry.version)}</span>
                            <span class="patch-note-tag">${escapeHtml(entry.tag[lang])}</span>
                        </div>
                        <span class="patch-note-date">${escapeHtml(entry.date)}</span>
                    </div>
                    <h4 class="patch-note-title">${escapeHtml(entry.title[lang])}</h4>
                    <ul class="patch-note-items">
                        ${entry.items[lang].map(item => `<li>${escapeHtml(item)}</li>`).join('')}
                    </ul>
                </div>
            `).join('');
        }
    };

    Object.assign(Numeria, {
        APP_VERSION,
        TOPIC_CATALOG,
        inferTopicKey,
        recordStudyAttempt,
        MathDailyGenerator,
        DailyReviewManager,
        PatchNotesManager
    });
})();
