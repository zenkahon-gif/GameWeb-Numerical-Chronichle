// ===================================================
// NUMERIA CHRONICLES - BOOTSTRAP (event binding & init)
// Modul lain: core.js, overworld.js, menus.js, stage.js, prologue.js
// ===================================================

(function () {
    'use strict';
    const Numeria = window.Numeria;
    const { AudioEngine, playerState, resetState, loadSave, saveGame, showScreen, openModal, closeModal, updateHUD } = Numeria;

    // -------------------------------------------------------------
    // 11. BIND EVENT LISTENERS & BOOTSTRAP
    // -------------------------------------------------------------
    function bindEvents() {
        // Lobby
        document.getElementById('btn-lobby-start').addEventListener('click', () => {
            AudioEngine.playClick();
            Numeria.PrologueManager.start(playerState.characterId);
        });

        // Prolog Visual Novel Controls
        document.getElementById('prologue-overlay').addEventListener('click', () => {
            Numeria.PrologueManager.handleAdvance();
        });

        document.getElementById('btn-skip-prologue').addEventListener('click', (e) => {
            e.stopPropagation();
            Numeria.PrologueManager.skip();
        });

        window.addEventListener('keydown', (e) => {
            if (!Numeria.PrologueManager.isActive) return;
            if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                e.stopImmediatePropagation();
                Numeria.PrologueManager.handleAdvance();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopImmediatePropagation();
                Numeria.PrologueManager.skip();
            }
        }, true);

        let rosterReturnScreen = 'screen-lobby';

        document.getElementById('btn-lobby-roster').addEventListener('click', () => {
            AudioEngine.playClick();
            rosterReturnScreen = 'screen-lobby';
            Numeria.ui.previewCharId = playerState.characterId || 'alya';
            Numeria.initRosterScreen();
            showScreen('screen-roster');
        });

        // Guidebook / Panduan
        const openGuide = () => {
            closeModal('modal-quickmenu');
            openModal('modal-guidebook');
            const active = document.querySelector('[data-guide-tab].active');
            if (!active) showGuideTab('dasar');
        };
        function showGuideTab(name) {
            document.querySelectorAll('[data-guide-tab]').forEach(t => t.classList.toggle('active', t.dataset.guideTab === name));
            document.querySelectorAll('.guide-tab-content').forEach(c => {
                c.style.display = (c.id === 'guide-tab-' + name) ? '' : 'none';
            });
        }
        document.getElementById('btn-lobby-guidebook').addEventListener('click', openGuide);
        document.getElementById('btn-open-guidebook').addEventListener('click', openGuide);
        document.querySelectorAll('[data-guide-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                AudioEngine.playClick();
                showGuideTab(tab.dataset.guideTab);
            });
        });
        document.getElementById('btn-lobby-settings').addEventListener('click', () => openModal('modal-settings'));
        document.getElementById('btn-lobby-credits').addEventListener('click', () => openModal('modal-credits'));

        // Roster
        document.getElementById('btn-roster-back').addEventListener('click', () => {
            AudioEngine.playClick();
            showScreen(rosterReturnScreen);
        });

        const previewFlipBtn = document.getElementById('btn-preview-flip');
        if (previewFlipBtn) {
            previewFlipBtn.addEventListener('click', () => {
                AudioEngine.playClick();
                Numeria.RosterPreview.toggleFacing();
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
            playerState.characterId = Numeria.ui.previewCharId;
            saveGame();
            updateHUD();
            showScreen(rosterReturnScreen);
        });

        // Overworld HUD: Quick Menu (TAB) & Pause Menu (ESC)
        document.getElementById('btn-open-quickmenu').addEventListener('click', () => openModal('modal-quickmenu'));
        document.getElementById('btn-open-pause').addEventListener('click', () => openModal('modal-pause'));
        document.getElementById('btn-pause-resume').addEventListener('click', () => closeModal('modal-pause'));
        document.getElementById('btn-pause-settings').addEventListener('click', () => {
            closeModal('modal-pause');
            openModal('modal-settings');
        });
        document.getElementById('btn-world-lobby').addEventListener('click', () => {
            closeModal('modal-pause');
            showScreen('screen-lobby');
        });
        document.getElementById('btn-open-bag').addEventListener('click', () => {
            closeModal('modal-quickmenu');
            Numeria.BagManager.open();
        });
        document.getElementById('btn-open-altar').addEventListener('click', () => {
            closeModal('modal-quickmenu');
            Numeria.AltarManager.open();
        });
        document.getElementById('btn-open-roster-world').addEventListener('click', () => {
            closeModal('modal-quickmenu');
            rosterReturnScreen = 'screen-overworld';
            Numeria.ui.previewCharId = playerState.characterId || 'alya';
            Numeria.initRosterScreen();
            showScreen('screen-roster');
        });
        document.getElementById('btn-open-quests').addEventListener('click', () => {
            closeModal('modal-quickmenu');
            Numeria.QuestManager.open();
        });

        // Tutup Quick Menu / Pause / NPC Dialogue / Quests jika klik area backdrop luar
        ['modal-quickmenu', 'modal-pause', 'modal-quests'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('click', (e) => { if (e.target === el) closeModal(id); });
        });
        const npcModalEl = document.getElementById('modal-npc-dialogue');
        if (npcModalEl) {
            npcModalEl.addEventListener('click', (e) => {
                if (e.target === npcModalEl) Numeria.NpcDialogue.close();
            });
        }

        // Tombol & Kotak Dialog NPC 2-Arah
        const btnNpcNext = document.getElementById('btn-npc-next');
        if (btnNpcNext) {
            btnNpcNext.addEventListener('click', () => {
                AudioEngine.playClick();
                Numeria.NpcDialogue.advance();
            });
        }
        const npcTextBox = document.getElementById('npc-dialogue-text-box');
        if (npcTextBox) {
            npcTextBox.addEventListener('click', () => {
                AudioEngine.playClick();
                Numeria.NpcDialogue.advance();
            });
        }
        const btnNpcClose = document.getElementById('btn-npc-close');
        if (btnNpcClose) {
            btnNpcClose.addEventListener('click', () => {
                Numeria.NpcDialogue.close();
            });
        }
        const btnNpcX = document.getElementById('btn-npc-x');
        if (btnNpcX) {
            btnNpcX.addEventListener('click', () => {
                Numeria.NpcDialogue.close();
            });
        }
        const btnNpcFish = document.getElementById('btn-npc-fish');
        if (btnNpcFish) {
            btnNpcFish.addEventListener('click', () => {
                Numeria.NpcDialogue.close();
                Numeria.FishingGame.open();
            });
        }

        // Kontrol Mini-Game Mancing (Pak Kaito)
        const btnFishAction = document.getElementById('btn-fishing-action');
        if (btnFishAction) {
            btnFishAction.addEventListener('click', () => Numeria.FishingGame.handleAction());
        }
        const btnFishClose = document.getElementById('btn-fishing-close');
        if (btnFishClose) {
            btnFishClose.addEventListener('click', () => Numeria.FishingGame.close());
        }
        const btnFishX = document.getElementById('btn-fishing-x');
        if (btnFishX) {
            btnFishX.addEventListener('click', () => Numeria.FishingGame.close());
        }
        const fishModalEl = document.getElementById('modal-fishing');
        if (fishModalEl) {
            fishModalEl.addEventListener('click', (e) => {
                if (e.target === fishModalEl) Numeria.FishingGame.close();
            });
        }

        // Prioritas keyboard TAB (Quick Menu) & ESC (Tutup modal / Pause) — tanpa tumpang tindih
        const getOpenModals = () => Array.from(document.querySelectorAll('.modal-overlay.active'));
        const isOverworldClean = () => {
            const ow = document.getElementById('screen-overworld');
            return Boolean(ow && ow.classList.contains('active') && !Numeria.PrologueManager.isActive);
        };

        window.addEventListener('keydown', (e) => {
            if (Numeria.PrologueManager.isActive) return;

            // Kontrol cepat Mini-Game Mancing: SPASI / ENTER lempar & tarik, ESC tutup bersih
            if (Numeria.FishingGame && Numeria.FishingGame.isOpen()) {
                if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    Numeria.FishingGame.handleAction();
                    return;
                }
                if (e.key === 'Escape') {
                    e.preventDefault();
                    Numeria.FishingGame.close();
                    return;
                }
                if (e.key === 'Tab') {
                    e.preventDefault();
                    return;
                }
            }

            // Kontrol cepat Dialog NPC 2-Arah: SPASI / ENTER untuk lanjut, ESC untuk tutup bersih
            if (Numeria.NpcDialogue && Numeria.NpcDialogue.isOpen()) {
                if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    AudioEngine.playClick();
                    Numeria.NpcDialogue.advance();
                    return;
                }
                if (e.key === 'Escape') {
                    e.preventDefault();
                    Numeria.NpcDialogue.close();
                    return;
                }
                if (e.key === 'Tab') {
                    e.preventDefault();
                    return;
                }
            }

            if (e.key === 'Tab') {
                if (!isOverworldClean()) return;
                e.preventDefault();
                const openModals = getOpenModals();
                const qm = document.getElementById('modal-quickmenu');
                if (qm && qm.classList.contains('active')) {
                    closeModal('modal-quickmenu');
                } else if (openModals.length === 0) {
                    openModal('modal-quickmenu');
                }
                return;
            }

            if (e.key === 'Escape') {
                const openModals = getOpenModals();
                if (openModals.length > 0) {
                    e.preventDefault();
                    const topModal = openModals[openModals.length - 1];
                    closeModal(topModal.id);
                    return;
                }
                if (isOverworldClean()) {
                    e.preventDefault();
                    openModal('modal-pause');
                }
            }
        });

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
        document.getElementById('btn-spin-1x').addEventListener('click', () => Numeria.AltarManager.spin(1, 1));
        document.getElementById('btn-spin-10x').addEventListener('click', () => Numeria.AltarManager.spin(10, 5));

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
                Numeria.StageManager.setTrack(tab.dataset.stageTrack);
            });
        });

        const noTimerToggle = document.getElementById('toggle-physics-notimer');
        if (noTimerToggle) {
            noTimerToggle.addEventListener('change', (e) => {
                AudioEngine.playClick();
                playerState.physicsNoTimer = Boolean(e.target.checked);
                saveGame();
                Numeria.StageManager.updatePhysicsModeBar();
                Numeria.StageManager.renderStageSelector();
            });
        }

        const dynamicToggle = document.getElementById('toggle-physics-dynamic');
        if (dynamicToggle) {
            dynamicToggle.addEventListener('change', (e) => {
                AudioEngine.playClick();
                playerState.physicsDynamicMode = Boolean(e.target.checked);
                saveGame();
                Numeria.StageManager.updatePhysicsModeBar();
                Numeria.StageManager.renderStageSelector();
            });
        }

        // Library Category Tabs & Close Reader
        document.querySelectorAll('[data-lib-cat]').forEach(tab => {
            tab.addEventListener('click', () => {
                AudioEngine.playClick();
                Numeria.LibraryManager.setCategory(tab.dataset.libCat);
            });
        });

        document.getElementById('btn-close-reader').addEventListener('click', () => {
            Numeria.LibraryManager.closeReader();
        });

        // Stage Input & Abilities
        document.getElementById('btn-submit-guess').addEventListener('click', () => Numeria.StageManager.submitGuess());
        document.getElementById('stage-guess-input').addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') Numeria.StageManager.submitGuess();
        });

        document.getElementById('btn-physics-next').addEventListener('click', () => Numeria.StageManager.nextPhysicsQuestion());

        const stagePhysicsBookBtn = document.getElementById('btn-stage-physics-book');
        if (stagePhysicsBookBtn) {
            stagePhysicsBookBtn.addEventListener('click', () => {
                if (Numeria.StageManager.isPhysicsMode && Numeria.StageManager.currentStage && Numeria.StageManager.currentStage.relatedBookId) {
                    AudioEngine.playClick();
                    Numeria.LibraryManager.openBookById(Numeria.StageManager.currentStage.relatedBookId);
                }
            });
        }

        document.getElementById('btn-ability-hint').addEventListener('click', () => Numeria.StageManager.useHint());
        document.getElementById('btn-ability-deep').addEventListener('click', () => Numeria.StageManager.useDeepAnalysis());
        document.getElementById('btn-ability-timestop').addEventListener('click', () => Numeria.StageManager.useTimeStop());
        document.getElementById('btn-ability-lens').addEventListener('click', () => Numeria.StageManager.useOmniscientLens());
        document.getElementById('btn-ability-potion').addEventListener('click', () => Numeria.StageManager.useFocusPotion());
        document.getElementById('btn-ability-char-special').addEventListener('click', () => Numeria.StageManager.useCharSpecial());
        document.getElementById('btn-toggle-stage-calc').addEventListener('click', () => {
            Numeria.BagManager.open();
            const toolsTab = document.querySelector('[data-bag-tab="tools"]');
            if (toolsTab) toolsTab.click();
        });

        document.getElementById('btn-forfeit-stage').addEventListener('click', () => {
            if (confirm('Kembali ke kota Numeria?')) {
                Numeria.StageManager.cleanupStage();
                showScreen('screen-overworld');
            }
        });

        document.getElementById('btn-result-continue').addEventListener('click', () => {
            closeModal('modal-stage-result');
            if (Numeria.pendingEpilogue) {
                const epType = Numeria.pendingEpilogue;
                Numeria.pendingEpilogue = null;
                Numeria.PrologueManager.startEpilogue(epType, playerState.characterId);
                return;
            }
            showScreen('screen-overworld');
        });

        // Settings
        document.getElementById('setting-sfx').addEventListener('change', (e) => {
            AudioEngine.enabled = e.target.checked;
        });

        document.getElementById('btn-reset-save').addEventListener('click', () => {
            if (confirm('Reset ulang data game? Progres koin, token, buku, dan stage akan kembali ke awal.')) {
                localStorage.removeItem('numeria_save_p09');
                resetState();
                updateHUD();
                closeModal('modal-settings');
                alert('Data berhasil di-reset!');
            }
        });

        Numeria.initCalc();
    }

    // -------------------------------------------------------------
    // 12. INITIALIZATION
    // -------------------------------------------------------------
    window.addEventListener('DOMContentLoaded', () => {
        loadSave();
        Numeria.Overworld.init();
        bindEvents();
        updateHUD();
        console.log('Numeria Chronicles Patch 0.9 Beta Ready!');
    });

})();
