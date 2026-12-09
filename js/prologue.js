(function() {
    'use strict';
    const Numeria = window.Numeria;
    const { AudioEngine, playerState, createDefaultState, loadSave, saveGame, getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml, ensureFreePhysicsBooksInBag, showScreen, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD, isPrime, SPRITE_SIGNATURE_CAPTIONS } = Numeria;

    // -------------------------------------------------------------
    // 10B. PROLOG VISUAL NOVEL BERANIMASI (5 KARAKTER)
    // -------------------------------------------------------------
    const PROLOGUE_MOODS = ['idle', 'thinking', 'happy', 'surprised', 'determined'];

    const PrologueManager = Numeria.PrologueManager = {
        isActive: false,
        isFinishing: false,
        isTyping: false,
        currentChar: null,
        currentScript: null,
        lineIndex: 0,
        fullLineText: '',
        typedChars: 0,
        typeTimer: null,
        shakeTimeout: null,
        fadeTimeout: null,

        clearTimers() {
            clearInterval(this.typeTimer);
            clearTimeout(this.shakeTimeout);
            clearTimeout(this.fadeTimeout);
            this.typeTimer = null;
            this.shakeTimeout = null;
            this.fadeTimeout = null;
        },

        hexToRgbString(hex, fallback = '79, 195, 247') {
            if (typeof hex !== 'string') return fallback;
            let cleaned = hex.trim().replace('#', '');
            if (cleaned.length === 3) {
                cleaned = cleaned.split('').map(ch => ch + ch).join('');
            }
            if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return fallback;
            const r = parseInt(cleaned.slice(0, 2), 16);
            const g = parseInt(cleaned.slice(2, 4), 16);
            const b = parseInt(cleaned.slice(4, 6), 16);
            return `${r}, ${g}, ${b}`;
        },

        renderPrologueSprite(charFrame, char) {
            if (!charFrame || !char) return;
            const color = char.color || '#4fc3f7';
            charFrame.innerHTML = '';
            charFrame.style.borderColor = '';
            charFrame.style.boxShadow = '';
            charFrame.style.setProperty('--char-color', color);
            charFrame.style.setProperty('--char-color-rgb', this.hexToRgbString(color));

            const focusLayer = document.createElement('div');
            focusLayer.className = 'vn-char-focus-layer';

            const breathLayer = document.createElement('div');
            breathLayer.className = 'vn-char-breath-layer';

            const auraGlow = document.createElement('div');
            auraGlow.className = 'vn-char-aura-glow';
            auraGlow.setAttribute('aria-hidden', 'true');

            const moodLayer = document.createElement('div');
            moodLayer.className = 'vn-char-mood-layer';

            const showFallback = () => {
                moodLayer.innerHTML = '';
                const span = document.createElement('span');
                span.className = 'vn-char-fallback-emoji';
                span.textContent = char.avatar || '✨';
                moodLayer.appendChild(span);
            };

            if (char.portrait) {
                const img = document.createElement('img');
                img.className = 'vn-char-sprite';
                if (/\.(jpe?g)(\?|$)/i.test(char.portrait)) {
                    img.classList.add('is-jpg-sprite');
                }
                img.src = encodeURI(char.portrait);
                img.alt = char.name;
                img.decoding = 'async';
                img.addEventListener('error', showFallback, { once: true });
                moodLayer.appendChild(img);
            } else {
                showFallback();
            }

            breathLayer.appendChild(auraGlow);
            breathLayer.appendChild(moodLayer);
            focusLayer.appendChild(breathLayer);

            const emoteAnchor = document.createElement('div');
            emoteAnchor.className = 'vn-emote-anchor';
            emoteAnchor.setAttribute('aria-hidden', 'true');

            charFrame.appendChild(focusLayer);
            charFrame.appendChild(emoteAnchor);
        },

        applyCharacterMood(charFrame, mood, line = {}) {
            if (!charFrame) return;
            const resolvedMood = PROLOGUE_MOODS.includes(mood) ? mood : 'idle';

            PROLOGUE_MOODS.forEach(m => charFrame.classList.remove(`mood-${m}`));

            const emoteAnchor = charFrame.querySelector('.vn-emote-anchor');
            if (emoteAnchor) {
                emoteAnchor.innerHTML = '';
            }

            // Force reflow agar animasi mood yang berurutan tetap terpicu ulang
            void charFrame.offsetWidth;
            charFrame.classList.add(`mood-${resolvedMood}`);

            if (!emoteAnchor) return;

            if (resolvedMood === 'surprised') {
                const emote = document.createElement('div');
                emote.className = 'vn-emote vn-emote-surprised';
                emote.innerHTML =
                    '<span class="vn-emote-bang">!</span>' +
                    '<span class="vn-emote-ray ray-1"></span>' +
                    '<span class="vn-emote-ray ray-2"></span>';
                emoteAnchor.appendChild(emote);
            } else if (resolvedMood === 'thinking') {
                const useQuestion = (line.text && line.text.includes('?')) || line.speakerType === 'intercom';
                const emote = document.createElement('div');
                if (useQuestion) {
                    emote.className = 'vn-emote vn-emote-thinking vn-emote-question';
                    emote.innerHTML =
                        '<span class="vn-emote-qmark">?</span>' +
                        '<div class="vn-emote-mini-dots"><span></span><span></span></div>';
                } else {
                    emote.className = 'vn-emote vn-emote-thinking vn-emote-ellipsis';
                    emote.innerHTML = '<span></span><span></span><span></span>';
                }
                emoteAnchor.appendChild(emote);
            } else if (resolvedMood === 'happy') {
                const emote = document.createElement('div');
                emote.className = 'vn-emote vn-emote-happy';
                emote.innerHTML =
                    '<span class="vn-sparkle sp-1">✨</span>' +
                    '<span class="vn-sparkle sp-2">✦</span>' +
                    '<span class="vn-sparkle sp-3">✨</span>';
                emoteAnchor.appendChild(emote);
            }
        },

        start(characterId) {
            const chars = window.GAME_DATA.characters || [];
            const char = chars.find(c => c.id === characterId) || chars[0];
            const scripts = window.PROLOGUE_SCRIPTS || window.GAME_DATA.prologueScripts || {};
            let script = scripts[char.id] || scripts.alya;
            const isEn = Numeria.getLang && Numeria.getLang() === 'en';
            const enPrologues = Numeria.I18n && Numeria.I18n.PROLOGUE_SCRIPTS_EN;
            if (isEn && enPrologues && enPrologues[char.id]) {
                script = Object.assign({}, script, enPrologues[char.id]);
            }

            if (!script || !Array.isArray(script.lines) || script.lines.length === 0) {
                showScreen('screen-overworld');
                return;
            }

            this.clearTimers();
            this.currentChar = char;
            this.currentScript = script;
            this.lineIndex = 0;
            this.isActive = true;
            this.isFinishing = false;
            this.isTyping = false;

            const overlay = document.getElementById('prologue-overlay');
            const stageEl = document.getElementById('prologue-stage');
            const flashEl = document.getElementById('prologue-flash');
            const locBadge = document.getElementById('prologue-location-badge');
            const intercomBox = document.getElementById('prologue-intercom-box');
            const charFrame = document.getElementById('prologue-char-frame');

            stageEl.classList.remove('labyrinth-active', 'screen-shake');
            flashEl.classList.remove('flash-trigger');
            locBadge.classList.remove('labyrinth-loc');
            intercomBox.style.display = 'none';
            intercomBox.classList.remove('intercom-active');
            charFrame.classList.remove('char-slide-in', 'is-listening');
            PROLOGUE_MOODS.forEach(m => charFrame.classList.remove(`mood-${m}`));

            document.getElementById('prologue-bg-morning').src =
                encodeURI(script.bgMorning || 'Assets/enviroments/Assets background kelas pagi/background_kelas pagi.jpg');
            document.getElementById('prologue-bg-labyrinth').src =
                encodeURI(script.bgTransform || 'Assets/enviroments/Assets background kelas sore/background_kelas sore.jpg');

            this.renderPrologueSprite(charFrame, char);

            overlay.classList.remove('fade-out');
            overlay.style.display = 'block';
            void overlay.offsetWidth;
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');

            void charFrame.offsetWidth;
            charFrame.classList.add('char-slide-in');

            this.renderCurrentLine();
        },

        startEpilogue(type, characterId) {
            const chars = window.GAME_DATA.characters || [];
            const char = chars.find(c => c.id === characterId) || chars[0];
            const firstName = char.name.split(' ')[0];
            const isPhysics = (type === 'physics');
            const isEn = Numeria.getLang && Numeria.getLang() === 'en';
            const enEp = (isEn && Numeria.I18n && Numeria.I18n.getEpilogueEn)
                ? Numeria.I18n.getEpilogueEn(type, char)
                : null;

            const script = {
                classroom: enEp ? enEp.classroom : (isPhysics ? 'Laboratorium Fisika CLO 1' : 'Altar Kalkulus Numeria'),
                bgMorning: 'Assets/enviroments/Assets background kelas sore/background_kelas sore.jpg',
                bgTransform: 'Assets/enviroments/Assets background kelas pagi/background_kelas pagi.jpg',
                lines: enEp ? enEp.lines : (isPhysics ? [
                    {
                        phase: 3,
                        speakerType: 'narrator',
                        speaker: 'Narasi',
                        mood: 'happy',
                        text: `Seluruh ujian Fisika CLO 1 — Besaran & Satuan, Vektor, hingga Kinematika & Hukum Newton — telah ditaklukkan oleh ${char.name}!`
                    },
                    {
                        phase: 3,
                        speakerType: 'intercom',
                        speaker: 'Kepala Sekolah Akademi Numeria',
                        mood: 'idle',
                        effect: 'intercom_bell',
                        text: `Selamat, ${firstName}! Kamu telah membuktikan penguasaan analisis fisika di dunia nyata maupun Labirin Numerik.`
                    },
                    {
                        phase: 1,
                        speakerType: 'character',
                        speaker: char.name,
                        mood: 'happy',
                        text: 'Semua rumus bukan sekadar hafalan—begitu kita paham logikanya, setiap soal bisa dipecahkan langkah demi langkah!'
                    },
                    {
                        phase: 1,
                        speakerType: 'character',
                        speaker: char.name,
                        mood: 'determined',
                        text: 'Petualangan di Numeria belum berakhir. Mari kembali ke kota, selesaikan misi lain, dan pecahkan rekor baru!'
                    }
                ] : [
                    {
                        phase: 3,
                        speakerType: 'narrator',
                        speaker: 'Narasi',
                        mood: 'determined',
                        text: `Cahaya keemasan memecah Altar Kalkulus! Penjaga Boss Stage 5 akhirnya tumbang di hadapan ketajaman logika ${char.name}.`
                    },
                    {
                        phase: 3,
                        speakerType: 'intercom',
                        speaker: 'Kepala Sekolah Akademi Numeria',
                        mood: 'surprised',
                        effect: 'intercom_bell',
                        text: `Luar biasa, ${firstName}! Labirin Numerik kembali stabil. Kamu resmi menyandang kehormatan Penakluk Penjaga Numeria!`
                    },
                    {
                        phase: 1,
                        speakerType: 'character',
                        speaker: char.name,
                        mood: 'happy',
                        text: 'Akhirnya berhasil! Terima kasih untuk semua buku, perkakas, dan ability yang membantu sampai titik ini.'
                    },
                    {
                        phase: 1,
                        speakerType: 'character',
                        speaker: char.name,
                        mood: 'determined',
                        text: 'Sekarang mari kembali ke Kota Numeria—masih ada Mode Endless, jalur Fisika, dan Misi Akademi yang menanti!'
                    }
                ])
            };

            this.clearTimers();
            this.currentChar = char;
            this.currentScript = script;
            this.lineIndex = 0;
            this.isActive = true;
            this.isFinishing = false;
            this.isTyping = false;

            const overlay = document.getElementById('prologue-overlay');
            const stageEl = document.getElementById('prologue-stage');
            const flashEl = document.getElementById('prologue-flash');
            const locBadge = document.getElementById('prologue-location-badge');
            const intercomBox = document.getElementById('prologue-intercom-box');
            const charFrame = document.getElementById('prologue-char-frame');

            stageEl.classList.remove('labyrinth-active', 'screen-shake');
            flashEl.classList.remove('flash-trigger');
            locBadge.classList.remove('labyrinth-loc');
            intercomBox.style.display = 'none';
            intercomBox.classList.remove('intercom-active');
            charFrame.classList.remove('char-slide-in', 'is-listening');
            PROLOGUE_MOODS.forEach(m => charFrame.classList.remove(`mood-${m}`));

            document.getElementById('prologue-bg-morning').src = encodeURI(script.bgMorning);
            document.getElementById('prologue-bg-labyrinth').src = encodeURI(script.bgTransform);
            this.renderPrologueSprite(charFrame, char);

            overlay.classList.remove('fade-out');
            overlay.style.display = 'block';
            void overlay.offsetWidth;
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
            void charFrame.offsetWidth;
            charFrame.classList.add('char-slide-in');

            this.renderCurrentLine();
        },

        renderCurrentLine() {
            const line = this.currentScript.lines[this.lineIndex];
            if (!line) {
                this.finishToOverworld();
                return;
            }

            const total = this.currentScript.lines.length;
            const char = this.currentChar;
            const charColor = char.color || '#4fc3f7';

            const locBadge = document.getElementById('prologue-location-badge');
            const locIcon = document.getElementById('prologue-location-icon');
            const locText = document.getElementById('prologue-location-text');
            const intercomBox = document.getElementById('prologue-intercom-box');
            const charFrame = document.getElementById('prologue-char-frame');
            const speakerTag = document.getElementById('prologue-speaker-name');
            const dialogueBox = document.querySelector('#prologue-overlay .prologue-dialogue-box');

            if (line.phase >= 3) {
                locIcon.innerText = '🌌';
                locText.innerText = Numeria.t ? Numeria.t('vn.labyrinthLoc') : 'Labirin Numerik • Ujian Lapangan';
                locBadge.classList.add('labyrinth-loc');
            } else {
                locIcon.innerText = '🏫';
                const morningWord = Numeria.t ? Numeria.t('vn.morningSuffix') : 'Pagi';
                locText.innerText = `${this.currentScript.classroom} • ${morningWord}`;
                locBadge.classList.remove('labyrinth-loc');
            }

            speakerTag.classList.remove('speaker-intercom', 'speaker-narrator');
            speakerTag.style.borderColor = '';
            speakerTag.style.color = '';

            if (line.speakerType === 'intercom') {
                intercomBox.style.display = 'inline-flex';
                intercomBox.classList.add('intercom-active');
                charFrame.classList.add('is-listening');
                speakerTag.classList.add('speaker-intercom');
                speakerTag.innerText = line.speaker || (Numeria.t ? Numeria.t('vn.headmaster') : 'Kepala Sekolah Akademi Numeria');
                if (dialogueBox) dialogueBox.style.borderColor = 'rgba(255, 209, 82, 0.72)';
            } else if (line.speakerType === 'narrator') {
                intercomBox.style.display = 'none';
                intercomBox.classList.remove('intercom-active');
                charFrame.classList.remove('is-listening');
                speakerTag.classList.add('speaker-narrator');
                speakerTag.innerText = line.speaker || (Numeria.t ? Numeria.t('vn.narrator') : 'Narasi');
                if (dialogueBox) dialogueBox.style.borderColor = 'rgba(179, 136, 255, 0.72)';
            } else {
                intercomBox.style.display = 'none';
                intercomBox.classList.remove('intercom-active');
                charFrame.classList.remove('is-listening');
                speakerTag.innerText = line.speaker || char.name;
                speakerTag.style.borderColor = charColor;
                speakerTag.style.color = '#ffffff';
                if (dialogueBox) dialogueBox.style.borderColor = `${charColor}99`;
            }

            this.applyCharacterMood(charFrame, line.mood || 'idle', line);

            if (line.effect === 'intercom_bell') {
                AudioEngine.playIntercomBell();
            } else if (line.effect === 'transform_labyrinth') {
                this.triggerLabyrinthTransform();
            }

            const phaseWord = Numeria.t ? Numeria.t('vn.phase') : 'Fase';
            document.getElementById('prologue-progress').innerText =
                `${this.lineIndex + 1} / ${total} • ${phaseWord} ${line.phase}`;

            const isLast = this.lineIndex >= total - 1;
            document.getElementById('prologue-next-hint').innerText = isLast
                ? (Numeria.t ? Numeria.t('vn.enterWorld') : 'Klik layar atau tekan [SPASI] untuk masuk ke Dunia Numeria ▶')
                : (Numeria.t ? Numeria.t('vn.next') : 'Klik layar atau tekan [SPASI] untuk lanjut ▼');

            this.startTypewriter(line.text);
        },

        triggerLabyrinthTransform() {
            const stageEl = document.getElementById('prologue-stage');
            const flashEl = document.getElementById('prologue-flash');

            AudioEngine.playLabyrinthTransform();
            stageEl.classList.add('labyrinth-active');

            flashEl.classList.remove('flash-trigger');
            stageEl.classList.remove('screen-shake');
            void flashEl.offsetWidth;
            flashEl.classList.add('flash-trigger');
            stageEl.classList.add('screen-shake');

            clearTimeout(this.shakeTimeout);
            this.shakeTimeout = setTimeout(() => {
                stageEl.classList.remove('screen-shake');
                flashEl.classList.remove('flash-trigger');
            }, 950);
        },

        startTypewriter(text) {
            clearInterval(this.typeTimer);
            this.fullLineText = String(text || '');
            this.typedChars = 0;
            this.isTyping = true;

            const textEl = document.getElementById('prologue-dialogue-text');
            const cursorEl = document.getElementById('prologue-type-cursor');
            textEl.textContent = '';
            if (cursorEl) cursorEl.style.display = 'inline';

            this.typeTimer = setInterval(() => {
                this.typedChars++;
                textEl.textContent = this.fullLineText.slice(0, this.typedChars);

                if (this.typedChars % 3 === 0) {
                    AudioEngine.playTypeTick();
                }

                if (this.typedChars >= this.fullLineText.length) {
                    this.finishTypingCurrentLine();
                }
            }, 24);
        },

        finishTypingCurrentLine() {
            clearInterval(this.typeTimer);
            this.typeTimer = null;
            this.isTyping = false;
            document.getElementById('prologue-dialogue-text').textContent = this.fullLineText;
            const cursorEl = document.getElementById('prologue-type-cursor');
            if (cursorEl) cursorEl.style.display = 'none';
        },

        handleAdvance() {
            if (!this.isActive || this.isFinishing) return;

            if (this.isTyping) {
                AudioEngine.playClick();
                this.finishTypingCurrentLine();
                return;
            }

            AudioEngine.playClick();
            if (this.lineIndex < this.currentScript.lines.length - 1) {
                this.lineIndex++;
                this.renderCurrentLine();
            } else {
                this.finishToOverworld();
            }
        },

        skip() {
            if (!this.isActive || this.isFinishing) return;
            AudioEngine.playClick();
            this.finishToOverworld();
        },

        finishToOverworld() {
            if (this.isFinishing) return;
            this.isFinishing = true;
            this.clearTimers();
            this.isTyping = false;

            showScreen('screen-overworld');

            const overlay = document.getElementById('prologue-overlay');
            overlay.classList.add('fade-out');

            this.fadeTimeout = setTimeout(() => {
                overlay.classList.remove('active', 'fade-out');
                overlay.style.display = '';
                overlay.setAttribute('aria-hidden', 'true');
                this.isActive = false;
                this.isFinishing = false;
            }, 650);
        }
    };

})();
