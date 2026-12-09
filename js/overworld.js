(function() {
    'use strict';
    const Numeria = window.Numeria;
    const { AudioEngine, playerState, createDefaultState, loadSave, saveGame, getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml, ensureFreePhysicsBooksInBag, showScreen, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD, isPrime, SPRITE_SIGNATURE_CAPTIONS } = Numeria;
    // -------------------------------------------------------------
    // 4. CHARACTER SELECTION & ROSTER CONTROLLER
    // -------------------------------------------------------------

    const PREVIEW_FACING_ORDER = ['down', 'right', 'up', 'left'];
    const PREVIEW_FACING_LABELS = {
        down: '🔄 Bawah',
        right: '🔄 Kanan',
        up: '🔄 Atas',
        left: '🔄 Kiri'
    };

    const RosterPreview = Numeria.RosterPreview = {
        running: false,
        animFrameId: null,
        facing: 'down',
        walkTimer: 0,
        idleTimer: 0,
        modeTimer: 0,
        trailParticles: [],
        trailSpawnCounter: 0,
        lastCharId: null,

        start() {
            Numeria.Overworld.buildPixelAssets();
            if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
            this.running = true;
            this.trailParticles = [];
            this.updateFlipButtonLabel();
            const loop = () => {
                if (!this.running) return;
                this.render();
                this.animFrameId = requestAnimationFrame(loop);
            };
            this.animFrameId = requestAnimationFrame(loop);
        },

        stop() {
            this.running = false;
            if (this.animFrameId) {
                cancelAnimationFrame(this.animFrameId);
                this.animFrameId = null;
            }
        },

        updateFlipButtonLabel() {
            const btn = document.getElementById('btn-preview-flip');
            if (btn) btn.innerText = PREVIEW_FACING_LABELS[this.facing] || '🔄 Hadap';
        },

        toggleFacing() {
            const idx = PREVIEW_FACING_ORDER.indexOf(this.facing);
            this.facing = PREVIEW_FACING_ORDER[(idx + 1) % PREVIEW_FACING_ORDER.length];
            this.modeTimer = 0;
            this.updateFlipButtonLabel();
        },

        render() {
            const canvas = document.getElementById('roster-sprite-canvas');
            if (!canvas || !Numeria.Overworld.sprites || !Numeria.Overworld.sprites.chars) return;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;

            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            const s = Numeria.Overworld.sprites;
            const tile = 32;
            for (let ty = 0; ty < h; ty += tile) {
                for (let tx = 0; tx < w; tx += tile) {
                    const isPlaza = tx >= 24 && tx <= w - 56 && ty >= 24;
                    const spr = isPlaza ? s.plaza : s.grass[((tx + ty) >> 5) % s.grass.length];
                    ctx.drawImage(spr, tx, ty, tile, tile);
                }
            }

            const char = window.GAME_DATA.characters.find(c => c.id === Numeria.ui.previewCharId) || window.GAME_DATA.characters[0];
            if (this.lastCharId !== char.id) {
                this.trailParticles = [];
                this.lastCharId = char.id;
            }

            // Alternate smoothly between walk cycle (~3s) and idle breathing (~1.8s)
            this.modeTimer = (this.modeTimer + 1) % 290;
            const isMoving = this.modeTimer < 180;
            if (isMoving) {
                this.walkTimer += 0.14;
            } else {
                this.walkTimer = 0;
                this.idleTimer += 0.06;
            }

            const walkFrame = Math.floor(this.walkTimer) % 4;
            const tick = Math.floor(Date.now() / 160);
            const px = Math.floor(w / 2);
            const py = Math.floor(h * 0.89);
            const auraColor = playerState.characterColor || char.color || '#4fc3f7';

            const dirVectors = {
                down: [0, 1],
                up: [0, -1],
                right: [1, 0],
                left: [-1, 0]
            };
            const [vx, vy] = dirVectors[this.facing] || [0, 1];
            this.trailSpawnCounter = Numeria.Overworld.updateTrailParticles(
                this.trailParticles,
                this.trailSpawnCounter,
                px,
                py,
                vx,
                vy,
                char.color,
                isMoving
            );

            const particlesToggle = document.getElementById('setting-particles');
            const showParticles = !particlesToggle || particlesToggle.checked;

            Numeria.Overworld.drawCharacterEntity(ctx, {
                char,
                px,
                py,
                facing: this.facing,
                isMoving,
                walkFrame,
                idleTimer: this.idleTimer,
                auraColor,
                tick,
                trailParticles: this.trailParticles,
                showParticles,
                showNameTag: false,
                accessoryId: playerState.equippedAccessory || 'none'
            });

            // Mini nameplate & status pill at top
            const firstName = char.name.split(' ')[0];
            const label = `${firstName} • ${isMoving ? 'Jalan' : 'Idle'}`;
            ctx.font = 'bold 11px Consolas, "Courier New", monospace';
            const nw = ctx.measureText(label).width + 12;
            const tagX = Math.floor(px - nw / 2);
            const tagY = 6;
            ctx.fillStyle = 'rgba(12, 16, 28, 0.88)';
            ctx.fillRect(tagX, tagY, nw, 16);
            ctx.strokeStyle = char.color || auraColor;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(tagX, tagY, nw, 16);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, px, tagY + 8);
        }
    };

    function initRosterScreen() {
        const listEl = document.getElementById('roster-char-list');
        listEl.innerHTML = '';

        window.GAME_DATA.characters.forEach(c => {
            const isSelected = c.id === Numeria.ui.previewCharId;
            const item = document.createElement('div');
            item.className = `char-card-item ${isSelected ? 'selected' : ''}`;
            item.dataset.id = c.id;
            if (isSelected) {
                item.style.borderColor = c.color;
                item.style.boxShadow = `0 0 18px ${c.color}55`;
            }

            const avatarDiv = document.createElement('div');
            avatarDiv.className = 'char-card-avatar';
            renderCharacterPortrait(avatarDiv, c, {
                borderColor: c.color,
                boxShadow: `0 0 12px ${c.color}66`
            });

            const infoDiv = document.createElement('div');
            infoDiv.className = 'char-card-info';
            infoDiv.innerHTML = `
                <h4>${escapeHtml(c.name)}</h4>
                <p>${escapeHtml(c.role)}</p>
            `;

            item.appendChild(avatarDiv);
            item.appendChild(infoDiv);

            item.addEventListener('click', () => {
                AudioEngine.playClick();
                Numeria.ui.previewCharId = c.id;
                document.querySelectorAll('.char-card-item').forEach(el => {
                    el.classList.remove('selected');
                    el.style.borderColor = '';
                    el.style.boxShadow = '';
                });
                item.classList.add('selected');
                item.style.borderColor = c.color;
                item.style.boxShadow = `0 0 18px ${c.color}55`;
                renderCharDetail(c);
            });
            listEl.appendChild(item);
        });

        document.querySelectorAll('#color-picker-list .color-dot').forEach(dot => {
            dot.classList.toggle('active', dot.dataset.color === playerState.characterColor);
        });

        renderAccessoryPicker();

        const activeChar = window.GAME_DATA.characters.find(c => c.id === Numeria.ui.previewCharId) || window.GAME_DATA.characters[0];
        renderCharDetail(activeChar);
    }

    function renderAccessoryPicker() {
        const listEl = document.getElementById('accessory-picker-list');
        if (!listEl) return;
        const catalog = Numeria.ACCESSORY_CATALOG || [];
        const owned = Array.isArray(playerState.ownedAccessories) ? playerState.ownedAccessories : ['none'];
        const equipped = playerState.equippedAccessory || 'none';
        const lv = Math.max(1, Math.floor(Number(playerState.level) || 1));

        listEl.innerHTML = '';
        catalog.forEach(acc => {
            const isOwned = owned.includes(acc.id);
            const isEquipped = equipped === acc.id;
            const lockedByLevel = !isOwned && lv < acc.reqLevel;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `acc-chip ${isEquipped ? 'active' : ''} ${lockedByLevel ? 'locked' : ''}`;
            btn.title = `${acc.name}: ${acc.desc}`;
            const statusText = isEquipped
                ? Numeria.t('roster.accEquipped')
                : (isOwned ? Numeria.t('roster.accEquip') : (lockedByLevel ? `Lv.${acc.reqLevel}` : `🪙${acc.cost}`));

            btn.innerHTML = `<span class="acc-chip-icon">${acc.icon}</span><span class="acc-chip-name">${escapeHtml(acc.name)}</span><span class="acc-chip-tag">${statusText}</span>`;

            btn.addEventListener('click', () => {
                if (isOwned) {
                    AudioEngine.playClick();
                    playerState.equippedAccessory = acc.id;
                    saveGame();
                    renderAccessoryPicker();
                    return;
                }
                if (lv < acc.reqLevel) {
                    AudioEngine.playWrong();
                    Numeria.showToast(Numeria.t('toast.accLocked', { lv: acc.reqLevel, name: acc.name }), '#ff6584');
                    return;
                }
                if (playerState.gold < acc.cost) {
                    AudioEngine.playWrong();
                    Numeria.showToast(Numeria.t('toast.accNoGold', { cost: acc.cost, name: acc.name }), '#ff6584');
                    return;
                }
                playerState.gold -= acc.cost;
                if (!Array.isArray(playerState.ownedAccessories)) playerState.ownedAccessories = ['none'];
                playerState.ownedAccessories.push(acc.id);
                playerState.equippedAccessory = acc.id;
                AudioEngine.playSuccess();
                saveGame();
                updateHUD();
                renderAccessoryPicker();
                Numeria.showToast(Numeria.t('toast.accBought', { name: acc.name }), '#ffd152');
            });
            listEl.appendChild(btn);
        });
    }

    function renderCharDetail(char) {
        const charGlow = char.color || '#4fc3f7';

        renderCharacterPortrait(document.getElementById('detail-avatar'), char, {
            borderColor: charGlow,
            boxShadow: `0 0 18px ${charGlow}77`
        });

        renderCharacterPortrait(document.getElementById('preview-portrait-box'), char, {
            borderColor: charGlow,
            boxShadow: `0 0 26px ${charGlow}88, inset 0 0 18px ${charGlow}33`,
            imgClass: 'vn-portrait-img'
        });

        const previewNameEl = document.getElementById('preview-char-name');
        if (previewNameEl) previewNameEl.innerText = char.name;

        const previewRoleEl = document.getElementById('preview-role-tag');
        if (previewRoleEl) {
            previewRoleEl.innerText = char.role;
            previewRoleEl.style.color = charGlow;
            previewRoleEl.style.borderColor = `${charGlow}66`;
        }

        const captionEl = document.getElementById('preview-sprite-caption');
        if (captionEl) {
            captionEl.innerText = SPRITE_SIGNATURE_CAPTIONS[char.id] || char.role;
        }

        document.getElementById('detail-name').innerText = char.name;
        document.getElementById('detail-title').innerText = char.title;
        document.getElementById('detail-desc').innerText = char.description;

        // Stats
        document.getElementById('stat-val-int').innerText = char.stats.intelektual;
        document.getElementById('stat-bar-int').style.width = char.stats.intelektual + '%';

        document.getElementById('stat-val-fok').innerText = char.stats.fokus;
        document.getElementById('stat-bar-fok').style.width = char.stats.fokus + '%';

        document.getElementById('stat-val-spd').innerText = char.stats.kecepatan;
        document.getElementById('stat-bar-spd').style.width = char.stats.kecepatan + '%';

        document.getElementById('stat-val-intui').innerText = char.stats.intuisi;
        document.getElementById('stat-bar-intui').style.width = char.stats.intuisi + '%';

        // Innate Abilities
        document.getElementById('detail-innate-common-name').innerText = char.innateAbilities.common.name;
        document.getElementById('detail-innate-common-desc').innerText = char.innateAbilities.common.desc;

        document.getElementById('detail-innate-spec-name').innerText = char.innateAbilities.special.name;
        document.getElementById('detail-innate-spec-desc').innerText = char.innateAbilities.special.desc;
    }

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

    // -------------------------------------------------------------
    // 5. MINI OPEN-WORLD 2D ENGINE (TOP-DOWN PIXEL ART RPG)
    // -------------------------------------------------------------
    const PixelArt = {
        makeCanvas(w, h) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            return { canvas: c, ctx };
        },
        drawGrid(ctx, rows, palette, ox = 0, oy = 0) {
            for (let y = 0; y < rows.length; y++) {
                const row = rows[y];
                for (let x = 0; x < row.length; x++) {
                    const ch = row[x];
                    if (ch === '.' || ch === ' ') continue;
                    const color = palette[ch];
                    if (!color) continue;
                    ctx.fillStyle = color;
                    ctx.fillRect(ox + x, oy + y, 1, 1);
                }
            }
        },
        rect(ctx, x, y, w, h, color) {
            ctx.fillStyle = color;
            ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
        },
        applyOutline(canvas, outlineColor = '#14111f') {
            const ctx = canvas.getContext('2d');
            const w = canvas.width;
            const h = canvas.height;
            const imgData = ctx.getImageData(0, 0, w, h);
            const data = imgData.data;
            const origAlpha = new Uint8Array(w * h);
            for (let i = 0; i < w * h; i++) {
                origAlpha[i] = data[i * 4 + 3];
            }
            const hex = outlineColor.replace('#', '');
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);

            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const idx = y * w + x;
                    if (origAlpha[idx] !== 0) continue;
                    const hasSolidNeighbor =
                        (x > 0 && origAlpha[idx - 1] > 128) ||
                        (x < w - 1 && origAlpha[idx + 1] > 128) ||
                        (y > 0 && origAlpha[idx - w] > 128) ||
                        (y < h - 1 && origAlpha[idx + w] > 128);
                    if (hasSolidNeighbor) {
                        const p = idx * 4;
                        data[p] = r;
                        data[p + 1] = g;
                        data[p + 2] = b;
                        data[p + 3] = 255;
                    }
                }
            }
            ctx.putImageData(imgData, 0, 0);
        }
    };

    const Overworld = Numeria.Overworld = {
        canvas: null,
        ctx: null,
        mapCanvas: null,
        sprites: null,
        running: false,
        animFrameId: null,
        hasPositionedPlayer: false,
        worldWidth: 2000,
        worldHeight: 1400,
        camera: { x: 450, y: 330 },
        minimapRect: { x: 0, y: 0, w: 170, h: 119 },

        player: {
            x: 1000,
            y: 770,
            targetX: 1000,
            targetY: 770,
            speed: 4.6,
            bob: 0,
            facing: 'down',
            isMoving: false,
            walkFrame: 0,
            walkTimer: 0,
            idleTimer: 0
        },

        targetMarker: null,
        particles: [],
        trailParticles: [],
        trailSpawnTimer: 0,
        lamps: [],
        worldProps: [],
        pondRect: { x: 416, y: 256, w: 288, h: 160 },
        bridgeRect: { x: 512, y: 248, w: 96, h: 176 },
        studyTerrace: { x: 1312, y: 320, w: 224, h: 160 },
        flowerGarden: { x: 416, y: 992, w: 288, h: 160 },
        crystalTerrace: { x: 1312, y: 928, w: 224, h: 160 },
        roadRects: [],
        colliders: [],
        plazaCenter: { x: 1008, y: 720 },

        keys: {},

        districts: [
            {
                id: 'stage_gate',
                name: 'Gerbang Ujian Stage (North)',
                sub: 'Masuk Ujian Tebak Angka',
                icon: '🏛️',
                x: 1000,
                y: 230,
                radius: 74,
                color: '#ff416c',
                action() { Numeria.StageManager.openStageSelector(); }
            },
            {
                id: 'library',
                name: 'Perpustakaan Agung (East)',
                sub: 'Baca Buku & Trik Rumus',
                icon: '📚',
                x: 1660,
                y: 700,
                radius: 74,
                color: '#4fc3f7',
                action() { Numeria.LibraryManager.open(); }
            },
            {
                id: 'market',
                name: 'Pasar & Toko Perkakas (West)',
                sub: 'Beli Tools & Buku Langka',
                icon: '🏪',
                x: 340,
                y: 700,
                radius: 74,
                color: '#ffd152',
                action() { Numeria.ShopManager.open(); }
            },
            {
                id: 'altar',
                name: 'Altar Kemampuan & Gacha (South)',
                sub: 'Kelola Slot & Spin Kristal',
                icon: '🔮',
                x: 1000,
                y: 1150,
                radius: 74,
                color: '#b388ff',
                action() { Numeria.AltarManager.open(); }
            }
        ],

        activeNearDistrict: null,
        activeNearNpc: null,
        activeInteractTarget: null,

        buildPixelAssets() {
            if (this.sprites) return;
            const s = {};

            // 1. Grass Tiles (16x16, 4 variants)
            s.grass = [];
            const grassConfigs = [
                [{ x: 3, y: 4, c: '#6ab56c' }, { x: 4, y: 3, c: '#6ab56c' }, { x: 11, y: 11, c: '#3d7843' }, { x: 12, y: 10, c: '#6ab56c' }],
                [{ x: 2, y: 12, c: '#57a05e' }, { x: 3, y: 11, c: '#6ab56c' }, { x: 9, y: 3, c: '#46864d' }, { x: 10, y: 4, c: '#3d7843' }],
                [{ x: 6, y: 7, c: '#57a05e' }, { x: 7, y: 6, c: '#6ab56c' }, { x: 13, y: 2, c: '#46864d' }, { x: 4, y: 13, c: '#3d7843' }],
                [{ x: 1, y: 2, c: '#46864d' }, { x: 8, y: 9, c: '#57a05e' }, { x: 9, y: 8, c: '#6ab56c' }, { x: 14, y: 13, c: '#3d7843' }]
            ];
            grassConfigs.forEach((tufts, idx) => {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 16);
                PixelArt.rect(ctx, 0, 0, 16, 16, idx % 2 === 0 ? '#4f9556' : '#4c9053');
                PixelArt.rect(ctx, 2, 2, 4, 3, '#57a05e');
                PixelArt.rect(ctx, 10, 8, 4, 4, '#46864d');
                tufts.forEach(t => {
                    PixelArt.rect(ctx, t.x, t.y, 1, 2, t.c);
                });
                s.grass.push(canvas);
            });

            // 2. Cobblestone Path Tiles (16x16, 2 variants)
            s.path = [];
            for (let v = 0; v < 2; v++) {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 16);
                PixelArt.rect(ctx, 0, 0, 16, 16, '#6c655a');
                const stones = v === 0
                    ? [[1, 1, 6, 6, '#b8b09c'], [8, 1, 7, 5, '#ccc4b2'], [1, 8, 8, 7, '#9d9583'], [10, 7, 5, 8, '#b8b09c']]
                    : [[1, 1, 8, 5, '#ccc4b2'], [10, 1, 5, 7, '#9d9583'], [1, 7, 6, 8, '#b8b09c'], [8, 9, 7, 6, '#ccc4b2']];
                stones.forEach(([x, y, w, h, c]) => {
                    PixelArt.rect(ctx, x, y, w, h, c);
                    PixelArt.rect(ctx, x, y, w, 1, '#ded7c6');
                    PixelArt.rect(ctx, x, y + h - 1, w, 1, '#847c6d');
                });
                s.path.push(canvas);
            }

            // 3. Central Plaza Tile (16x16)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 16);
                PixelArt.rect(ctx, 0, 0, 16, 16, '#636e7e');
                PixelArt.rect(ctx, 1, 1, 14, 14, '#9aa5b4');
                PixelArt.rect(ctx, 1, 1, 14, 1, '#b4bfcd');
                PixelArt.rect(ctx, 1, 1, 1, 14, '#b4bfcd');
                PixelArt.rect(ctx, 3, 3, 10, 10, '#7d8898');
                PixelArt.rect(ctx, 4, 4, 8, 8, '#9aa5b4');
                s.plaza = canvas;
            }

            // 4. Pixel Tree (24x30)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(24, 30);
                // Shadow
                PixelArt.rect(ctx, 5, 26, 14, 3, 'rgba(15, 25, 18, 0.38)');
                PixelArt.rect(ctx, 7, 25, 10, 4, 'rgba(15, 25, 18, 0.32)');
                // Trunk
                PixelArt.rect(ctx, 9, 17, 6, 10, '#4d301c');
                PixelArt.rect(ctx, 10, 17, 4, 9, '#6e472b');
                PixelArt.rect(ctx, 11, 18, 1, 7, '#8a5b38');
                // Canopy back
                PixelArt.rect(ctx, 3, 7, 18, 12, '#1e4a29');
                PixelArt.rect(ctx, 5, 3, 14, 17, '#275c34');
                // Mid foliage
                PixelArt.rect(ctx, 4, 8, 16, 9, '#357e44');
                PixelArt.rect(ctx, 6, 4, 12, 11, '#357e44');
                // Highlight clusters
                PixelArt.rect(ctx, 6, 5, 10, 7, '#47a154');
                PixelArt.rect(ctx, 8, 3, 7, 5, '#67c06a');
                PixelArt.rect(ctx, 5, 9, 4, 4, '#47a154');
                PixelArt.rect(ctx, 14, 10, 5, 4, '#47a154');
                s.tree = canvas;
            }

            // 5. Pixel Bush (12x10)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(12, 10);
                PixelArt.rect(ctx, 1, 7, 10, 2, 'rgba(15, 25, 18, 0.35)');
                PixelArt.rect(ctx, 1, 3, 10, 5, '#275c34');
                PixelArt.rect(ctx, 3, 1, 6, 7, '#357e44');
                PixelArt.rect(ctx, 2, 3, 8, 4, '#47a154');
                PixelArt.rect(ctx, 4, 2, 4, 3, '#67c06a');
                s.bush = canvas;
            }

            // 6. Pixel Flowers (8x8, 4 colors)
            s.flowers = [];
            ['#ff7eb6', '#ffd152', '#4fc3f7', '#ff5964'].forEach(petal => {
                const { canvas, ctx } = PixelArt.makeCanvas(8, 8);
                PixelArt.rect(ctx, 3, 4, 2, 3, '#357e44');
                PixelArt.rect(ctx, 2, 5, 1, 1, '#47a154');
                PixelArt.rect(ctx, 5, 5, 1, 1, '#47a154');
                PixelArt.rect(ctx, 3, 1, 2, 1, petal);
                PixelArt.rect(ctx, 3, 3, 2, 1, petal);
                PixelArt.rect(ctx, 2, 2, 1, 2, petal);
                PixelArt.rect(ctx, 5, 2, 1, 2, petal);
                PixelArt.rect(ctx, 3, 2, 2, 1, '#fff3b0');
                s.flowers.push(canvas);
            });

            // 7. Lamppost (10x24)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(10, 24);
                PixelArt.rect(ctx, 2, 21, 6, 2, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 3, 19, 4, 3, '#262b3b');
                PixelArt.rect(ctx, 4, 7, 2, 13, '#262b3b');
                PixelArt.rect(ctx, 4, 8, 1, 11, '#434c66');
                PixelArt.rect(ctx, 2, 1, 6, 2, '#262b3b');
                PixelArt.rect(ctx, 4, 0, 2, 1, '#434c66');
                PixelArt.rect(ctx, 2, 3, 6, 4, '#262b3b');
                PixelArt.rect(ctx, 3, 3, 4, 3, '#ffd166');
                PixelArt.rect(ctx, 4, 4, 2, 2, '#fff3b0');
                s.lamp = canvas;
            }

            // 8. Central Fountain (32x30)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(32, 30);
                // Shadow
                PixelArt.rect(ctx, 2, 23, 28, 6, 'rgba(10, 15, 25, 0.35)');
                // Outer stone rim
                PixelArt.rect(ctx, 4, 14, 24, 12, '#434c66');
                PixelArt.rect(ctx, 2, 16, 28, 9, '#5a657c');
                PixelArt.rect(ctx, 3, 15, 26, 8, '#7b88a3');
                PixelArt.rect(ctx, 5, 14, 22, 2, '#9aa5b4');
                // Water basin
                PixelArt.rect(ctx, 5, 16, 22, 6, '#1b8099');
                PixelArt.rect(ctx, 6, 17, 20, 4, '#29b6d1');
                PixelArt.rect(ctx, 8, 17, 6, 1, '#5ce1f0');
                PixelArt.rect(ctx, 18, 19, 6, 1, '#5ce1f0');
                // Center pillar & top bowl
                PixelArt.rect(ctx, 13, 8, 6, 11, '#5a657c');
                PixelArt.rect(ctx, 14, 8, 4, 10, '#7b88a3');
                PixelArt.rect(ctx, 10, 8, 12, 3, '#9aa5b4');
                PixelArt.rect(ctx, 11, 9, 10, 1, '#29b6d1');
                PixelArt.rect(ctx, 14, 4, 4, 4, '#7b88a3');
                PixelArt.rect(ctx, 15, 3, 2, 2, '#5ce1f0');
                s.fountain = canvas;
            }

            // 9. Building 1: Gerbang Ujian (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow & steps
                PixelArt.rect(ctx, 4, 38, 40, 5, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 11, 37, 26, 5, '#434c66');
                PixelArt.rect(ctx, 13, 35, 22, 3, '#5a657c');
                PixelArt.rect(ctx, 14, 35, 20, 1, '#7b88a3');
                // Left & Right Stone Pillars
                PixelArt.rect(ctx, 6, 10, 10, 28, '#3d4557');
                PixelArt.rect(ctx, 7, 11, 8, 26, '#5a657c');
                PixelArt.rect(ctx, 8, 12, 2, 23, '#7b88a3');
                PixelArt.rect(ctx, 32, 10, 10, 28, '#3d4557');
                PixelArt.rect(ctx, 33, 11, 8, 26, '#5a657c');
                PixelArt.rect(ctx, 34, 12, 2, 23, '#7b88a3');
                // Pillar Capitals & Torch Pedestals
                PixelArt.rect(ctx, 4, 8, 13, 4, '#7b88a3');
                PixelArt.rect(ctx, 31, 8, 13, 4, '#7b88a3');
                PixelArt.rect(ctx, 3, 26, 5, 12, '#3d4557');
                PixelArt.rect(ctx, 4, 27, 3, 10, '#5a657c');
                PixelArt.rect(ctx, 40, 26, 5, 12, '#3d4557');
                PixelArt.rect(ctx, 41, 27, 3, 10, '#5a657c');
                // Archway Top & Banner
                PixelArt.rect(ctx, 10, 4, 28, 12, '#3d4557');
                PixelArt.rect(ctx, 11, 5, 26, 10, '#5a657c');
                PixelArt.rect(ctx, 12, 3, 24, 3, '#7b88a3');
                // Crimson & Gold Banner
                PixelArt.rect(ctx, 16, 6, 16, 7, '#d62849');
                PixelArt.rect(ctx, 16, 6, 16, 1, '#ffd152');
                PixelArt.rect(ctx, 16, 12, 16, 1, '#ffd152');
                PixelArt.rect(ctx, 22, 8, 4, 3, '#ffd152');
                // Portal Interior Void
                PixelArt.rect(ctx, 16, 15, 16, 20, '#1c1230');
                PixelArt.rect(ctx, 18, 14, 12, 2, '#1c1230');
                // Rune glowing strips on pillars
                PixelArt.rect(ctx, 11, 16, 2, 14, '#ff4d79');
                PixelArt.rect(ctx, 35, 16, 2, 14, '#ff4d79');
                s.gate = canvas;
            }

            // 10. Building 2: Pasar & Toko (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow
                PixelArt.rect(ctx, 3, 38, 42, 5, 'rgba(10, 14, 24, 0.4)');
                // Main wooden shop body
                PixelArt.rect(ctx, 6, 16, 34, 23, '#5c361b');
                PixelArt.rect(ctx, 7, 17, 32, 21, '#f0e4cc');
                // Timber beams
                PixelArt.rect(ctx, 7, 17, 3, 21, '#8f5932');
                PixelArt.rect(ctx, 36, 17, 3, 21, '#8f5932');
                PixelArt.rect(ctx, 7, 29, 32, 9, '#8f5932');
                PixelArt.rect(ctx, 8, 30, 30, 7, '#b37444');
                // Shop counter window & stocked items
                PixelArt.rect(ctx, 12, 21, 22, 8, '#3d2514');
                PixelArt.rect(ctx, 14, 24, 3, 4, '#4fc3f7'); // potion 1
                PixelArt.rect(ctx, 19, 25, 3, 3, '#ff5964'); // potion 2
                PixelArt.rect(ctx, 25, 24, 4, 4, '#ffd152'); // gold pouch
                PixelArt.rect(ctx, 30, 23, 3, 5, '#e8dcc4'); // scroll
                // Iconic Red & Cream Striped Awning
                PixelArt.rect(ctx, 4, 11, 38, 9, '#5c1822');
                for (let x = 5; x < 41; x += 4) {
                    PixelArt.rect(ctx, x, 11, 2, 8, '#d93848');
                    PixelArt.rect(ctx, x + 2, 11, 2, 8, '#fff4e0');
                }
                PixelArt.rect(ctx, 5, 19, 36, 2, '#9e2331');
                // Upper Roof & Hanging Coin Sign
                PixelArt.rect(ctx, 6, 6, 34, 6, '#6e4122');
                PixelArt.rect(ctx, 8, 4, 30, 4, '#8f5932');
                PixelArt.rect(ctx, 19, 5, 8, 6, '#3d2514');
                PixelArt.rect(ctx, 21, 6, 4, 4, '#ffd152'); // coin emblem
                // Side Crates & Barrel
                PixelArt.rect(ctx, 39, 30, 7, 8, '#6e4122');
                PixelArt.rect(ctx, 40, 31, 5, 6, '#b37444');
                PixelArt.rect(ctx, 40, 33, 5, 1, '#5c361b');
                PixelArt.rect(ctx, 2, 32, 5, 6, '#6e4122');
                PixelArt.rect(ctx, 3, 33, 3, 4, '#8f5932');
                // Warm lantern on beam
                PixelArt.rect(ctx, 10, 21, 2, 4, '#ffd152');
                s.market = canvas;
            }

            // 11. Building 3: Perpustakaan Agung (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow & steps
                PixelArt.rect(ctx, 3, 38, 42, 5, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 17, 37, 14, 5, '#8e96a6');
                PixelArt.rect(ctx, 18, 35, 12, 3, '#b8c0cf');
                // Cream Stone Walls & Columns
                PixelArt.rect(ctx, 6, 17, 36, 21, '#9c9282');
                PixelArt.rect(ctx, 7, 18, 34, 19, '#e6dfd1');
                PixelArt.rect(ctx, 7, 18, 4, 19, '#cfc5b4');
                PixelArt.rect(ctx, 37, 18, 4, 19, '#cfc5b4');
                // Tall Stained Glass Windows
                [11, 32].forEach(wx => {
                    PixelArt.rect(ctx, wx, 21, 5, 11, '#1a3a6e');
                    PixelArt.rect(ctx, wx + 1, 22, 3, 9, '#4fc3f7');
                    PixelArt.rect(ctx, wx + 2, 23, 1, 3, '#ffd152');
                    PixelArt.rect(ctx, wx + 1, 26, 3, 1, '#b3e5fc');
                });
                // Double Oak Doors + Golden Book Relief
                PixelArt.rect(ctx, 19, 25, 10, 12, '#4a2c18');
                PixelArt.rect(ctx, 20, 26, 4, 11, '#7a4b2b');
                PixelArt.rect(ctx, 24, 26, 4, 11, '#6b4024');
                PixelArt.rect(ctx, 23, 31, 2, 2, '#ffd152');
                // Open book plaque above door
                PixelArt.rect(ctx, 19, 19, 10, 5, '#1a3a6e');
                PixelArt.rect(ctx, 20, 20, 3, 3, '#fff4e0');
                PixelArt.rect(ctx, 25, 20, 3, 3, '#fff4e0');
                PixelArt.rect(ctx, 23, 20, 2, 3, '#f2c14e');
                // Royal Blue Pitched Roof & Gold Trim
                for (let r = 0; r < 14; r++) {
                    const rw = 10 + r * 3;
                    const rx = Math.floor((48 - Math.min(44, rw)) / 2);
                    const wClamp = Math.min(44, rw);
                    PixelArt.rect(ctx, rx, 3 + r, wClamp, 1, r < 3 ? '#1a3a6e' : (r % 2 === 0 ? '#26539c' : '#3974cf'));
                }
                PixelArt.rect(ctx, 3, 16, 42, 2, '#f2c14e');
                PixelArt.rect(ctx, 21, 2, 6, 3, '#f2c14e');
                PixelArt.rect(ctx, 23, 1, 2, 2, '#fff3b0');
                s.library = canvas;
            }

            // 12. Building 4: Altar Kemampuan & Gacha (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow
                PixelArt.rect(ctx, 4, 37, 40, 6, 'rgba(10, 14, 24, 0.42)');
                // Stepped Octagonal Arcane Dais
                PixelArt.rect(ctx, 5, 27, 38, 12, '#26203a');
                PixelArt.rect(ctx, 7, 25, 34, 12, '#3a3254');
                PixelArt.rect(ctx, 9, 24, 30, 11, '#544a78');
                PixelArt.rect(ctx, 12, 26, 24, 8, '#3a3254');
                // Magic circle floor glow
                PixelArt.rect(ctx, 15, 27, 18, 6, '#483475');
                PixelArt.rect(ctx, 17, 28, 14, 4, '#7c4dff');
                PixelArt.rect(ctx, 20, 29, 8, 2, '#b388ff');
                // Glowing Rune Trim
                PixelArt.rect(ctx, 9, 34, 30, 1, '#b388ff');
                // 4 Corner Mini-Obelisks
                [[7, 14], [37, 14], [5, 24], [39, 24]].forEach(([ox, oy]) => {
                    PixelArt.rect(ctx, ox, oy, 4, 12, '#26203a');
                    PixelArt.rect(ctx, ox + 1, oy + 1, 2, 10, '#544a78');
                    PixelArt.rect(ctx, ox + 1, oy - 2, 2, 3, '#d1a3ff');
                    PixelArt.rect(ctx, ox + 1, oy - 2, 1, 1, '#ffffff');
                });
                // Center Pedestal Base
                PixelArt.rect(ctx, 19, 25, 10, 5, '#26203a');
                PixelArt.rect(ctx, 20, 24, 8, 4, '#70639c');
                PixelArt.rect(ctx, 21, 24, 6, 1, '#b388ff');
                s.altar = canvas;
            }

            // 12B. Extra Town Props (Bench, Notice Board, Scholar Statue, Crystal Pillar, Stone Fence)
            // Park Bench (24x14)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(24, 14);
                PixelArt.rect(ctx, 2, 11, 20, 2, 'rgba(10, 14, 24, 0.35)');
                PixelArt.rect(ctx, 3, 2, 18, 4, '#6e472b');
                PixelArt.rect(ctx, 4, 2, 16, 1, '#9c663d');
                PixelArt.rect(ctx, 3, 4, 18, 1, '#4d301c');
                PixelArt.rect(ctx, 2, 6, 20, 3, '#8a5b38');
                PixelArt.rect(ctx, 3, 6, 18, 1, '#b37a4c');
                PixelArt.rect(ctx, 4, 9, 2, 3, '#2b3245');
                PixelArt.rect(ctx, 18, 9, 2, 3, '#2b3245');
                PixelArt.rect(ctx, 3, 2, 2, 7, '#2b3245');
                PixelArt.rect(ctx, 19, 2, 2, 7, '#2b3245');
                s.bench = canvas;
            }

            // Quest Notice Board (28x28) - prop for Study Garden (ready for Tahap 3B Quests)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(28, 28);
                PixelArt.rect(ctx, 4, 24, 20, 3, 'rgba(10, 14, 24, 0.38)');
                // Wooden posts
                PixelArt.rect(ctx, 5, 16, 3, 10, '#5c361b');
                PixelArt.rect(ctx, 20, 16, 3, 10, '#5c361b');
                PixelArt.rect(ctx, 6, 16, 1, 9, '#8a5b38');
                PixelArt.rect(ctx, 21, 16, 1, 9, '#8a5b38');
                // Roof cap
                PixelArt.rect(ctx, 2, 2, 24, 4, '#26539c');
                PixelArt.rect(ctx, 3, 2, 22, 1, '#4fc3f7');
                PixelArt.rect(ctx, 2, 5, 24, 1, '#ffd152');
                // Cork board frame
                PixelArt.rect(ctx, 3, 6, 22, 12, '#5c361b');
                PixelArt.rect(ctx, 5, 8, 18, 8, '#b58453');
                // Pinned quest flyers
                PixelArt.rect(ctx, 6, 9, 5, 6, '#fff4e0');
                PixelArt.rect(ctx, 7, 11, 3, 1, '#4fc3f7');
                PixelArt.rect(ctx, 7, 13, 3, 1, '#8a5b38');
                PixelArt.rect(ctx, 8, 9, 1, 1, '#ff4d79'); // red pin
                PixelArt.rect(ctx, 12, 9, 5, 5, '#ffe8b6');
                PixelArt.rect(ctx, 13, 11, 3, 1, '#b388ff');
                PixelArt.rect(ctx, 14, 9, 1, 1, '#ffd152');
                PixelArt.rect(ctx, 18, 10, 4, 5, '#e8f7ff');
                PixelArt.rect(ctx, 19, 12, 2, 1, '#26539c');
                PixelArt.rect(ctx, 19, 10, 1, 1, '#00e676');
                s.noticeBoard = canvas;
            }

            // Scholar Monument / Crystal Pillar (20x32)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(20, 32);
                PixelArt.rect(ctx, 3, 28, 14, 3, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 4, 23, 12, 6, '#3a3254');
                PixelArt.rect(ctx, 5, 22, 10, 5, '#544a78');
                PixelArt.rect(ctx, 6, 22, 8, 1, '#8a7eb5');
                PixelArt.rect(ctx, 7, 12, 6, 11, '#434c66');
                PixelArt.rect(ctx, 8, 12, 4, 10, '#7b88a3');
                PixelArt.rect(ctx, 9, 13, 1, 8, '#b4bfcd');
                // Floating crystal gem on top
                PixelArt.rect(ctx, 8, 3, 4, 8, '#7c4dff');
                PixelArt.rect(ctx, 7, 5, 6, 4, '#b388ff');
                PixelArt.rect(ctx, 9, 4, 2, 5, '#e0c3ff');
                PixelArt.rect(ctx, 9, 5, 1, 2, '#ffffff');
                s.crystalPillar = canvas;
            }

            // Low Garden Fence Segment (16x10)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 10);
                PixelArt.rect(ctx, 1, 7, 14, 2, 'rgba(10, 14, 24, 0.28)');
                PixelArt.rect(ctx, 2, 1, 3, 7, '#6e472b');
                PixelArt.rect(ctx, 11, 1, 3, 7, '#6e472b');
                PixelArt.rect(ctx, 3, 1, 1, 6, '#9c663d');
                PixelArt.rect(ctx, 12, 1, 1, 6, '#9c663d');
                PixelArt.rect(ctx, 0, 3, 16, 2, '#8a5b38');
                PixelArt.rect(ctx, 0, 3, 16, 1, '#b37a4c');
                PixelArt.rect(ctx, 0, 6, 16, 1, '#5c361b');
                s.fenceH = canvas;
            }

            // 13. 5 Upgraded HoloCure-style Anime Chibi Sprites (32x40, 4-dir idle & walk, multi-shade + dark outline)
            s.chars = {};
            const charConfigs = {
                alya: {
                    hair: '#ff9ec7', hairDark: '#c95689', hairHi: '#ffd9eb',
                    skin: '#ffe6d8', skinDark: '#e8bea8', cheek: '#ff8ea6', eye: '#00d8f5', eyeHi: '#aef8ff',
                    outfit: '#1e2c4f', outfitLight: '#334a80', outfitDark: '#121a33',
                    accent: '#00e5ff', accent2: '#008fa1',
                    skirt: '#172340', skirtDark: '#0e1529',
                    sock: '#182138', boot: '#2b3b63', bootDark: '#161f38', clip: '#ff6fa8'
                },
                ren: {
                    hair: '#5c4485', hairDark: '#342252', hairHi: '#9b7fd4',
                    skin: '#ffe5d6', skinDark: '#e6bba4', cheek: '#ff93a8', eye: '#ffc83d', eyeHi: '#fff3ad',
                    outfit: '#202647', outfitLight: '#354075', outfitDark: '#13162b',
                    accent: '#b388ff', accent2: '#ffd152',
                    skirt: '#191e3a', skirtDark: '#0f1224',
                    sock: '#181c36', boot: '#2a2654', bootDark: '#15132e', clip: '#ffd152'
                },
                kanna: {
                    hair: '#f58c38', hairDark: '#b8500d', hairHi: '#ffca85',
                    skin: '#ffe6d6', skinDark: '#e8bca5', cheek: '#ff859b', eye: '#00d66c', eyeHi: '#a6ffd1',
                    outfit: '#1f2b4a', outfitLight: '#354778', outfitDark: '#121a30',
                    accent: '#00e676', accent2: '#ffd152',
                    skirt: '#18223b', skirtDark: '#0f1629',
                    sock: '#1e263b', boot: '#344466', bootDark: '#1c2538', clip: '#00e676'
                },
                daisuke: {
                    hair: '#ffe033', hairDark: '#c49600', hairHi: '#fff8b3',
                    skin: '#ffe2ce', skinDark: '#e3b598', cheek: '#ff90a6', eye: '#4f6b7a', eyeHi: '#a7c5d4',
                    outfit: '#1d2740', outfitLight: '#31426b', outfitDark: '#111829',
                    accent: '#ffe033', accent2: '#00e5ff',
                    skirt: '#161f33', skirtDark: '#0d1321',
                    sock: '#171e30', boot: '#283652', bootDark: '#141d2e', clip: '#ffe033'
                },
                elena: {
                    hair: '#c73248', hairDark: '#821829', hairHi: '#f27286',
                    skin: '#ffe6d8', skinDark: '#e8bea8', cheek: '#ff8ea6', eye: '#ff9d00', eyeHi: '#ffe082',
                    outfit: '#202a4a', outfitLight: '#354678', outfitDark: '#12182e',
                    accent: '#e03a4c', accent2: '#ffd152',
                    skirt: '#2b1929', skirtDark: '#1a0e19',
                    sock: '#241824', boot: '#452828', bootDark: '#261414', clip: '#ffd152'
                },
                kaito: {
                    hair: '#cfd8dc', hairDark: '#90a4ae', hairHi: '#ffffff',
                    skin: '#f5ccb0', skinDark: '#d6a485', cheek: '#e8907e', eye: '#263238', eyeHi: '#78909c',
                    outfit: '#006978', outfitLight: '#26a69a', outfitDark: '#00434d',
                    accent: '#ffd152', accent2: '#e53935',
                    skirt: '#3e3328', skirtDark: '#261e17',
                    sock: '#3e3328', boot: '#5c4028', bootDark: '#362415', clip: '#ffd152'
                }
            };

            const buildCharSpriteFrame = (charId, cfg, dir, pose, f) => {
                const { canvas, ctx } = PixelArt.makeCanvas(32, 40);
                const pal = {
                    O: '#181526',
                    H: cfg.hair, D: cfg.hairDark, L: cfg.hairHi,
                    S: cfg.skin, N: cfg.skinDark, K: cfg.cheek,
                    E: cfg.eye, I: cfg.eyeHi, W: '#ffffff',
                    C: cfg.outfit, V: cfg.outfitLight, U: cfg.outfitDark,
                    A: cfg.accent, G: cfg.accent2,
                    P: cfg.skirt, Q: cfg.skirtDark,
                    T: cfg.sock, B: cfg.boot, R: cfg.bootDark,
                    X: cfg.clip
                };

                const isIdle = pose === 'idle';
                const bodyY = isIdle ? (f === 1 ? 1 : 0) : ((f === 1 || f === 3) ? -1 : 0);
                const headY = bodyY;
                const tailSwing = isIdle ? (f === 1 ? 1 : 0) : (f === 1 ? -1 : (f === 3 ? 1 : 0));
                const isMale = (charId === 'ren' || charId === 'daisuke' || charId === 'kaito');

                const drawLegsFrontBack = () => {
                    const drawLeg = (lx, ly, isBack) => {
                        const skinC = isBack ? pal.N : pal.S;
                        const sockC = isBack ? pal.Q : pal.T;
                        const bootC = isBack ? pal.R : pal.B;
                        if (isMale) {
                            PixelArt.rect(ctx, lx, ly, 4, 5, isBack ? pal.Q : pal.P);
                            PixelArt.rect(ctx, lx + 1, ly, 2, 4, isBack ? pal.P : pal.C);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        } else {
                            PixelArt.rect(ctx, lx, ly, 4, 2, skinC);
                            PixelArt.rect(ctx, lx, ly + 2, 4, 3, sockC);
                            PixelArt.rect(ctx, lx + 1, ly + 2, 1, 2, pal.B);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        }
                    };
                    if (isIdle) {
                        drawLeg(11, 28, false);
                        drawLeg(17, 28, false);
                        return;
                    }
                    if (f === 0) {
                        drawLeg(11, 27, false);
                        drawLeg(17, 29, true);
                    } else if (f === 2) {
                        drawLeg(11, 29, true);
                        drawLeg(17, 27, false);
                    } else {
                        drawLeg(11, 27, false);
                        drawLeg(17, 27, false);
                    }
                };

                const drawLegsSide = () => {
                    const drawLeg = (lx, ly, isBack) => {
                        const bootC = isBack ? pal.R : pal.B;
                        if (isMale) {
                            PixelArt.rect(ctx, lx, ly, 4, 5, isBack ? pal.Q : pal.P);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        } else {
                            PixelArt.rect(ctx, lx, ly, 4, 2, isBack ? pal.N : pal.S);
                            PixelArt.rect(ctx, lx, ly + 2, 4, 3, isBack ? pal.Q : pal.T);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        }
                    };
                    if (isIdle) {
                        drawLeg(12, 28, true);
                        drawLeg(15, 28, false);
                        return;
                    }
                    if (f === 0) {
                        drawLeg(9, 28, true);
                        drawLeg(17, 27, false);
                    } else if (f === 2) {
                        drawLeg(9, 27, false);
                        drawLeg(17, 28, true);
                    } else {
                        drawLeg(13, 27, true);
                        drawLeg(14, 27, false);
                    }
                };

                const drawArmsFrontBack = () => {
                    const armBase = (charId === 'elena') ? pal.C : pal.C;
                    const armHi = pal.V;
                    const armShade = pal.U;
                    let leftY = 18 + bodyY;
                    let rightY = 18 + bodyY;
                    let leftBack = false;
                    let rightBack = false;
                    if (!isIdle) {
                        if (f === 0) { leftY = 19 + bodyY; rightY = 17 + bodyY; leftBack = true; }
                        else if (f === 2) { leftY = 17 + bodyY; rightY = 19 + bodyY; rightBack = true; }
                    }
                    // Left arm
                    PixelArt.rect(ctx, 8, leftY, 3, 6, leftBack ? armShade : armBase);
                    PixelArt.rect(ctx, 9, leftY + 1, 1, 4, leftBack ? armBase : armHi);
                    PixelArt.rect(ctx, 8, leftY + 5, 3, 1, pal.A); // cuff trim
                    PixelArt.rect(ctx, 8, leftY + 6, 3, 2, leftBack ? pal.N : pal.S);
                    // Right arm
                    PixelArt.rect(ctx, 21, rightY, 3, 6, rightBack ? armShade : armBase);
                    PixelArt.rect(ctx, 22, rightY + 1, 1, 4, rightBack ? armBase : armHi);
                    PixelArt.rect(ctx, 21, rightY + 5, 3, 1, pal.A);
                    PixelArt.rect(ctx, 21, rightY + 6, 3, 2, rightBack ? pal.N : pal.S);
                };

                if (dir === 'down') {
                    // Back hair / cape behind body
                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 7, 9 + headY, 3, 12, pal.H);
                        PixelArt.rect(ctx, 22, 9 + headY, 3, 12, pal.H);
                        PixelArt.rect(ctx, 7, 17 + headY, 3, 4, pal.D);
                        PixelArt.rect(ctx, 22, 17 + headY, 3, 4, pal.D);
                        PixelArt.rect(ctx, 8, 21 + headY, 2, 1, pal.D);
                        PixelArt.rect(ctx, 22, 21 + headY, 2, 1, pal.D);
                    } else if (charId === 'kanna') {
                        // Volumetric curved twintails
                        PixelArt.rect(ctx, 3, 7 + headY + tailSwing, 5, 12, pal.H);
                        PixelArt.rect(ctx, 4, 6 + headY + tailSwing, 4, 3, pal.L);
                        PixelArt.rect(ctx, 3, 16 + headY + tailSwing, 5, 4, pal.D);
                        PixelArt.rect(ctx, 4, 20 + headY + tailSwing, 3, 2, pal.D);
                        PixelArt.rect(ctx, 5, 10 + headY + tailSwing, 1, 6, pal.L);
                        PixelArt.rect(ctx, 7, 7 + headY + tailSwing, 1, 2, pal.U); // tie

                        PixelArt.rect(ctx, 24, 7 + headY - tailSwing, 5, 12, pal.H);
                        PixelArt.rect(ctx, 24, 6 + headY - tailSwing, 4, 3, pal.L);
                        PixelArt.rect(ctx, 24, 16 + headY - tailSwing, 5, 4, pal.D);
                        PixelArt.rect(ctx, 25, 20 + headY - tailSwing, 3, 2, pal.D);
                        PixelArt.rect(ctx, 26, 10 + headY - tailSwing, 1, 6, pal.L);
                        PixelArt.rect(ctx, 24, 7 + headY - tailSwing, 1, 2, pal.U);
                    } else if (charId === 'elena') {
                        // Long flowing crimson hair past waist
                        PixelArt.rect(ctx, 6, 9 + headY, 4, 19, pal.D);
                        PixelArt.rect(ctx, 22, 9 + headY, 4, 19, pal.D);
                        PixelArt.rect(ctx, 7, 10 + headY, 2, 15, pal.H);
                        PixelArt.rect(ctx, 23, 10 + headY, 2, 15, pal.H);
                        PixelArt.rect(ctx, 7, 12 + headY, 1, 5, pal.L);
                        PixelArt.rect(ctx, 24, 12 + headY, 1, 5, pal.L);
                        // Capelet behind shoulders
                        PixelArt.rect(ctx, 7, 18 + bodyY, 18, 7, pal.U);
                        PixelArt.rect(ctx, 7, 24 + bodyY, 18, 1, pal.G);
                    }

                    drawLegsFrontBack();

                    // Torso / Academy Blazer
                    const tY = 17 + bodyY;
                    PixelArt.rect(ctx, 11, tY, 10, 8, pal.C);
                    PixelArt.rect(ctx, 12, tY + 1, 8, 5, pal.V);
                    PixelArt.rect(ctx, 11, tY + 7, 10, 1, pal.U);
                    PixelArt.rect(ctx, 11, tY + 1, 1, 6, pal.U);
                    // Skirt / Lower coat
                    PixelArt.rect(ctx, 10, 24 + bodyY, 12, 4, pal.P);
                    PixelArt.rect(ctx, 10, 27 + bodyY, 12, 1, pal.Q);
                    PixelArt.rect(ctx, 13, 24 + bodyY, 1, 4, pal.Q);
                    PixelArt.rect(ctx, 18, 24 + bodyY, 1, 4, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 14, tY, 4, 4, '#eef5ff'); // white shirt
                        PixelArt.rect(ctx, 12, tY + 1, 1, 5, pal.A); // cyan lapel trim
                        PixelArt.rect(ctx, 19, tY + 1, 1, 5, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 4, 2, pal.G); // teal bow
                        PixelArt.rect(ctx, 15, tY + 1, 2, 3, pal.A);
                        PixelArt.rect(ctx, 10, 26 + bodyY, 12, 1, pal.A); // cyan skirt hem
                    } else if (charId === 'ren') {
                        // High aristocratic collar + gold brooch + purple filigree coat
                        PixelArt.rect(ctx, 10, tY - 1, 12, 3, pal.C);
                        PixelArt.rect(ctx, 11, tY - 1, 10, 1, pal.G);
                        PixelArt.rect(ctx, 13, tY, 6, 3, pal.A);
                        PixelArt.rect(ctx, 15, tY + 1, 2, 2, pal.G); // gold brooch
                        PixelArt.rect(ctx, 12, tY + 3, 1, 5, pal.A);
                        PixelArt.rect(ctx, 19, tY + 3, 1, 5, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 20, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 10, 28 + bodyY, 2, 1, pal.G);
                        PixelArt.rect(ctx, 20, 28 + bodyY, 2, 1, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 14, tY, 4, 3, '#eef5ff');
                        PixelArt.rect(ctx, 12, tY + 1, 2, 4, pal.A); // green lapel
                        PixelArt.rect(ctx, 18, tY + 1, 2, 4, pal.G); // gold lapel
                        PixelArt.rect(ctx, 14, tY + 1, 4, 2, '#1a2033'); // dark bow
                        PixelArt.rect(ctx, 15, tY + 4, 2, 1, pal.G); // gold button
                        PixelArt.rect(ctx, 15, tY + 6, 2, 1, pal.G);
                    } else if (charId === 'daisuke') {
                        // Hoodie + cyan drawstrings + open blazer with yellow trim
                        PixelArt.rect(ctx, 10, tY, 12, 2, pal.U);
                        PixelArt.rect(ctx, 11, tY, 10, 1, pal.A);
                        PixelArt.rect(ctx, 13, tY + 1, 6, 6, '#141926'); // inner hoodie
                        PixelArt.rect(ctx, 14, tY + 2, 1, 4, pal.G); // cyan drawstring
                        PixelArt.rect(ctx, 17, tY + 2, 1, 4, pal.G);
                        PixelArt.rect(ctx, 11, tY + 2, 1, 5, pal.A); // yellow lapel
                        PixelArt.rect(ctx, 20, tY + 2, 1, 5, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 12, 1, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 14, tY, 4, 3, '#eef5ff');
                        PixelArt.rect(ctx, 12, tY + 1, 1, 5, pal.A); // crimson lapel
                        PixelArt.rect(ctx, 19, tY + 1, 1, 5, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 4, 2, pal.A); // red ribbon
                        PixelArt.rect(ctx, 15, tY + 3, 2, 2, pal.A);
                        PixelArt.rect(ctx, 10, 25 + bodyY, 12, 1, pal.G);
                    }

                    drawArmsFrontBack();

                    // Head & Face (rounded anime chibi face: x=9..22, y=6..17)
                    PixelArt.rect(ctx, 9, 7 + headY, 14, 9, pal.S);
                    PixelArt.rect(ctx, 10, 16 + headY, 12, 1, pal.S);
                    PixelArt.rect(ctx, 12, 17 + headY, 8, 1, pal.N); // tapered chin shade
                    PixelArt.rect(ctx, 9, 9 + headY, 14, 1, pal.N); // subtle brow shade

                    // Expressive 3x3 Anime Eyes
                    // Left eye (11..13, 11..13)
                    PixelArt.rect(ctx, 11, 11 + headY, 3, 1, pal.O); // upper lash
                    PixelArt.rect(ctx, 11, 12 + headY, 3, 2, pal.E); // iris
                    PixelArt.rect(ctx, 12, 12 + headY, 1, 1, pal.O); // pupil
                    PixelArt.rect(ctx, 11, 12 + headY, 1, 1, pal.W); // sparkle
                    PixelArt.rect(ctx, 13, 13 + headY, 1, 1, pal.I); // lower iris glow
                    // Right eye (18..20, 11..13)
                    PixelArt.rect(ctx, 18, 11 + headY, 3, 1, pal.O);
                    PixelArt.rect(ctx, 18, 12 + headY, 3, 2, pal.E);
                    PixelArt.rect(ctx, 19, 12 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 18, 12 + headY, 1, 1, pal.W);
                    PixelArt.rect(ctx, 20, 13 + headY, 1, 1, pal.I);

                    // Blush & Cute Mouth
                    PixelArt.rect(ctx, 10, 14 + headY, 2, 1, pal.K);
                    PixelArt.rect(ctx, 20, 14 + headY, 2, 1, pal.K);
                    if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 14, 15 + headY, 4, 1, '#ffffff'); // confident grin
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 15, 15 + headY, 2, 1, '#e67e8d'); // cheerful smile
                    } else {
                        PixelArt.rect(ctx, 15, 15 + headY, 2, 1, pal.N);
                    }

                    // Elena's 1px Delicate Rimmed Glasses (framing AROUND eyes, never blocking iris!)
                    if (charId === 'elena') {
                        const gf = '#3c445c';
                        PixelArt.rect(ctx, 10, 10 + headY, 5, 1, gf); // left top
                        PixelArt.rect(ctx, 10, 14 + headY, 5, 1, gf); // left bottom
                        PixelArt.rect(ctx, 10, 11 + headY, 1, 3, gf); // left outer
                        PixelArt.rect(ctx, 14, 11 + headY, 1, 3, gf); // left inner
                        PixelArt.rect(ctx, 15, 11 + headY, 2, 1, '#636e8a'); // nose bridge
                        PixelArt.rect(ctx, 17, 10 + headY, 5, 1, gf); // right top
                        PixelArt.rect(ctx, 17, 14 + headY, 5, 1, gf); // right bottom
                        PixelArt.rect(ctx, 17, 11 + headY, 1, 3, gf); // right inner
                        PixelArt.rect(ctx, 21, 11 + headY, 1, 3, gf); // right outer
                    }

                    // Sculpted Hair Crown + Highlight Sheen + Layered Bangs
                    PixelArt.rect(ctx, 9, 4 + headY, 14, 4, pal.H);
                    PixelArt.rect(ctx, 8, 5 + headY, 16, 4, pal.H);
                    PixelArt.rect(ctx, 10, 5 + headY, 12, 1, pal.L); // upper crown sheen
                    PixelArt.rect(ctx, 11, 6 + headY, 4, 1, pal.L);
                    PixelArt.rect(ctx, 17, 6 + headY, 4, 1, pal.L);
                    // Side framing hair locks
                    PixelArt.rect(ctx, 8, 8 + headY, 2, 6, pal.H);
                    PixelArt.rect(ctx, 22, 8 + headY, 2, 6, pal.H);
                    PixelArt.rect(ctx, 8, 12 + headY, 1, 3, pal.D);
                    PixelArt.rect(ctx, 23, 12 + headY, 1, 3, pal.D);
                    // Textured bangs
                    PixelArt.rect(ctx, 10, 8 + headY, 3, 2, pal.H);
                    PixelArt.rect(ctx, 14, 8 + headY, 4, 3, pal.H);
                    PixelArt.rect(ctx, 15, 9 + headY, 2, 2, pal.D);
                    PixelArt.rect(ctx, 19, 8 + headY, 3, 2, pal.H);

                    // Signature Head Details
                    if (charId === 'alya') {
                        // Delicate sakura flower clip
                        PixelArt.rect(ctx, 20, 7 + headY, 3, 3, pal.X);
                        PixelArt.rect(ctx, 21, 8 + headY, 1, 1, '#fff3b0');
                    } else if (charId === 'ren') {
                        // Layered ahoge + spiky bangs
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 15, 2 + headY, 2, 1, pal.L);
                        PixelArt.rect(ctx, 7, 7 + headY, 1, 3, pal.D);
                        PixelArt.rect(ctx, 24, 7 + headY, 1, 3, pal.D);
                    } else if (charId === 'kanna') {
                        // 4-leaf emerald clover clip
                        PixelArt.rect(ctx, 20, 7 + headY, 3, 3, '#00e676');
                        PixelArt.rect(ctx, 21, 8 + headY, 1, 1, '#008c45');
                    } else if (charId === 'daisuke') {
                        // 5 distinct spiky golden hair tufts!
                        PixelArt.rect(ctx, 7, 3 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 11, 2 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 15, 1 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 19, 2 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 22, 3 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 6, 7 + headY, 2, 3, pal.H);
                        PixelArt.rect(ctx, 24, 7 + headY, 2, 3, pal.H);
                        PixelArt.rect(ctx, 6, 10 + headY, 2, 2, pal.D);
                        PixelArt.rect(ctx, 24, 10 + headY, 2, 2, pal.D);
                    } else if (charId === 'kaito') {
                        // Iconic Fisherman Straw Hat + Red Band + Warm Beard
                        PixelArt.rect(ctx, 5, 5 + headY, 22, 2, '#d4a24c');
                        PixelArt.rect(ctx, 6, 4 + headY, 20, 2, '#f0c869');
                        PixelArt.rect(ctx, 9, 2 + headY, 14, 3, '#f0c869');
                        PixelArt.rect(ctx, 10, 2 + headY, 12, 1, '#ffe49e');
                        PixelArt.rect(ctx, 9, 4 + headY, 14, 1, '#e53935');
                        PixelArt.rect(ctx, 13, 16 + headY, 6, 2, '#cfd8dc'); // friendly white beard
                    }
                } else if (dir === 'up') {
                    drawLegsFrontBack();

                    const tY = 17 + bodyY;
                    PixelArt.rect(ctx, 11, tY, 10, 8, pal.C);
                    PixelArt.rect(ctx, 12, tY + 1, 8, 5, pal.V);
                    PixelArt.rect(ctx, 11, tY + 7, 10, 1, pal.U);
                    PixelArt.rect(ctx, 10, 24 + bodyY, 12, 4, pal.P);
                    PixelArt.rect(ctx, 10, 27 + bodyY, 12, 1, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 10, 26 + bodyY, 12, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 10, tY - 1, 12, 3, pal.C);
                        PixelArt.rect(ctx, 11, tY - 1, 10, 1, pal.G);
                        PixelArt.rect(ctx, 15, tY + 2, 2, 6, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 20, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 10, 28 + bodyY, 2, 1, pal.G);
                        PixelArt.rect(ctx, 20, 28 + bodyY, 2, 1, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 12, tY + 2, 2, 4, pal.A);
                        PixelArt.rect(ctx, 18, tY + 2, 2, 4, pal.G);
                    } else if (charId === 'daisuke') {
                        // Folded hoodie back with bright yellow rim
                        PixelArt.rect(ctx, 10, tY, 12, 5, pal.U);
                        PixelArt.rect(ctx, 11, tY + 4, 10, 1, pal.A);
                        PixelArt.rect(ctx, 15, tY + 5, 2, 2, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 8, tY + 1, 16, 7, pal.C);
                        PixelArt.rect(ctx, 9, tY + 1, 14, 1, pal.V);
                        PixelArt.rect(ctx, 8, tY + 7, 16, 1, pal.G);
                    }

                    drawArmsFrontBack();

                    // Full back of head & hair
                    PixelArt.rect(ctx, 9, 4 + headY, 14, 12, pal.H);
                    PixelArt.rect(ctx, 8, 5 + headY, 16, 10, pal.H);
                    PixelArt.rect(ctx, 10, 5 + headY, 12, 2, pal.L);
                    PixelArt.rect(ctx, 8, 13 + headY, 16, 3, pal.D);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 8, 14 + headY, 16, 7, pal.H);
                        PixelArt.rect(ctx, 8, 19 + headY, 16, 2, pal.D);
                        PixelArt.rect(ctx, 20, 8 + headY, 3, 3, pal.X);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 15, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 3, 7 + headY + tailSwing, 5, 13, pal.H);
                        PixelArt.rect(ctx, 3, 17 + headY + tailSwing, 5, 3, pal.D);
                        PixelArt.rect(ctx, 24, 7 + headY - tailSwing, 5, 13, pal.H);
                        PixelArt.rect(ctx, 24, 17 + headY - tailSwing, 5, 3, pal.D);
                        PixelArt.rect(ctx, 20, 7 + headY, 3, 3, '#00e676');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, 3 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 11, 2 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 15, 1 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 19, 2 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 22, 3 + headY, 3, 3, pal.H);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 7, 14 + headY, 18, 13, pal.H);
                        PixelArt.rect(ctx, 8, 23 + headY, 16, 4, pal.D);
                        PixelArt.rect(ctx, 11, 15 + headY, 10, 4, pal.L);
                    } else if (charId === 'kaito') {
                        PixelArt.rect(ctx, 5, 5 + headY, 22, 2, '#d4a24c');
                        PixelArt.rect(ctx, 6, 4 + headY, 20, 2, '#f0c869');
                        PixelArt.rect(ctx, 9, 2 + headY, 14, 3, '#f0c869');
                        PixelArt.rect(ctx, 9, 4 + headY, 14, 1, '#e53935');
                    }
                } else {
                    // Side profile view (facing RIGHT; mirrored horizontally for LEFT)
                    if (charId === 'kanna') {
                        PixelArt.rect(ctx, 4, 7 + headY + tailSwing, 6, 13, pal.D);
                        PixelArt.rect(ctx, 5, 7 + headY + tailSwing, 5, 9, pal.H);
                        PixelArt.rect(ctx, 6, 7 + headY + tailSwing, 3, 4, pal.L);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 6, 9 + headY, 6, 18, pal.D);
                        PixelArt.rect(ctx, 7, 10 + headY, 4, 14, pal.H);
                    } else if (charId === 'alya') {
                        PixelArt.rect(ctx, 8, 10 + headY, 4, 11, pal.D);
                        PixelArt.rect(ctx, 9, 10 + headY, 3, 8, pal.H);
                    }

                    drawLegsSide();

                    const tY = 17 + bodyY;
                    PixelArt.rect(ctx, 11, tY, 9, 8, pal.C);
                    PixelArt.rect(ctx, 15, tY + 1, 5, 5, pal.V);
                    PixelArt.rect(ctx, 11, tY + 1, 2, 7, pal.U);
                    PixelArt.rect(ctx, 10, 24 + bodyY, 10, 4, pal.P);
                    PixelArt.rect(ctx, 10, 27 + bodyY, 10, 1, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 18, tY + 1, 3, 3, pal.A);
                        PixelArt.rect(ctx, 17, tY + 1, 2, 3, pal.G);
                        PixelArt.rect(ctx, 10, 26 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 10, tY - 1, 11, 3, pal.C);
                        PixelArt.rect(ctx, 10, tY - 1, 11, 1, pal.G);
                        PixelArt.rect(ctx, 12, tY, 8, 2, pal.A);
                        PixelArt.rect(ctx, 19, tY + 1, 1, 3, pal.G);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 2, 5, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 17, tY + 1, 3, 4, pal.A);
                        PixelArt.rect(ctx, 18, tY + 3, 2, 2, pal.G);
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, tY, 6, 5, pal.U);
                        PixelArt.rect(ctx, 7, tY, 6, 1, pal.A);
                        PixelArt.rect(ctx, 18, tY + 1, 2, 6, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 8, tY + 1, 12, 7, pal.C);
                        PixelArt.rect(ctx, 9, tY + 1, 10, 1, pal.V);
                        PixelArt.rect(ctx, 8, tY + 7, 12, 1, pal.G);
                        PixelArt.rect(ctx, 17, tY + 2, 3, 3, pal.A);
                    }

                    // Side Head & Smooth Chibi Profile Face (no protruding beak)
                    PixelArt.rect(ctx, 10, 7 + headY, 11, 9, pal.S);
                    PixelArt.rect(ctx, 11, 16 + headY, 9, 1, pal.S);
                    PixelArt.rect(ctx, 12, 17 + headY, 7, 1, pal.N);
                    PixelArt.rect(ctx, 16, 14 + headY, 2, 1, pal.K);
                    // Side 3x3 Eye
                    PixelArt.rect(ctx, 17, 11 + headY, 3, 1, pal.O);
                    PixelArt.rect(ctx, 17, 12 + headY, 3, 2, pal.E);
                    PixelArt.rect(ctx, 18, 12 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 17, 12 + headY, 1, 1, pal.W);

                    if (charId === 'elena') {
                        PixelArt.rect(ctx, 16, 10 + headY, 4, 1, '#3c445c');
                        PixelArt.rect(ctx, 16, 14 + headY, 4, 1, '#3c445c');
                        PixelArt.rect(ctx, 15, 11 + headY, 2, 1, '#3c445c');
                    }

                    // Hair on profile
                    PixelArt.rect(ctx, 9, 4 + headY, 12, 4, pal.H);
                    PixelArt.rect(ctx, 10, 5 + headY, 10, 1, pal.L);
                    PixelArt.rect(ctx, 9, 7 + headY, 6, 8, pal.H);
                    PixelArt.rect(ctx, 9, 12 + headY, 4, 3, pal.D);
                    PixelArt.rect(ctx, 17, 7 + headY, 4, 3, pal.H);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 15, 7 + headY, 3, 3, pal.X);
                        PixelArt.rect(ctx, 16, 8 + headY, 1, 1, '#fff3b0');
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 12, 2 + headY, 4, 2, pal.H);
                        PixelArt.rect(ctx, 13, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 15, 7 + headY, 3, 3, '#00e676');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, 3 + headY, 4, 3, pal.H);
                        PixelArt.rect(ctx, 12, 1 + headY, 4, 3, pal.L);
                        PixelArt.rect(ctx, 17, 2 + headY, 4, 3, pal.H);
                    } else if (charId === 'kaito') {
                        PixelArt.rect(ctx, 6, 5 + headY, 19, 2, '#d4a24c');
                        PixelArt.rect(ctx, 8, 2 + headY, 14, 3, '#f0c869');
                        PixelArt.rect(ctx, 8, 4 + headY, 14, 1, '#e53935');
                    }

                    // Foreground arm with clear swing
                    let armX = 14;
                    let armY = 18 + bodyY;
                    if (!isIdle) {
                        if (f === 0) { armX = 11; armY = 19 + bodyY; }
                        else if (f === 2) { armX = 17; armY = 17 + bodyY; }
                    }
                    PixelArt.rect(ctx, armX, armY, 3, 5, pal.C);
                    PixelArt.rect(ctx, armX + 1, armY + 1, 1, 3, pal.V);
                    PixelArt.rect(ctx, armX, armY + 4, 3, 1, pal.A);
                    PixelArt.rect(ctx, armX, armY + 5, 3, 2, pal.S);
                }

                PixelArt.applyOutline(canvas, '#14111f');
                return canvas;
            };

            Object.keys(charConfigs).forEach(charId => {
                const cfg = charConfigs[charId];
                s.chars[charId] = {};
                ['down', 'up', 'side'].forEach(dir => {
                    s.chars[charId][dir] = {
                        idle: [
                            buildCharSpriteFrame(charId, cfg, dir, 'idle', 0),
                            buildCharSpriteFrame(charId, cfg, dir, 'idle', 1)
                        ],
                        walk: [
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 0),
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 1),
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 2),
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 3)
                        ]
                    };
                });
            });

            this.sprites = s;
        },

        updateTrailParticles(pool, spawnCounter, x, y, dx, dy, charColor, isMoving) {
            for (let i = pool.length - 1; i >= 0; i--) {
                const p = pool[i];
                p.x += p.vx;
                p.y += p.vy;
                p.alpha -= p.decay;
                if (p.alpha <= 0) {
                    pool.splice(i, 1);
                }
            }

            if (!isMoving) return 0;

            const nextCount = spawnCounter + 1;
            if (nextCount % 3 === 0 && pool.length < 36) {
                const len = Math.hypot(dx, dy) || 1;
                const backX = -dx / len;
                const backY = -dy / len;
                const count = (nextCount % 6 === 0) ? 2 : 1;
                for (let k = 0; k < count; k++) {
                    const isFoot = k === 0;
                    pool.push({
                        x: x + backX * (8 + Math.random() * 8) + (Math.random() - 0.5) * 14,
                        y: y + (isFoot ? -2 : -24) + backY * 4 + (Math.random() - 0.5) * 8,
                        vx: backX * (0.35 + Math.random() * 0.45) + (Math.random() - 0.5) * 0.25,
                        vy: -0.25 - Math.random() * 0.45 + backY * 0.2,
                        size: isFoot ? (Math.random() < 0.5 ? 4 : 3) : 3,
                        color: (k === 1 && Math.random() < 0.35) ? '#ffffff' : (charColor || '#4fc3f7'),
                        alpha: isFoot ? 0.85 : 0.72,
                        decay: 0.028 + Math.random() * 0.018
                    });
                }
            }
            return nextCount;
        },

        drawCharacterEntity(ctx, opts) {
            const {
                char,
                px,
                py,
                facing = 'down',
                isMoving = false,
                walkFrame = 0,
                idleTimer = 0,
                auraColor,
                tick = 0,
                trailParticles = [],
                showParticles = true,
                showNameTag = false,
                isNpc = false,
                isNearNpc = false,
                accessoryId = 'none'
            } = opts;

            const charColor = char.color || '#4fc3f7';
            const ringColor = auraColor || charColor;
            const charSet = this.sprites.chars[char.id] || this.sprites.chars.alya;
            const dirKey = (facing === 'up' || facing === 'down') ? facing : 'side';
            const dirFrames = charSet[dirKey] || charSet.down;
            const idleIdx = (Math.sin(idleTimer) > 0.25) ? 1 : 0;
            const sprite = isMoving
                ? (dirFrames.walk[walkFrame % dirFrames.walk.length] || dirFrames.walk[0])
                : (dirFrames.idle[idleIdx] || dirFrames.idle[0]);

            const isBouncing = isMoving && (walkFrame === 1 || walkFrame === 3);
            const shadowScale = isBouncing ? 0.88 : (isMoving ? 0.96 : (idleIdx === 1 ? 1.03 : 1));

            // 1. Subtle ground aura ellipse + layered transparent drop shadow under feet
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(px, py, Math.round(22 * shadowScale), Math.round(8 * shadowScale), 0, 0, Math.PI * 2);
            ctx.fillStyle = isNearNpc ? 'rgba(255, 209, 82, 0.28)' : `${ringColor}28`;
            ctx.fill();
            ctx.lineWidth = isNearNpc ? 2.4 : 1.8;
            ctx.strokeStyle = isNearNpc ? '#ffd152' : `${ringColor}aa`;
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(px, py + 1, Math.round(17 * shadowScale), Math.round(6 * shadowScale), 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(6, 9, 18, 0.45)';
            ctx.fill();

            ctx.beginPath();
            ctx.ellipse(px, py + 1, Math.round(11 * shadowScale), Math.round(4 * shadowScale), 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(4, 6, 14, 0.35)';
            ctx.fill();
            ctx.restore();

            // 2. Movement trail & character-color aura motes
            if (showParticles && trailParticles.length > 0) {
                for (let i = 0; i < trailParticles.length; i++) {
                    const p = trailParticles[i];
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
                    ctx.fillStyle = p.color;
                    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    ctx.restore();
                }
            }

            // 3. Pixel-crisp 32x40 sprite @ 2.25x (72x90) anchored at feet
            ctx.save();
            ctx.translate(px, py);
            if (facing === 'left') {
                ctx.scale(-1, 1);
            }
            ctx.drawImage(sprite, -36, -84, 72, 90);
            if (accessoryId && accessoryId !== 'none') {
                const bodyShift = isMoving ? (isBouncing ? -2 : 0) : (idleIdx === 1 ? 2 : 0);
                this.drawCharacterAccessory(ctx, accessoryId, facing, bodyShift, tick);
            }
            ctx.restore();

            // 4. Signature character floating pixel motes
            if (showParticles) {
                this.drawCharAccentSpark(ctx, char.id, charColor, px, py - 38, tick);
            }

            // 5. Floating crisp pixel name tag above head (+ NPC chat badge when near)
            if (showNameTag) {
                const firstName = char.name.split(' ')[0];
                const label = isNpc ? `${firstName} • NPC` : firstName;
                ctx.font = 'bold 11px Consolas, "Courier New", monospace';
                const nw = ctx.measureText(label).width + 12;
                const tagX = Math.floor(px - nw / 2);
                const bounceLift = isBouncing ? -3 : (idleIdx === 1 && !isMoving ? 2 : 0);
                const tagY = py - 98 + bounceLift;
                ctx.fillStyle = 'rgba(12, 16, 28, 0.88)';
                ctx.fillRect(tagX, tagY, nw, 17);
                ctx.strokeStyle = isNearNpc ? '#ffd152' : ringColor;
                ctx.lineWidth = isNearNpc ? 2 : 1.5;
                ctx.strokeRect(tagX, tagY, nw, 17);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = isNearNpc ? '#ffd152' : '#ffffff';
                ctx.fillText(label, px, tagY + 9);

                if (isNpc && isNearNpc) {
                    const bY = tagY - 20 + ((tick % 2 === 0) ? 0 : -2);
                    ctx.fillStyle = '#ffd152';
                    ctx.fillRect(px - 11, bY, 22, 14);
                    ctx.fillRect(px - 2, bY + 14, 4, 3);
                    ctx.fillStyle = '#14111f';
                    ctx.fillRect(px - 7, bY + 5, 3, 3);
                    ctx.fillRect(px - 1, bY + 5, 3, 3);
                    ctx.fillRect(px + 5, bY + 5, 3, 3);
                }
            }
        },

        drawCharacterAccessory(ctx, accessoryId, facing, bodyShift, tick) {
            // Drawn in local sprite space (origin at feet, sprite rect is -36..-84, 72x90, scale ~2.25)
            const y0 = -84 + bodyShift;
            if (accessoryId === 'headband') {
                ctx.fillStyle = '#14111f';
                ctx.fillRect(-19, y0 + 14, 38, 7);
                ctx.fillStyle = '#e53935';
                ctx.fillRect(-17, y0 + 15, 34, 5);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(-4, y0 + 15, 8, 5);
                if (facing === 'up') {
                    ctx.fillStyle = '#e53935';
                    ctx.fillRect(-6, y0 + 20, 4, 9);
                    ctx.fillRect(2, y0 + 20, 4, 11);
                }
            } else if (accessoryId === 'glasses_gold' && facing !== 'up') {
                ctx.fillStyle = '#ffd152';
                if (facing === 'down') {
                    ctx.fillRect(-15, y0 + 23, 12, 2);
                    ctx.fillRect(-15, y0 + 31, 12, 2);
                    ctx.fillRect(-15, y0 + 23, 2, 10);
                    ctx.fillRect(-5, y0 + 23, 2, 10);
                    ctx.fillRect(-3, y0 + 25, 6, 2);
                    ctx.fillRect(3, y0 + 23, 12, 2);
                    ctx.fillRect(3, y0 + 31, 12, 2);
                    ctx.fillRect(3, y0 + 23, 2, 10);
                    ctx.fillRect(13, y0 + 23, 2, 10);
                } else {
                    ctx.fillRect(1, y0 + 23, 12, 2);
                    ctx.fillRect(1, y0 + 31, 12, 2);
                    ctx.fillRect(1, y0 + 23, 2, 10);
                    ctx.fillRect(11, y0 + 23, 2, 10);
                    ctx.fillRect(-4, y0 + 25, 5, 2);
                }
            } else if (accessoryId === 'hat_wizard') {
                // Dark indigo wizard hat with gold band & glowing star tip
                ctx.fillStyle = '#14111f';
                ctx.fillRect(-25, y0 + 10, 50, 7);
                ctx.fillRect(-16, y0 - 2, 32, 13);
                ctx.fillRect(-10, y0 - 11, 20, 10);
                ctx.fillRect(-4, y0 - 17, 10, 7);
                ctx.fillStyle = '#2d1e5c';
                ctx.fillRect(-23, y0 + 11, 46, 5);
                ctx.fillRect(-14, y0, 28, 11);
                ctx.fillRect(-8, y0 - 9, 16, 9);
                ctx.fillRect(-2, y0 - 15, 6, 6);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(-14, y0 + 7, 28, 4);
                ctx.fillStyle = (tick % 2 === 0) ? '#fff59d' : '#4fc3f7';
                ctx.fillRect(0, y0 - 14, 3, 3);
            } else if (accessoryId === 'halo_crown') {
                const floatY = Math.round(Math.sin(tick * 0.6) * 2);
                const cy = y0 - 6 + floatY;
                ctx.fillStyle = '#14111f';
                ctx.fillRect(-15, cy + 4, 30, 9);
                ctx.fillRect(-15, cy - 2, 6, 7);
                ctx.fillRect(-4, cy - 5, 8, 10);
                ctx.fillRect(9, cy - 2, 6, 7);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(-13, cy + 5, 26, 7);
                ctx.fillRect(-13, cy, 4, 6);
                ctx.fillRect(-2, cy - 3, 4, 9);
                ctx.fillRect(9, cy, 4, 6);
                ctx.fillStyle = (tick % 2 === 0) ? '#00e5ff' : '#ffffff';
                ctx.fillRect(-1, cy + 6, 2, 3);
                ctx.fillRect(-9, cy + 7, 2, 2);
                ctx.fillRect(7, cy + 7, 2, 2);
            }
        },

        drawCharAccentSpark(ctx, charId, charColor, cx, cy, tick) {
            const p = tick % 6;
            const wave = Math.round(Math.sin(tick * 0.7) * 4);
            if (charId === 'alya') {
                // Cyan math diamond + pink sakura petal
                ctx.fillStyle = '#00e5ff';
                ctx.fillRect(cx + 25, cy - 12 + wave, 3, 3);
                ctx.fillRect(cx + 26, cy - 14 + wave, 1, 7);
                ctx.fillRect(cx + 23, cy - 11 + wave, 7, 1);
                ctx.fillStyle = '#ffb3d6';
                ctx.fillRect(cx - 28, cy + 4 - wave, 4, 3);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 27, cy + 5 - wave, 2, 1);
            } else if (charId === 'ren') {
                // Orbiting gold & violet chronos sparkles
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(cx - 28, cy - 10 - wave, 4, 4);
                ctx.fillStyle = '#14111f';
                ctx.fillRect(cx - 27, cy - 9 - wave, 2, 2);
                ctx.fillStyle = '#b388ff';
                ctx.fillRect(cx + 24, cy + 2 + wave, 3, 5);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx + 25, cy + 4 + wave, 1, 1);
            } else if (charId === 'kanna') {
                // Emerald 4-leaf clover spark + golden coin glint
                ctx.fillStyle = '#00e676';
                ctx.fillRect(cx + 25, cy - 12 + wave, 4, 4);
                ctx.fillStyle = '#b9f6ca';
                ctx.fillRect(cx + 26, cy - 11 + wave, 2, 2);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(cx - 28, cy + 1 - wave, 4, 4);
                ctx.fillStyle = '#ffffff';
                if (p % 2 === 0) ctx.fillRect(cx - 27, cy + 2 - wave, 2, 2);
            } else if (charId === 'daisuke') {
                // Yellow & cyan lightning wind sparks
                const off = (p % 2 === 0) ? 0 : 4;
                ctx.fillStyle = '#ffe033';
                ctx.fillRect(cx - 30 + off, cy - 8, 5, 2);
                ctx.fillRect(cx - 28 + off, cy - 6, 5, 2);
                ctx.fillStyle = '#00e5ff';
                ctx.fillRect(cx + 23 - off, cy + 4, 6, 2);
                ctx.fillRect(cx + 25 - off, cy + 1, 3, 2);
            } else if (charId === 'elena') {
                // Crimson & gold arcane tome rune embers
                ctx.fillStyle = '#ff5964';
                ctx.fillRect(cx + 25, cy - 10 + wave, 3, 4);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(cx + 26, cy - 9 + wave, 1, 2);
                ctx.fillRect(cx - 28, cy - 2 - wave, 4, 3);
                ctx.fillStyle = '#fff3b0';
                if (p % 2 === 1) ctx.fillRect(cx - 27, cy - 1 - wave, 2, 1);
            }
        },

        layoutDistricts() {
            const cx = 1008;
            const cy = 720;
            this.plazaCenter = { x: cx, y: cy };

            const gate = this.districts.find(d => d.id === 'stage_gate');
            const altar = this.districts.find(d => d.id === 'altar');
            const market = this.districts.find(d => d.id === 'market');
            const library = this.districts.find(d => d.id === 'library');

            if (gate) { gate.x = cx; gate.y = 224; gate.radius = 74; }
            if (altar) { altar.x = cx; altar.y = 1120; altar.radius = 74; }
            if (market) { market.x = 336; market.y = cy; market.radius = 74; }
            if (library) { library.x = 1680; library.y = cy; library.radius = 74; }
        },

        buildTilemap() {
            this.buildPixelAssets();
            this.layoutDistricts();
            const w = this.worldWidth;
            const h = this.worldHeight;
            const s = this.sprites;
            const { canvas, ctx } = PixelArt.makeCanvas(w, h);
            const tileSize = 32;
            const cx = this.plazaCenter.x; // 1008
            const cy = this.plazaCenter.y; // 720

            // 1. Grass meadow grid across 2000x1400 world
            for (let ty = 0; ty < h; ty += tileSize) {
                for (let tx = 0; tx < w; tx += tileSize) {
                    const hash = Math.abs((tx * 73 + ty * 139) >> 4) % s.grass.length;
                    ctx.drawImage(s.grass[hash], tx, ty, tileSize, tileSize);
                }
            }

            // 2. Exact 32px-Grid Cobblestone Roads (Pass 1: borders, Pass 2: seamless tiles!)
            this.roadRects = [
                { x: 320, y: 672, w: 1376, h: 96 },   // Main East-West Avenue (3 tiles tall)
                { x: 960, y: 224, w: 96, h: 896 },    // Main North-South Avenue (3 tiles wide)
                { x: 512, y: 416, w: 448, h: 64 },    // NW Pond Bridge Walkway (flush with bridge x=512..608)
                { x: 1056, y: 416, w: 256, h: 64 },   // NE Study Terrace Walkway (meets x=1312)
                { x: 512, y: 896, w: 448, h: 64 },    // SW Flower Garden Walkway (clear of fence y=976)
                { x: 1056, y: 928, w: 256, h: 64 }    // SE Crystal Terrace Walkway (meets x=1312)
            ];

            // Pass 1: unified dark stone border behind all roads so T-junctions have zero seam
            this.roadRects.forEach(r => {
                PixelArt.rect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, '#3d3932');
            });
            // Pass 2: cobblestone tiles snapped cleanly to 32px grid
            this.roadRects.forEach(r => {
                for (let py = r.y; py < r.y + r.h; py += tileSize) {
                    for (let px = r.x; px < r.x + r.w; px += tileSize) {
                        const pv = ((px / tileSize) + (py / tileSize)) & 1;
                        ctx.drawImage(s.path[pv], px, py, tileSize, tileSize);
                    }
                }
            });

            // 3. Exact 32px-Grid Stone Pads under each building (6x5 tiles = 192x160)
            const districtPads = [];
            this.districts.forEach(d => {
                const padW = 192;
                const padH = 160;
                const px0 = Math.round((d.x - padW / 2) / tileSize) * tileSize;
                const py0 = Math.round((d.y - padH / 2 + 16) / tileSize) * tileSize;
                districtPads.push({ x: px0, y: py0, w: padW, h: padH });
                PixelArt.rect(ctx, px0 - 4, py0 - 4, padW + 8, padH + 8, '#3f4756');
                for (let py = py0; py < py0 + padH; py += tileSize) {
                    for (let px = px0; px < px0 + padW; px += tileSize) {
                        ctx.drawImage(s.path[0], px, py, tileSize, tileSize);
                    }
                }
            });

            // Helper for exact 32px-grid plaza terraces (zero tile overflow!)
            const drawGridTerrace = (rect, borderColor) => {
                PixelArt.rect(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, borderColor);
                for (let py = rect.y; py < rect.y + rect.h; py += tileSize) {
                    for (let px = rect.x; px < rect.x + rect.w; px += tileSize) {
                        ctx.drawImage(s.plaza, px, py, tileSize, tileSize);
                    }
                }
            };

            // 4. Grand Central Plaza Terrace (9x9 tiles = 288x288 at x=864, y=576)
            const centralPlaza = { x: 864, y: 576, w: 288, h: 288 };
            drawGridTerrace(centralPlaza, '#3b4354');

            // 4B. Northwest Serene Pond + Exact-Aligned Wooden Bridge + Lily Pads
            const pond = this.pondRect; // { x: 416, y: 256, w: 288, h: 160 }
            const bridge = this.bridgeRect; // { x: 512, y: 248, w: 96, h: 176 }
            PixelArt.rect(ctx, pond.x - 10, pond.y - 10, pond.w + 20, pond.h + 20, '#3d7843');
            PixelArt.rect(ctx, pond.x - 6, pond.y - 6, pond.w + 12, pond.h + 12, '#7d7463');
            PixelArt.rect(ctx, pond.x, pond.y, pond.w, pond.h, '#1a7594');
            PixelArt.rect(ctx, pond.x + 8, pond.y + 8, pond.w - 16, pond.h - 16, '#249ec2');
            PixelArt.rect(ctx, pond.x + 18, pond.y + 16, pond.w - 36, pond.h - 32, '#2fb7db');
            // Lily pads
            [[pond.x + 30, pond.y + 34], [pond.x + 54, pond.y + 106], [pond.x + 226, pond.y + 36], [pond.x + 216, pond.y + 110]].forEach(([lx, ly]) => {
                PixelArt.rect(ctx, lx, ly, 16, 12, '#2d7a40');
                PixelArt.rect(ctx, lx + 2, ly + 2, 12, 8, '#47a154');
                PixelArt.rect(ctx, lx + 10, ly + 4, 4, 2, '#1a7594');
                PixelArt.rect(ctx, lx + 5, ly + 3, 4, 4, '#ff85b3');
            });
            // Wooden bridge flush with NW walkway (x=512..608, y=248..424)
            PixelArt.rect(ctx, bridge.x, bridge.y, bridge.w, bridge.h, '#4d301c');
            for (let by = bridge.y + 4; by < bridge.y + bridge.h - 4; by += 12) {
                PixelArt.rect(ctx, bridge.x + 6, by, bridge.w - 12, 10, '#9c663d');
                PixelArt.rect(ctx, bridge.x + 6, by, bridge.w - 12, 2, '#bd8355');
            }
            PixelArt.rect(ctx, bridge.x, bridge.y, 6, bridge.h, '#6e472b');
            PixelArt.rect(ctx, bridge.x + bridge.w - 6, bridge.y, 6, bridge.h, '#6e472b');

            // 4C. Northeast Study Terrace (7x5 tiles = 224x160, exact 32px grid!)
            drawGridTerrace(this.studyTerrace, '#3b4354');

            // 4D. Southwest Flower Garden (cleanly separated from SW walkway y=896..960!)
            const fg = this.flowerGarden; // { x: 416, y: 992, w: 288, h: 160 }
            for (let fx = fg.x; fx < fg.x + fg.w; fx += 32) {
                ctx.drawImage(s.fenceH, fx, fg.y - 16, 32, 20);
                ctx.drawImage(s.fenceH, fx, fg.y + fg.h, 32, 20);
            }
            for (let fgy = fg.y + 14; fgy <= fg.y + fg.h - 22; fgy += 32) {
                for (let fgx = fg.x + 14; fgx <= fg.x + fg.w - 22; fgx += 32) {
                    const fi = ((fgx + fgy) >> 5) % s.flowers.length;
                    ctx.drawImage(s.flowers[fi], fgx, fgy, 18, 18);
                }
            }

            // 4E. Southeast Crystal Terrace (7x5 tiles = 224x160, exact 32px grid!)
            drawGridTerrace(this.crystalTerrace, '#3a3254');

            // Strict clearance helper: NO trees, bushes, or flowers on ANY road, pad, terrace, pond, or garden!
            const inRect = (x, y, r, pad) => (
                x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad
            );
            const isClear = (x, y, margin = 36) => {
                for (const r of this.roadRects) {
                    if (inRect(x, y, r, margin)) return false;
                }
                for (const p of districtPads) {
                    if (inRect(x, y, p, margin)) return false;
                }
                if (inRect(x, y, centralPlaza, margin)) return false;
                if (inRect(x, y, pond, margin + 12)) return false;
                if (inRect(x, y, this.studyTerrace, margin + 8)) return false;
                if (inRect(x, y, fg, margin + 24)) return false;
                if (inRect(x, y, this.crystalTerrace, margin + 8)) return false;
                for (const d of this.districts) {
                    if (Math.hypot(x - d.x, y - d.y) < d.radius + margin) return false;
                }
                return true;
            };

            // 5. Lush Forest Perimeter around 2000x1400 world
            for (let tx = 16; tx < w - 56; tx += 54) {
                if (isClear(tx + 24, 34, 28)) ctx.drawImage(s.tree, tx, 6, 48, 60);
                if (isClear(tx + 24, h - 50, 28)) ctx.drawImage(s.tree, tx, h - 72, 48, 60);
            }
            for (let ty = 64; ty < h - 90; ty += 60) {
                if (isClear(34, ty + 30, 28)) ctx.drawImage(s.tree, 8, ty, 48, 60);
                if (isClear(w - 34, ty + 30, 28)) ctx.drawImage(s.tree, w - 56, ty, 48, 60);
            }
            // Extra decorative park trees strictly in open grass areas
            const parkTrees = [
                [200, 210], [270, 320], [800, 220], [1180, 220], [1740, 220], [1680, 360],
                [200, 1050], [280, 1180], [800, 1120], [1190, 1120], [1720, 1060], [1660, 1190],
                [760, 520], [1220, 520], [770, 810], [1220, 810]
            ];
            parkTrees.forEach(([tx, ty]) => {
                if (isClear(tx + 24, ty + 30, 28)) ctx.drawImage(s.tree, tx, ty, 48, 60);
            });

            // 6. Decorative Bushes & Flowers strictly in open grass quadrants
            for (let i = 0; i < 120; i++) {
                const fx = ((i * 227 + 83) % (w - 160)) + 80;
                const fy = ((i * 293 + 71) % (h - 160)) + 80;
                if (!isClear(fx, fy, 26)) continue;
                if (i % 4 === 0) {
                    ctx.drawImage(s.bush, Math.floor(fx - 12), Math.floor(fy - 10), 24, 20);
                } else {
                    ctx.drawImage(s.flowers[i % s.flowers.length], Math.floor(fx - 8), Math.floor(fy - 8), 16, 16);
                }
            }

            // 7. Pixel Lampposts placed cleanly beside plaza, avenues & terraces (never inside roads!)
            this.lamps = [];
            const lampPositions = [
                [848, 568], [1168, 568],
                [848, 876], [1168, 876],
                [944, 396], [1072, 396],
                [944, 1012], [1072, 1012],
                [560, 656], [1440, 656],
                [1296, 396], [1552, 396],
                [1296, 1012], [1552, 1012]
            ];
            lampPositions.forEach(([lx, ly]) => {
                ctx.drawImage(s.lamp, Math.floor(lx - 10), Math.floor(ly - 44), 20, 48);
                this.lamps.push({ x: lx, y: ly - 36 });
            });

            // 8. Y-Sorted Scenic World Props aligned cleanly to terraces
            this.worldProps = [
                { type: 'bench', x: cx - 96, y: cy - 104, w: 48, h: 28 },
                { type: 'bench', x: cx + 96, y: cy - 104, w: 48, h: 28 },
                { type: 'bench', x: cx - 96, y: cy + 104, w: 48, h: 28 },
                { type: 'bench', x: cx + 96, y: cy + 104, w: 48, h: 28 },
                { type: 'bench', x: 752, y: 388, w: 48, h: 28 },
                { type: 'noticeBoard', x: 1424, y: 368, w: 70, h: 70, label: 'Papan Misi' },
                { type: 'crystalPillar', x: 1376, y: 1024, w: 40, h: 64 },
                { type: 'crystalPillar', x: 1472, y: 1024, w: 40, h: 64 }
            ];

            // 9. Solid AABB Colliders (Pond water left & right of bridge, Fountain, 4 Buildings, Props)
            this.colliders = [
                // Kolam kiri & kanan jembatan (Jembatan x:512..608 tetap bisa dilewati!)
                { x: pond.x - 4, y: pond.y - 4, w: (bridge.x - pond.x) + 2, h: pond.h + 8 },
                { x: bridge.x + bridge.w + 2, y: pond.y - 4, w: (pond.x + pond.w - (bridge.x + bridge.w)) + 2, h: pond.h + 8 },
                // Air Mancur Tengah
                { x: cx - 44, y: cy - 26, w: 88, h: 54 },
                // Papan Misi & 2 Pilar Kristal
                { x: 1396, y: 354, w: 56, h: 28 },
                { x: 1360, y: 1024, w: 32, h: 26 },
                { x: 1456, y: 1024, w: 32, h: 26 }
            ];
            this.districts.forEach(d => {
                // Badan bangunan padat, tapi bagian depan/tangga pintu tetap terbuka untuk interaksi E
                this.colliders.push({ x: d.x - 56, y: d.y - 46, w: 112, h: 72 });
            });

            this.mapCanvas = canvas;
        },

        isPositionBlocked(px, py) {
            const halfW = 13;
            const halfH = 9;
            const footY = py + 8;
            const left = px - halfW;
            const right = px + halfW;
            const top = footY - halfH;
            const bottom = footY + halfH;
            for (let i = 0; i < this.colliders.length; i++) {
                const c = this.colliders[i];
                if (right > c.x && left < c.x + c.w && bottom > c.y && top < c.y + c.h) {
                    return true;
                }
            }
            return false;
        },

        movePlayerWithCollision(dx, dy) {
            const clampedX = Math.max(64, Math.min(this.worldWidth - 64, this.player.x + dx));
            const clampedY = Math.max(80, Math.min(this.worldHeight - 80, this.player.y + dy));
            const prevX = this.player.x;
            const prevY = this.player.y;

            if (!this.isPositionBlocked(clampedX, this.player.y)) {
                this.player.x = clampedX;
            }
            if (!this.isPositionBlocked(this.player.x, clampedY)) {
                this.player.y = clampedY;
            }
            return {
                movedX: this.player.x - prevX,
                movedY: this.player.y - prevY
            };
        },

        getActiveNpcs() {
            const activeId = playerState.characterId || 'alya';
            const playableNpcs = (window.GAME_DATA.characters || []).filter(c => c.id !== activeId);
            const allNpcs = [...playableNpcs, ...EXTRA_TOWN_NPCS];
            return allNpcs.map(c => {
                const spot = NPC_SPOTS[c.id] || { x: 1000, y: 700, defaultFacing: 'down' };
                return {
                    char: c,
                    x: spot.x,
                    y: spot.y,
                    defaultFacing: spot.defaultFacing,
                    facing: spot.defaultFacing,
                    area: spot.area || 'Kota Numeria'
                };
            });
        },

        updateCamera(immediate = false) {
            const viewW = this.canvas ? this.canvas.width : 1100;
            const viewH = this.canvas ? this.canvas.height : 740;
            const maxX = Math.max(0, this.worldWidth - viewW);
            const maxY = Math.max(0, this.worldHeight - viewH);
            const targetX = Math.max(0, Math.min(maxX, this.player.x - viewW / 2));
            const targetY = Math.max(0, Math.min(maxY, this.player.y - viewH / 2));
            if (immediate) {
                this.camera.x = targetX;
                this.camera.y = targetY;
            } else {
                this.camera.x += (targetX - this.camera.x) * 0.14;
                this.camera.y += (targetY - this.camera.y) * 0.14;
                this.camera.x = Math.max(0, Math.min(maxX, this.camera.x));
                this.camera.y = Math.max(0, Math.min(maxY, this.camera.y));
            }
        },

        triggerActiveInteraction() {
            if (!this.activeInteractTarget) return;
            AudioEngine.playClick();
            if (this.activeInteractTarget.type === 'district') {
                this.activeInteractTarget.ref.action();
            } else if (this.activeInteractTarget.type === 'npc') {
                NpcDialogue.open(this.activeInteractTarget.ref.char);
            } else if (this.activeInteractTarget.type === 'board') {
                if (Numeria.QuestManager) Numeria.QuestManager.open();
            }
        },

        init() {
            this.canvas = document.getElementById('world-canvas');
            this.ctx = this.canvas.getContext('2d');
            this.ctx.imageSmoothingEnabled = false;
            this.buildPixelAssets();
            this.buildTilemap();

            window.addEventListener('resize', () => this.resize());

            // Floating fireflies / petals across expanded 2000x1400 world
            this.particles = [];
            for (let i = 0; i < 56; i++) {
                this.particles.push({
                    x: Math.random() * this.worldWidth,
                    y: Math.random() * this.worldHeight,
                    size: (i % 3 === 0) ? 4 : 3,
                    speedY: Math.random() * 0.35 + 0.15,
                    speedX: (Math.random() - 0.5) * 0.3,
                    color: i % 2 === 0 ? '#ffd166' : '#8ce9ff'
                });
            }

            // Keyboard listeners (E & Space only fire when Overworld is active and no modal is open)
            window.addEventListener('keydown', (e) => {
                this.keys[e.key.toLowerCase()] = true;
                const owScreen = document.getElementById('screen-overworld');
                const hasOpenModal = document.querySelector('.modal-overlay.active') !== null;
                if (!owScreen || !owScreen.classList.contains('active') || hasOpenModal || (Numeria.PrologueManager && Numeria.PrologueManager.isActive)) {
                    return;
                }
                if ((e.key === 'e' || e.key === 'E' || e.key === ' ') && this.activeInteractTarget) {
                    e.preventDefault();
                    this.triggerActiveInteraction();
                }
            });

            window.addEventListener('keyup', (e) => {
                this.keys[e.key.toLowerCase()] = false;
            });

            // Camera-aware Click-to-Move, Minimap Click, Click-on-District & Click-on-NPC
            this.canvas.addEventListener('click', (e) => {
                const rect = this.canvas.getBoundingClientRect();
                const scaleX = this.canvas.width / rect.width;
                const scaleY = this.canvas.height / rect.height;
                const screenX = (e.clientX - rect.left) * scaleX;
                const screenY = (e.clientY - rect.top) * scaleY;

                // Click inside Minimap -> walk toward clicked world coordinate
                const mm = this.minimapRect;
                if (mm && screenX >= mm.x && screenX <= mm.x + mm.w && screenY >= mm.y && screenY <= mm.y + mm.h) {
                    const worldX = ((screenX - mm.x) / mm.w) * this.worldWidth;
                    const worldY = ((screenY - mm.y) / mm.h) * this.worldHeight;
                    this.player.targetX = Math.max(64, Math.min(this.worldWidth - 64, worldX));
                    this.player.targetY = Math.max(80, Math.min(this.worldHeight - 80, worldY));
                    this.targetMarker = { x: this.player.targetX, y: this.player.targetY, size: 12, alpha: 1 };
                    return;
                }

                const clickX = screenX + this.camera.x;
                const clickY = screenY + this.camera.y;

                this.player.targetX = Math.max(64, Math.min(this.worldWidth - 64, clickX));
                this.player.targetY = Math.max(80, Math.min(this.worldHeight - 80, clickY));
                this.targetMarker = { x: this.player.targetX, y: this.player.targetY, size: 12, alpha: 1 };

                // Check click on NPC first (smaller target)
                const npcs = this.getActiveNpcs();
                for (const npc of npcs) {
                    if (Math.hypot(clickX - npc.x, clickY - (npc.y - 30)) < 48) {
                        AudioEngine.playClick();
                        NpcDialogue.open(npc.char);
                        return;
                    }
                }

                // Check click on Papan Misi (Notice Board)
                const board = this.worldProps.find(p => p.type === 'noticeBoard');
                if (board && Math.hypot(clickX - board.x, clickY - board.y) < 46) {
                    AudioEngine.playClick();
                    if (Numeria.QuestManager) Numeria.QuestManager.open();
                    return;
                }

                // Check click on 4 districts
                for (const d of this.districts) {
                    const dist = Math.hypot(clickX - d.x, clickY - d.y);
                    if (dist < d.radius + 20) {
                        AudioEngine.playClick();
                        d.action();
                        break;
                    }
                }
            });

            // Tooltip click
            document.getElementById('interact-tooltip').addEventListener('click', () => {
                this.triggerActiveInteraction();
            });
        },

        resize() {
            if (!this.canvas) return;
            const container = document.getElementById('world-canvas-container');
            if (container) {
                const w = container.clientWidth || 1100;
                const h = container.clientHeight || 740;
                this.canvas.width = w;
                this.canvas.height = h;
                this.ctx.imageSmoothingEnabled = false;
                if (!this.mapCanvas) {
                    this.buildTilemap();
                }
                this.updateCamera(true);
            }
        },

        start() {
            this.running = true;
            this.trailParticles = [];
            this.trailSpawnTimer = 0;
            this.resize();
            if (!this.hasPositionedPlayer) {
                this.player.x = this.plazaCenter.x;
                this.player.y = this.plazaCenter.y + 72;
                this.player.targetX = this.player.x;
                this.player.targetY = this.player.y;
                this.hasPositionedPlayer = true;
            }
            this.updateCamera(true);
            const loop = () => {
                if (!this.running) return;
                this.update();
                this.render();
                this.animFrameId = requestAnimationFrame(loop);
            };
            this.animFrameId = requestAnimationFrame(loop);
        },

        stop() {
            this.running = false;
            if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
        },

        update() {
            const hasOpenModal = document.querySelector('.modal-overlay.active') !== null;
            const char = getActiveCharacter();
            const speedMultiplier = 1 + (char.stats.kecepatan / 100) * 0.45;
            const windStride = char.id === 'daisuke' ? 1.5 : 1; // Passive Wind Stride: +50%
            const currentSpeed = this.player.speed * speedMultiplier * windStride;

            let moveX = 0;
            let moveY = 0;
            let dx = 0;
            let dy = 0;

            if (!hasOpenModal) {
                if (this.keys['w'] || this.keys['arrowup']) moveY -= 1;
                if (this.keys['s'] || this.keys['arrowdown']) moveY += 1;
                if (this.keys['a'] || this.keys['arrowleft']) moveX -= 1;
                if (this.keys['d'] || this.keys['arrowright']) moveX += 1;
            }

            if (moveX !== 0 || moveY !== 0) {
                const len = Math.hypot(moveX, moveY);
                dx = (moveX / len) * currentSpeed;
                dy = (moveY / len) * currentSpeed;
                const res = this.movePlayerWithCollision(dx, dy);
                this.player.targetX = this.player.x;
                this.player.targetY = this.player.y;
                this.targetMarker = null;
                this.player.isMoving = (Math.abs(res.movedX) > 0.05 || Math.abs(res.movedY) > 0.05);
            } else if (!hasOpenModal) {
                const toX = this.player.targetX - this.player.x;
                const toY = this.player.targetY - this.player.y;
                const dist = Math.hypot(toX, toY);
                if (dist > 4) {
                    dx = (toX / dist) * currentSpeed;
                    dy = (toY / dist) * currentSpeed;
                    const res = this.movePlayerWithCollision(dx, dy);
                    if (Math.hypot(res.movedX, res.movedY) < 0.25) {
                        this.player.targetX = this.player.x;
                        this.player.targetY = this.player.y;
                        this.player.isMoving = false;
                        this.targetMarker = null;
                    } else {
                        this.player.isMoving = true;
                    }
                } else {
                    this.player.isMoving = false;
                    this.targetMarker = null;
                }
            } else {
                this.player.isMoving = false;
            }

            // Facing 4-direction & walk/idle animation frames
            if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
                if (Math.abs(dx) >= Math.abs(dy)) {
                    this.player.facing = dx < 0 ? 'left' : 'right';
                } else {
                    this.player.facing = dy < 0 ? 'up' : 'down';
                }
            }

            if (this.player.isMoving) {
                this.player.walkTimer += 0.2 * speedMultiplier;
                this.player.walkFrame = Math.floor(this.player.walkTimer) % 4;
                this.player.bob += 0.25;
            } else {
                this.player.walkFrame = 0;
                this.player.walkTimer = 0;
                this.player.idleTimer += 0.06;
            }

            // World boundary constraints (2000x1400)
            this.player.x = Math.max(64, Math.min(this.worldWidth - 64, this.player.x));
            this.player.y = Math.max(80, Math.min(this.worldHeight - 80, this.player.y));

            // Smooth follow camera clamped to world bounds
            this.updateCamera(false);

            // Character movement trail particles
            this.trailSpawnTimer = this.updateTrailParticles(
                this.trailParticles,
                this.trailSpawnTimer,
                this.player.x,
                this.player.y + 14,
                dx,
                dy,
                char.color,
                this.player.isMoving
            );

            // Floating fireflies update across world bounds
            this.particles.forEach(p => {
                p.y -= p.speedY;
                p.x += p.speedX;
                if (p.y < 0) {
                    p.y = this.worldHeight;
                    p.x = Math.random() * this.worldWidth;
                }
                if (p.x < 0) p.x = this.worldWidth;
                if (p.x > this.worldWidth) p.x = 0;
            });

            if (this.targetMarker) {
                this.targetMarker.alpha -= 0.025;
                if (this.targetMarker.alpha <= 0) this.targetMarker = null;
            }

            // Nearest-target priority between 4 districts & 4 town NPCs (never clash!)
            let bestTarget = null;
            for (const d of this.districts) {
                const dist = Math.hypot(this.player.x - d.x, this.player.y - d.y);
                if (dist < d.radius + 45 && (!bestTarget || dist < bestTarget.dist)) {
                    bestTarget = { type: 'district', ref: d, dist };
                }
            }
            const npcs = this.getActiveNpcs();
            for (const npc of npcs) {
                const dist = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
                if (dist < 95 && (!bestTarget || dist < bestTarget.dist)) {
                    bestTarget = { type: 'npc', ref: npc, dist };
                }
            }
            const board = this.worldProps.find(p => p.type === 'noticeBoard');
            if (board) {
                const bDist = Math.hypot(this.player.x - board.x, this.player.y - (board.y + 18));
                if (bDist < 88 && (!bestTarget || bDist < bestTarget.dist)) {
                    bestTarget = { type: 'board', ref: board, dist: bDist };
                }
            }

            this.activeInteractTarget = bestTarget;
            this.activeNearDistrict = (bestTarget && bestTarget.type === 'district') ? bestTarget.ref : null;
            this.activeNearNpc = (bestTarget && bestTarget.type === 'npc') ? bestTarget.ref : null;

            const tooltipEl = document.getElementById('interact-tooltip');
            const tooltipText = document.getElementById('interact-tooltip-text');
            const districtHudLabel = document.getElementById('hud-district-label');

            if (bestTarget && bestTarget.type === 'district') {
                const dName = Numeria.t(`dist.${bestTarget.ref.id}.name`);
                tooltipEl.style.display = 'flex';
                tooltipText.innerText = Numeria.t('ow.enterDistrict', { name: dName });
                districtHudLabel.innerText = Numeria.t('ow.nearDistrict', { name: dName });
            } else if (bestTarget && bestTarget.type === 'npc') {
                const npcFirst = bestTarget.ref.char.name.split(' ')[0];
                const areaLoc = Numeria.t(`npc.area.${bestTarget.ref.char.id}`);
                const areaTxt = areaLoc !== `npc.area.${bestTarget.ref.char.id}` ? areaLoc : bestTarget.ref.area;
                tooltipEl.style.display = 'flex';
                tooltipText.innerText = Numeria.t('ow.talkNpc', { name: npcFirst });
                districtHudLabel.innerText = `💬 ${areaTxt}`;
            } else if (bestTarget && bestTarget.type === 'board') {
                tooltipEl.style.display = 'flex';
                tooltipText.innerText = Numeria.t('ow.openBoard');
                districtHudLabel.innerText = Numeria.t('ow.boardArea');
            } else {
                tooltipEl.style.display = 'none';
                const px = this.player.x;
                const py = this.player.y;
                if (Math.hypot(px - this.plazaCenter.x, py - this.plazaCenter.y) < 210) {
                    districtHudLabel.innerText = Numeria.t('ow.areaPlaza');
                } else if (px < 850 && py < 560) {
                    districtHudLabel.innerText = Numeria.t('ow.areaPond');
                } else if (px > 1150 && py < 560) {
                    districtHudLabel.innerText = Numeria.t('ow.areaStudy');
                } else if (px < 850 && py > 840) {
                    districtHudLabel.innerText = Numeria.t('ow.areaFlower');
                } else if (px > 1150 && py > 840) {
                    districtHudLabel.innerText = Numeria.t('ow.areaCrystal');
                } else {
                    districtHudLabel.innerText = Numeria.t('ow.areaRoad');
                }
            }
        },

        drawMinimap(ctx, viewW, viewH, npcs, tick) {
            const mmW = 190;
            const mmH = Math.round(mmW * (this.worldHeight / this.worldWidth)); // 133
            const mmX = viewW - mmW - 14;
            const mmY = viewH - mmH - 14;
            this.minimapRect = { x: mmX, y: mmY, w: mmW, h: mmH };

            const sx = mmW / this.worldWidth;
            const sy = mmH / this.worldHeight;
            const rx = v => mmX + Math.round(v * sx);
            const ry = v => mmY + Math.round(v * sy);
            const rw = v => Math.max(2, Math.round(v * sx));
            const rh = v => Math.max(2, Math.round(v * sy));

            ctx.save();
            // Frame backdrop
            ctx.fillStyle = 'rgba(10, 14, 26, 0.88)';
            ctx.fillRect(mmX - 3, mmY - 18, mmW + 6, mmH + 21);
            ctx.strokeStyle = 'rgba(79, 195, 247, 0.72)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(mmX - 3, mmY - 18, mmW + 6, mmH + 21);

            // Header label
            ctx.font = 'bold 10px Consolas, "Courier New", monospace';
            ctx.fillStyle = '#8ce9ff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(Numeria.t('ow.minimapTitle'), mmX + 2, mmY - 9);

            // Base grass fill + forest border tint
            ctx.fillStyle = '#244a2c';
            ctx.fillRect(mmX, mmY, mmW, mmH);
            ctx.fillStyle = '#33693d';
            ctx.fillRect(mmX + 5, mmY + 5, mmW - 10, mmH - 10);

            // All Roads (Main avenues + all 4 scenic branch walkways — 100% synced!)
            ctx.fillStyle = '#9c9482';
            this.roadRects.forEach(r => {
                ctx.fillRect(rx(r.x), ry(r.y), rw(r.w), rh(r.h));
            });

            // Central Plaza + Fountain dot
            ctx.fillStyle = '#9aa5b4';
            ctx.fillRect(rx(864), ry(576), rw(288), rh(288));
            ctx.fillStyle = '#38d2f0';
            ctx.fillRect(rx(980), ry(692), rw(56), rh(56));

            // NW Pond + Wooden Bridge
            const p = this.pondRect;
            ctx.fillStyle = '#249ec2';
            ctx.fillRect(rx(p.x), ry(p.y), rw(p.w), rh(p.h));
            const br = this.bridgeRect;
            ctx.fillStyle = '#b37a4c';
            ctx.fillRect(rx(br.x), ry(br.y), rw(br.w), rh(br.h));

            // NE Study Terrace + Notice Board marker
            const st = this.studyTerrace;
            ctx.fillStyle = '#8d99ad';
            ctx.fillRect(rx(st.x), ry(st.y), rw(st.w), rh(st.h));
            ctx.fillStyle = '#ffd152';
            ctx.fillRect(rx(1400), ry(350), 5, 4);

            // SW Flower Garden (colorful meadow dots)
            const fg = this.flowerGarden;
            ctx.fillStyle = '#3b7d47';
            ctx.fillRect(rx(fg.x), ry(fg.y), rw(fg.w), rh(fg.h));
            ctx.strokeStyle = '#8a5b38';
            ctx.lineWidth = 1;
            ctx.strokeRect(rx(fg.x), ry(fg.y), rw(fg.w), rh(fg.h));
            ['#ff7eb6', '#ffd152', '#4fc3f7', '#ff5964'].forEach((col, i) => {
                ctx.fillStyle = col;
                ctx.fillRect(rx(fg.x + 48 + i * 62), ry(fg.y + 45 + (i % 2) * 55), 3, 3);
            });

            // SE Crystal Terrace + Crystal Pillar dots
            const ct = this.crystalTerrace;
            ctx.fillStyle = '#6c638c';
            ctx.fillRect(rx(ct.x), ry(ct.y), rw(ct.w), rh(ct.h));
            ctx.fillStyle = '#d1a3ff';
            ctx.fillRect(rx(1366), ry(1010), 4, 4);
            ctx.fillRect(rx(1462), ry(1010), 4, 4);

            // 4 Districts with crisp letter badges
            const distTags = { stage_gate: 'U', market: 'T', library: 'P', altar: 'A' };
            this.districts.forEach(d => {
                const dx = rx(d.x);
                const dy = ry(d.y);
                ctx.fillStyle = d.color;
                ctx.fillRect(dx - 5, dy - 5, 10, 10);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1;
                ctx.strokeRect(dx - 5, dy - 5, 10, 10);
                ctx.font = 'bold 8px Consolas, "Courier New", monospace';
                ctx.fillStyle = '#090c14';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(distTags[d.id] || '•', dx, dy + 0.5);
            });

            // 4 Town NPCs
            npcs.forEach(npc => {
                const nx = rx(npc.x);
                const ny = ry(npc.y);
                ctx.fillStyle = npc.char.color || '#ffd152';
                ctx.beginPath();
                ctx.arc(nx, ny, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#14111f';
                ctx.lineWidth = 0.8;
                ctx.stroke();
            });

            // Camera viewport rectangle
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
            ctx.lineWidth = 1;
            ctx.strokeRect(rx(this.camera.x), ry(this.camera.y), rw(viewW), rh(viewH));

            // Pulsing Player dot
            const plX = rx(this.player.x);
            const plY = ry(this.player.y);
            ctx.fillStyle = (tick % 2 === 0) ? '#ffffff' : '#00e5ff';
            ctx.beginPath();
            ctx.arc(plX, plY, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#090c14';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.restore();
        },

        render() {
            const ctx = this.ctx;
            if (!ctx || !this.mapCanvas) return;
            ctx.imageSmoothingEnabled = false;

            const viewW = this.canvas.width;
            const viewH = this.canvas.height;
            const camX = Math.round(this.camera.x);
            const camY = Math.round(this.camera.y);
            const t = Date.now();
            const tick = Math.floor(t / 140);

            // 1. Pre-baked Pixel Tilemap (camera viewport slice)
            const sliceW = Math.min(viewW, this.worldWidth - camX);
            const sliceH = Math.min(viewH, this.worldHeight - camY);
            ctx.clearRect(0, 0, viewW, viewH);
            ctx.drawImage(this.mapCanvas, camX, camY, sliceW, sliceH, 0, 0, sliceW, sliceH);

            ctx.save();
            ctx.translate(-camX, -camY);

            // 1B. Animated Pond Water Ripples
            const pond = this.pondRect;
            const rippleOff = (tick % 4) * 3;
            ctx.fillStyle = '#8ce9ff';
            ctx.fillRect(pond.x + 28 + rippleOff, pond.y + 56, 12, 2);
            ctx.fillRect(pond.x + 175 - rippleOff, pond.y + 82, 14, 2);
            ctx.fillRect(pond.x + 195 + rippleOff, pond.y + 26, 10, 2);

            // 2. Pixel Click-to-Move Target Marker
            if (this.targetMarker) {
                const tx = Math.floor(this.targetMarker.x);
                const ty = Math.floor(this.targetMarker.y);
                const sz = 10 + (tick % 3) * 3;
                ctx.fillStyle = `rgba(0, 229, 255, ${this.targetMarker.alpha})`;
                ctx.fillRect(tx - sz, ty - 2, 4, 4);
                ctx.fillRect(tx + sz - 4, ty - 2, 4, 4);
                ctx.fillRect(tx - 2, ty - sz, 4, 4);
                ctx.fillRect(tx - 2, ty + sz - 4, 4, 4);
            }

            // 3. Y-Sorted World Entities (Fountain, Props, 4 Buildings, 4 NPCs, Player)
            const drawables = [];
            const cx = this.plazaCenter.x;
            const cy = this.plazaCenter.y;

            // Fountain
            drawables.push({
                sortY: cy + 28,
                draw: () => {
                    const fx = Math.floor(cx - 48);
                    const fy = Math.floor(cy - 45);
                    ctx.drawImage(this.sprites.fountain, fx, fy, 96, 90);
                    const phase = tick % 4;
                    ctx.fillStyle = '#9ef4ff';
                    ctx.fillRect(fx + 44, fy + 6 - phase * 2, 4, 4);
                    ctx.fillRect(fx + 50, fy + 8 - ((phase + 2) % 4) * 2, 3, 3);
                    ctx.fillStyle = '#5ce1f0';
                    ctx.fillRect(fx + 24 + phase * 4, fy + 53, 8, 2);
                    ctx.fillRect(fx + 62 - phase * 4, fy + 57, 8, 2);
                }
            });

            // World Props (Benches, Notice Board, Crystal Pillars)
            this.worldProps.forEach(prop => {
                const spr = this.sprites[prop.type];
                if (!spr) return;
                drawables.push({
                    sortY: prop.y + Math.floor(prop.h / 2) - 4,
                    draw: () => {
                        const dx = Math.floor(prop.x - prop.w / 2);
                        const dy = Math.floor(prop.y - prop.h / 2);
                        ctx.drawImage(spr, dx, dy, prop.w, prop.h);
                        if (prop.type === 'crystalPillar' && tick % 2 === 0) {
                            ctx.fillStyle = 'rgba(179, 136, 255, 0.35)';
                            ctx.fillRect(dx + 8, dy + 2, 24, 22);
                        } else if (prop.type === 'noticeBoard') {
                            const isNearBoard = Boolean(this.activeInteractTarget && this.activeInteractTarget.type === 'board');
                            const hasClaimable = Numeria.getClaimableQuestCount && Numeria.getClaimableQuestCount() > 0;
                            if (isNearBoard) {
                                ctx.strokeStyle = '#ffd152';
                                ctx.lineWidth = 2;
                                ctx.strokeRect(dx - 2, dy - 2, prop.w + 4, prop.h + 4);
                            }
                            if (hasClaimable || isNearBoard) {
                                const bY = dy - 16 + ((tick % 2 === 0) ? 0 : -2);
                                ctx.fillStyle = hasClaimable ? '#00e676' : '#ffd152';
                                ctx.fillRect(prop.x - 10, bY, 20, 14);
                                ctx.fillStyle = '#090c14';
                                ctx.font = 'bold 11px Consolas, monospace';
                                ctx.textAlign = 'center';
                                ctx.textBaseline = 'middle';
                                ctx.fillText(hasClaimable ? '!' : 'Q', prop.x, bY + 7);
                            }
                        }
                    }
                });
            });

            // 4 District Buildings
            const spriteMap = {
                stage_gate: this.sprites.gate,
                market: this.sprites.market,
                library: this.sprites.library,
                altar: this.sprites.altar
            };

            this.districts.forEach(d => {
                const isNear = this.activeNearDistrict === d;
                const spr = spriteMap[d.id];
                drawables.push({
                    sortY: d.y + 42,
                    draw: () => {
                        const bx = Math.floor(d.x - 72);
                        const by = Math.floor(d.y - 68);

                        if (isNear) {
                            ctx.fillStyle = `${d.color}44`;
                            ctx.fillRect(bx - 6, by + 98, 156, 36);
                            ctx.strokeStyle = '#ffd152';
                            ctx.lineWidth = 3;
                            ctx.strokeRect(bx - 6, by + 98, 156, 36);
                        }

                        ctx.drawImage(spr, bx, by, 144, 132);

                        if (d.id === 'stage_gate') {
                            const portalX = bx + 48;
                            const portalY = by + 45;
                            const pCol = (tick % 2 === 0) ? '#7b2cbf' : '#9d4edd';
                            ctx.fillStyle = pCol;
                            ctx.fillRect(portalX + 4, portalY + 4, 40, 50);
                            ctx.fillStyle = '#ff4d79';
                            ctx.fillRect(portalX + 10 + (tick % 3) * 4, portalY + 12, 16, 34);
                            ctx.fillStyle = '#ffd6ff';
                            ctx.fillRect(portalX + 18, portalY + 20 + (tick % 2) * 4, 8, 16);
                            const flameH = 6 + (tick % 2) * 3;
                            [bx + 12, bx + 123].forEach(tx => {
                                ctx.fillStyle = '#ff6d00';
                                ctx.fillRect(tx, by + 76 - flameH, 9, flameH);
                                ctx.fillStyle = '#ffd152';
                                ctx.fillRect(tx + 3, by + 78 - flameH, 3, flameH - 2);
                            });
                        } else if (d.id === 'altar') {
                            const bobY = Math.round(Math.sin(t * 0.005) * 6);
                            const crX = bx + 60;
                            const crY = by + 26 + bobY;
                            ctx.fillStyle = '#3b1c75';
                            ctx.fillRect(crX + 6, crY - 3, 12, 36);
                            ctx.fillRect(crX, crY + 6, 24, 18);
                            ctx.fillStyle = '#9d4edd';
                            ctx.fillRect(crX + 3, crY + 3, 18, 24);
                            ctx.fillStyle = '#e0aaff';
                            ctx.fillRect(crX + 6, crY, 12, 24);
                            ctx.fillStyle = '#ffffff';
                            ctx.fillRect(crX + 9, crY + 6, 4, 10);
                            if (tick % 2 === 0) {
                                ctx.fillStyle = '#8ce9ff';
                                ctx.fillRect(crX - 8, crY + 8, 4, 4);
                                ctx.fillRect(crX + 28, crY + 16, 4, 4);
                            } else {
                                ctx.fillStyle = '#ffd152';
                                ctx.fillRect(crX + 26, crY + 4, 4, 4);
                                ctx.fillRect(crX - 6, crY + 22, 4, 4);
                            }
                        } else if (d.id === 'market' && tick % 2 === 0) {
                            ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
                            ctx.fillRect(bx + 26, by + 60, 14, 18);
                        } else if (d.id === 'library' && tick % 2 === 1) {
                            ctx.fillStyle = 'rgba(130, 230, 255, 0.35)';
                            ctx.fillRect(bx + 36, by + 66, 9, 27);
                            ctx.fillRect(bx + 99, by + 66, 9, 27);
                        }

                        if (isNear) {
                            const arrowY = by - 14 + Math.round(Math.sin(t * 0.008) * 4);
                            ctx.fillStyle = '#ffd152';
                            ctx.fillRect(Math.floor(d.x - 9), arrowY, 18, 5);
                            ctx.fillRect(Math.floor(d.x - 6), arrowY + 5, 12, 4);
                            ctx.fillRect(Math.floor(d.x - 3), arrowY + 9, 6, 4);
                        }

                        const title = Numeria.t(`dist.${d.id}.name`);
                        const subText = Numeria.t(`dist.${d.id}.sub`);
                        const labelY = by + 136;
                        ctx.font = 'bold 13px Consolas, "Courier New", monospace';
                        const titleW = ctx.measureText(title).width;
                        ctx.font = '11px Consolas, "Courier New", monospace';
                        const subW = ctx.measureText(subText).width;
                        const boxW = Math.max(titleW, subW) + 20;
                        const boxX = Math.floor(d.x - boxW / 2);

                        ctx.fillStyle = 'rgba(12, 16, 28, 0.88)';
                        ctx.fillRect(boxX, labelY, boxW, 34);
                        ctx.strokeStyle = isNear ? '#ffd152' : d.color;
                        ctx.lineWidth = 2;
                        ctx.strokeRect(boxX, labelY, boxW, 34);

                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.font = 'bold 13px Consolas, "Courier New", monospace';
                        ctx.fillStyle = isNear ? '#ffd152' : '#ffffff';
                        ctx.fillText(title, Math.floor(d.x), labelY + 11);

                        ctx.font = '11px Consolas, "Courier New", monospace';
                        ctx.fillStyle = '#b4c0d9';
                        ctx.fillText(subText, Math.floor(d.x), labelY + 25);
                    }
                });
            });

            const particlesToggle = document.getElementById('setting-particles');
            const showParticles = !particlesToggle || particlesToggle.checked;

            // 4 Interactive Town NPCs (unused characters)
            const npcs = this.getActiveNpcs();
            npcs.forEach((npc, idx) => {
                const distToPlayer = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
                let npcFacing = npc.defaultFacing;
                if (distToPlayer < 130) {
                    const ndx = this.player.x - npc.x;
                    const ndy = this.player.y - npc.y;
                    if (Math.abs(ndx) >= Math.abs(ndy)) {
                        npcFacing = ndx < 0 ? 'left' : 'right';
                    } else {
                        npcFacing = ndy < 0 ? 'up' : 'down';
                    }
                }
                const isNearNpc = Boolean(this.activeNearNpc && this.activeNearNpc.char.id === npc.char.id);
                drawables.push({
                    sortY: npc.y + 16,
                    draw: () => {
                        this.drawCharacterEntity(ctx, {
                            char: npc.char,
                            px: Math.floor(npc.x),
                            py: Math.floor(npc.y + 14),
                            facing: npcFacing,
                            isMoving: false,
                            walkFrame: 0,
                            idleTimer: t * 0.002 + idx * 1.4,
                            auraColor: npc.char.color || '#4fc3f7',
                            tick: tick + idx,
                            trailParticles: [],
                            showParticles,
                            showNameTag: true,
                            isNpc: true,
                            isNearNpc
                        });
                    }
                });
            });

            // Player Chibi Sprite
            const char = getActiveCharacter();
            const px = Math.floor(this.player.x);
            const py = Math.floor(this.player.y);

            drawables.push({
                sortY: py + 16,
                draw: () => {
                    this.drawCharacterEntity(ctx, {
                        char,
                        px,
                        py: py + 14,
                        facing: this.player.facing,
                        isMoving: this.player.isMoving,
                        walkFrame: this.player.walkFrame,
                        idleTimer: this.player.idleTimer,
                        auraColor: playerState.characterColor || char.color || '#4fc3f7',
                        tick,
                        trailParticles: this.trailParticles,
                        showParticles,
                        showNameTag: true,
                        accessoryId: playerState.equippedAccessory || 'none'
                    });
                }
            });

            drawables.sort((a, b) => a.sortY - b.sortY);
            drawables.forEach(item => item.draw());

            // 4. Warm Lamp Glows & Pixel Fireflies
            this.lamps.forEach(l => {
                ctx.fillStyle = 'rgba(255, 224, 130, 0.14)';
                ctx.fillRect(Math.floor(l.x - 16), Math.floor(l.y - 14), 32, 32);
                ctx.fillStyle = 'rgba(255, 243, 176, 0.22)';
                ctx.fillRect(Math.floor(l.x - 8), Math.floor(l.y - 6), 16, 16);
            });

            if (showParticles) {
                this.particles.forEach(p => {
                    ctx.fillStyle = p.color;
                    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                });
            }

            ctx.restore();

            // 5. Screen-Space Corner Minimap
            this.drawMinimap(ctx, viewW, viewH, npcs, tick);
        }
    };

    Numeria.initRosterScreen = initRosterScreen;
    Numeria.renderCharDetail = renderCharDetail;
})();
