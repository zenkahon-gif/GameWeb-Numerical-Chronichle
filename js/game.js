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
        }
    };

    // -------------------------------------------------------------
    // 2. PLAYER STATE & STORAGE
    // -------------------------------------------------------------
    const defaultState = {
        characterId: 'alya',
        characterColor: '#4fc3f7',
        gold: 250,
        tokens: 5,
        maxUnlockedStage: 1,
        // 3 slot ekstra yang bisa dipasang (2 slot awal adalah innate karakter)
        equippedSlots: ['extra_hint_1', null, null],
        ownedAbilities: ['extra_hint_1'],
        inventory: {
            books: ['book_math_basics', 'book_algebra_mystery'],
            tools: ['item_calculator']
        }
    };

    let playerState = Object.assign({}, defaultState);

    function loadSave() {
        try {
            const raw = localStorage.getItem('numeria_save_p09');
            if (raw) {
                const parsed = JSON.parse(raw);
                playerState = Object.assign({}, defaultState, parsed);
            }
        } catch (e) {
            console.warn('Gagal memuat save, menggunakan default:', e);
        }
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

    function updateHUD() {
        const char = getActiveCharacter();
        document.getElementById('hud-name').innerText = char.name.split(' ')[0];
        document.getElementById('hud-avatar').innerText = char.avatar;
        document.getElementById('hud-avatar').style.borderColor = playerState.characterColor;
        document.getElementById('hud-gold').innerText = playerState.gold;
        document.getElementById('hud-tokens').innerText = playerState.tokens;
        document.getElementById('hud-stage-tracker').innerText = `Stage ${playerState.maxUnlockedStage}`;

        // Update Lobby Avatar
        document.getElementById('lobby-hero-avatar').innerText = char.avatar;
        document.getElementById('lobby-hero-avatar').style.borderColor = playerState.characterColor;
        document.getElementById('lobby-hero-name').innerText = char.name;
    }

    // -------------------------------------------------------------
    // 4. CHARACTER SELECTION & ROSTER CONTROLLER
    // -------------------------------------------------------------
    let previewCharId = 'alya';

    function initRosterScreen() {
        const listEl = document.getElementById('roster-char-list');
        listEl.innerHTML = '';

        window.GAME_DATA.characters.forEach(c => {
            const item = document.createElement('div');
            item.className = `char-card-item ${c.id === previewCharId ? 'selected' : ''}`;
            item.dataset.id = c.id;
            item.innerHTML = `
                <div class="char-card-avatar" style="border-color:${c.color}">${c.avatar}</div>
                <div class="char-card-info">
                    <h4>${c.name}</h4>
                    <p>${c.role}</p>
                </div>
            `;
            item.addEventListener('click', () => {
                AudioEngine.playClick();
                previewCharId = c.id;
                document.querySelectorAll('.char-card-item').forEach(el => el.classList.remove('selected'));
                item.classList.add('selected');
                renderCharDetail(c);
            });
            listEl.appendChild(item);
        });

        const activeChar = window.GAME_DATA.characters.find(c => c.id === previewCharId) || window.GAME_DATA.characters[0];
        renderCharDetail(activeChar);

        // Color Picker Listeners
        document.querySelectorAll('#color-picker-list .color-dot').forEach(dot => {
            dot.addEventListener('click', () => {
                AudioEngine.playClick();
                document.querySelectorAll('#color-picker-list .color-dot').forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                playerState.characterColor = dot.dataset.color;
                document.getElementById('detail-avatar').style.borderColor = playerState.characterColor;
            });
        });
    }

    function renderCharDetail(char) {
        document.getElementById('detail-avatar').innerText = char.avatar;
        document.getElementById('detail-avatar').style.borderColor = playerState.characterColor || char.color;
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
    // 5. MINI OPEN-WORLD 2D ENGINE (HIGH QUALITY 60 FPS CANVAS)
    // -------------------------------------------------------------
    const Overworld = {
        canvas: null,
        ctx: null,
        running: false,
        animFrameId: null,

        player: {
            x: 550,
            y: 400,
            targetX: 550,
            targetY: 400,
            speed: 4.5,
            bob: 0
        },

        targetMarker: null, // click target visual effect
        particles: [],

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

        init() {
            this.canvas = document.getElementById('world-canvas');
            this.ctx = this.canvas.getContext('2d');

            window.addEventListener('resize', () => this.resize());

            // Floating particles in the air
            this.particles = [];
            for (let i = 0; i < 35; i++) {
                this.particles.push({
                    x: Math.random() * 1100,
                    y: Math.random() * 800,
                    radius: Math.random() * 2 + 1,
                    speedY: Math.random() * 0.4 + 0.2,
                    alpha: Math.random() * 0.5 + 0.2
                });
            }

            // Keyboard listeners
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

            // Click to walk
            this.canvas.addEventListener('click', (e) => {
                const rect = this.canvas.getBoundingClientRect();
                const scaleX = this.canvas.width / rect.width;
                const scaleY = this.canvas.height / rect.height;
                const clickX = (e.clientX - rect.left) * scaleX;
                const clickY = (e.clientY - rect.top) * scaleY;

                this.player.targetX = clickX;
                this.player.targetY = clickY;
                this.targetMarker = { x: clickX, y: clickY, radius: 24, alpha: 1 };

                // Check if directly clicked on a district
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
                this.canvas.width = container.clientWidth || 1100;
                this.canvas.height = container.clientHeight || 750;
            }
        },

        start() {
            this.running = true;
            this.resize();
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
            // Stat speed bonus
            const speedMultiplier = 1 + (char.stats.kecepatan / 100) * 0.45;
            const currentSpeed = this.player.speed * speedMultiplier;

            let moveX = 0;
            let moveY = 0;

            if (this.keys['w'] || this.keys['arrowup']) moveY -= 1;
            if (this.keys['s'] || this.keys['arrowdown']) moveY += 1;
            if (this.keys['a'] || this.keys['arrowleft']) moveX -= 1;
            if (this.keys['d'] || this.keys['arrowright']) moveX += 1;

            if (moveX !== 0 || moveY !== 0) {
                const len = Math.hypot(moveX, moveY);
                this.player.x += (moveX / len) * currentSpeed;
                this.player.y += (moveY / len) * currentSpeed;
                this.player.targetX = this.player.x;
                this.player.targetY = this.player.y;
                this.player.bob += 0.22;
                this.targetMarker = null;
            } else {
                // Smooth click-to-move
                const dx = this.player.targetX - this.player.x;
                const dy = this.player.targetY - this.player.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 4) {
                    this.player.x += (dx / dist) * currentSpeed;
                    this.player.y += (dy / dist) * currentSpeed;
                    this.player.bob += 0.22;
                } else {
                    this.targetMarker = null;
                }
            }

            // Boundary constraints
            const w = this.canvas.width || 1100;
            const h = this.canvas.height || 750;
            this.player.x = Math.max(50, Math.min(w - 50, this.player.x));
            this.player.y = Math.max(70, Math.min(h - 70, this.player.y));

            // Floating particles update
            this.particles.forEach(p => {
                p.y -= p.speedY;
                if (p.y < 0) {
                    p.y = h;
                    p.x = Math.random() * w;
                }
            });

            // Target marker fade
            if (this.targetMarker) {
                this.targetMarker.alpha -= 0.02;
                if (this.targetMarker.alpha <= 0) this.targetMarker = null;
            }

            // Check proximity to 4 districts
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
            if (!ctx) return;
            const w = this.canvas.width || 1100;
            const h = this.canvas.height || 750;

            // 1. Ground Canvas (Rich dark anime courtyard)
            ctx.fillStyle = '#0a0d18';
            ctx.fillRect(0, 0, w, h);

            // Cobblestone Crossroad Pattern
            ctx.fillStyle = '#141a2e';
            // Horizontal path
            ctx.fillRect(160, 360, w - 320, 80);
            // Vertical path
            ctx.fillRect(510, 130, 80, 540);

            // Center Plaza Circle
            ctx.beginPath();
            ctx.arc(550, 400, 100, 0, Math.PI * 2);
            ctx.fillStyle = '#1c243f';
            ctx.fill();
            ctx.strokeStyle = '#2f3d6b';
            ctx.lineWidth = 4;
            ctx.stroke();

            // Center Fountain / Monument with Water Ripple
            const t = Date.now() * 0.003;
            ctx.beginPath();
            ctx.arc(550, 400, 40 + Math.sin(t) * 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 210, 255, 0.15)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(550, 400, 36, 0, Math.PI * 2);
            ctx.fillStyle = '#17223b';
            ctx.fill();
            ctx.strokeStyle = '#00d2ff';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.font = '26px Segoe UI';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⛲', 550, 400);

            // 2. Render 4 Districts (Buildings / Portals)
            this.districts.forEach(d => {
                const isNear = this.activeNearDistrict === d;

                // Glowing pulsing aura
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.radius + (isNear ? 16 : 6), 0, Math.PI * 2);
                ctx.fillStyle = `${d.color}28`;
                ctx.fill();

                // Building base
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#171e35';
                ctx.fill();
                ctx.lineWidth = isNear ? 4.5 : 2.5;
                ctx.strokeStyle = isNear ? '#ffffff' : d.color;
                ctx.stroke();

                // Building Icon
                ctx.font = '38px Segoe UI';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(d.icon, d.x, d.y - 10);

                // District Name Tag
                ctx.font = 'bold 14px Segoe UI';
                ctx.fillStyle = isNear ? '#ffd152' : '#ffffff';
                ctx.fillText(d.name.split('(')[0], d.x, d.y + 36);

                ctx.font = '12px Segoe UI';
                ctx.fillStyle = '#9aa5bf';
                ctx.fillText(d.sub, d.x, d.y + 54);
            });

            // Target click marker
            if (this.targetMarker) {
                ctx.beginPath();
                ctx.arc(this.targetMarker.x, this.targetMarker.y, this.targetMarker.radius, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(0, 210, 255, ${this.targetMarker.alpha})`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            // Floating Atmosphere Sparkles
            ctx.fillStyle = 'rgba(179, 136, 255, 0.45)';
            this.particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
            });

            // 3. Render Player Chibi
            const char = getActiveCharacter();
            const px = this.player.x;
            const py = this.player.y + Math.sin(this.player.bob) * 3;

            // Player Shadow
            ctx.beginPath();
            ctx.ellipse(px, this.player.y + 18, 20, 8, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fill();

            // Custom Player Aura Ring
            ctx.beginPath();
            ctx.arc(px, py, 24, 0, Math.PI * 2);
            ctx.strokeStyle = playerState.characterColor || '#4fc3f7';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = `${playerState.characterColor}22`;
            ctx.fill();

            // Chibi Character Sprite
            ctx.font = '30px Segoe UI';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(char.avatar, px, py);

            // Player Floating Name
            ctx.font = 'bold 13px Segoe UI';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(char.name.split(' ')[0], px, py - 32);
        }
    };

    // -------------------------------------------------------------
    // 6. PERPUSTAKAAN (LIBRARY) CONTROLLER
    // -------------------------------------------------------------
    const LibraryManager = {
        open() {
            openModal('modal-library');
            this.renderBooks();
            document.getElementById('book-reader-view').style.display = 'none';
        },

        renderBooks() {
            const listEl = document.getElementById('library-book-list');
            listEl.innerHTML = '';

            const char = getActiveCharacter();
            const isElena = char.id === 'elena';

            window.GAME_DATA.libraryBooks.forEach(book => {
                let locked = book.locked;
                // Elena's passive can unlock tier 1 locked book
                if (locked && isElena && book.requiredStage <= 2) {
                    locked = false;
                }
                // If already unlocked by stage completion or bought
                if (playerState.maxUnlockedStage >= (book.requiredStage || 1) || playerState.inventory.books.includes(book.id)) {
                    locked = false;
                }

                const card = document.createElement('div');
                card.className = `book-card ${locked ? 'locked' : ''}`;
                card.innerHTML = `
                    <div style="font-size:32px;">${locked ? '🔒' : '📖'}</div>
                    <div>
                        <h4 style="font-size:15px; color:#fff; margin-bottom:4px;">${book.title}</h4>
                        <p style="font-size:12px; color:var(--text-muted);">${locked ? `[Terkunci] Selesaikan Stage ${book.requiredStage} atau beli di Pasar!` : book.desc}</p>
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

        readBook(book) {
            const readerEl = document.getElementById('book-reader-view');
            readerEl.style.display = 'block';
            document.getElementById('reader-category').innerText = `Kategori: ${book.category}`;
            document.getElementById('reader-content').innerHTML = book.content;

            if (!playerState.inventory.books.includes(book.id)) {
                playerState.inventory.books.push(book.id);
                saveGame();
            }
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
            if (playerState.tokens < cost) {
                AudioEngine.playWrong();
                alert(`Token tidak mencukupi! Kamu butuh ${cost} token.`);
                return;
            }

            playerState.tokens -= cost;
            AudioEngine.playSpin();
            document.getElementById('spin-token-display').innerText = playerState.tokens;
            updateHUD();

            const orb = document.getElementById('spin-orb');
            orb.style.transform = 'scale(1.3) rotate(360deg)';
            setTimeout(() => { orb.style.transform = ''; }, 600);

            const results = [];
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
                    results.push(`✨ <b style="color:var(--accent-gold);">BARU:</b> [${picked.rarity}] ${picked.icon} ${picked.name}`);
                } else {
                    playerState.gold += 50;
                    results.push(`🪙 Duplikat [${picked.name}] &rarr; Refund +50 Koin`);
                }
            }

            saveGame();
            this.renderOwnedAbilities();

            const resultBox = document.getElementById('spin-result-box');
            resultBox.innerHTML = `
                <div style="background:#101424; padding:12px; border-radius:10px; border:1px solid #303c62; max-height:140px; overflow-y:auto; text-align:left; line-height:1.6;">
                    ${results.join('<br>')}
                </div>
            `;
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
            playerState.inventory.books.forEach(bId => {
                const book = window.GAME_DATA.libraryBooks.find(b => b.id === bId);
                if (!book) return;
                const card = document.createElement('div');
                card.className = 'bag-card';
                card.innerHTML = `
                    <div style="font-size:26px;">📖</div>
                    <b style="font-size:14px; color:#fff;">${book.title}</b>
                    <small style="color:var(--accent-cyan); font-size:11px;">${book.category}</small>
                `;
                card.addEventListener('click', () => {
                    closeModal('modal-bag');
                    LibraryManager.open();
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

        openStageSelector() {
            const listEl = document.getElementById('stage-select-list');
            listEl.innerHTML = '';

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

            openModal('modal-stage-select');
        },

        startStage(stageId = 1) {
            const stage = window.GAME_DATA.stages.find(s => s.id === stageId) || window.GAME_DATA.stages[0];
            this.currentStage = stage;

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

            document.getElementById('stage-guess-input').value = '';
            document.getElementById('stage-guess-input').focus();
            document.getElementById('stage-history-log').innerText = 'Riwayat: Belum ada tebakan.';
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
            document.getElementById('stage-seconds-left').innerText = this.timeLeft;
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
                if (this.isTimeStopped) return;
                this.timeLeft--;
                document.getElementById('stage-seconds-left').innerText = this.timeLeft;

                if (this.timeLeft <= 0) {
                    this.endStage(false, 'Waktu habis! Kamu kehabisan waktu berpikir.');
                }
            }, intervalSpeed);
        },

        submitGuess() {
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

        useHint() {
            if (this.hintsLeft <= 0) return;
            this.hintsLeft--;
            AudioEngine.playClick();
            const hintFeed = document.getElementById('stage-hint-feed');
            hintFeed.innerText = `💡 Petunjuk Ekstra: Angka rahasia berada di rentang ${this.minPossible} s.d ${this.maxPossible}.`;
            this.renderArenaHUD();
        },

        useDeepAnalysis() {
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
            clearInterval(this.timerInterval);
            clearTimeout(this.timeStopTimeout);
            this.isTimeStopped = false;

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

                if (this.currentStage.id >= playerState.maxUnlockedStage && playerState.maxUnlockedStage < window.GAME_DATA.stages.length) {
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
    // 11. BIND EVENT LISTENERS & BOOTSTRAP
    // -------------------------------------------------------------
    function bindEvents() {
        // Lobby
        document.getElementById('btn-lobby-start').addEventListener('click', () => {
            AudioEngine.playClick();
            showScreen('screen-overworld');
        });

        document.getElementById('btn-lobby-roster').addEventListener('click', () => {
            AudioEngine.playClick();
            showScreen('screen-roster');
            initRosterScreen();
        });

        document.getElementById('btn-lobby-settings').addEventListener('click', () => openModal('modal-settings'));
        document.getElementById('btn-lobby-credits').addEventListener('click', () => openModal('modal-credits'));

        // Roster
        document.getElementById('btn-roster-back').addEventListener('click', () => {
            AudioEngine.playClick();
            showScreen('screen-lobby');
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

        // Library close reader
        document.getElementById('btn-close-reader').addEventListener('click', () => {
            document.getElementById('book-reader-view').style.display = 'none';
        });

        // Stage Input & Abilities
        document.getElementById('btn-submit-guess').addEventListener('click', () => StageManager.submitGuess());
        document.getElementById('stage-guess-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') StageManager.submitGuess();
        });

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
                clearInterval(StageManager.timerInterval);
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
                playerState = Object.assign({}, defaultState);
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
