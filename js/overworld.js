// ===================================================
// NUMERIA CHRONICLES - OVERWORLD CORE & ROSTER PREVIEW
// Modularized in Patch 1.2A (uses ow_sprites.js, ow_map.js, ow_dialogue.js)
// ===================================================
(function() {
    'use strict';
    const Numeria = window.Numeria;
    const {
        AudioEngine, playerState, createDefaultState, loadSave, saveGame,
        getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml,
        ensureFreePhysicsBooksInBag, showScreen, openModal, closeModal,
        getActiveCharacter, renderCharacterPortrait, updateHUD, isPrime,
        SPRITE_SIGNATURE_CAPTIONS, NPC_SPOTS, EXTRA_TOWN_NPCS, NpcDialogue
    } = Numeria;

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
        lastFrameTime: 0,

        start() {
            Numeria.Overworld.buildPixelAssets();
            if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
            this.running = true;
            this.trailParticles = [];
            this.lastFrameTime = performance.now();
            this.updateFlipButtonLabel();
            const loop = (now) => {
                if (!this.running) return;
                const dtMs = Math.min(50, Math.max(4, now - (this.lastFrameTime || now)));
                this.lastFrameTime = now;
                const dtScale = dtMs / 16.6667;
                this.render(dtScale);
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

        render(dtScale = 1) {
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

            // Alternate smoothly between walk cycle (~3s) and idle breathing (~1.8s), framerate-independent
            this.modeTimer = (this.modeTimer + dtScale) % 290;
            const isMoving = this.modeTimer < 180;
            if (isMoving) {
                this.walkTimer += 0.14 * dtScale;
            } else {
                this.walkTimer = 0;
                this.idleTimer += 0.06 * dtScale;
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
        minimapRect: { x: 0, y: 0, w: 190, h: 133 },
        lastFrameTime: 0,

        player: {
            x: 1000,
            y: 770,
            targetX: 1000,
            targetY: 770,
            speed: 3.65,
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

        updateCamera(immediate = false, dtScale = 1) {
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
                const lerp = 1 - Math.pow(1 - 0.14, Math.max(0.25, Math.min(2.5, dtScale)));
                this.camera.x += (targetX - this.camera.x) * lerp;
                this.camera.y += (targetY - this.camera.y) * lerp;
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

            window.addEventListener('blur', () => {
                this.keys = {};
                document.querySelectorAll('.dpad-btn.pressed').forEach(b => b.classList.remove('pressed'));
            });

            // Kontrol Sentuh HP: D-Pad 4 Arah + Tombol Interaksi Besar
            document.querySelectorAll('.dpad-btn[data-dpad]').forEach(btn => {
                const dirKey = btn.dataset.dpad;
                const press = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.keys[dirKey] = true;
                    btn.classList.add('pressed');
                    if (btn.setPointerCapture && e.pointerId !== undefined) {
                        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
                    }
                };
                const release = (e) => {
                    if (e) e.stopPropagation();
                    this.keys[dirKey] = false;
                    btn.classList.remove('pressed');
                };
                btn.addEventListener('pointerdown', press);
                btn.addEventListener('pointerup', release);
                btn.addEventListener('pointercancel', release);
                btn.addEventListener('lostpointercapture', release);
            });

            const touchInteractBtn = document.getElementById('btn-touch-interact');
            if (touchInteractBtn) {
                let lastTouchTrigger = 0;
                const fireInteract = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const now = Date.now();
                    if (now - lastTouchTrigger < 250) return;
                    lastTouchTrigger = now;
                    this.triggerActiveInteraction();
                };
                touchInteractBtn.addEventListener('pointerdown', fireInteract);
                touchInteractBtn.addEventListener('click', fireInteract);
            }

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
            this.render();
            this.lastFrameTime = performance.now();
            const loop = (now) => {
                if (!this.running) return;
                const dtMs = Math.min(50, Math.max(4, now - (this.lastFrameTime || now)));
                this.lastFrameTime = now;
                const dtScale = dtMs / 16.6667;
                this.update(dtScale);
                this.render();
                this.animFrameId = requestAnimationFrame(loop);
            };
            this.animFrameId = requestAnimationFrame(loop);
        },

        stop() {
            this.running = false;
            if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
        },

        update(dtScale = 1) {
            const safeDt = Math.max(0.25, Math.min(2.5, Number(dtScale) || 1));
            const hasOpenModal = document.querySelector('.modal-overlay.active') !== null;
            const char = getActiveCharacter();
            const spdStat = Number(char?.stats?.kecepatan || 70);
            const speedMultiplier = Math.max(0.95, Math.min(1.08, 1 + ((spdStat - 70) / 100) * 0.2));
            const windStride = char.id === 'daisuke' ? 1.32 : 1; // Passive Wind Stride: +32% lincah namun tetap presisi
            const currentSpeed = this.player.speed * speedMultiplier * windStride * safeDt;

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
                if (dist > 3) {
                    const step = Math.min(currentSpeed, dist);
                    dx = (toX / dist) * step;
                    dy = (toY / dist) * step;
                    const res = this.movePlayerWithCollision(dx, dy);
                    if (Math.hypot(res.movedX, res.movedY) < 0.2) {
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

            // Facing 4-direction & walk/idle animation frames (framerate-independent)
            if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
                if (Math.abs(dx) >= Math.abs(dy)) {
                    this.player.facing = dx < 0 ? 'left' : 'right';
                } else {
                    this.player.facing = dy < 0 ? 'up' : 'down';
                }
            }

            if (this.player.isMoving) {
                this.player.walkTimer += 0.16 * speedMultiplier * (windStride > 1 ? 1.15 : 1) * safeDt;
                this.player.walkFrame = Math.floor(this.player.walkTimer) % 4;
                this.player.bob += 0.22 * safeDt;
            } else {
                this.player.walkFrame = 0;
                this.player.walkTimer = 0;
                this.player.idleTimer += 0.06 * safeDt;
            }

            // World boundary constraints (2000x1400)
            this.player.x = Math.max(64, Math.min(this.worldWidth - 64, this.player.x));
            this.player.y = Math.max(80, Math.min(this.worldHeight - 80, this.player.y));

            // Smooth follow camera clamped to world bounds
            this.updateCamera(false, safeDt);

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
                p.y -= p.speedY * safeDt;
                p.x += p.speedX * safeDt;
                if (p.y < 0) {
                    p.y = this.worldHeight;
                    p.x = Math.random() * this.worldWidth;
                }
                if (p.x < 0) p.x = this.worldWidth;
                if (p.x > this.worldWidth) p.x = 0;
            });

            if (this.targetMarker) {
                this.targetMarker.alpha -= 0.025 * safeDt;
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

            const setTextIfChanged = (el, next) => {
                if (el && el.innerText !== next) el.innerText = next;
            };
            const tooltipEl = document.getElementById('interact-tooltip');
            const tooltipText = document.getElementById('interact-tooltip-text');
            const districtHudLabel = document.getElementById('hud-district-label');
            const touchInteractBtn = document.getElementById('btn-touch-interact');
            const touchInteractIcon = document.getElementById('touch-interact-icon');
            const touchInteractLabel = document.getElementById('touch-interact-label');

            if (bestTarget && bestTarget.type === 'district') {
                const dName = Numeria.t(`dist.${bestTarget.ref.id}.name`);
                if (tooltipEl.style.display !== 'flex') tooltipEl.style.display = 'flex';
                setTextIfChanged(tooltipText, Numeria.t('ow.enterDistrict', { name: dName }));
                setTextIfChanged(districtHudLabel, Numeria.t('ow.nearDistrict', { name: dName }));
                if (touchInteractBtn) touchInteractBtn.classList.add('is-ready');
                setTextIfChanged(touchInteractIcon, bestTarget.ref.icon || '🏛️');
                setTextIfChanged(touchInteractLabel, Numeria.t('touch.enter'));
            } else if (bestTarget && bestTarget.type === 'npc') {
                const npcFirst = bestTarget.ref.char.name.split(' ')[0];
                const areaLoc = Numeria.t(`npc.area.${bestTarget.ref.char.id}`);
                const areaTxt = areaLoc !== `npc.area.${bestTarget.ref.char.id}` ? areaLoc : bestTarget.ref.area;
                if (tooltipEl.style.display !== 'flex') tooltipEl.style.display = 'flex';
                setTextIfChanged(tooltipText, Numeria.t('ow.talkNpc', { name: npcFirst }));
                setTextIfChanged(districtHudLabel, `💬 ${areaTxt}`);
                if (touchInteractBtn) touchInteractBtn.classList.add('is-ready');
                setTextIfChanged(touchInteractIcon, '💬');
                setTextIfChanged(touchInteractLabel, Numeria.t('touch.talk'));
            } else if (bestTarget && bestTarget.type === 'board') {
                if (tooltipEl.style.display !== 'flex') tooltipEl.style.display = 'flex';
                setTextIfChanged(tooltipText, Numeria.t('ow.openBoard'));
                setTextIfChanged(districtHudLabel, Numeria.t('ow.boardArea'));
                if (touchInteractBtn) touchInteractBtn.classList.add('is-ready');
                setTextIfChanged(touchInteractIcon, '📜');
                setTextIfChanged(touchInteractLabel, Numeria.t('touch.open'));
            } else {
                if (tooltipEl.style.display !== 'none') tooltipEl.style.display = 'none';
                if (touchInteractBtn) touchInteractBtn.classList.remove('is-ready');
                setTextIfChanged(touchInteractIcon, '✨');
                setTextIfChanged(touchInteractLabel, Numeria.t('touch.action'));
                const px = this.player.x;
                const py = this.player.y;
                if (Math.hypot(px - this.plazaCenter.x, py - this.plazaCenter.y) < 210) {
                    setTextIfChanged(districtHudLabel, Numeria.t('ow.areaPlaza'));
                } else if (px < 850 && py < 560) {
                    setTextIfChanged(districtHudLabel, Numeria.t('ow.areaPond'));
                } else if (px > 1150 && py < 560) {
                    setTextIfChanged(districtHudLabel, Numeria.t('ow.areaStudy'));
                } else if (px < 850 && py > 840) {
                    setTextIfChanged(districtHudLabel, Numeria.t('ow.areaFlower'));
                } else if (px > 1150 && py > 840) {
                    setTextIfChanged(districtHudLabel, Numeria.t('ow.areaCrystal'));
                } else {
                    setTextIfChanged(districtHudLabel, Numeria.t('ow.areaRoad'));
                }
            }
        },

        render(dtScale = 1) {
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

    // Gabungkan mixin modul sprite & peta ke objek Overworld tunggal
    Object.assign(Overworld, Numeria.OverworldSpriteMixin || {}, Numeria.OverworldMapMixin || {});

    Numeria.initRosterScreen = initRosterScreen;
    Numeria.renderCharDetail = renderCharDetail;
    Numeria.renderAccessoryPicker = renderAccessoryPicker;
})();
