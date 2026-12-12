(function() {
    'use strict';
    const Numeria = window.Numeria;
    const { AudioEngine, playerState, createDefaultState, loadSave, saveGame, getPhysicsBooks, getPhysicsStages, getAllBooks, escapeHtml, ensureFreePhysicsBooksInBag, showScreen, openModal, closeModal, getActiveCharacter, renderCharacterPortrait, updateHUD, isPrime, SPRITE_SIGNATURE_CAPTIONS } = Numeria;

    // -------------------------------------------------------------
    // 6. PERPUSTAKAAN (LIBRARY) CONTROLLER
    // -------------------------------------------------------------
    const LibraryManager = Numeria.LibraryManager = {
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
            contentEl.innerHTML = Numeria.formatMathRawHtml ? Numeria.formatMathRawHtml(book.content) : book.content;
            this.enhanceReaderFormatting(contentEl);

            closeBtn.innerText = this.returnToBag ? '⬅️ Kembali ke Tas' : '⬅️ Kembali ke Daftar Buku';

            if (!playerState.inventory.books.includes(book.id)) {
                playerState.inventory.books.push(book.id);
                saveGame();
            }
            if (!Array.isArray(playerState.readBooks)) playerState.readBooks = [];
            if (!playerState.readBooks.includes(book.id)) {
                playerState.readBooks.push(book.id);
                if (Numeria.addExp) Numeria.addExp(25);
            }
            if (Numeria.updateQuestProgress) {
                Numeria.updateQuestProgress('q_read_book', playerState.readBooks.length, 'set');
            }
        },

        closeReader() {
            AudioEngine.playClick();
            if (this.returnToBag) {
                this.returnToBag = false;
                closeModal('modal-library');
                Numeria.BagManager.open();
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
    const ShopManager = Numeria.ShopManager = {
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
                const isTool = item.type === 'tool';
                const toolOwned = isTool && playerState.inventory.tools.includes(item.id);
                const stock = item.type === 'consumable' ? ((playerState.consumables && playerState.consumables.focusPotion) || 0) : 0;
                const card = document.createElement('div');
                card.className = 'shop-item-card';
                card.innerHTML = `
                    <div style="font-size:32px; background:#202847; padding:10px; border-radius:12px;">${item.icon}</div>
                    <div style="flex:1;">
                        <h4 style="font-size:15px; color:#fff;">${item.name}</h4>
                        <p style="font-size:12px; color:var(--text-muted); margin:4px 0 10px 0;">${item.desc}${item.type === 'consumable' ? ` <b style="color:var(--accent-cyan);">Dimiliki: x${stock}</b>` : ''}</p>
                        <button class="shop-buy-btn" ${toolOwned ? 'disabled style="background:#555;cursor:default;"' : ''}>
                            ${toolOwned ? 'Sudah Dimiliki' : `Beli: 🪙 ${finalCost} Koin`}
                        </button>
                    </div>
                `;
                if (!toolOwned) {
                    card.querySelector('button').addEventListener('click', () => {
                        this.buyItem(item, finalCost);
                    });
                }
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
            } else if (item.type === 'consumable') {
                if (!playerState.consumables) playerState.consumables = { focusPotion: 0 };
                playerState.consumables.focusPotion = (playerState.consumables.focusPotion || 0) + 1;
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
    const AltarManager = Numeria.AltarManager = {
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
            try {
                playerState.tokens -= cost;
                if (!playerState.stats) playerState.stats = { stagesCleared: 0, bossDefeats: 0, gachaSpins: 0, questsClaimed: 0 };
                playerState.stats.gachaSpins = (playerState.stats.gachaSpins || 0) + times;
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
                        picked = epics[Math.floor(Math.random() * epics.length)] || allAbilities[0];
                    } else if (roll < 0.60) {
                        const rares = allAbilities.filter(a => a.rarity === 'Rare');
                        picked = rares[Math.floor(Math.random() * rares.length)] || allAbilities[0];
                    } else {
                        const commons = allAbilities.filter(a => a.rarity === 'Common');
                        picked = commons[Math.floor(Math.random() * commons.length)] || allAbilities[0];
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
            } catch (err) {
                this.isSpinning = false;
                throw err;
            }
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
    const BagManager = Numeria.BagManager = {
        open() {
            openModal('modal-bag');
            this.renderBooks();
            this.renderTools();
            this.renderAbilities();
            Numeria.ScientificCalc.refreshActions();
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
                    Numeria.LibraryManager.open({ fromBag: true });
                    Numeria.LibraryManager.readBook(book);
                });
                listEl.appendChild(card);
            });
        },

        renderTools() {
            const listEl = document.getElementById('bag-tools-list');
            listEl.innerHTML = '';

            const potions = (playerState.consumables && playerState.consumables.focusPotion) || 0;
            if (potions > 0) {
                const potion = window.GAME_DATA.shopItems.find(t => t.id === 'item_focus_potion');
                if (potion) {
                    const pc = document.createElement('div');
                    pc.className = 'bag-card';
                    pc.innerHTML = `
                        <div style="font-size:26px;">${potion.icon}</div>
                        <b style="font-size:14px; color:#fff;">${potion.name} x${potions}</b>
                        <small style="color:var(--text-muted); font-size:11px;">${potion.desc} Pakai lewat tombol di arena stage.</small>
                    `;
                    listEl.appendChild(pc);
                }
            }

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

    // -------------------------------------------------------------
    // 9B. QUEST LOG MANAGER (TAHAP 3B)
    // -------------------------------------------------------------
    const QuestManager = Numeria.QuestManager = {
        open() {
            openModal('modal-quests');
            this.render();
        },

        render() {
            const listEl = document.getElementById('quest-list');
            const summaryEl = document.getElementById('quest-level-summary');
            const epilogueBar = document.getElementById('quest-epilogue-replay');
            if (!listEl) return;

            const lv = Math.max(1, Math.floor(Number(playerState.level) || 1));
            const exp = Math.max(0, Math.floor(Number(playerState.exp) || 0));
            const need = Numeria.getExpNeeded(lv);
            const title = Numeria.getLevelTitle(lv);

            if (summaryEl) {
                summaryEl.innerHTML = `
                    <div class="quest-lv-pill">⭐ Lv.${lv} • ${escapeHtml(title)}</div>
                    <div class="quest-exp-text">EXP: <b>${exp} / ${need}</b></div>
                `;
            }

            listEl.innerHTML = '';
            (Numeria.QUEST_DEFINITIONS || []).forEach(def => {
                const st = Numeria.getQuestState(def.id);
                const pct = Math.min(100, Math.round((st.progress / def.target) * 100));
                const isReady = st.progress >= def.target && !st.claimed;

                const card = document.createElement('div');
                card.className = `quest-card ${st.claimed ? 'claimed' : (isReady ? 'ready' : '')}`;

                const tokenTag = def.rewardTokens > 0 ? `<span class="quest-reward-chip token">🎟️ +${def.rewardTokens}</span>` : '';
                const qTitle = Numeria.t(`quest.${def.id}.title`);
                const qDesc = Numeria.t(`quest.${def.id}.desc`);
                const actionHtml = st.claimed
                    ? `<span class="quest-status-done">${escapeHtml(Numeria.t('quest.done'))}</span>`
                    : (isReady
                        ? `<button type="button" class="hud-btn quest-claim-btn" data-claim-quest="${def.id}">${escapeHtml(Numeria.t('quest.claim'))}</button>`
                        : `<span class="quest-status-prog">${st.progress} / ${def.target}</span>`);

                card.innerHTML = `
                    <div class="quest-card-top">
                        <div class="quest-card-title"><span class="quest-icon">${def.icon}</span> ${escapeHtml(qTitle)}</div>
                        ${actionHtml}
                    </div>
                    <div class="quest-card-desc">${escapeHtml(qDesc)}</div>
                    <div class="quest-progress-track"><div class="quest-progress-fill" style="width:${pct}%;"></div></div>
                    <div class="quest-reward-row">
                        <span class="quest-reward-chip gold">🪙 +${def.rewardGold}</span>
                        <span class="quest-reward-chip exp">⭐ +${def.rewardExp} EXP</span>
                        ${tokenTag}
                    </div>
                `;

                const claimBtn = card.querySelector('[data-claim-quest]');
                if (claimBtn) {
                    claimBtn.addEventListener('click', () => {
                        if (Numeria.claimQuest(def.id)) {
                            this.render();
                        }
                    });
                }
                listEl.appendChild(card);
            });

            if (epilogueBar) {
                const seen = playerState.epiloguesSeen || {};
                const btns = [];
                if (seen.boss) {
                    btns.push(`<button type="button" class="hud-btn" data-replay-epilogue="boss">${escapeHtml(Numeria.t('quest.replayBoss'))}</button>`);
                }
                if (seen.physics) {
                    btns.push(`<button type="button" class="hud-btn" data-replay-epilogue="physics">${escapeHtml(Numeria.t('quest.replayPhysics'))}</button>`);
                }
                if (btns.length > 0) {
                    epilogueBar.style.display = 'flex';
                    epilogueBar.innerHTML = btns.join('');
                    epilogueBar.querySelectorAll('[data-replay-epilogue]').forEach(b => {
                        b.addEventListener('click', () => {
                            closeModal('modal-quests');
                            Numeria.PrologueManager.startEpilogue(b.dataset.replayEpilogue, playerState.characterId);
                        });
                    });
                } else {
                    epilogueBar.style.display = 'none';
                }
            }
        }
    };

    // -------------------------------------------------------------
    // 9C. MINI-GAME MANCING KOLAM NUMERIA (PAK KAITO)
    // -------------------------------------------------------------
    const FISH_POOL = {
        rare: [
            { name: 'Ikan Emas Legendaris', icon: '🐠', gold: 90, exp: 45, rarity: 'LEGENDARIS' },
            { name: 'Koi Prima Berkilau', icon: '🐟', gold: 65, exp: 35, rarity: 'LANGKA' },
            { name: 'Belut Kalkulus', icon: '🐍', gold: 55, exp: 30, rarity: 'LANGKA' }
        ],
        normal: [
            { name: 'Ikan Mas Numeria', icon: '🐡', gold: 35, exp: 20, rarity: 'UMUM' },
            { name: 'Gurame Vektor', icon: '🐟', gold: 30, exp: 18, rarity: 'UMUM' },
            { name: 'Lele Aljabar', icon: '🐟', gold: 25, exp: 15, rarity: 'UMUM' }
        ],
        miss: [
            { name: 'Sepatu Tua Akademi', icon: '🥾', gold: 5, exp: 5, rarity: 'HIBURAN' },
            { name: 'Rumpun Teratai', icon: '🌿', gold: 5, exp: 5, rarity: 'HIBURAN' }
        ]
    };

    const FishingGame = Numeria.FishingGame = {
        state: 'idle', // 'idle' | 'casting' | 'bite' | 'result'
        cursorPos: 0,
        cursorDir: 1,
        cursorSpeed: 1.75,
        greenStart: 32,
        greenWidth: 34,
        goldStart: 44,
        goldWidth: 10,
        biteTimer: null,
        rafId: null,

        isOpen() {
            const m = document.getElementById('modal-fishing');
            return Boolean(m && m.classList.contains('active'));
        },

        stopLoop() {
            if (this.biteTimer) {
                clearTimeout(this.biteTimer);
                this.biteTimer = null;
            }
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
        },

        open() {
            this.stopLoop();
            this.state = 'idle';
            openModal('modal-fishing');
            this.updateStatsUI();
            this.setUIState('idle', Numeria.t('fish.ready'));
        },

        close() {
            this.stopLoop();
            this.state = 'idle';
            closeModal('modal-fishing');
        },

        updateStatsUI() {
            const countEl = document.getElementById('fishing-total-caught');
            if (countEl) countEl.innerText = playerState.fishCaught || 0;
            const goldEl = document.getElementById('fishing-gold-display');
            if (goldEl) goldEl.innerText = playerState.gold || 0;
        },

        setUIState(nextState, statusText, resultHtml = '') {
            this.state = nextState;
            const statusEl = document.getElementById('fishing-status-text');
            if (statusEl) statusEl.innerText = statusText;
            const actionBtn = document.getElementById('btn-fishing-action');
            if (actionBtn) {
                if (nextState === 'idle' || nextState === 'result') {
                    actionBtn.innerText = Numeria.t('fish.btnCast');
                    actionBtn.disabled = false;
                } else if (nextState === 'casting') {
                    actionBtn.innerText = Numeria.t('fish.btnWait');
                    actionBtn.disabled = true;
                } else if (nextState === 'bite') {
                    actionBtn.innerText = Numeria.t('fish.btnPull');
                    actionBtn.disabled = false;
                }
            }
            const resBox = document.getElementById('fishing-result-box');
            if (resBox) {
                resBox.style.display = resultHtml ? 'flex' : 'none';
                resBox.innerHTML = resultHtml;
            }
            const barWrap = document.getElementById('fishing-bar-wrap');
            if (barWrap) {
                barWrap.classList.toggle('is-active', nextState === 'bite');
            }
        },

        setupZones() {
            this.greenWidth = 30;
            this.greenStart = 18 + Math.floor(Math.random() * 44); // 18..61
            this.goldWidth = 10;
            this.goldStart = this.greenStart + Math.floor((this.greenWidth - this.goldWidth) / 2);
            this.cursorPos = 5;
            this.cursorDir = 1;
            this.cursorSpeed = 1.65 + Math.random() * 0.55;

            const greenEl = document.getElementById('fishing-zone-green');
            const goldEl = document.getElementById('fishing-zone-gold');
            const cursorEl = document.getElementById('fishing-cursor');
            if (greenEl) {
                greenEl.style.left = `${this.greenStart}%`;
                greenEl.style.width = `${this.greenWidth}%`;
            }
            if (goldEl) {
                goldEl.style.left = `${this.goldStart}%`;
                goldEl.style.width = `${this.goldWidth}%`;
            }
            if (cursorEl) cursorEl.style.left = `${this.cursorPos}%`;
        },

        startCast() {
            this.stopLoop();
            AudioEngine.playClick();
            this.setupZones();
            this.setUIState('casting', Numeria.t('fish.casting'));
            const delay = 700 + Math.floor(Math.random() * 900);
            this.biteTimer = setTimeout(() => {
                if (!this.isOpen()) return;
                AudioEngine.playHit(false);
                this.setUIState('bite', Numeria.t('fish.bite'));
                const tick = () => {
                    if (this.state !== 'bite' || !this.isOpen()) return;
                    this.cursorPos += this.cursorDir * this.cursorSpeed;
                    if (this.cursorPos >= 98) { this.cursorPos = 98; this.cursorDir = -1; }
                    if (this.cursorPos <= 2) { this.cursorPos = 2; this.cursorDir = 1; }
                    const cursorEl = document.getElementById('fishing-cursor');
                    if (cursorEl) cursorEl.style.left = `${this.cursorPos}%`;
                    this.rafId = requestAnimationFrame(tick);
                };
                this.rafId = requestAnimationFrame(tick);
            }, delay);
        },

        pullLine() {
            if (this.state !== 'bite') return;
            this.stopLoop();
            const pos = this.cursorPos;
            const inGold = pos >= this.goldStart && pos <= (this.goldStart + this.goldWidth);
            const inGreen = pos >= this.greenStart && pos <= (this.greenStart + this.greenWidth);

            let tier = 'miss';
            if (inGold) tier = 'rare';
            else if (inGreen) tier = 'normal';

            const pool = FISH_POOL[tier];
            const caught = pool[Math.floor(Math.random() * pool.length)];

            playerState.gold += caught.gold;
            if (tier !== 'miss') {
                playerState.fishCaught = (playerState.fishCaught || 0) + 1;
                AudioEngine.playSuccess();
                if (Numeria.updateQuestProgress) {
                    Numeria.updateQuestProgress('q_fish_catch', playerState.fishCaught, 'set');
                }
            } else {
                AudioEngine.playWrong();
            }

            if (Numeria.addExp) Numeria.addExp(caught.exp);
            saveGame();
            updateHUD();
            this.updateStatsUI();

            const badgeClass = tier === 'rare' ? 'rare' : (tier === 'normal' ? 'normal' : 'miss');
            const rarityLabel = caught.rarity === 'LEGENDARIS'
                ? Numeria.t('fish.rarity.legend')
                : (tier === 'rare' ? Numeria.t('fish.rarity.rare') : (tier === 'normal' ? Numeria.t('fish.rarity.normal') : Numeria.t('fish.rarity.miss')));
            const headline = tier === 'rare'
                ? Numeria.t('fish.winRare')
                : (tier === 'normal' ? Numeria.t('fish.winNormal') : Numeria.t('fish.winMiss'));

            const resHtml = `
                <div class="fish-res-icon">${caught.icon}</div>
                <div class="fish-res-info">
                    <div class="fish-res-title">${escapeHtml(caught.name)} <span class="fish-rarity-tag ${badgeClass}">${escapeHtml(rarityLabel)}</span></div>
                    <div class="fish-res-rewards">+${caught.gold} ${escapeHtml(Numeria.t('fish.goldLabel'))} 🪙 &bull; +${caught.exp} EXP ⭐</div>
                </div>
            `;
            this.setUIState('result', headline, resHtml);
        },

        handleAction() {
            if (this.state === 'idle' || this.state === 'result') {
                this.startCast();
            } else if (this.state === 'bite') {
                this.pullLine();
            }
        }
    };

    // -------------------------------------------------------------
    // 9D. ACHIEVEMENT / TROPHY ROOM & PLAYER STATS (TAHAP 4)
    // -------------------------------------------------------------
    const AchievementManager = Numeria.AchievementManager = {
        open() {
            if (Numeria.checkAchievements) Numeria.checkAchievements(true);
            openModal('modal-achievements');
            this.render();
        },

        render() {
            const statsEl = document.getElementById('ach-stats-grid');
            const listEl = document.getElementById('ach-trophy-list');
            const progressEl = document.getElementById('ach-progress-label');
            if (!listEl) return;

            const defs = Numeria.ACHIEVEMENT_DEFINITIONS || [];
            const unlocked = Array.isArray(playerState.unlockedAchievements) ? playerState.unlockedAchievements : [];
            const st = playerState.stats || {};

            if (progressEl) {
                progressEl.innerText = Numeria.t('ach.progress', { done: unlocked.length, total: defs.length });
            }

            if (statsEl) {
                const statItems = [
                    { label: Numeria.t('ach.stat.level'), val: `Lv.${playerState.level || 1} (${Numeria.getLevelTitle(playerState.level || 1)})` },
                    { label: Numeria.t('ach.stat.stages'), val: `${st.stagesCleared || 0}` },
                    { label: Numeria.t('ach.stat.boss'), val: `${st.bossDefeats || 0}` },
                    { label: Numeria.t('ach.stat.endless'), val: `Wave ${playerState.endlessBestWave || 0} (${playerState.endlessBestScore || 0})` },
                    { label: Numeria.t('ach.stat.fish'), val: `${playerState.fishCaught || 0} 🐟` },
                    { label: Numeria.t('ach.stat.books'), val: `${(playerState.readBooks || []).length} 📚` }
                ];
                statsEl.innerHTML = statItems.map(item => `
                    <div class="ach-stat-card">
                        <div class="ach-stat-label">${escapeHtml(item.label)}</div>
                        <div class="ach-stat-val">${escapeHtml(item.val)}</div>
                    </div>
                `).join('');
            }

            // Patch 1.2B: Bar Penguasaan per Topik (Topic Mastery)
            const masteryEl = document.getElementById('ach-mastery-bars');
            if (masteryEl) {
                const catalog = Numeria.TOPIC_CATALOG || [];
                const tStats = playerState.topicStats || {};
                const mCount = Array.isArray(playerState.mistakeQueue) ? playerState.mistakeQueue.length : 0;
                const reviewBtn = document.getElementById('btn-ach-open-review');
                if (reviewBtn) {
                    reviewBtn.innerText = Numeria.t('ach.openReviewBtn', { n: mCount });
                }
                masteryEl.innerHTML = catalog.map(t => {
                    const rec = tStats[t.key] || { correct: 0, wrong: 0 };
                    const total = (rec.correct || 0) + (rec.wrong || 0);
                    const pct = total > 0 ? Math.round((rec.correct / total) * 100) : 0;
                    const tier = total === 0 ? 'empty' : (pct >= 80 ? 'high' : pct >= 50 ? 'mid' : 'low');
                    const note = total === 0
                        ? Numeria.t('mastery.noData')
                        : (pct < 50 ? Numeria.t('mastery.needsPractice') : `${rec.correct}/${total}`);
                    return `
                        <div class="mastery-row">
                            <div class="mastery-label">
                                <span>${t.icon} ${escapeHtml(Numeria.t(t.labelKey))}</span>
                                <span class="mastery-pct ${tier}">${total > 0 ? `${pct}%` : '—'} <small>(${escapeHtml(note)})</small></span>
                            </div>
                            <div class="mastery-bar-track">
                                <div class="mastery-bar-fill ${tier}" style="width:${pct}%;"></div>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            listEl.innerHTML = '';
            defs.forEach(ach => {
                const isUnlocked = unlocked.includes(ach.id);
                const card = document.createElement('div');
                card.className = `ach-card ${isUnlocked ? 'unlocked' : 'locked'}`;
                card.innerHTML = `
                    <div class="ach-icon">${isUnlocked ? ach.icon : '🔒'}</div>
                    <div class="ach-body">
                        <div class="ach-title">${escapeHtml(Numeria.t(`ach.${ach.id}.title`))}</div>
                        <div class="ach-desc">${escapeHtml(Numeria.t(`ach.${ach.id}.desc`))}</div>
                    </div>
                    <span class="ach-badge ${isUnlocked ? 'unlocked' : ''}">${escapeHtml(isUnlocked ? Numeria.t('ach.unlocked') : Numeria.t('ach.locked'))}</span>
                `;
                listEl.appendChild(card);
            });
        }
    };

    // -------------------------------------------------------------
    // KALKULATOR ILMIAH (Degree mode)
    // -------------------------------------------------------------
    const ScientificCalc = Numeria.ScientificCalc = {
        expr: '',
        result: null,
        lastAns: 0,
        justEvaluated: false,

        snap(v) {
            return Math.abs(v) < 1e-12 ? 0 : v;
        },

        // Evaluasi aman: ekspresi di-tokenisasi & divalidasi, tidak ada kode bebas yang dijalankan.
        evaluate(exprStr, ans = 0) {
            let s = String(exprStr || '')
                .replace(/√\(/g, 'sqrt(')
                .replace(/√/g, 'sqrt')
                .replace(/π/g, 'PI')
                .replace(/Ans/g, '(' + String(ans) + ')')
                .replace(/\^/g, '**')
                .replace(/\s+/g, '');
            if (!s) throw new Error('empty');

            const re = /(\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|sin|cos|tan|sqrt|PI|\*\*|[-+*/()]/g;
            const tokens = s.match(re) || [];
            if (tokens.join('') !== s) throw new Error('invalid');

            const fnMap = { sin: 'sind', cos: 'cosd', tan: 'tand', sqrt: 'sqrt' };
            const isNum = t => /^[\d.]/.test(t);
            const isFn = t => t in fnMap;
            const out = [];
            let depth = 0;
            tokens.forEach((t, i) => {
                const prev = i > 0 ? tokens[i - 1] : null;
                if (t === '(') depth++;
                if (t === ')') depth--;
                if (depth < 0) throw new Error('paren');
                const prevEndsValue = prev !== null && (isNum(prev) || prev === ')' || prev === 'PI');
                const startsValue = isNum(t) || t === '(' || isFn(t) || t === 'PI';
                if (prevEndsValue && startsValue) out.push('*');
                out.push(isFn(t) ? fnMap[t] : t);
            });
            while (depth > 0) { out.push(')'); depth--; }

            const sind = x => this.snap(Math.sin(x * Math.PI / 180));
            const cosd = x => this.snap(Math.cos(x * Math.PI / 180));
            const tand = x => {
                if (Math.abs(this.snap(Math.cos(x * Math.PI / 180))) === 0) return NaN;
                return this.snap(Math.tan(x * Math.PI / 180));
            };
            const fn = new Function('sind', 'cosd', 'tand', 'sqrt', 'PI', '"use strict"; return (' + out.join('') + ');');
            const res = fn(sind, cosd, tand, Math.sqrt, Math.PI);
            if (typeof res !== 'number' || !Number.isFinite(res)) throw new Error('math');
            return Number(this.snap(res).toPrecision(10));
        },

        press(key) {
            const isDigitLike = /^[0-9.]$|^00$/.test(key);
            const isFnKey = ['sin(', 'cos(', 'tan(', '√(', '(', 'π', 'Ans'].includes(key);

            if (this.expr === 'ERR') this.expr = '';

            if (key === 'C') {
                this.expr = '';
                this.result = null;
                this.justEvaluated = false;
            } else if (key === 'BS') {
                if (this.justEvaluated) {
                    this.justEvaluated = false;
                } else {
                    const m = this.expr.match(/(sin\(|cos\(|tan\(|√\(|Ans|.)$/);
                    if (m) this.expr = this.expr.slice(0, this.expr.length - m[0].length);
                }
            } else if (key === '=') {
                if (this.expr) {
                    try {
                        this.result = this.evaluate(this.expr, this.lastAns);
                        this.lastAns = this.result;
                        this.justEvaluated = true;
                    } catch (e) {
                        this.expr = 'ERR';
                        this.result = null;
                        this.justEvaluated = false;
                    }
                }
            } else if (key === 'SQ') {
                if (this.justEvaluated && this.result !== null) {
                    this.expr = String(this.result) + '^2';
                    this.justEvaluated = false;
                } else if (/[\d)π]$/.test(this.expr)) {
                    this.expr += '^2';
                }
            } else if (key === 'NEG') {
                if (this.justEvaluated && this.result !== null) {
                    this.expr = String(-this.result);
                    this.justEvaluated = false;
                } else if (!this.expr) {
                    this.expr = '-';
                } else if (this.expr.startsWith('-(') && this.expr.endsWith(')')) {
                    this.expr = this.expr.slice(2, -1);
                } else {
                    this.expr = '-(' + this.expr + ')';
                }
            } else {
                if (this.justEvaluated) {
                    // Angka/fungsi baru memulai ekspresi baru; operator melanjutkan dari hasil.
                    if (isDigitLike || isFnKey) {
                        this.expr = '';
                    } else if (this.result !== null) {
                        this.expr = String(this.result);
                    }
                    this.justEvaluated = false;
                }
                this.expr += key;
            }
            this.render();
        },

        currentValue() {
            if (this.justEvaluated && this.result !== null) return this.result;
            if (!this.expr || this.expr === 'ERR') return null;
            try {
                return this.evaluate(this.expr, this.lastAns);
            } catch (e) {
                return null;
            }
        },

        render() {
            const screen = document.getElementById('calc-screen');
            const exprEl = document.getElementById('calc-expr');
            if (!screen) return;
            if (this.justEvaluated && this.result !== null) {
                screen.value = String(this.result);
                if (exprEl) exprEl.innerText = '';
            } else {
                screen.value = this.expr || '0';
                if (exprEl) {
                    const preview = this.currentValue();
                    exprEl.innerText = (this.expr && this.expr !== 'ERR' && preview !== null) ? '= ' + preview : '';
                }
            }
            this.refreshActions();
        },

        refreshActions() {
            const btn = document.getElementById('btn-calc-copy-answer');
            if (!btn) return;
            const inStage = Boolean(document.getElementById('screen-stage') &&
                document.getElementById('screen-stage').classList.contains('active'));
            const inDaily = Boolean(Numeria.DailyReviewManager && Numeria.DailyReviewManager.isOpen());
            btn.style.display = (inStage || inDaily) ? 'block' : 'none';
            btn.disabled = this.currentValue() === null;
        },

        copyToAnswer() {
            const v = this.currentValue();
            if (v === null) return;
            const inDaily = Boolean(Numeria.DailyReviewManager && Numeria.DailyReviewManager.isOpen());
            const input = inDaily
                ? document.getElementById('dr-answer-input')
                : document.getElementById('stage-guess-input');
            if (!input || input.disabled) return;
            AudioEngine.playSuccess();
            input.value = String(v);
            closeModal('modal-bag');
            input.focus();
        },

        init() {
            document.querySelectorAll('.calc-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    AudioEngine.playClick();
                    this.press(btn.dataset.c);
                });
            });
            const copyBtn = document.getElementById('btn-calc-copy-answer');
            if (copyBtn) copyBtn.addEventListener('click', () => this.copyToAnswer());
            this.render();
        }
    };

    function initCalc() { ScientificCalc.init(); }
    Numeria.initCalc = initCalc;

})();
