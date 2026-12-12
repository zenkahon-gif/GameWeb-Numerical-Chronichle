// ===================================================
// NUMERIA CHRONICLES - 2-WAY ANIMATED NPC DIALOGUE STAGE
// Modularized in Patch 1.2A (classic script, window.Numeria)
// ===================================================
(function() {
    'use strict';
    const Numeria = window.Numeria;
    const { AudioEngine, playerState, saveGame, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD } = Numeria;

    // -------------------------------------------------------------
    // 4B. 2-WAY ANIMATED NPC DIALOGUE ENGINE (TROUBLEMAKER / RPG STYLE)
    // -------------------------------------------------------------
    const PLAYER_REPLIES = {
        alya: {
            ack: 'Menarik! Aku akan mencatat poin itu agar analisisku makin presisi.',
            outro: 'Terima kasih infonya. Mari kita selesaikan tantangan Numeria bersama!'
        },
        ren: {
            ack: 'Hm, masuk akal. Dengan manajemen waktu yang tepat, itu pasti bisa ditaklukkan.',
            outro: 'Baiklah, aku mengerti. Sampai jumpa lagi di alun-alun nanti.'
        },
        kanna: {
            ack: 'Wah, seru banget! Instingku bilang hari ini kita bakal hoki besar!',
            outro: 'Oke deh, makasih banyak ya! Semangat juga buat kamu!'
        },
        daisuke: {
            ack: 'Mantap! Kedengarannya menantang—aku jadi makin tidak sabar mencobanya!',
            outro: 'Siap, serahkan padaku! Aku meluncur ke arena sekarang!'
        },
        elena: {
            ack: 'Catatan yang bagus. Menggabungkan teori buku dan praktik lapangan memang paling efektif.',
            outro: 'Terima kasih atas obrolannya. Mari terus tingkatkan pengetahuan di Numeria!'
        }
    };

    const NPC_SPOTS = {
        alya: {
            x: 1424,
            y: 444,
            defaultFacing: 'down',
            area: 'Taman Belajar Timur Laut',
            convo: [
                { side: 'npc', mood: 'happy', text: 'Halo! Aku sedang menyusun catatan pola deret dan kalkulus di depan Papan Misi.' },
                { side: 'player', mood: 'thinking', text: 'Ada tips cepat untuk menghadapi soal-soal sulit di jalur Fisika atau Kalkulus?' },
                { side: 'npc', mood: 'determined', text: 'Tentu! Pakai Kalkulator Ilmiah di Tas (TAB) untuk trigonometri, lalu cek Papan Misi di belakangku untuk bonus Koin & EXP.' },
                { side: 'player', mood: 'happy', replyKey: 'outro' }
            ]
        },
        ren: {
            x: 1424,
            y: 980,
            defaultFacing: 'left',
            area: 'Taman Kristal Tenggara',
            convo: [
                { side: 'npc', mood: 'idle', text: 'Waktu di Numeria mengalir tenang hari ini... tapi di arena Boss, setiap detik sangat menentukan.' },
                { side: 'player', mood: 'surprised', text: 'Memangnya seberapa besar pengaruh kecepatan menjawab saat melawan Boss Stage 5?' },
                { side: 'npc', mood: 'determined', text: 'Menjawab di bawah 12 detik memicu KRITIKAL 35 damage! Kalau mau melatih combo tanpa batas, cobalah Mode Endless.' },
                { side: 'player', mood: 'determined', replyKey: 'ack' }
            ]
        },
        kanna: {
            x: 576,
            y: 928,
            defaultFacing: 'down',
            area: 'Taman Bunga Barat Daya',
            convo: [
                { side: 'npc', mood: 'happy', text: 'Hai hai! Bunga-bunga di sisi Pasar hari ini cerah banget, pertanda hoki besar!' },
                { side: 'player', mood: 'happy', text: 'Kamu selalu penuh energi ya! Ada rekomendasi barang bagus di Pasar atau Altar?' },
                { side: 'npc', mood: 'determined', text: 'Beli stok Ramuan Fokus di Pasar buat tambahan +15 detik di Stage, lalu coba putar Kristal di Altar Selatan!' },
                { side: 'player', mood: 'happy', replyKey: 'outro' }
            ]
        },
        daisuke: {
            x: 560,
            y: 448,
            defaultFacing: 'down',
            area: 'Jembatan Kolam Barat Laut',
            convo: [
                { side: 'npc', mood: 'happy', text: 'Yo! Lari keliling kota Numeria sekarang jauh lebih lega, kan? Enak banget buat pemanasan!' },
                { side: 'player', mood: 'thinking', text: 'Kamu terlihat siap bertanding. Ada strategi andalan buat menghadapi ujian berat?' },
                { side: 'npc', mood: 'determined', text: 'Kecepatan dan fokus! Kalau pakai aku, lari di kota +50% dan punya Instant Recovery. Ayo pecahkan rekor Boss!' },
                { side: 'player', mood: 'determined', replyKey: 'ack' }
            ]
        },
        elena: {
            x: 1232,
            y: 696,
            defaultFacing: 'down',
            area: 'Beranda Perpustakaan Timur',
            convo: [
                { side: 'npc', mood: 'happy', text: 'Selamat datang di pusat kota Numeria. Sudah membaca buku Fisika CLO 1 di Perpustakaan Agung?' },
                { side: 'player', mood: 'thinking', text: 'Membaca buku di Perpustakaan selain membantu soal, apa ada bonus lainnya?' },
                { side: 'npc', mood: 'determined', text: 'Membaca buku baru memberimu EXP, menuntaskan Quest Arsip, dan otomatis tersimpan di Tas (TAB) untuk dibaca kapan saja!' },
                { side: 'player', mood: 'happy', replyKey: 'outro' }
            ]
        },
        kaito: {
            x: 472,
            y: 448,
            defaultFacing: 'up',
            area: 'Tepi Kolam Barat Laut',
            isFisher: true,
            convo: [
                { side: 'npc', mood: 'happy', text: 'Ho-ho! Air kolam hari ini jernih sekali, Nak! Ikan Koi Prima dan Ikan Emas Legendaris sedang aktif menyambar!' },
                { side: 'player', mood: 'surprised', text: 'Wah, kita boleh ikut memancing di Kolam Numeria, Pak Kaito?' },
                { side: 'npc', mood: 'determined', text: 'Tentu saja! Klik "🎣 Mulai Mancing" di bawah, lalu tarik kail tepat saat indikator masuk zona hijau atau emas!' },
                { side: 'player', mood: 'happy', text: 'Siap, Pak Kaito! Waktunya rehat sejenak sambil berburu ikan langka!' }
            ]
        }
    };

    const EXTRA_TOWN_NPCS = [
        {
            id: 'kaito',
            name: 'Pak Kaito',
            role: 'Master Pemancing Numeria',
            avatar: '🎣',
            color: '#26c6da',
            portrait: null
        }
    ];

    const NPC_EMOTE_MAP = {
        happy: '✨',
        surprised: '!',
        thinking: '?',
        determined: '⚡'
    };

    const NpcDialogue = Numeria.NpcDialogue = {
        currentNpc: null,
        currentPlayer: null,
        currentLines: [],
        lineIndex: 0,
        isTyping: false,
        fullText: '',
        typedChars: 0,
        typeTimer: null,

        clearTimer() {
            if (this.typeTimer) {
                clearInterval(this.typeTimer);
                this.typeTimer = null;
            }
        },

        isOpen() {
            const modal = document.getElementById('modal-npc-dialogue');
            return Boolean(modal && modal.classList.contains('active'));
        },

        buildConversation(npcChar, playerChar) {
            const isEn = Numeria.getLang && Numeria.getLang() === 'en';
            const enPack = Numeria.I18n && Numeria.I18n.NPC_CONVO_EN;
            if (isEn && enPack && enPack.npcs[npcChar.id]) {
                const replies = enPack.playerReplies[playerChar.id] || enPack.playerReplies.alya;
                return enPack.npcs[npcChar.id].map(item => ({
                    side: item.side || 'npc',
                    mood: item.mood || 'idle',
                    text: item.replyKey ? (replies[item.replyKey] || replies.outro) : item.text
                }));
            }
            const spot = NPC_SPOTS[npcChar.id];
            const raw = (spot && Array.isArray(spot.convo) && spot.convo.length)
                ? spot.convo
                : [{ side: 'npc', mood: 'happy', text: 'Halo! Semangat menjelajahi Kota Numeria!' }];
            const replies = PLAYER_REPLIES[playerChar.id] || PLAYER_REPLIES.alya;
            return raw.map(item => ({
                side: item.side || 'npc',
                mood: item.mood || 'idle',
                text: item.replyKey ? (replies[item.replyKey] || replies.outro) : item.text
            }));
        },

        open(npcChar) {
            if (!npcChar) return;
            this.clearTimer();
            this.currentNpc = npcChar;
            this.currentPlayer = getActiveCharacter();

            if (!Array.isArray(playerState.talkedNpcs)) playerState.talkedNpcs = [];
            if (!playerState.talkedNpcs.includes(npcChar.id)) {
                playerState.talkedNpcs.push(npcChar.id);
                if (Numeria.updateQuestProgress) {
                    Numeria.updateQuestProgress('q_talk_npcs', playerState.talkedNpcs.length, 'set');
                }
            }

            this.currentLines = this.buildConversation(this.currentNpc, this.currentPlayer);
            this.lineIndex = 0;

            // Render both portraits (Player on LEFT, NPC on RIGHT) with slide-in entrance
            const leftCard = document.getElementById('npc-stage-left');
            const rightCard = document.getElementById('npc-stage-right');
            const leftAvatar = document.getElementById('npc-player-portrait');
            const rightAvatar = document.getElementById('npc-dialogue-avatar');

            if (leftAvatar && this.currentPlayer) {
                const pCol = this.currentPlayer.color || '#4fc3f7';
                renderCharacterPortrait(leftAvatar, this.currentPlayer, {
                    borderColor: pCol,
                    boxShadow: `0 0 22px ${pCol}66`
                });
            }
            if (rightAvatar && this.currentNpc) {
                const nCol = this.currentNpc.color || '#ffd152';
                renderCharacterPortrait(rightAvatar, this.currentNpc, {
                    borderColor: nCol,
                    boxShadow: `0 0 22px ${nCol}66`
                });
            }

            if (leftCard) {
                leftCard.classList.remove('enter-left');
                void leftCard.offsetWidth;
                leftCard.classList.add('enter-left');
            }
            if (rightCard) {
                rightCard.classList.remove('enter-right');
                void rightCard.offsetWidth;
                rightCard.classList.add('enter-right');
            }

            openModal('modal-npc-dialogue');
            this.renderCurrentLine();
        },

        renderCurrentLine() {
            if (!this.currentNpc || !this.currentPlayer) return;
            const line = this.currentLines[this.lineIndex];
            if (!line) return;

            const isPlayerTurn = line.side === 'player';
            const speaker = isPlayerTurn ? this.currentPlayer : this.currentNpc;
            const speakerColor = speaker.color || '#4fc3f7';
            const spot = NPC_SPOTS[this.currentNpc.id];

            const leftCard = document.getElementById('npc-stage-left');
            const rightCard = document.getElementById('npc-stage-right');
            const leftEmote = document.getElementById('npc-emote-left');
            const rightEmote = document.getElementById('npc-emote-right');
            const boxEl = document.getElementById('npc-dialogue-box');

            const applyPortraitState = (cardEl, emoteEl, speaking, mood) => {
                if (!cardEl) return;
                cardEl.classList.toggle('is-speaking', speaking);
                cardEl.classList.toggle('is-listening', !speaking);
                cardEl.classList.remove('mood-idle', 'mood-happy', 'mood-surprised', 'mood-thinking', 'mood-determined', 'is-talking');
                if (speaking) {
                    void cardEl.offsetWidth;
                    cardEl.classList.add(`mood-${mood || 'idle'}`, 'is-talking');
                }
                if (emoteEl) {
                    const sym = speaking ? (NPC_EMOTE_MAP[mood] || '') : '';
                    if (sym) {
                        emoteEl.innerText = sym;
                        emoteEl.classList.remove('pop');
                        void emoteEl.offsetWidth;
                        emoteEl.classList.add('pop');
                        emoteEl.style.display = 'flex';
                    } else {
                        emoteEl.style.display = 'none';
                        emoteEl.classList.remove('pop');
                    }
                }
            };

            applyPortraitState(leftCard, leftEmote, isPlayerTurn, line.mood);
            applyPortraitState(rightCard, rightEmote, !isPlayerTurn, line.mood);

            if (boxEl) {
                boxEl.style.borderColor = `${speakerColor}99`;
                boxEl.classList.toggle('speaker-left', isPlayerTurn);
                boxEl.classList.toggle('speaker-right', !isPlayerTurn);
            }

            const nameEl = document.getElementById('npc-dialogue-name');
            if (nameEl) nameEl.innerText = speaker.name;
            const roleEl = document.getElementById('npc-dialogue-role');
            if (roleEl) {
                const roleLoc = Numeria.t(`char.role.${speaker.id}`);
                const roleTxt = roleLoc !== `char.role.${speaker.id}` ? roleLoc : speaker.role;
                const areaLoc = Numeria.t(`npc.area.${this.currentNpc.id}`);
                const areaTxt = areaLoc !== `npc.area.${this.currentNpc.id}` ? areaLoc : (spot ? spot.area : '');
                roleEl.innerText = isPlayerTurn
                    ? `${roleTxt} • ${Numeria.t('npc.activeRole')}`
                    : (areaTxt ? `${roleTxt} • ${areaTxt}` : roleTxt);
                roleEl.style.color = speakerColor;
            }

            const countEl = document.getElementById('npc-dialogue-counter');
            if (countEl) countEl.innerText = `${this.lineIndex + 1} / ${this.currentLines.length}`;

            const nextBtn = document.getElementById('btn-npc-next');
            if (nextBtn) {
                const isLast = this.lineIndex >= this.currentLines.length - 1;
                nextBtn.innerText = isLast ? Numeria.t('npc.replay') : Numeria.t('npc.next');
            }

            const fishBtn = document.getElementById('btn-npc-fish');
            if (fishBtn) {
                const isFisher = Boolean(spot && spot.isFisher);
                fishBtn.style.display = isFisher ? 'inline-flex' : 'none';
            }

            this.startTypewriter(`"${line.text}"`, speaker.id);
        },

        startTypewriter(text, speakerId) {
            this.clearTimer();
            this.fullText = String(text || '');
            this.typedChars = 0;
            this.isTyping = true;

            const textEl = document.getElementById('npc-dialogue-text');
            const cursorEl = document.getElementById('npc-type-cursor');
            if (textEl) textEl.textContent = '';
            if (cursorEl) cursorEl.style.display = 'inline';

            this.typeTimer = setInterval(() => {
                this.typedChars++;
                if (textEl) textEl.textContent = this.fullText.slice(0, this.typedChars);
                if (this.typedChars % 3 === 0 && AudioEngine.playVoiceBlip) {
                    AudioEngine.playVoiceBlip(speakerId);
                }
                if (this.typedChars >= this.fullText.length) {
                    this.finishTyping();
                }
            }, 22);
        },

        finishTyping() {
            this.clearTimer();
            this.isTyping = false;
            const textEl = document.getElementById('npc-dialogue-text');
            const cursorEl = document.getElementById('npc-type-cursor');
            if (textEl) textEl.textContent = this.fullText;
            if (cursorEl) cursorEl.style.display = 'none';
            const leftCard = document.getElementById('npc-stage-left');
            const rightCard = document.getElementById('npc-stage-right');
            if (leftCard) leftCard.classList.remove('is-talking');
            if (rightCard) rightCard.classList.remove('is-talking');
        },

        advance() {
            if (!this.currentNpc) return;
            if (this.isTyping) {
                this.finishTyping();
                return;
            }
            this.lineIndex = (this.lineIndex + 1) % this.currentLines.length;
            this.renderCurrentLine();
        },

        nextLine() {
            this.advance();
        },

        close() {
            this.clearTimer();
            this.isTyping = false;
            closeModal('modal-npc-dialogue');
        }
    };

    Numeria.NPC_SPOTS = NPC_SPOTS;
    Numeria.EXTRA_TOWN_NPCS = EXTRA_TOWN_NPCS;
    Numeria.NpcDialogue = NpcDialogue;
})();
