// ===================================================
// NUMERIA CHRONICLES - CORE GAME ENGINE (PATCH 0.9 BETA)
// High Performance 60 FPS Canvas & Anime RPG Engine
// ===================================================

(function() {
    'use strict';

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

    let playerState = createDefaultState();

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
                playerState = Object.assign({}, base, parsed);
                playerState.inventory = {
                    books: Array.isArray(parsed?.inventory?.books) ? [...parsed.inventory.books] : [...base.inventory.books],
                    tools: Array.isArray(parsed?.inventory?.tools) ? [...parsed.inventory.tools] : [...base.inventory.tools]
                };
                if (!Array.isArray(playerState.equippedSlots)) playerState.equippedSlots = [...base.equippedSlots];
                if (!Array.isArray(playerState.ownedAbilities)) playerState.ownedAbilities = [...base.ownedAbilities];
                if (!Array.isArray(playerState.completedPhysicsStages)) playerState.completedPhysicsStages = [];
                playerState.physicsNoTimer = Boolean(playerState.physicsNoTimer);
            } else {
                playerState = base;
            }
        } catch (e) {
            console.warn('Gagal memuat save, menggunakan default:', e);
            playerState = base;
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
                Overworld.start();
            }, 30);
        } else {
            Overworld.stop();
        }

        if (screenId === 'screen-roster') {
            RosterPreview.start();
        } else {
            RosterPreview.stop();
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

    // -------------------------------------------------------------
    // 4. CHARACTER SELECTION & ROSTER CONTROLLER
    // -------------------------------------------------------------
    let previewCharId = 'alya';

    const PREVIEW_FACING_ORDER = ['down', 'right', 'up', 'left'];
    const PREVIEW_FACING_LABELS = {
        down: '🔄 Bawah',
        right: '🔄 Kanan',
        up: '🔄 Atas',
        left: '🔄 Kiri'
    };

    const RosterPreview = {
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
            Overworld.buildPixelAssets();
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
            if (!canvas || !Overworld.sprites || !Overworld.sprites.chars) return;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;

            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            const s = Overworld.sprites;
            const tile = 32;
            for (let ty = 0; ty < h; ty += tile) {
                for (let tx = 0; tx < w; tx += tile) {
                    const isPlaza = tx >= 24 && tx <= w - 56 && ty >= 24;
                    const spr = isPlaza ? s.plaza : s.grass[((tx + ty) >> 5) % s.grass.length];
                    ctx.drawImage(spr, tx, ty, tile, tile);
                }
            }

            const char = window.GAME_DATA.characters.find(c => c.id === previewCharId) || window.GAME_DATA.characters[0];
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
            const py = Math.floor(h * 0.85);
            const auraColor = playerState.characterColor || char.color || '#4fc3f7';

            const dirVectors = {
                down: [0, 1],
                up: [0, -1],
                right: [1, 0],
                left: [-1, 0]
            };
            const [vx, vy] = dirVectors[this.facing] || [0, 1];
            this.trailSpawnCounter = Overworld.updateTrailParticles(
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

            Overworld.drawCharacterEntity(ctx, {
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
                showNameTag: false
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
            const isSelected = c.id === previewCharId;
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
                previewCharId = c.id;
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

        const activeChar = window.GAME_DATA.characters.find(c => c.id === previewCharId) || window.GAME_DATA.characters[0];
        renderCharDetail(activeChar);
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

    const Overworld = {
        canvas: null,
        ctx: null,
        mapCanvas: null,
        sprites: null,
        running: false,
        animFrameId: null,
        hasPositionedPlayer: false,

        player: {
            x: 550,
            y: 400,
            targetX: 550,
            targetY: 400,
            speed: 4.5,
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
        plazaCenter: { x: 550, y: 350 },

        keys: {},

        districts: [
            {
                id: 'stage_gate',
                name: 'Gerbang Ujian Stage (North)',
                sub: 'Masuk Ujian Tebak Angka',
                icon: '🏛️',
                x: 550,
                y: 130,
                radius: 70,
                color: '#ff416c',
                action() { StageManager.openStageSelector(); }
            },
            {
                id: 'library',
                name: 'Perpustakaan Agung (East)',
                sub: 'Baca Buku & Trik Rumus',
                icon: '📚',
                x: 950,
                y: 400,
                radius: 70,
                color: '#4fc3f7',
                action() { LibraryManager.open(); }
            },
            {
                id: 'market',
                name: 'Pasar & Toko Perkakas (West)',
                sub: 'Beli Tools & Buku Langka',
                icon: '🏪',
                x: 160,
                y: 400,
                radius: 70,
                color: '#ffd152',
                action() { ShopManager.open(); }
            },
            {
                id: 'altar',
                name: 'Altar Kemampuan & Gacha (South)',
                sub: 'Kelola Slot & Spin Kristal',
                icon: '🔮',
                x: 550,
                y: 670,
                radius: 70,
                color: '#b388ff',
                action() { AltarManager.open(); }
            }
        ],

        activeNearDistrict: null,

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

            // 13. 5 Distinct HoloCure-style Anime Chibi Sprites (24x28, 4-dir idle & walk, 2-level shading + dark outline)
            s.chars = {};
            const charConfigs = {
                alya: {
                    hair: '#ff9ec7', hairDark: '#cf5f91', hairHi: '#ffd9eb',
                    skin: '#ffe3d3', skinDark: '#ebc0ac', cheek: '#ff8da3', eye: '#00e5ff',
                    outfit: '#1e2c4f', outfitLight: '#314678', outfitDark: '#121a33',
                    accent: '#00e5ff', accent2: '#0097a7',
                    skirt: '#182442', skirtDark: '#0f162b',
                    boot: '#2c3d69', bootDark: '#192340', clip: '#ff6fa8'
                },
                ren: {
                    hair: '#5c4485', hairDark: '#362554', hairHi: '#997cd1',
                    skin: '#ffe3d3', skinDark: '#ebc0ac', cheek: '#ff8da3', eye: '#ffd152',
                    outfit: '#202647', outfitLight: '#343e70', outfitDark: '#13162b',
                    accent: '#b388ff', accent2: '#ffd152',
                    skirt: '#191e3a', skirtDark: '#101326',
                    boot: '#2c2959', bootDark: '#181636', clip: '#ffd152'
                },
                kanna: {
                    hair: '#f58c38', hairDark: '#bd5711', hairHi: '#ffc780',
                    skin: '#ffe3d3', skinDark: '#ebc0ac', cheek: '#ff8599', eye: '#00e676',
                    outfit: '#202b4a', outfitLight: '#344473', outfitDark: '#131a30',
                    accent: '#00e676', accent2: '#ffd152',
                    skirt: '#19233b', skirtDark: '#101729',
                    boot: '#364566', bootDark: '#1f283d', clip: '#00e676'
                },
                daisuke: {
                    hair: '#ffe033', hairDark: '#c99c00', hairHi: '#fff8ad',
                    skin: '#ffe0cc', skinDark: '#e6ba9e', cheek: '#ff8da3', eye: '#546e7a',
                    outfit: '#1d2740', outfitLight: '#2f3f63', outfitDark: '#121829',
                    accent: '#ffe033', accent2: '#00e5ff',
                    skirt: '#171f33', skirtDark: '#0e1321',
                    boot: '#27354d', bootDark: '#161e2e', clip: '#ffe033'
                },
                elena: {
                    hair: '#c73248', hairDark: '#871b2d', hairHi: '#f06e82',
                    skin: '#ffe3d3', skinDark: '#ebc0ac', cheek: '#ff8da3', eye: '#ffab00',
                    outfit: '#212b4a', outfitLight: '#344473', outfitDark: '#13192e',
                    accent: '#e03a4c', accent2: '#ffd152',
                    skirt: '#2e1a2b', skirtDark: '#1c0f1a',
                    boot: '#422828', bootDark: '#261515', clip: '#ffd152'
                }
            };

            const buildCharSpriteFrame = (charId, cfg, dir, pose, f) => {
                const { canvas, ctx } = PixelArt.makeCanvas(24, 28);
                const pal = {
                    O: '#1b1929',
                    H: cfg.hair, D: cfg.hairDark, L: cfg.hairHi,
                    S: cfg.skin, N: cfg.skinDark, K: cfg.cheek,
                    E: cfg.eye, W: '#ffffff',
                    C: cfg.outfit, V: cfg.outfitLight, U: cfg.outfitDark,
                    A: cfg.accent, G: cfg.accent2,
                    P: cfg.skirt, Q: cfg.skirtDark,
                    B: cfg.boot, R: cfg.bootDark,
                    X: cfg.clip
                };

                const isIdle = pose === 'idle';
                const bodyY = isIdle ? (f === 1 ? 1 : 0) : ((f === 1 || f === 3) ? -1 : 0);
                const headY = bodyY;
                const tailSwing = isIdle ? (f === 1 ? 1 : 0) : (f === 1 ? -1 : (f === 3 ? 1 : 0));

                const drawLegsFrontBack = () => {
                    if (isIdle) {
                        PixelArt.rect(ctx, 8, 19, 3, 2, pal.N);
                        PixelArt.rect(ctx, 13, 19, 3, 2, pal.N);
                        PixelArt.rect(ctx, 8, 21, 3, 4, pal.B);
                        PixelArt.rect(ctx, 13, 21, 3, 4, pal.B);
                        PixelArt.rect(ctx, 8, 24, 3, 1, pal.R);
                        PixelArt.rect(ctx, 13, 24, 3, 1, pal.R);
                        return;
                    }
                    if (f === 0) {
                        // Left forward, Right back
                        PixelArt.rect(ctx, 8, 18, 3, 2, pal.S);
                        PixelArt.rect(ctx, 8, 20, 3, 3, pal.B);
                        PixelArt.rect(ctx, 8, 23, 3, 1, pal.R);
                        PixelArt.rect(ctx, 13, 19, 3, 2, pal.N);
                        PixelArt.rect(ctx, 13, 21, 3, 3, pal.R);
                        PixelArt.rect(ctx, 13, 24, 3, 1, pal.R);
                    } else if (f === 2) {
                        // Right forward, Left back
                        PixelArt.rect(ctx, 8, 19, 3, 2, pal.N);
                        PixelArt.rect(ctx, 8, 21, 3, 3, pal.R);
                        PixelArt.rect(ctx, 8, 24, 3, 1, pal.R);
                        PixelArt.rect(ctx, 13, 18, 3, 2, pal.S);
                        PixelArt.rect(ctx, 13, 20, 3, 3, pal.B);
                        PixelArt.rect(ctx, 13, 23, 3, 1, pal.R);
                    } else {
                        // Passing bounce
                        PixelArt.rect(ctx, 8, 18, 3, 2, pal.N);
                        PixelArt.rect(ctx, 8, 20, 3, 3, pal.B);
                        PixelArt.rect(ctx, 8, 23, 3, 1, pal.R);
                        PixelArt.rect(ctx, 13, 18, 3, 2, pal.N);
                        PixelArt.rect(ctx, 13, 20, 3, 3, pal.B);
                        PixelArt.rect(ctx, 13, 23, 3, 1, pal.R);
                    }
                };

                const drawLegsSide = () => {
                    if (isIdle) {
                        PixelArt.rect(ctx, 9, 19, 4, 2, pal.N);
                        PixelArt.rect(ctx, 9, 21, 2, 4, pal.R);
                        PixelArt.rect(ctx, 11, 21, 3, 4, pal.B);
                        PixelArt.rect(ctx, 11, 24, 3, 1, pal.R);
                        return;
                    }
                    if (f === 0) {
                        // Back leg left, Front leg right
                        PixelArt.rect(ctx, 7, 19, 2, 2, pal.N);
                        PixelArt.rect(ctx, 6, 21, 3, 4, pal.R);
                        PixelArt.rect(ctx, 13, 18, 2, 2, pal.S);
                        PixelArt.rect(ctx, 13, 20, 3, 3, pal.B);
                        PixelArt.rect(ctx, 13, 23, 3, 1, pal.R);
                    } else if (f === 2) {
                        // Opposite stride
                        PixelArt.rect(ctx, 7, 19, 2, 2, pal.S);
                        PixelArt.rect(ctx, 6, 21, 3, 4, pal.B);
                        PixelArt.rect(ctx, 6, 24, 3, 1, pal.R);
                        PixelArt.rect(ctx, 13, 18, 2, 2, pal.N);
                        PixelArt.rect(ctx, 13, 20, 3, 3, pal.R);
                    } else {
                        // Passing center
                        PixelArt.rect(ctx, 10, 18, 3, 2, pal.N);
                        PixelArt.rect(ctx, 10, 20, 3, 3, pal.B);
                        PixelArt.rect(ctx, 10, 23, 3, 1, pal.R);
                    }
                };

                const drawArmsFrontBack = () => {
                    const armBase = (charId === 'elena') ? pal.A : pal.C;
                    const armHi = (charId === 'elena') ? '#f56776' : pal.V;
                    const armShade = (charId === 'elena') ? pal.D : pal.U;
                    let leftArmY = 12 + bodyY;
                    let rightArmY = 12 + bodyY;
                    let leftIsBack = false;
                    let rightIsBack = false;

                    if (!isIdle) {
                        if (f === 0) {
                            leftArmY = 13 + bodyY;
                            rightArmY = 11 + bodyY;
                            leftIsBack = true;
                        } else if (f === 2) {
                            leftArmY = 11 + bodyY;
                            rightArmY = 13 + bodyY;
                            rightIsBack = true;
                        }
                    }

                    // Left arm
                    PixelArt.rect(ctx, 6, leftArmY, 2, 4, leftIsBack ? armShade : armBase);
                    PixelArt.rect(ctx, 7, leftArmY, 1, 2, leftIsBack ? armBase : armHi);
                    PixelArt.rect(ctx, 6, leftArmY + 4, 2, 1, leftIsBack ? pal.N : pal.S);

                    // Right arm
                    PixelArt.rect(ctx, 16, rightArmY, 2, 4, rightIsBack ? armShade : armBase);
                    PixelArt.rect(ctx, 16, rightArmY, 1, 2, rightIsBack ? armBase : armHi);
                    PixelArt.rect(ctx, 16, rightArmY + 4, 2, 1, rightIsBack ? pal.N : pal.S);
                };

                if (dir === 'down') {
                    // Back hair / cape behind body
                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 5, 6 + headY, 2, 8, pal.H);
                        PixelArt.rect(ctx, 17, 6 + headY, 2, 8, pal.H);
                        PixelArt.rect(ctx, 5, 11 + headY, 2, 3, pal.D);
                        PixelArt.rect(ctx, 17, 11 + headY, 2, 3, pal.D);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 3, 6 + headY + tailSwing, 3, 9, pal.H);
                        PixelArt.rect(ctx, 18, 6 + headY - tailSwing, 3, 9, pal.H);
                        PixelArt.rect(ctx, 3, 12 + headY + tailSwing, 3, 3, pal.D);
                        PixelArt.rect(ctx, 18, 12 + headY - tailSwing, 3, 3, pal.D);
                        PixelArt.rect(ctx, 4, 6 + headY + tailSwing, 1, 4, pal.L);
                        PixelArt.rect(ctx, 19, 6 + headY - tailSwing, 1, 4, pal.L);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 5, 6 + headY, 2, 13, pal.D);
                        PixelArt.rect(ctx, 17, 6 + headY, 2, 13, pal.D);
                        PixelArt.rect(ctx, 5, 8 + headY, 1, 9, pal.H);
                        PixelArt.rect(ctx, 18, 8 + headY, 1, 9, pal.H);
                        // Small cape back flare
                        PixelArt.rect(ctx, 5, 13 + bodyY, 14, 5, pal.U);
                        PixelArt.rect(ctx, 5, 17 + bodyY, 14, 1, pal.G);
                    }

                    drawLegsFrontBack();

                    // Uniform torso with 2-level shading
                    const tY = 11 + bodyY;
                    PixelArt.rect(ctx, 8, tY, 8, 6, pal.C);
                    PixelArt.rect(ctx, 9, tY + 1, 6, 3, pal.V);
                    PixelArt.rect(ctx, 8, tY + 5, 8, 1, pal.U);
                    PixelArt.rect(ctx, 8, tY + 1, 1, 4, pal.U);
                    PixelArt.rect(ctx, 7, 16 + bodyY, 10, 3, pal.P);
                    PixelArt.rect(ctx, 7, 18 + bodyY, 10, 1, pal.Q);
                    PixelArt.rect(ctx, 11, 16 + bodyY, 2, 3, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 10, tY, 4, 2, '#e6efff');
                        PixelArt.rect(ctx, 8, tY + 1, 1, 3, pal.A);
                        PixelArt.rect(ctx, 15, tY + 1, 1, 3, pal.A);
                        PixelArt.rect(ctx, 10, tY + 1, 4, 2, pal.G);
                        PixelArt.rect(ctx, 11, tY + 1, 2, 2, pal.A);
                        PixelArt.rect(ctx, 7, 17 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 7, tY - 1, 10, 3, pal.C);
                        PixelArt.rect(ctx, 8, tY - 1, 8, 1, pal.G);
                        PixelArt.rect(ctx, 9, tY, 6, 2, pal.A);
                        PixelArt.rect(ctx, 11, tY + 1, 2, 2, pal.G);
                        PixelArt.rect(ctx, 9, tY + 2, 1, 4, pal.A);
                        PixelArt.rect(ctx, 14, tY + 2, 1, 4, pal.A);
                        PixelArt.rect(ctx, 8, 16 + bodyY, 1, 4, pal.G);
                        PixelArt.rect(ctx, 15, 16 + bodyY, 1, 4, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 8, tY + 1, 2, 3, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 2, 3, pal.G);
                        PixelArt.rect(ctx, 10, tY + 1, 4, 2, pal.A);
                        PixelArt.rect(ctx, 11, tY + 1, 2, 1, pal.G);
                        PixelArt.rect(ctx, 11, tY + 3, 2, 3, pal.G);
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, tY, 10, 2, pal.U);
                        PixelArt.rect(ctx, 8, tY, 8, 1, pal.A);
                        PixelArt.rect(ctx, 10, tY + 1, 4, 4, '#141824');
                        PixelArt.rect(ctx, 10, tY + 1, 1, 3, pal.G);
                        PixelArt.rect(ctx, 13, tY + 1, 1, 3, pal.G);
                        PixelArt.rect(ctx, 8, tY + 2, 1, 3, pal.A);
                        PixelArt.rect(ctx, 15, tY + 2, 1, 3, pal.A);
                        PixelArt.rect(ctx, 7, 16 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 6, tY + 1, 12, 4, pal.C);
                        PixelArt.rect(ctx, 7, tY + 1, 10, 1, pal.V);
                        PixelArt.rect(ctx, 6, tY + 4, 12, 1, pal.G);
                        PixelArt.rect(ctx, 8, tY + 2, 1, 2, pal.A);
                        PixelArt.rect(ctx, 15, tY + 2, 1, 2, pal.A);
                        PixelArt.rect(ctx, 10, tY + 1, 4, 2, pal.A);
                    }

                    drawArmsFrontBack();

                    // Head & face (rows 3..10 + headY)
                    PixelArt.rect(ctx, 7, 4 + headY, 10, 7, pal.S);
                    PixelArt.rect(ctx, 7, 6 + headY, 10, 1, pal.N); // brow shadow
                    PixelArt.rect(ctx, 8, 10 + headY, 8, 1, pal.N); // chin shadow
                    // Cheeks & Eyes
                    PixelArt.rect(ctx, 8, 9 + headY, 1, 1, pal.K);
                    PixelArt.rect(ctx, 15, 9 + headY, 1, 1, pal.K);
                    PixelArt.rect(ctx, 8, 7 + headY, 1, 1, pal.W);
                    PixelArt.rect(ctx, 9, 7 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 8, 8 + headY, 2, 1, pal.E);
                    PixelArt.rect(ctx, 14, 7 + headY, 1, 1, pal.W);
                    PixelArt.rect(ctx, 15, 7 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 14, 8 + headY, 2, 1, pal.E);

                    // Hair crown + 2-level shading + bangs
                    PixelArt.rect(ctx, 7, 3 + headY, 10, 2, pal.H);
                    PixelArt.rect(ctx, 8, 3 + headY, 8, 1, pal.L);
                    PixelArt.rect(ctx, 6, 4 + headY, 12, 2, pal.H);
                    PixelArt.rect(ctx, 9, 4 + headY, 6, 1, pal.L);
                    PixelArt.rect(ctx, 6, 6 + headY, 1, 3, pal.D);
                    PixelArt.rect(ctx, 17, 6 + headY, 1, 3, pal.D);
                    // Textured bang strands
                    PixelArt.rect(ctx, 8, 5 + headY, 2, 2, pal.H);
                    PixelArt.rect(ctx, 11, 5 + headY, 2, 2, pal.D);
                    PixelArt.rect(ctx, 14, 5 + headY, 2, 2, pal.H);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 14, 5 + headY, 3, 2, pal.X);
                        PixelArt.rect(ctx, 15, 5 + headY, 1, 1, '#fff3b0');
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 10, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 11, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 14, 5 + headY, 3, 2, '#00e676');
                        PixelArt.rect(ctx, 15, 5 + headY, 1, 2, '#00994d');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, 2 + headY, 2, 2, pal.H);
                        PixelArt.rect(ctx, 10, 1 + headY, 3, 2, pal.L);
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 5, 5 + headY, 1, 3, pal.H);
                        PixelArt.rect(ctx, 18, 5 + headY, 1, 3, pal.H);
                    } else if (charId === 'elena') {
                        // Glasses frame
                        PixelArt.rect(ctx, 7, 7 + headY, 3, 1, '#262b3b');
                        PixelArt.rect(ctx, 14, 7 + headY, 3, 1, '#262b3b');
                        PixelArt.rect(ctx, 10, 7 + headY, 4, 1, '#1b1929');
                    }
                } else if (dir === 'up') {
                    drawLegsFrontBack();

                    const tY = 11 + bodyY;
                    PixelArt.rect(ctx, 8, tY, 8, 6, pal.C);
                    PixelArt.rect(ctx, 9, tY + 1, 6, 3, pal.V);
                    PixelArt.rect(ctx, 8, tY + 5, 8, 1, pal.U);
                    PixelArt.rect(ctx, 7, 16 + bodyY, 10, 3, pal.P);
                    PixelArt.rect(ctx, 7, 18 + bodyY, 10, 1, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 7, 17 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 7, tY - 1, 10, 3, pal.C);
                        PixelArt.rect(ctx, 8, tY - 1, 8, 1, pal.G);
                        PixelArt.rect(ctx, 11, tY + 1, 2, 6, pal.A);
                        PixelArt.rect(ctx, 8, 16 + bodyY, 1, 4, pal.G);
                        PixelArt.rect(ctx, 15, 16 + bodyY, 1, 4, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 8, tY + 1, 2, 4, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 2, 4, pal.G);
                    } else if (charId === 'daisuke') {
                        // Folded hoodie back with bright yellow trim
                        PixelArt.rect(ctx, 7, tY, 10, 4, pal.U);
                        PixelArt.rect(ctx, 8, tY + 3, 8, 1, pal.A);
                        PixelArt.rect(ctx, 11, tY + 4, 2, 2, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 6, tY + 1, 12, 5, pal.C);
                        PixelArt.rect(ctx, 7, tY + 1, 10, 1, pal.V);
                        PixelArt.rect(ctx, 6, tY + 5, 12, 1, pal.G);
                    }

                    drawArmsFrontBack();

                    // Full back of head & hair
                    PixelArt.rect(ctx, 7, 3 + headY, 10, 8, pal.H);
                    PixelArt.rect(ctx, 6, 4 + headY, 12, 6, pal.H);
                    PixelArt.rect(ctx, 8, 4 + headY, 8, 2, pal.L);
                    PixelArt.rect(ctx, 6, 9 + headY, 12, 2, pal.D);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 6, 9 + headY, 12, 5, pal.H);
                        PixelArt.rect(ctx, 6, 12 + headY, 12, 2, pal.D);
                        PixelArt.rect(ctx, 15, 6 + headY, 2, 2, pal.X);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 10, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 11, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 3, 6 + headY + tailSwing, 3, 9, pal.H);
                        PixelArt.rect(ctx, 18, 6 + headY - tailSwing, 3, 9, pal.H);
                        PixelArt.rect(ctx, 3, 12 + headY + tailSwing, 3, 3, pal.D);
                        PixelArt.rect(ctx, 18, 12 + headY - tailSwing, 3, 3, pal.D);
                        PixelArt.rect(ctx, 15, 5 + headY, 2, 2, '#00e676');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, 2 + headY, 2, 2, pal.H);
                        PixelArt.rect(ctx, 10, 1 + headY, 3, 2, pal.L);
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 6, 9 + headY, 12, 8, pal.H);
                        PixelArt.rect(ctx, 7, 14 + headY, 10, 3, pal.D);
                        PixelArt.rect(ctx, 9, 10 + headY, 6, 3, pal.L);
                    }
                } else {
                    // Side profile view (facing RIGHT; mirrored horizontally for LEFT)
                    if (charId === 'kanna') {
                        PixelArt.rect(ctx, 3, 6 + headY + tailSwing, 4, 9, pal.D);
                        PixelArt.rect(ctx, 4, 6 + headY + tailSwing, 3, 6, pal.H);
                        PixelArt.rect(ctx, 4, 6 + headY + tailSwing, 2, 3, pal.L);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 5, 6 + headY, 4, 12, pal.D);
                        PixelArt.rect(ctx, 6, 7 + headY, 3, 9, pal.H);
                    } else if (charId === 'alya') {
                        PixelArt.rect(ctx, 6, 7 + headY, 3, 7, pal.D);
                        PixelArt.rect(ctx, 7, 7 + headY, 2, 5, pal.H);
                    }

                    drawLegsSide();

                    const tY = 11 + bodyY;
                    PixelArt.rect(ctx, 8, tY, 7, 6, pal.C);
                    PixelArt.rect(ctx, 12, tY + 1, 3, 3, pal.V);
                    PixelArt.rect(ctx, 8, tY + 1, 2, 5, pal.U);
                    PixelArt.rect(ctx, 7, 16 + bodyY, 8, 3, pal.P);
                    PixelArt.rect(ctx, 7, 18 + bodyY, 8, 1, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 14, tY + 1, 2, 2, pal.A);
                        PixelArt.rect(ctx, 13, tY + 1, 2, 3, pal.G);
                        PixelArt.rect(ctx, 7, 17 + bodyY, 8, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 7, tY - 1, 9, 3, pal.C);
                        PixelArt.rect(ctx, 7, tY - 1, 9, 1, pal.G);
                        PixelArt.rect(ctx, 9, tY, 6, 2, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 1, 2, pal.G);
                        PixelArt.rect(ctx, 8, 16 + bodyY, 1, 4, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 13, tY + 1, 2, 3, pal.A);
                        PixelArt.rect(ctx, 14, tY + 2, 1, 2, pal.G);
                    } else if (charId === 'daisuke') {
                        // Folded hood back on left + lightning trim
                        PixelArt.rect(ctx, 5, tY, 5, 4, pal.U);
                        PixelArt.rect(ctx, 5, tY, 5, 1, pal.A);
                        PixelArt.rect(ctx, 13, tY + 1, 2, 4, pal.A);
                        PixelArt.rect(ctx, 7, 16 + bodyY, 8, 1, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 5, tY + 1, 10, 5, pal.C);
                        PixelArt.rect(ctx, 6, tY + 1, 8, 1, pal.V);
                        PixelArt.rect(ctx, 5, tY + 5, 10, 1, pal.G);
                        PixelArt.rect(ctx, 11, tY + 2, 3, 2, pal.A);
                    }

                    // Side head & profile face
                    PixelArt.rect(ctx, 8, 4 + headY, 8, 7, pal.S);
                    PixelArt.rect(ctx, 15, 9 + headY, 2, 1, pal.S); // crisp profile nose
                    PixelArt.rect(ctx, 9, 10 + headY, 6, 1, pal.N);
                    PixelArt.rect(ctx, 12, 9 + headY, 1, 1, pal.K);
                    // Side eye
                    PixelArt.rect(ctx, 13, 7 + headY, 1, 1, pal.W);
                    PixelArt.rect(ctx, 14, 7 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 13, 8 + headY, 2, 1, pal.E);

                    // Hair on profile
                    PixelArt.rect(ctx, 7, 3 + headY, 9, 3, pal.H);
                    PixelArt.rect(ctx, 8, 3 + headY, 7, 1, pal.L);
                    PixelArt.rect(ctx, 7, 5 + headY, 4, 5, pal.H);
                    PixelArt.rect(ctx, 7, 8 + headY, 3, 2, pal.D);
                    PixelArt.rect(ctx, 13, 5 + headY, 3, 2, pal.H);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 11, 5 + headY, 2, 2, pal.X);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 9, 2 + headY, 4, 2, pal.H);
                        PixelArt.rect(ctx, 10, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 10, 5 + headY, 2, 2, '#00e676');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 6, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 10, 1 + headY, 3, 2, pal.L);
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 11, 7 + headY, 4, 1, '#262b3b');
                    }

                    // Foreground arm with clear swing
                    const armBase = (charId === 'elena') ? pal.A : pal.C;
                    const armHi = (charId === 'elena') ? '#f56776' : pal.V;
                    let armX = 10;
                    let armY = 12 + bodyY;
                    if (!isIdle) {
                        if (f === 0) {
                            armX = 7;
                            armY = 12 + bodyY;
                        } else if (f === 2) {
                            armX = 13;
                            armY = 11 + bodyY;
                        }
                    }
                    PixelArt.rect(ctx, armX, armY, 2, 3, armBase);
                    PixelArt.rect(ctx, armX + 1, armY, 1, 2, armHi);
                    PixelArt.rect(ctx, armX, armY + 3, 2, 1, pal.S);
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
                showNameTag = false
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
            ctx.fillStyle = `${ringColor}28`;
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = `${ringColor}aa`;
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

            // 3. Pixel-crisp 24x28 sprite @ 3x (72x84) anchored at feet
            ctx.save();
            ctx.translate(px, py);
            if (facing === 'left') {
                ctx.scale(-1, 1);
            }
            ctx.drawImage(sprite, -36, -78, 72, 84);
            ctx.restore();

            // 4. Subtle character accent sparks
            if (showParticles) {
                this.drawCharAccentSpark(ctx, char.id, charColor, px, py - 34, tick);
            }

            // 5. Floating crisp pixel name tag above head
            if (showNameTag) {
                const firstName = char.name.split(' ')[0];
                ctx.font = 'bold 12px Consolas, "Courier New", monospace';
                const nw = ctx.measureText(firstName).width + 12;
                const tagX = Math.floor(px - nw / 2);
                const bounceLift = isBouncing ? -3 : (idleIdx === 1 && !isMoving ? 2 : 0);
                const tagY = py - 92 + bounceLift;
                ctx.fillStyle = 'rgba(12, 16, 28, 0.86)';
                ctx.fillRect(tagX, tagY, nw, 17);
                ctx.strokeStyle = ringColor;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(tagX, tagY, nw, 17);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(firstName, px, tagY + 9);
            }
        },

        drawCharAccentSpark(ctx, charId, charColor, cx, cy, tick) {
            const phase = tick % 4;
            if (charId === 'alya') {
                ctx.fillStyle = phase % 2 === 0 ? charColor : '#ffd4e8';
                ctx.fillRect(cx + 24, cy - 10 + phase, 3, 3);
                ctx.fillRect(cx - 27, cy + 5 - phase, 3, 3);
            } else if (charId === 'ren') {
                ctx.fillStyle = phase % 2 === 0 ? charColor : '#ffd152';
                ctx.fillRect(cx - 27, cy - 8 - (phase % 2) * 3, 3, 3);
                ctx.fillRect(cx + 24, cy + 4 + (phase % 2) * 3, 3, 3);
            } else if (charId === 'kanna') {
                ctx.fillStyle = phase % 2 === 0 ? charColor : '#00e676';
                ctx.fillRect(cx + 25, cy - 10 + (phase % 2) * 2, 3, 3);
                ctx.fillRect(cx - 28, cy + 2, 3, 3);
            } else if (charId === 'daisuke') {
                ctx.fillStyle = phase % 2 === 0 ? '#ffe033' : charColor;
                const off = phase % 2 === 0 ? 0 : 3;
                ctx.fillRect(cx - 28 + off, cy - 5, 4, 3);
                ctx.fillRect(cx + 24 - off, cy + 4, 4, 3);
            } else if (charId === 'elena') {
                ctx.fillStyle = phase % 2 === 0 ? charColor : '#ffd152';
                ctx.fillRect(cx + 24, cy - 8 + phase, 3, 3);
                ctx.fillRect(cx - 27, cy - 2 - (phase % 2) * 2, 3, 3);
            }
        },

        layoutDistricts(w, h) {
            const cx = Math.round(w / 2);
            const cy = Math.round(h * 0.47);
            this.plazaCenter = { x: cx, y: cy };

            const gate = this.districts.find(d => d.id === 'stage_gate');
            const altar = this.districts.find(d => d.id === 'altar');
            const market = this.districts.find(d => d.id === 'market');
            const library = this.districts.find(d => d.id === 'library');

            if (gate) { gate.x = cx; gate.y = Math.max(94, Math.round(h * 0.16)); gate.radius = 70; }
            if (altar) { altar.x = cx; altar.y = Math.min(h - 148, Math.round(h * 0.77)); altar.radius = 70; }
            if (market) { market.x = Math.max(132, Math.round(w * 0.16)); market.y = cy; market.radius = 70; }
            if (library) { library.x = Math.min(w - 132, Math.round(w * 0.84)); library.y = cy; library.radius = 70; }
        },

        buildTilemap(w, h) {
            this.buildPixelAssets();
            const s = this.sprites;
            const { canvas, ctx } = PixelArt.makeCanvas(w, h);
            const tileSize = 32;
            const cx = this.plazaCenter.x;
            const cy = this.plazaCenter.y;

            // 1. Grass meadow grid
            for (let ty = 0; ty < h; ty += tileSize) {
                for (let tx = 0; tx < w; tx += tileSize) {
                    const hash = Math.abs((tx * 73 + ty * 139) >> 4) % s.grass.length;
                    ctx.drawImage(s.grass[hash], tx, ty, tileSize, tileSize);
                }
            }

            // 2. Cobblestone paths connecting 4 districts
            const gate = this.districts.find(d => d.id === 'stage_gate');
            const altar = this.districts.find(d => d.id === 'altar');
            const market = this.districts.find(d => d.id === 'market');
            const library = this.districts.find(d => d.id === 'library');

            const drawPathStrip = (x1, y1, x2, y2) => {
                const startX = Math.floor(Math.min(x1, x2) / tileSize) * tileSize;
                const endX = Math.ceil(Math.max(x1, x2) / tileSize) * tileSize;
                const startY = Math.floor(Math.min(y1, y2) / tileSize) * tileSize;
                const endY = Math.ceil(Math.max(y1, y2) / tileSize) * tileSize;

                PixelArt.rect(ctx, startX - 4, startY - 4, endX - startX + 8, endY - startY + 8, '#3d3932');
                for (let py = startY; py < endY; py += tileSize) {
                    for (let px = startX; px < endX; px += tileSize) {
                        const pv = ((px / tileSize) + (py / tileSize)) & 1;
                        ctx.drawImage(s.path[pv], px, py, tileSize, tileSize);
                    }
                }
            };

            drawPathStrip(market.x, cy - 36, library.x, cy + 36);
            drawPathStrip(cx - 36, gate.y, cx + 36, altar.y);

            // 3. Stone clearing pads under each building
            this.districts.forEach(d => {
                const padW = 160;
                const padH = 128;
                const px0 = Math.round(d.x - padW / 2);
                const py0 = Math.round(d.y - padH / 2 + 12);
                PixelArt.rect(ctx, px0 - 4, py0 - 4, padW + 8, padH + 8, '#3f4756');
                for (let py = py0; py < py0 + padH; py += tileSize) {
                    for (let px = px0; px < px0 + padW; px += tileSize) {
                        const clipW = Math.min(tileSize, px0 + padW - px);
                        const clipH = Math.min(tileSize, py0 + padH - py);
                        ctx.drawImage(s.path[0], 0, 0, 16, 16, px, py, clipW, clipH);
                    }
                }
            });

            // 4. Central Plaza Terrace
            const plazaW = 192;
            const plazaH = 192;
            const plX = Math.round(cx - plazaW / 2);
            const plY = Math.round(cy - plazaH / 2);
            PixelArt.rect(ctx, plX - 4, plY - 4, plazaW + 8, plazaH + 8, '#3b4354');
            for (let py = plY; py < plY + plazaH; py += tileSize) {
                for (let px = plX; px < plX + plazaW; px += tileSize) {
                    ctx.drawImage(s.plaza, px, py, tileSize, tileSize);
                }
            }

            // Helper to avoid placing props on roads or buildings
            const isClear = (x, y, margin = 52) => {
                if (Math.abs(x - cx) < 70 && y >= gate.y - 30 && y <= altar.y + 30) return false;
                if (Math.abs(y - cy) < 68 && x >= market.x - 30 && x <= library.x + 30) return false;
                if (Math.hypot(x - cx, y - cy) < 130) return false;
                for (const d of this.districts) {
                    if (Math.hypot(x - d.x, y - d.y) < d.radius + margin) return false;
                }
                return true;
            };

            // 5. Border trees around perimeter & corners
            for (let tx = 20; tx < w - 50; tx += 58) {
                if (isClear(tx + 24, 34, 40)) ctx.drawImage(s.tree, tx, 4, 48, 60);
                if (isClear(tx + 24, h - 50, 40)) ctx.drawImage(s.tree, tx, h - 72, 48, 60);
            }
            for (let ty = 70; ty < h - 100; ty += 66) {
                if (isClear(34, ty + 30, 40)) ctx.drawImage(s.tree, 8, ty, 48, 60);
                if (isClear(w - 34, ty + 30, 40)) ctx.drawImage(s.tree, w - 56, ty, 48, 60);
            }

            // 6. Decorative Bushes & Flowers in the 4 grass quadrants
            for (let i = 0; i < 48; i++) {
                const fx = ((i * 197 + 61) % Math.max(100, w - 120)) + 60;
                const fy = ((i * 263 + 47) % Math.max(100, h - 140)) + 50;
                if (!isClear(fx, fy, 30)) continue;
                if (i % 4 === 0) {
                    ctx.drawImage(s.bush, Math.floor(fx - 12), Math.floor(fy - 10), 24, 20);
                } else {
                    ctx.drawImage(s.flowers[i % s.flowers.length], Math.floor(fx - 8), Math.floor(fy - 8), 16, 16);
                }
            }

            // 7. Pixel Lampposts near plaza corners
            this.lamps = [];
            const lampPositions = [
                [cx - 112, cy - 106],
                [cx + 112, cy - 106],
                [cx - 112, cy + 88],
                [cx + 112, cy + 88]
            ];
            lampPositions.forEach(([lx, ly]) => {
                ctx.drawImage(s.lamp, Math.floor(lx - 10), Math.floor(ly - 44), 20, 48);
                this.lamps.push({ x: lx, y: ly - 36 });
            });

            this.mapCanvas = canvas;
        },

        init() {
            this.canvas = document.getElementById('world-canvas');
            this.ctx = this.canvas.getContext('2d');
            this.ctx.imageSmoothingEnabled = false;
            this.buildPixelAssets();

            window.addEventListener('resize', () => this.resize());

            // Floating fireflies / petals
            this.particles = [];
            for (let i = 0; i < 28; i++) {
                this.particles.push({
                    x: Math.random() * 1100,
                    y: Math.random() * 750,
                    size: (i % 3 === 0) ? 4 : 3,
                    speedY: Math.random() * 0.35 + 0.15,
                    speedX: (Math.random() - 0.5) * 0.3,
                    color: i % 2 === 0 ? '#ffd166' : '#8ce9ff'
                });
            }

            // Keyboard listeners (keep [E] & Space interaction intact!)
            window.addEventListener('keydown', (e) => {
                this.keys[e.key.toLowerCase()] = true;
                if ((e.key === 'e' || e.key === 'E' || e.key === ' ') && this.activeNearDistrict) {
                    AudioEngine.playClick();
                    this.activeNearDistrict.action();
                }
            });

            window.addEventListener('keyup', (e) => {
                this.keys[e.key.toLowerCase()] = false;
            });

            // Click to walk & click-on-district
            this.canvas.addEventListener('click', (e) => {
                const rect = this.canvas.getBoundingClientRect();
                const scaleX = this.canvas.width / rect.width;
                const scaleY = this.canvas.height / rect.height;
                const clickX = (e.clientX - rect.left) * scaleX;
                const clickY = (e.clientY - rect.top) * scaleY;

                this.player.targetX = clickX;
                this.player.targetY = clickY;
                this.targetMarker = { x: clickX, y: clickY, size: 12, alpha: 1 };

                for (const d of this.districts) {
                    const dist = Math.hypot(clickX - d.x, clickY - d.y);
                    if (dist < d.radius + 20) {
                        d.action();
                        break;
                    }
                }
            });

            // Tooltip click
            document.getElementById('interact-tooltip').addEventListener('click', () => {
                if (this.activeNearDistrict) {
                    AudioEngine.playClick();
                    this.activeNearDistrict.action();
                }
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
                this.layoutDistricts(w, h);
                this.buildTilemap(w, h);
            }
        },

        start() {
            this.running = true;
            this.trailParticles = [];
            this.trailSpawnTimer = 0;
            this.resize();
            if (!this.hasPositionedPlayer) {
                this.player.x = this.plazaCenter.x;
                this.player.y = this.plazaCenter.y + 62;
                this.player.targetX = this.player.x;
                this.player.targetY = this.player.y;
                this.hasPositionedPlayer = true;
            }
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
            const char = getActiveCharacter();
            const speedMultiplier = 1 + (char.stats.kecepatan / 100) * 0.45;
            const currentSpeed = this.player.speed * speedMultiplier;

            let moveX = 0;
            let moveY = 0;
            let dx = 0;
            let dy = 0;

            if (this.keys['w'] || this.keys['arrowup']) moveY -= 1;
            if (this.keys['s'] || this.keys['arrowdown']) moveY += 1;
            if (this.keys['a'] || this.keys['arrowleft']) moveX -= 1;
            if (this.keys['d'] || this.keys['arrowright']) moveX += 1;

            if (moveX !== 0 || moveY !== 0) {
                const len = Math.hypot(moveX, moveY);
                dx = (moveX / len) * currentSpeed;
                dy = (moveY / len) * currentSpeed;
                this.player.x += dx;
                this.player.y += dy;
                this.player.targetX = this.player.x;
                this.player.targetY = this.player.y;
                this.targetMarker = null;
                this.player.isMoving = true;
            } else {
                const toX = this.player.targetX - this.player.x;
                const toY = this.player.targetY - this.player.y;
                const dist = Math.hypot(toX, toY);
                if (dist > 4) {
                    dx = (toX / dist) * currentSpeed;
                    dy = (toY / dist) * currentSpeed;
                    this.player.x += dx;
                    this.player.y += dy;
                    this.player.isMoving = true;
                } else {
                    this.player.isMoving = false;
                    this.targetMarker = null;
                }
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

            // Boundary constraints
            const w = this.canvas.width || 1100;
            const h = this.canvas.height || 740;
            this.player.x = Math.max(50, Math.min(w - 50, this.player.x));
            this.player.y = Math.max(70, Math.min(h - 85, this.player.y));

            // Character movement trail particles (using window.GAME_DATA.characters color)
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

            // Floating fireflies update
            this.particles.forEach(p => {
                p.y -= p.speedY;
                p.x += p.speedX;
                if (p.y < 0) {
                    p.y = h;
                    p.x = Math.random() * w;
                }
                if (p.x < 0) p.x = w;
                if (p.x > w) p.x = 0;
            });

            if (this.targetMarker) {
                this.targetMarker.alpha -= 0.025;
                if (this.targetMarker.alpha <= 0) this.targetMarker = null;
            }

            // Proximity detection for 4 districts
            this.activeNearDistrict = null;
            let foundNear = false;
            for (const d of this.districts) {
                const dist = Math.hypot(this.player.x - d.x, this.player.y - d.y);
                if (dist < d.radius + 40) {
                    this.activeNearDistrict = d;
                    foundNear = true;
                    break;
                }
            }

            const tooltipEl = document.getElementById('interact-tooltip');
            const tooltipText = document.getElementById('interact-tooltip-text');
            const districtHudLabel = document.getElementById('hud-district-label');

            if (foundNear && this.activeNearDistrict) {
                tooltipEl.style.display = 'flex';
                tooltipText.innerText = `Masuk ke ${this.activeNearDistrict.name.split('(')[0]}`;
                districtHudLabel.innerText = `📍 Dekat ${this.activeNearDistrict.name.split('(')[0]}`;
            } else {
                tooltipEl.style.display = 'none';
                districtHudLabel.innerText = '📍 Alun-Alun Pusat Numeria';
            }
        },

        render() {
            const ctx = this.ctx;
            if (!ctx || !this.mapCanvas) return;
            ctx.imageSmoothingEnabled = false;

            const t = Date.now();
            const tick = Math.floor(t / 140);

            // 1. Pre-baked Pixel Tilemap
            ctx.drawImage(this.mapCanvas, 0, 0);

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

            // 3. Y-Sorted World Entities (Fountain, 4 Pixel Buildings, Player Chibi)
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
                    // Animated water droplets / ripple pixels
                    const phase = tick % 4;
                    ctx.fillStyle = '#9ef4ff';
                    ctx.fillRect(fx + 44, fy + 6 - phase * 2, 4, 4);
                    ctx.fillRect(fx + 50, fy + 8 - ((phase + 2) % 4) * 2, 3, 3);
                    ctx.fillStyle = '#5ce1f0';
                    ctx.fillRect(fx + 24 + phase * 4, fy + 53, 8, 2);
                    ctx.fillRect(fx + 62 - phase * 4, fy + 57, 8, 2);
                }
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

                        // Crisp glowing pixel highlight on ground when player is near
                        if (isNear) {
                            ctx.fillStyle = `${d.color}44`;
                            ctx.fillRect(bx - 6, by + 98, 156, 36);
                            ctx.strokeStyle = '#ffd152';
                            ctx.lineWidth = 3;
                            ctx.strokeRect(bx - 6, by + 98, 156, 36);
                        }

                        // Blit pixel building sprite (48x44 @ 3x = 144x132)
                        ctx.drawImage(spr, bx, by, 144, 132);

                        // Animated details per building
                        if (d.id === 'stage_gate') {
                            // Swirling pixel portal inside archway
                            const portalX = bx + 48;
                            const portalY = by + 45;
                            const pCol = (tick % 2 === 0) ? '#7b2cbf' : '#9d4edd';
                            ctx.fillStyle = pCol;
                            ctx.fillRect(portalX + 4, portalY + 4, 40, 50);
                            ctx.fillStyle = '#ff4d79';
                            ctx.fillRect(portalX + 10 + (tick % 3) * 4, portalY + 12, 16, 34);
                            ctx.fillStyle = '#ffd6ff';
                            ctx.fillRect(portalX + 18, portalY + 20 + (tick % 2) * 4, 8, 16);
                            // Animated brazier flames on twin pedestals
                            const flameH = 6 + (tick % 2) * 3;
                            [bx + 12, bx + 123].forEach(tx => {
                                ctx.fillStyle = '#ff6d00';
                                ctx.fillRect(tx, by + 76 - flameH, 9, flameH);
                                ctx.fillStyle = '#ffd152';
                                ctx.fillRect(tx + 3, by + 78 - flameH, 3, flameH - 2);
                            });
                        } else if (d.id === 'altar') {
                            // Bobbing levitating purple/cyan crystal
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
                            // Sparkles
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
                            // Subtle warm lantern shimmer
                            ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
                            ctx.fillRect(bx + 26, by + 60, 14, 18);
                        } else if (d.id === 'library' && tick % 2 === 1) {
                            // Subtle window glint
                            ctx.fillStyle = 'rgba(130, 230, 255, 0.35)';
                            ctx.fillRect(bx + 36, by + 66, 9, 27);
                            ctx.fillRect(bx + 99, by + 66, 9, 27);
                        }

                        // Bouncing golden pixel arrow when near
                        if (isNear) {
                            const arrowY = by - 14 + Math.round(Math.sin(t * 0.008) * 4);
                            ctx.fillStyle = '#ffd152';
                            ctx.fillRect(Math.floor(d.x - 9), arrowY, 18, 5);
                            ctx.fillRect(Math.floor(d.x - 6), arrowY + 5, 12, 4);
                            ctx.fillRect(Math.floor(d.x - 3), arrowY + 9, 6, 4);
                        }

                        // Clear pixel-bordered nameplate below building
                        const title = d.name.split('(')[0].trim();
                        const labelY = by + 136;
                        ctx.font = 'bold 13px Consolas, "Courier New", monospace';
                        const titleW = ctx.measureText(title).width;
                        ctx.font = '11px Consolas, "Courier New", monospace';
                        const subW = ctx.measureText(d.sub).width;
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
                        ctx.fillText(d.sub, Math.floor(d.x), labelY + 25);
                    }
                });
            });

            // Player Chibi Sprite
            const char = getActiveCharacter();
            const px = Math.floor(this.player.x);
            const py = Math.floor(this.player.y);
            const particlesToggle = document.getElementById('setting-particles');
            const showParticles = !particlesToggle || particlesToggle.checked;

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
                        showNameTag: true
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
        }
    };

    // -------------------------------------------------------------
    // 6. PERPUSTAKAAN (LIBRARY) CONTROLLER
    // -------------------------------------------------------------
    const LibraryManager = {
        activeCategory: 'all',
        returnToBag: false,

        open(options = {}) {
            this.returnToBag = Boolean(options.fromBag);
            openModal('modal-library');

            document.getElementById('library-intro-text').style.display = 'block';
            document.getElementById('library-tabs').style.display = 'flex';
            document.getElementById('library-book-list').style.display = 'grid';
            document.getElementById('book-reader-view').style.display = 'none';

            document.querySelectorAll('[data-lib-cat]').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.libCat === this.activeCategory);
            });

            this.renderBooks();
        },

        setCategory(category) {
            this.activeCategory = category || 'all';
            document.querySelectorAll('[data-lib-cat]').forEach(tab => {
                tab.classList.toggle('active', tab.dataset.libCat === this.activeCategory);
            });
            this.renderBooks();
        },

        renderBooks() {
            const listEl = document.getElementById('library-book-list');
            listEl.innerHTML = '';

            const char = getActiveCharacter();
            const isElena = char.id === 'elena';

            const mathBooks = (window.GAME_DATA.libraryBooks || []).map(b => Object.assign({ _track: 'math' }, b));
            const physicsBooks = getPhysicsBooks().map(b => Object.assign({ _track: 'physics' }, b));

            let booksToShow = [];
            if (this.activeCategory === 'math') {
                booksToShow = mathBooks;
            } else if (this.activeCategory === 'physics') {
                booksToShow = physicsBooks;
            } else {
                booksToShow = [...mathBooks, ...physicsBooks];
            }

            booksToShow.forEach(book => {
                const isPhysics = book._track === 'physics' || book.track === 'physics';
                let locked = isPhysics ? false : Boolean(book.locked);

                if (!isPhysics) {
                    // Elena's passive can unlock tier 1 locked book
                    if (locked && isElena && book.requiredStage <= 2) {
                        locked = false;
                    }
                    // If already unlocked by stage completion or bought
                    if (playerState.maxUnlockedStage >= (book.requiredStage || 1) || playerState.inventory.books.includes(book.id)) {
                        locked = false;
                    }
                }

                const inBag = playerState.inventory.books.includes(book.id);
                const card = document.createElement('div');
                card.className = `book-card ${locked ? 'locked' : ''} ${isPhysics ? 'physics-book' : ''}`.trim();

                const iconChar = locked ? '🔒' : (isPhysics ? '⚛️' : '📖');
                const badgesHtml = isPhysics
                    ? `<div class="book-badges-row">
                            <span class="book-tag-pill">${escapeHtml(book.category || 'Fisika 1 — CLO 1')}</span>
                            <span class="book-tag-pill free">Gratis</span>
                            ${inBag ? '<span class="book-tag-pill owned">✓ Di Tas</span>' : ''}
                       </div>`
                    : `<div class="book-badges-row">
                            <span class="book-tag-pill">${escapeHtml(book.category)}</span>
                            ${inBag ? '<span class="book-tag-pill owned">✓ Di Tas</span>' : ''}
                       </div>`;

                card.innerHTML = `
                    <div style="font-size:32px; flex-shrink:0;">${iconChar}</div>
                    <div style="flex:1;">
                        <h4 style="font-size:15px; color:#fff; margin-bottom:4px;">${escapeHtml(book.title)}</h4>
                        <p style="font-size:12px; color:var(--text-muted); line-height:1.45;">${locked ? `[Terkunci] Selesaikan Stage ${book.requiredStage} atau beli di Pasar!` : escapeHtml(book.desc)}</p>
                        ${badgesHtml}
                    </div>
                `;

                if (!locked) {
                    card.addEventListener('click', () => {
                        AudioEngine.playClick();
                        this.readBook(book);
                    });
                }
                listEl.appendChild(card);
            });
        },

        enhanceReaderFormatting(contentEl) {
            if (!contentEl) return;
            contentEl.querySelectorAll('p').forEach(p => {
                const txt = p.textContent.trim();
                if (txt.startsWith('Kamus Simbol')) {
                    p.classList.add('reader-label-kamus');
                } else if (txt.startsWith('Pemrosesan') || txt.startsWith('Perhitungan Bertahap')) {
                    p.classList.add('reader-label-rumus');
                }
            });
            contentEl.querySelectorAll('div').forEach(div => {
                div.classList.add('reader-example-box');
            });
        },

        readBook(book) {
            if (!book) return;
            document.getElementById('library-intro-text').style.display = 'none';
            document.getElementById('library-tabs').style.display = 'none';
            document.getElementById('library-book-list').style.display = 'none';

            const readerEl = document.getElementById('book-reader-view');
            const contentEl = document.getElementById('reader-content');
            const closeBtn = document.getElementById('btn-close-reader');

            readerEl.style.display = 'block';
            readerEl.scrollTop = 0;

            document.getElementById('reader-category').innerText = `Kategori: ${book.category}`;
            document.getElementById('reader-title').innerText = book.title;
            contentEl.innerHTML = book.content;
            this.enhanceReaderFormatting(contentEl);

            closeBtn.innerText = this.returnToBag ? '⬅️ Kembali ke Tas' : '⬅️ Kembali ke Daftar Buku';

            if (!playerState.inventory.books.includes(book.id)) {
                playerState.inventory.books.push(book.id);
                saveGame();
            }
        },

        closeReader() {
            AudioEngine.playClick();
            if (this.returnToBag) {
                this.returnToBag = false;
                closeModal('modal-library');
                BagManager.open();
                return;
            }
            document.getElementById('book-reader-view').style.display = 'none';
            document.getElementById('library-intro-text').style.display = 'block';
            document.getElementById('library-tabs').style.display = 'flex';
            document.getElementById('library-book-list').style.display = 'grid';
            this.renderBooks();
        },

        openBookById(bookId, options = {}) {
            const book = getAllBooks().find(b => b.id === bookId);
            if (!book) return;
            this.open(options);
            this.readBook(book);
        }
    };

    // -------------------------------------------------------------
    // 7. PASAR / TOKO (SHOP) CONTROLLER
    // -------------------------------------------------------------
    const ShopManager = {
        open() {
            openModal('modal-shop');
            this.renderShop();
        },

        renderShop() {
            document.getElementById('shop-gold-display').innerText = playerState.gold;
            const listEl = document.getElementById('shop-item-list');
            listEl.innerHTML = '';

            const char = getActiveCharacter();
            const discount = (char.id === 'elena') ? 0.65 : 1.0; // 35% discount for Elena

            // 1. Tool / Consumable items
            window.GAME_DATA.shopItems.forEach(item => {
                const finalCost = Math.round(item.cost * discount);
                const card = document.createElement('div');
                card.className = 'shop-item-card';
                card.innerHTML = `
                    <div style="font-size:32px; background:#202847; padding:10px; border-radius:12px;">${item.icon}</div>
                    <div style="flex:1;">
                        <h4 style="font-size:15px; color:#fff;">${item.name}</h4>
                        <p style="font-size:12px; color:var(--text-muted); margin:4px 0 10px 0;">${item.desc}</p>
                        <button class="shop-buy-btn">
                            Beli: 🪙 ${finalCost} Koin
                        </button>
                    </div>
                `;
                card.querySelector('button').addEventListener('click', () => {
                    this.buyItem(item, finalCost);
                });
                listEl.appendChild(card);
            });

            // 2. Locked Books available for purchase
            window.GAME_DATA.libraryBooks.filter(b => b.locked).forEach(b => {
                const finalCost = Math.round((b.price || 150) * discount);
                const alreadyOwned = playerState.inventory.books.includes(b.id);
                const card = document.createElement('div');
                card.className = 'shop-item-card';
                card.innerHTML = `
                    <div style="font-size:32px; background:#202847; padding:10px; border-radius:12px;">📚</div>
                    <div style="flex:1;">
                        <h4 style="font-size:15px; color:#fff;">${b.title}</h4>
                        <p style="font-size:12px; color:var(--text-muted); margin:4px 0 10px 0;">${b.desc}</p>
                        <button class="shop-buy-btn" ${alreadyOwned ? 'disabled style="background:#555;cursor:default;"' : ''}>
                            ${alreadyOwned ? 'Sudah Dimiliki' : `Beli Buku: 🪙 ${finalCost} Koin`}
                        </button>
                    </div>
                `;
                if (!alreadyOwned) {
                    card.querySelector('button').addEventListener('click', () => {
                        this.buyBook(b, finalCost);
                    });
                }
                listEl.appendChild(card);
            });
        },

        buyItem(item, cost) {
            if (playerState.gold < cost) {
                AudioEngine.playWrong();
                alert('Koin tidak mencukupi!');
                return;
            }
            playerState.gold -= cost;
            AudioEngine.playSuccess();

            if (item.type === 'token') {
                playerState.tokens += 1;
            } else if (!playerState.inventory.tools.includes(item.id)) {
                playerState.inventory.tools.push(item.id);
            }

            saveGame();
            updateHUD();
            this.renderShop();
        },

        buyBook(book, cost) {
            if (playerState.gold < cost) {
                AudioEngine.playWrong();
                alert('Koin tidak mencukupi!');
                return;
            }
            playerState.gold -= cost;
            playerState.inventory.books.push(book.id);
            AudioEngine.playSuccess();
            saveGame();
            updateHUD();
            this.renderShop();
        }
    };

    // -------------------------------------------------------------
    // 8. ALTAR KEMAMPUAN & GACHA SPIN CONTROLLER
    // -------------------------------------------------------------
    const AltarManager = {
        isSpinning: false,

        open() {
            openModal('modal-altar');
            this.renderSlots();
            this.renderOwnedAbilities();
            document.getElementById('spin-token-display').innerText = playerState.tokens;
        },

        renderSlots() {
            const container = document.getElementById('equipped-slots-grid');
            container.innerHTML = '';
            const char = getActiveCharacter();

            // Slot 1: Innate Common
            const slot1 = document.createElement('div');
            slot1.className = 'slot-box innate';
            slot1.innerHTML = `
                <span class="slot-tag">Bawaan 1</span>
                <div class="slot-icon">🌟</div>
                <b>${char.innateAbilities.common.name}</b>
                <span style="font-size:10px;color:var(--text-muted);">(Pasif)</span>
            `;
            container.appendChild(slot1);

            // Slot 2: Innate Special
            const slot2 = document.createElement('div');
            slot2.className = 'slot-box innate';
            slot2.innerHTML = `
                <span class="slot-tag" style="background:#55286f;">Bawaan 2</span>
                <div class="slot-icon">⚡</div>
                <b>${char.innateAbilities.special.name}</b>
                <span style="font-size:10px;color:var(--text-muted);">(Aktif)</span>
            `;
            container.appendChild(slot2);

            // Slots 3, 4, 5: Equipable Abilities (Total 5 slots!)
            for (let i = 0; i < 3; i++) {
                const abId = playerState.equippedSlots[i];
                const ab = window.GAME_DATA.equipableAbilities.find(a => a.id === abId);
                const slotBox = document.createElement('div');
                slotBox.className = `slot-box ${ab ? 'occupied' : ''}`;
                if (ab) {
                    slotBox.innerHTML = `
                        <span class="slot-tag" style="background:#00c853;">Slot Ekstra ${i + 1}</span>
                        <div class="slot-icon">${ab.icon}</div>
                        <b>${ab.name}</b>
                        <button class="hud-btn" style="padding:3px 8px; font-size:11px; margin-top:5px;" data-unequip="${i}">Lepas</button>
                    `;
                    slotBox.querySelector('button').addEventListener('click', () => {
                        this.unequipAbility(i);
                    });
                } else {
                    slotBox.innerHTML = `
                        <span class="slot-tag">Slot Ekstra ${i + 1}</span>
                        <div class="slot-icon" style="color:var(--text-muted);">➕</div>
                        <span style="color:var(--text-muted);">Kosong</span>
                    `;
                }
                container.appendChild(slotBox);
            }
        },

        renderOwnedAbilities() {
            const listEl = document.getElementById('owned-abilities-picker');
            listEl.innerHTML = '';

            playerState.ownedAbilities.forEach(abId => {
                const ab = window.GAME_DATA.equipableAbilities.find(a => a.id === abId);
                if (!ab) return;
                const isEquipped = playerState.equippedSlots.includes(abId);

                const item = document.createElement('div');
                item.className = 'ability-badge-card';
                item.innerHTML = `
                    <div class="ability-badge-header">
                        <span class="ability-badge-name">${ab.icon} ${ab.name}</span>
                        <span class="ability-type-tag">${ab.rarity}</span>
                    </div>
                    <div class="ability-badge-desc">${ab.desc}</div>
                    <button class="hud-btn" style="margin-top:8px; padding:4px 10px; font-size:12px;" ${isEquipped ? 'disabled style="opacity:0.4"' : ''}>
                        ${isEquipped ? 'Sudah Terpasang' : 'Pasang ke Slot'}
                    </button>
                `;
                if (!isEquipped) {
                    item.querySelector('button').addEventListener('click', () => {
                        this.equipAbility(abId);
                    });
                }
                listEl.appendChild(item);
            });
        },

        equipAbility(abId) {
            const emptyIdx = playerState.equippedSlots.findIndex(s => s === null);
            if (emptyIdx === -1) {
                alert('Semua slot penuh! Lepaskan satu ability terlebih dahulu.');
                return;
            }
            playerState.equippedSlots[emptyIdx] = abId;
            AudioEngine.playSuccess();
            saveGame();
            this.renderSlots();
            this.renderOwnedAbilities();
        },

        unequipAbility(idx) {
            playerState.equippedSlots[idx] = null;
            AudioEngine.playClick();
            saveGame();
            this.renderSlots();
            this.renderOwnedAbilities();
        },

        // Gacha Spin: 1x (1 Token) vs 10x (5 Tokens - Sesuai ide User!)
        spin(times, cost) {
            if (this.isSpinning) return;

            if (playerState.tokens < cost) {
                AudioEngine.playWrong();
                alert(`Token tidak mencukupi! Kamu butuh ${cost} token.`);
                return;
            }

            this.isSpinning = true;
            playerState.tokens -= cost;
            AudioEngine.playSpin();
            document.getElementById('spin-token-display').innerText = playerState.tokens;
            updateHUD();

            const orb = document.getElementById('spin-orb');
            orb.style.transform = 'scale(1.3) rotate(360deg)';
            setTimeout(() => { orb.style.transform = ''; }, 600);

            const rolls = [];
            const allAbilities = window.GAME_DATA.equipableAbilities;

            for (let i = 0; i < times; i++) {
                const roll = Math.random();
                let picked;
                if (roll < 0.06) {
                    picked = allAbilities.filter(a => a.rarity === 'Legendary')[0] || allAbilities[0];
                } else if (roll < 0.26) {
                    const epics = allAbilities.filter(a => a.rarity === 'Epic');
                    picked = epics[Math.floor(Math.random() * epics.length)];
                } else if (roll < 0.60) {
                    const rares = allAbilities.filter(a => a.rarity === 'Rare');
                    picked = rares[Math.floor(Math.random() * rares.length)];
                } else {
                    const commons = allAbilities.filter(a => a.rarity === 'Common');
                    picked = commons[Math.floor(Math.random() * commons.length)];
                }

                if (!playerState.ownedAbilities.includes(picked.id)) {
                    playerState.ownedAbilities.push(picked.id);
                    rolls.push({ ability: picked, isNew: true, refundGold: 0 });
                } else {
                    playerState.gold += 50;
                    rolls.push({ ability: picked, isNew: false, refundGold: 50 });
                }
            }

            saveGame();
            updateHUD();
            this.renderOwnedAbilities();

            const newCount = rolls.filter(r => r.isNew).length;
            const totalRefund = rolls.reduce((sum, r) => sum + r.refundGold, 0);

            const resultBox = document.getElementById('spin-result-box');
            resultBox.innerHTML = `
                <div style="background:#101424; padding:10px 14px; border-radius:10px; border:1px solid #303c62; font-size:13px;">
                    Terakhir: <b>${times}x Spin</b> &mdash; <span style="color:var(--accent-green);">${newCount} Baru</span>, <span style="color:var(--accent-gold);">+${totalRefund} Koin</span>
                </div>
            `;

            setTimeout(() => {
                this.isSpinning = false;
                this.showGachaResultModal(rolls, times);
            }, 280);
        },

        showGachaResultModal(rolls, times) {
            const titleEl = document.getElementById('gacha-result-title');
            const summaryEl = document.getElementById('gacha-result-summary');
            const gridEl = document.getElementById('gacha-result-grid');

            titleEl.innerHTML = `<span>✨</span> Hasil ${times}x Spin Gacha Kristal`;

            const newCount = rolls.filter(r => r.isNew).length;
            const totalRefund = rolls.reduce((sum, r) => sum + r.refundGold, 0);
            const hasHighRarity = rolls.some(r => r.ability.rarity === 'Epic' || r.ability.rarity === 'Legendary');

            let summaryHtml = `<span class="gacha-summary-pill">🎯 Total Tarikan: <b>${times}</b></span>`;
            summaryHtml += `<span class="gacha-summary-pill highlight-new">✨ Ability Baru: <b>${newCount}</b></span>`;
            if (totalRefund > 0) {
                summaryHtml += `<span class="gacha-summary-pill highlight-gold">🪙 Refund Duplikat: <b>+${totalRefund} Koin</b></span>`;
            }
            summaryEl.innerHTML = summaryHtml;

            gridEl.innerHTML = '';
            gridEl.classList.toggle('single-pull', rolls.length === 1);

            rolls.forEach((entry, idx) => {
                const ab = entry.ability;
                const rarityKey = (ab.rarity || 'Common').toLowerCase();
                const card = document.createElement('div');
                card.className = `gacha-card rarity-${rarityKey}`;
                card.style.animationDelay = `${idx * 45}ms`;
                card.title = ab.desc;

                const descHtml = rolls.length === 1 ? `<div class="gacha-card-desc">${ab.desc}</div>` : '';
                const statusClass = entry.isNew ? 'gacha-status-new' : 'gacha-status-dup';
                const statusText = entry.isNew ? '✨ BARU!' : `🪙 Duplikat (+${entry.refundGold} Koin)`;

                card.innerHTML = `
                    <div class="gacha-card-icon">${ab.icon}</div>
                    <span class="gacha-rarity-badge rarity-${rarityKey}">${ab.rarity}</span>
                    <div class="gacha-card-name">${ab.name}</div>
                    ${descHtml}
                    <span class="gacha-status-badge ${statusClass}">${statusText}</span>
                `;
                gridEl.appendChild(card);
            });

            if (newCount > 0 || hasHighRarity) {
                AudioEngine.playSuccess();
            }
            openModal('modal-gacha-result');
        }
    };

    // -------------------------------------------------------------
    // 9. TAS / INVENTORY CONTROLLER
    // -------------------------------------------------------------
    const BagManager = {
        open() {
            openModal('modal-bag');
            this.renderBooks();
            this.renderTools();
            this.renderAbilities();
        },

        renderBooks() {
            const listEl = document.getElementById('bag-books-list');
            listEl.innerHTML = '';
            ensureFreePhysicsBooksInBag();
            const allBooks = getAllBooks();

            playerState.inventory.books.forEach(bId => {
                const book = allBooks.find(b => b.id === bId);
                if (!book) return;
                const isPhysics = book.track === 'physics';
                const card = document.createElement('div');
                card.className = `bag-card ${isPhysics ? 'physics-book' : ''}`.trim();
                card.innerHTML = `
                    <div style="font-size:26px;">${isPhysics ? '⚛️' : '📖'}</div>
                    <b style="font-size:14px; color:#fff;">${escapeHtml(book.title)}</b>
                    <small style="color:var(--accent-cyan); font-size:11px;">${escapeHtml(book.category)}</small>
                    <small style="color:var(--text-muted); font-size:11px;">Klik untuk baca materi</small>
                `;
                card.addEventListener('click', () => {
                    closeModal('modal-bag');
                    LibraryManager.open({ fromBag: true });
                    LibraryManager.readBook(book);
                });
                listEl.appendChild(card);
            });
        },

        renderTools() {
            const listEl = document.getElementById('bag-tools-list');
            listEl.innerHTML = '';

            playerState.inventory.tools.forEach(tId => {
                const item = window.GAME_DATA.shopItems.find(t => t.id === tId);
                if (!item) return;
                const card = document.createElement('div');
                card.className = 'bag-card';
                card.innerHTML = `
                    <div style="font-size:26px;">${item.icon}</div>
                    <b style="font-size:14px; color:#fff;">${item.name}</b>
                    <small style="color:var(--text-muted); font-size:11px;">${item.desc}</small>
                `;
                listEl.appendChild(card);
            });
        },

        renderAbilities() {
            const listEl = document.getElementById('bag-abilities-list');
            listEl.innerHTML = '';
            playerState.ownedAbilities.forEach(abId => {
                const ab = window.GAME_DATA.equipableAbilities.find(a => a.id === abId);
                if (!ab) return;
                const card = document.createElement('div');
                card.className = 'bag-card';
                card.innerHTML = `
                    <div style="font-size:26px;">${ab.icon}</div>
                    <b style="font-size:14px; color:#fff;">${ab.name}</b>
                    <small style="color:var(--accent-cyan); font-size:11px;">${ab.rarity}</small>
                `;
                listEl.appendChild(card);
            });
        }
    };

    // Mini Calculator Engine
    let calcVal = '0';
    function initCalc() {
        const screen = document.getElementById('calc-screen');
        document.querySelectorAll('.calc-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                AudioEngine.playClick();
                const key = btn.dataset.c;
                if (key === 'C') {
                    calcVal = '0';
                } else if (key === '=') {
                    try {
                        calcVal = String(Function('"use strict";return (' + calcVal + ')')());
                    } catch (e) {
                        calcVal = 'ERR';
                    }
                } else {
                    if (calcVal === '0' || calcVal === 'ERR') calcVal = key;
                    else calcVal += key;
                }
                screen.value = calcVal;
            });
        });
    }

    // -------------------------------------------------------------
    // 10. STAGE PUZZLE / GUESSING ARENA CONTROLLER
    // -------------------------------------------------------------
    const StageManager = {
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
                            LibraryManager.openBookById(st.relatedBookId);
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
            this.deepLeft = 1;

            this.setupPuzzleData(stage);

            showScreen('screen-stage');
            this.renderArenaHUD();
            this.startTimer();

            inputEl.value = '';
            inputEl.focus();
            document.getElementById('stage-history-log').innerText = 'Riwayat: Belum ada tebakan.';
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
                qEl.innerText = `Pecahkan nilai X: "${a}x + ${b} = ${c}". Berapakah nilai x?`;
            } else if (stage.mode === 'pattern') {
                guardianEl.innerText = '🦊';
                const fib = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
                const startIdx = Math.floor(Math.random() * 4);
                const seq = fib.slice(startIdx, startIdx + 4);
                this.targetNumber = fib[startIdx + 4];
                this.minPossible = 1;
                this.maxPossible = 100;
                qEl.innerText = `Lengkapi barisan angka deret ini: "${seq.join(', ')}, ?"`;
            } else if (stage.mode === 'calculus') {
                guardianEl.innerText = '🐉';
                const a = Math.floor(Math.random() * 3) + 2;
                const n = Math.floor(Math.random() * 5) + 2;
                this.targetNumber = 2 * a * n;
                this.minPossible = 1;
                this.maxPossible = 100;
                qEl.innerText = `Jika f(x) = ${a}x², hitung nilai turunan f'(${n})! (Gunakan trik rumus di Perpustakaan)`;
            }

            if (char.id === 'alya') {
                const isEven = this.targetNumber % 2 === 0;
                const div5 = this.targetNumber % 5 === 0;
                hintFeed.innerText = `🌸 Formula Sight (Alya): Target adalah angka ${isEven ? 'GENAP' : 'GANJIL'}${div5 ? ' dan kelipatan 5!' : '.'}`;
            } else {
                hintFeed.innerText = '💡 Masukkan angka tebakan pertamamu di bawah!';
            }
        },

        renderArenaHUD() {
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

            if (!mistakeNullified) {
                this.guessesLeft--;
            }

            let clue = '';
            if (val < this.targetNumber) {
                clue = `Angka ${val} TERLALU KECIL! ⬆️`;
                this.minPossible = Math.max(this.minPossible, val + 1);
            } else {
                clue = `Angka ${val} TERLALU BESAR! ⬇️`;
                this.maxPossible = Math.min(this.maxPossible, val - 1);
            }

            hintFeed.innerText = `${clue} (Rentang saat ini: ${this.minPossible} - ${this.maxPossible})`;
            logEl.innerText = `Tebakan: ${val} -> ${clue}`;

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

    // -------------------------------------------------------------
    // 10B. PROLOG VISUAL NOVEL BERANIMASI (5 KARAKTER)
    // -------------------------------------------------------------
    const PROLOGUE_MOODS = ['idle', 'thinking', 'happy', 'surprised', 'determined'];

    const PrologueManager = {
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
            const script = scripts[char.id] || scripts.alya;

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
                locText.innerText = 'Labirin Numerik • Ujian Lapangan';
                locBadge.classList.add('labyrinth-loc');
            } else {
                locIcon.innerText = '🏫';
                locText.innerText = `${this.currentScript.classroom} • Pagi`;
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
                speakerTag.innerText = line.speaker || 'Kepala Sekolah Akademi Numeria';
                if (dialogueBox) dialogueBox.style.borderColor = 'rgba(255, 209, 82, 0.72)';
            } else if (line.speakerType === 'narrator') {
                intercomBox.style.display = 'none';
                intercomBox.classList.remove('intercom-active');
                charFrame.classList.remove('is-listening');
                speakerTag.classList.add('speaker-narrator');
                speakerTag.innerText = line.speaker || 'Narasi';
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

            document.getElementById('prologue-progress').innerText =
                `${this.lineIndex + 1} / ${total} • Fase ${line.phase}`;

            const isLast = this.lineIndex >= total - 1;
            document.getElementById('prologue-next-hint').innerText = isLast
                ? 'Klik layar atau tekan [SPASI] untuk masuk ke Dunia Numeria ▶'
                : 'Klik layar atau tekan [SPASI] untuk lanjut ▼';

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

    // -------------------------------------------------------------
    // 11. BIND EVENT LISTENERS & BOOTSTRAP
    // -------------------------------------------------------------
    function bindEvents() {
        // Lobby
        document.getElementById('btn-lobby-start').addEventListener('click', () => {
            AudioEngine.playClick();
            PrologueManager.start(playerState.characterId);
        });

        // Prolog Visual Novel Controls
        document.getElementById('prologue-overlay').addEventListener('click', () => {
            PrologueManager.handleAdvance();
        });

        document.getElementById('btn-skip-prologue').addEventListener('click', (e) => {
            e.stopPropagation();
            PrologueManager.skip();
        });

        window.addEventListener('keydown', (e) => {
            if (!PrologueManager.isActive) return;
            if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                e.stopImmediatePropagation();
                PrologueManager.handleAdvance();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopImmediatePropagation();
                PrologueManager.skip();
            }
        }, true);

        document.getElementById('btn-lobby-roster').addEventListener('click', () => {
            AudioEngine.playClick();
            previewCharId = playerState.characterId || 'alya';
            initRosterScreen();
            showScreen('screen-roster');
        });

        document.getElementById('btn-lobby-settings').addEventListener('click', () => openModal('modal-settings'));
        document.getElementById('btn-lobby-credits').addEventListener('click', () => openModal('modal-credits'));

        // Roster
        document.getElementById('btn-roster-back').addEventListener('click', () => {
            AudioEngine.playClick();
            showScreen('screen-lobby');
        });

        const previewFlipBtn = document.getElementById('btn-preview-flip');
        if (previewFlipBtn) {
            previewFlipBtn.addEventListener('click', () => {
                AudioEngine.playClick();
                RosterPreview.toggleFacing();
            });
        }

        document.querySelectorAll('#color-picker-list .color-dot').forEach(dot => {
            dot.addEventListener('click', () => {
                AudioEngine.playClick();
                document.querySelectorAll('#color-picker-list .color-dot').forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                playerState.characterColor = dot.dataset.color;
            });
        });

        document.getElementById('btn-select-character').addEventListener('click', () => {
            AudioEngine.playSuccess();
            playerState.characterId = previewCharId;
            saveGame();
            updateHUD();
            showScreen('screen-lobby');
        });

        // Overworld HUD
        document.getElementById('btn-world-lobby').addEventListener('click', () => {
            AudioEngine.playClick();
            showScreen('screen-lobby');
        });
        document.getElementById('btn-open-bag').addEventListener('click', () => BagManager.open());
        document.getElementById('btn-open-altar').addEventListener('click', () => AltarManager.open());

        // Modals close buttons
        document.querySelectorAll('[data-close]').forEach(btn => {
            btn.addEventListener('click', () => closeModal(btn.dataset.close));
        });

        // Altar Tabs
        document.querySelectorAll('[data-altar-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                AudioEngine.playClick();
                document.querySelectorAll('[data-altar-tab]').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const target = tab.dataset.altarTab;
                document.getElementById('altar-tab-slots').style.display = target === 'slots' ? 'block' : 'none';
                document.getElementById('altar-tab-spin').style.display = target === 'spin' ? 'block' : 'none';
            });
        });

        // Spin Buttons
        document.getElementById('btn-spin-1x').addEventListener('click', () => AltarManager.spin(1, 1));
        document.getElementById('btn-spin-10x').addEventListener('click', () => AltarManager.spin(10, 5));

        // Bag Tabs
        document.querySelectorAll('[data-bag-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                AudioEngine.playClick();
                document.querySelectorAll('[data-bag-tab]').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const target = tab.dataset.bagTab;
                document.getElementById('bag-tab-books').style.display = target === 'books' ? 'block' : 'none';
                document.getElementById('bag-tab-tools').style.display = target === 'tools' ? 'block' : 'none';
                document.getElementById('bag-tab-abilities').style.display = target === 'abilities' ? 'block' : 'none';
            });
        });

        // Stage Track Tabs & Mode Analisis (Tanpa Timer)
        document.querySelectorAll('[data-stage-track]').forEach(tab => {
            tab.addEventListener('click', () => {
                AudioEngine.playClick();
                StageManager.setTrack(tab.dataset.stageTrack);
            });
        });

        const noTimerToggle = document.getElementById('toggle-physics-notimer');
        if (noTimerToggle) {
            noTimerToggle.addEventListener('change', (e) => {
                AudioEngine.playClick();
                playerState.physicsNoTimer = Boolean(e.target.checked);
                saveGame();
                StageManager.updatePhysicsModeBar();
                StageManager.renderStageSelector();
            });
        }

        // Library Category Tabs & Close Reader
        document.querySelectorAll('[data-lib-cat]').forEach(tab => {
            tab.addEventListener('click', () => {
                AudioEngine.playClick();
                LibraryManager.setCategory(tab.dataset.libCat);
            });
        });

        document.getElementById('btn-close-reader').addEventListener('click', () => {
            LibraryManager.closeReader();
        });

        // Stage Input & Abilities
        document.getElementById('btn-submit-guess').addEventListener('click', () => StageManager.submitGuess());
        document.getElementById('stage-guess-input').addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') StageManager.submitGuess();
        });

        document.getElementById('btn-physics-next').addEventListener('click', () => StageManager.nextPhysicsQuestion());

        const stagePhysicsBookBtn = document.getElementById('btn-stage-physics-book');
        if (stagePhysicsBookBtn) {
            stagePhysicsBookBtn.addEventListener('click', () => {
                if (StageManager.isPhysicsMode && StageManager.currentStage && StageManager.currentStage.relatedBookId) {
                    AudioEngine.playClick();
                    LibraryManager.openBookById(StageManager.currentStage.relatedBookId);
                }
            });
        }

        document.getElementById('btn-ability-hint').addEventListener('click', () => StageManager.useHint());
        document.getElementById('btn-ability-deep').addEventListener('click', () => StageManager.useDeepAnalysis());
        document.getElementById('btn-ability-timestop').addEventListener('click', () => StageManager.useTimeStop());
        document.getElementById('btn-toggle-stage-calc').addEventListener('click', () => {
            BagManager.open();
            const toolsTab = document.querySelector('[data-bag-tab="tools"]');
            if (toolsTab) toolsTab.click();
        });

        document.getElementById('btn-forfeit-stage').addEventListener('click', () => {
            if (confirm('Kembali ke kota Numeria?')) {
                StageManager.cleanupStage();
                showScreen('screen-overworld');
            }
        });

        document.getElementById('btn-result-continue').addEventListener('click', () => {
            closeModal('modal-stage-result');
            showScreen('screen-overworld');
        });

        // Settings
        document.getElementById('setting-sfx').addEventListener('change', (e) => {
            AudioEngine.enabled = e.target.checked;
        });

        document.getElementById('btn-reset-save').addEventListener('click', () => {
            if (confirm('Reset ulang data game? Progres koin, token, buku, dan stage akan kembali ke awal.')) {
                localStorage.removeItem('numeria_save_p09');
                playerState = createDefaultState();
                updateHUD();
                closeModal('modal-settings');
                alert('Data berhasil di-reset!');
            }
        });

        initCalc();
    }

    // -------------------------------------------------------------
    // 12. INITIALIZATION
    // -------------------------------------------------------------
    window.addEventListener('DOMContentLoaded', () => {
        loadSave();
        Overworld.init();
        bindEvents();
        updateHUD();
        console.log('Numeria Chronicles Patch 0.9 Beta Ready!');
    });

})();
