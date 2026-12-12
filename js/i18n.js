// ===================================================
// NUMERIA CHRONICLES - I18N (INDONESIA & ENGLISH)
// Zero-dependency offline localization with automatic ID fallback
// ===================================================
window.Numeria = window.Numeria || {};

(function() {
    'use strict';
    const Numeria = window.Numeria;

    const DICT = {
        id: {
            // Lobby
            'lobby.subtitle': 'The Arithmancy & Mystery of Numbers RPG',
            'lobby.start': 'Mulai Petualangan',
            'lobby.roster': 'Pilihan & Kostum Karakter',
            'lobby.guidebook': 'Panduan (Guidebook)',
            'lobby.achievements': 'Prestasi & Statistik',
            'lobby.settings': 'Pengaturan (Settings)',
            'lobby.credits': 'Kredit & Informasi',
            'lobby.activeChar': 'Karakter Aktif:',

            // Roster
            'roster.title': 'Pemilihan & Kustomisasi Karakter Anime (5 Pilihan)',
            'roster.back': '⬅️ Kembali ke Menu',
            'roster.previewTitle': '🎮 Preview Sprite Overworld',
            'roster.auraTitle': 'Warna Aura Karakter:',
            'roster.auraSub': 'Pilih aura bercahaya saat menjelajah',
            'roster.accTitle': '🎩 Aksesoris Sprite Overworld:',
            'roster.confirm': '✨ Pilih & Konfirmasi Karakter Ini',
            'roster.accEquipped': 'Dipakai',
            'roster.accEquip': 'Pasang',

            // Overworld HUD & Controls
            'ow.menu': 'Menu',
            'ow.controlsHtml': '🎮 <b>Kontrol:</b> <b>W A S D</b> / <b>Klik Peta</b> jalan &bull; <b>E</b> interaksi &bull; <b>TAB</b> Menu Cepat &bull; <b>ESC</b> Pause',
            'ow.minimapTitle': '🗺️ PETA NUMERIA',
            'ow.enterDistrict': 'Masuk ke {name}',
            'ow.nearDistrict': '📍 Dekat {name}',
            'ow.talkNpc': 'Bicara dengan {name}',
            'ow.openBoard': 'Buka Papan Misi (Quest Log)',
            'ow.boardArea': '📜 Papan Misi Akademi',
            'ow.areaPlaza': '📍 Alun-Alun Pusat Numeria',
            'ow.areaPond': '📍 Taman Kolam Barat Laut',
            'ow.areaStudy': '📍 Taman Belajar Timur Laut',
            'ow.areaFlower': '📍 Taman Bunga Barat Daya',
            'ow.areaCrystal': '📍 Taman Kristal Tenggara',
            'ow.areaRoad': '📍 Jalan Raya Kota Numeria',

            // Districts
            'dist.stage_gate.name': 'Gerbang Ujian Stage',
            'dist.stage_gate.sub': 'Masuk Ujian Tebak Angka',
            'dist.library.name': 'Perpustakaan Agung',
            'dist.library.sub': 'Baca Buku & Trik Rumus',
            'dist.market.name': 'Pasar & Toko Perkakas',
            'dist.market.sub': 'Beli Tools & Buku Langka',
            'dist.altar.name': 'Altar Kemampuan & Gacha',
            'dist.altar.sub': 'Kelola Slot & Spin Kristal',

            // Quick Menu & Pause
            'qm.title': 'Menu Cepat',
            'qm.desc': 'Akses cepat perlengkapan, altar ability, panduan, dan karakter tanpa meninggalkan peta.',
            'qm.bagTitle': 'Tas / Inventory',
            'qm.bagDesc': 'Buku materi, perkakas & Kalkulator Ilmiah',
            'qm.altarTitle': 'Altar & Gacha',
            'qm.altarDesc': 'Kelola 5 slot ability & spin kristal',
            'qm.guideTitle': 'Panduan (Guidebook)',
            'qm.guideDesc': 'Peta, aturan Boss, Endless & tips',
            'qm.rosterTitle': 'Karakter & Aura',
            'qm.rosterDesc': 'Ganti karakter aktif, aura & aksesoris',
            'qm.questTitle': 'Quest & Misi',
            'qm.questDesc': 'Klaim hadiah Koin, EXP & Token Spin',
            'qm.achTitle': 'Prestasi & Statistik',
            'qm.achDesc': 'Lihat Trophy Room & catatan petualangan',
            'qm.claimable': '{n} Siap Klaim',

            'pause.title': 'Menu Sistem',
            'pause.resume': '▶️ Lanjutkan Petualangan',
            'pause.settings': '⚙️ Pengaturan',
            'pause.lobby': '🏠 Kembali ke Lobby',

            // Settings
            'set.title': 'Pengaturan Permainan',
            'set.langLabel': '🌐 Bahasa / Language',
            'set.bgm': '🎵 Musik Latar (BGM Lo-Fi / Chiptune)',
            'set.bgmVol': 'Volume BGM',
            'set.sfx': '🔊 Efek Suara Audio (SFX)',
            'set.sfxVol': 'Volume SFX',
            'set.particles': '✨ Animasi Tampilan Halus & Partikel',
            'set.saveTitle': '💾 Cadangkan / Pulihkan Save (Export & Import)',
            'set.savePlaceholder': 'Klik "Ekspor Kode" untuk menyalin save, atau tempel kode NUM1:... / JSON di sini lalu klik "Impor Save".',
            'set.export': '📤 Ekspor Kode',
            'set.download': '⬇️ Unduh .json',
            'set.import': '📥 Impor Save',
            'set.reset': '⚠️ Reset Ulang Data Permainan',

            // Credits
            'cred.title': 'Kredit Pengembang',
            'cred.by': 'Dibuat oleh:',
            'cred.desc': 'Konsep Game: Perpaduan Tebak Angka, Petualangan RPG Mini Open-World, Pembelajaran Matematika & Fisika, serta Karakter Anime.',

            // Level Titles
            'lv.1': 'Murid Baru',
            'lv.3': 'Analis Muda',
            'lv.5': 'Cendekia Numeria',
            'lv.8': 'Master Logika',
            'lv.10': 'Legenda Numeria',

            // Quests
            'quest.modalTitle': 'Papan Misi & Quest Akademi',
            'quest.claim': '🎁 Klaim Hadiah',
            'quest.done': '✅ Selesai',
            'quest.replayBoss': '🎬 Putar Ulang Epilog Boss',
            'quest.replayPhysics': '🎬 Putar Ulang Epilog Fisika',
            'quest.q_talk_npcs.title': 'Sapa Teman Akademi',
            'quest.q_talk_npcs.desc': 'Berbicara dengan 2 NPC karakter berbeda di Kota Numeria.',
            'quest.q_clear_stage1.title': 'Pemanasan Logika',
            'quest.q_clear_stage1.desc': 'Selesaikan Stage 1 di jalur Matematika.',
            'quest.q_read_book.title': 'Pelajar Arsip Agung',
            'quest.q_read_book.desc': 'Baca minimal 1 buku materi di Perpustakaan Agung.',
            'quest.q_clear_physics.title': 'Eksperimen Fisika',
            'quest.q_clear_physics.desc': 'Selesaikan 1 Stage di jalur Fisika CLO 1.',
            'quest.q_endless_wave3.title': 'Ketahanan Tanpa Batas',
            'quest.q_endless_wave3.desc': 'Capai minimal Wave 3 dalam Mode Endless.',
            'quest.q_defeat_boss.title': 'Penakluk Penjaga Numeria',
            'quest.q_defeat_boss.desc': 'Kalahkan Boss Stage 5 (Altar Kalkulus).',
            'quest.q_fish_catch.title': 'Pemancing Santai Numeria',
            'quest.q_fish_catch.desc': 'Tangkap 3 ikan di Kolam Barat Laut bersama Pak Kaito.',

            // Achievements
            'ach.modalTitle': 'Trophy Room & Statistik Petualang',
            'ach.progress': '🏆 {done} / {total} Prestasi Terbuka',
            'ach.unlocked': 'TERBUKA',
            'ach.locked': 'TERKUNCI',
            'ach.stat.level': 'Level & Gelar',
            'ach.stat.stages': 'Stage Menang',
            'ach.stat.boss': 'Boss Tumbang',
            'ach.stat.endless': 'Rekor Endless',
            'ach.stat.fish': 'Ikan Tertangkap',
            'ach.stat.books': 'Buku Dibaca',
            'ach.ach_first_step.title': 'Langkah Pertama',
            'ach.ach_first_step.desc': 'Selesaikan minimal 1 Stage Matematika.',
            'ach.ach_bookworm.title': 'Kutu Buku Arsip',
            'ach.ach_bookworm.desc': 'Baca minimal 2 buku di Perpustakaan Agung.',
            'ach.ach_social.title': 'Sahabat Numeria',
            'ach.ach_social.desc': 'Berbicara dengan 4 NPC berbeda di Kota Numeria.',
            'ach.ach_fisher.title': 'Pemancing Andal',
            'ach.ach_fisher.desc': 'Tangkap minimal 3 ikan di Kolam Barat Laut.',
            'ach.ach_physicist.title': 'Sarjana Fisika CLO 1',
            'ach.ach_physicist.desc': 'Tuntaskan seluruh Stage Fisika F1, F2, dan F3.',
            'ach.ach_endless5.title': 'Tak Terhentikan',
            'ach.ach_endless5.desc': 'Capai minimal Wave 5 di Mode Endless.',
            'ach.ach_boss_slayer.title': 'Penakluk Penjaga',
            'ach.ach_boss_slayer.desc': 'Kalahkan Boss Stage 5 (Altar Kalkulus).',
            'ach.ach_fashion.title': 'Gaya Cendekia',
            'ach.ach_fashion.desc': 'Miliki minimal 2 Aksesoris Sprite Overworld.',
            'ach.ach_level5.title': 'Cendekia Numeria',
            'ach.ach_level5.desc': 'Capai Level 5 pada profil karakter.',
            'ach.ach_quest_master.title': 'Pahlawan Akademi',
            'ach.ach_quest_master.desc': 'Klaim hadiah dari minimal 4 Quest Akademi.',

            // NPC Dialogue
            'npc.activeRole': 'Karakter Aktif',
            'npc.next': '💬 Lanjut ▶',
            'npc.replay': '🔄 Ulangi Obrolan',
            'npc.close': 'Tutup (ESC)',
            'npc.fishBtn': '🎣 Mulai Mancing!',
            'npc.hintHtml': 'Klik teks atau tekan <b>SPASI</b> untuk lanjut',

            // Fishing Mini-Game
            'fish.modalTitle': 'Kolam Pancing Numeria (Pak Kaito)',
            'fish.caughtLabel': 'Tangkapan:',
            'fish.goldLabel': 'Koin',
            'fish.ready': '🎣 Siap memancing di Kolam Numeria! Klik "Lempar Kail" atau tekan SPASI.',
            'fish.casting': '🌊 Kail dilempar ke kolam... tunggu riak ikan menyambar...',
            'fish.bite': '🐟 IKAN MENYAMBAR! Tekan SPASI atau klik TARIK pas di zona hijau/emas!',
            'fish.btnCast': '🎣 Lempar Kail (SPASI)',
            'fish.btnWait': '⏳ Menunggu Ikan...',
            'fish.btnPull': '⚡ TARIK KAIL SEKARANG! (SPASI)',
            'fish.legendGreen': '■ Zona Hijau = Ikan Umum',
            'fish.legendGold': '■ Zona Emas = Ikan Langka / Legendaris',
            'fish.winRare': '🌟 TANGKAPAN SEMPURNA!',
            'fish.winNormal': '✨ Berhasil Menangkap Ikan!',
            'fish.winMiss': '😅 Meleset Tipis!',
            'fish.rarity.rare': 'LANGKA',
            'fish.rarity.legend': 'LEGENDARIS',
            'fish.rarity.normal': 'UMUM',
            'fish.rarity.miss': 'HIBURAN',

            // Stage UI
            'stage.forfeit': '🏳️ Kembali ke Kota',
            'stage.submit': 'Tebak!',
            'stage.winTitle': 'Kemenangan Luar Biasa!',
            'stage.loseTitle': 'Tantangan Gagal!',
            'stage.continue': 'Lanjutkan Petualangan ➡️',
            'stage.tabMath': '📐 Matematika',
            'stage.tabPhysics': '⚛️ Fisika CLO 1',
            'stage.tabBoss': '🐉 Boss Battle',
            'stage.tabEndless': '🔥 Mode Endless',

            // Toasts
            'toast.levelUp': '⭐ NAIK LEVEL! Lv.{lv} ({title}) • Bonus +{gold} Koin!',
            'toast.questDone': '📜 Quest Selesai: "{title}"! Klaim hadiahnya di Menu Cepat (TAB).',
            'toast.questClaimed': '🎁 Klaim "{title}": +{gold} Koin, +{exp} EXP{bonus}!',
            'toast.achUnlocked': '🏆 Prestasi Terbuka: "{title}"!',
            'toast.accLocked': '🔒 Butuh Level {lv} untuk membuka {name}!',
            'toast.accNoGold': '🪙 Koin belum cukup! Butuh {cost} Koin untuk {name}.',
            'toast.accBought': '✨ Aksesoris "{name}" dibeli & dipasang!',
            'toast.saveExported': '📤 Kode Save diekspor & disalin ke clipboard!',
            'toast.saveDownloaded': '⬇️ File save .json berhasil diunduh!',
            'toast.saveImported': '📥 Save berhasil dimuat! Progres telah dipulihkan.',
            'toast.importEmpty': 'Kode save masih kosong.',
            'toast.importInvalid': 'Format save tidak valid.',
            'toast.importWrongApp': 'Data save bukan milik Numeria Chronicles.',
            'toast.importFail': 'Gagal membaca kode save. Pastikan kode lengkap & tidak terpotong.',

            // Character Roles & NPC Areas
            'char.role.alya': 'Intelektual Tinggi / Analyst',
            'char.role.ren': 'Fokus Tinggi / Time Manipulator',
            'char.role.kanna': 'Intuisi Ekstrem / Token Harvester',
            'char.role.daisuke': 'Kecepatan Maksimal / Rapid Guesser',
            'char.role.elena': 'Keseimbangan / Book Master',
            'char.role.kaito': 'Master Pemancing Numeria',
            'npc.area.alya': 'Taman Belajar Timur Laut',
            'npc.area.ren': 'Taman Kristal Tenggara',
            'npc.area.kanna': 'Taman Bunga Barat Daya',
            'npc.area.daisuke': 'Jembatan Kolam Barat Laut',
            'npc.area.elena': 'Beranda Perpustakaan Timur',
            'npc.area.kaito': 'Tepi Kolam Barat Laut',

            // Visual Novel Prologue / Epilogue UI
            'vn.skip': '⏭️ Skip Prolog',
            'vn.intercomTitle': '📢 INTERKOM AKADEMI',
            'vn.labyrinthLoc': 'Labirin Numerik • Ujian Lapangan',
            'vn.morningSuffix': 'Pagi',
            'vn.phase': 'Fase',
            'vn.next': 'Klik layar atau tekan [SPASI] untuk lanjut ▼',
            'vn.enterWorld': 'Klik layar atau tekan [SPASI] untuk masuk ke Dunia Numeria ▶',
            'vn.headmaster': 'Kepala Sekolah Akademi Numeria',
            'vn.narrator': 'Narasi',

            // Patch 1.2B: Quick Menu Daily/Review, Topic Mastery, Paid Hint, Patch Notes
            'qm.dailyTitle': 'Tantangan Harian',
            'qm.dailyDesc': '5 soal campuran Matematika & Fisika + bonus Streak',
            'qm.reviewTitle': 'Ulas Kesalahan',
            'qm.reviewDesc': 'Latih ulang soal yang pernah salah dijawab',
            'topic.algebra': 'Aljabar & Persamaan',
            'topic.calculus': 'Kalkulus & Turunan',
            'topic.units': 'Satuan & Angka Penting',
            'topic.vectors': 'Vektor 2D / 3D',
            'topic.kinematics': 'Kinematika Gerak',
            'topic.dynamics': 'Dinamika & Hukum Newton',
            'ach.masteryTitle': '📊 Penguasaan per Topik',
            'ach.openReviewBtn': '🔁 Ulas Kesalahan ({n})',
            'mastery.noData': 'Belum ada data',
            'mastery.needsPractice': 'Perlu latihan',
            'hint.tier1Btn': '💡 Rumus Kunci ({cost} 🪙)',
            'hint.tier2Btn': '💡 Langkah Awal ({cost} 🪙)',
            'hint.maxUsed': '💡 Hint Berbayar (Maks)',
            'hint.tier1Label': 'Rumus Kunci',
            'hint.tier2Label': 'Langkah Awal',
            'hint.noGold': 'Koin tidak cukup! Butuh {cost} Koin untuk membuka petunjuk ini.',
            'dr.modalTitle': 'Ujian Harian & Ulas Kesalahan',
            'dr.tabDaily': '📅 Tantangan Harian',
            'dr.tabReview': '🔁 Ulas Kesalahan',
            'dr.readyTag': 'BARU',
            'dr.doneTag': 'SELESAI',
            'dr.streakBadge': '🔥 Streak: {n} hari (Terbaik: {best})',
            'dr.subjMath': '📐 Matematika / Kalkulus',
            'dr.subjPhysics': '⚛️ Fisika CLO 1',
            'dr.submitBtn': 'Jawab & Cek ✓',
            'dr.calcBtn': '🧮 Kalkulator',
            'dr.nextBtn': 'Soal Berikutnya ➡️',
            'dr.finishBtn': 'Lihat Hasil 🏁',
            'dr.closeBtn': 'Tutup',
            'dr.invalidInput': 'Masukkan angka yang valid terlebih dahulu (contoh: 12 atau 34.17)!',
            'dr.correctTitle': 'Jawaban Tepat!',
            'dr.wrongTitle': 'Belum Tepat — Pelajari Langkahnya',
            'dr.keyLabel': 'Kunci',
            'dr.formulaTitle': 'Rumus Utama',
            'dr.stepsTitle': 'Langkah Perhitungan',
            'dr.reviewCleared': 'Mantap! Soal ini berhasil dikuasai dan dihapus dari daftar salah.',
            'dr.alreadyDoneTitle': 'Tantangan Hari Ini Sudah Tuntas!',
            'dr.alreadyDoneDesc': 'Skormu hari ini: {score}/5 • Streak aktif: {streak} hari berturut-turut. Kembali lagi besok untuk paket soal baru!',
            'dr.totalDone': 'Total Tuntas',
            'dr.practiceAgain': '🔁 Latihan Ulang Soal Hari Ini (Tanpa Hadiah)',
            'dr.practiceDoneNote': 'Mode latihan ulang selesai — hadiah harian sudah diklaim hari ini.',
            'dr.dailyFinishTitle': 'Tantangan Harian Selesai!',
            'dr.dailyFinishScore': 'Kamu menjawab benar {score} dari {total} soal campuran hari ini.',
            'dr.reviewEmptyTitle': 'Belum Ada Catatan Kesalahan!',
            'dr.reviewEmptyDesc': 'Semua soal yang salah di Arena Fisika atau Tantangan Harian akan otomatis tersimpan di sini untuk kamu latih ulang.',
            'dr.reviewFinishTitle': 'Sesi Ulas Kesalahan Selesai!',
            'dr.reviewFinishDesc': 'Kamu berhasil menjawab benar {score} dari {total} soal. Sisa antrean ulas: {remaining} soal.',
            'pn.modalTitle': 'Catatan Pembaruan (Patch Notes)',
            'pn.sub': 'Riwayat perkembangan Numeria Chronicles dari rilis awal hingga versi terbaru.',
            'touch.action': 'Aksi',
            'touch.talk': 'Bicara',
            'touch.enter': 'Masuk',
            'touch.open': 'Buka'
        },

        en: {
            // Lobby
            'lobby.subtitle': 'The Arithmancy & Mystery of Numbers RPG',
            'lobby.start': 'Start Adventure',
            'lobby.roster': 'Characters & Costumes',
            'lobby.guidebook': 'Guidebook',
            'lobby.achievements': 'Achievements & Stats',
            'lobby.settings': 'Settings',
            'lobby.credits': 'Credits & Info',
            'lobby.activeChar': 'Active Character:',

            // Roster
            'roster.title': 'Anime Character Selection & Customization (5 Heroes)',
            'roster.back': '⬅️ Back to Menu',
            'roster.previewTitle': '🎮 Overworld Sprite Preview',
            'roster.auraTitle': 'Character Aura Color:',
            'roster.auraSub': 'Choose your glowing aura while exploring',
            'roster.accTitle': '🎩 Overworld Sprite Accessories:',
            'roster.confirm': '✨ Select & Confirm Character',
            'roster.accEquipped': 'Equipped',
            'roster.accEquip': 'Equip',

            // Overworld HUD & Controls
            'ow.menu': 'Menu',
            'ow.controlsHtml': '🎮 <b>Controls:</b> <b>W A S D</b> / <b>Click Map</b> move &bull; <b>E</b> interact &bull; <b>TAB</b> Quick Menu &bull; <b>ESC</b> Pause',
            'ow.minimapTitle': '🗺️ NUMERIA MAP',
            'ow.enterDistrict': 'Enter {name}',
            'ow.nearDistrict': '📍 Near {name}',
            'ow.talkNpc': 'Talk to {name}',
            'ow.openBoard': 'Open Quest Board (Quest Log)',
            'ow.boardArea': '📜 Academy Quest Board',
            'ow.areaPlaza': '📍 Numeria Central Plaza',
            'ow.areaPond': '📍 Northwest Pond Park',
            'ow.areaStudy': '📍 Northeast Study Garden',
            'ow.areaFlower': '📍 Southwest Flower Garden',
            'ow.areaCrystal': '📍 Southeast Crystal Garden',
            'ow.areaRoad': '📍 Numeria Town Avenue',

            // Districts
            'dist.stage_gate.name': 'Exam Stage Gate',
            'dist.stage_gate.sub': 'Enter Number & Physics Trials',
            'dist.library.name': 'Grand Library',
            'dist.library.sub': 'Read Books & Formula Guides',
            'dist.market.name': 'Market & Tool Shop',
            'dist.market.sub': 'Buy Tools & Rare Books',
            'dist.altar.name': 'Ability & Gacha Altar',
            'dist.altar.sub': 'Manage Slots & Spin Crystals',

            // Quick Menu & Pause
            'qm.title': 'Quick Menu',
            'qm.desc': 'Fast access to your bag, ability altar, guidebook, and character without leaving town.',
            'qm.bagTitle': 'Bag / Inventory',
            'qm.bagDesc': 'Study books, tools & Scientific Calculator',
            'qm.altarTitle': 'Altar & Gacha',
            'qm.altarDesc': 'Manage 5 ability slots & spin crystals',
            'qm.guideTitle': 'Guidebook',
            'qm.guideDesc': 'Map, Boss rules, Endless & tips',
            'qm.rosterTitle': 'Character & Aura',
            'qm.rosterDesc': 'Switch active hero, aura & accessories',
            'qm.questTitle': 'Quests & Missions',
            'qm.questDesc': 'Claim Gold, EXP & Spin Token rewards',
            'qm.achTitle': 'Achievements & Stats',
            'qm.achDesc': 'View Trophy Room & adventure records',
            'qm.claimable': '{n} Ready',

            'pause.title': 'System Menu',
            'pause.resume': '▶️ Resume Adventure',
            'pause.settings': '⚙️ Settings',
            'pause.lobby': '🏠 Return to Lobby',

            // Settings
            'set.title': 'Game Settings',
            'set.langLabel': '🌐 Language / Bahasa',
            'set.bgm': '🎵 Background Music (Lo-Fi / Chiptune)',
            'set.bgmVol': 'BGM Volume',
            'set.sfx': '🔊 Sound Effects (SFX)',
            'set.sfxVol': 'SFX Volume',
            'set.particles': '✨ Smooth Animations & Particles',
            'set.saveTitle': '💾 Backup / Restore Save (Export & Import)',
            'set.savePlaceholder': 'Click "Export Code" to copy your save, or paste a NUM1:... / JSON code here and click "Import Save".',
            'set.export': '📤 Export Code',
            'set.download': '⬇️ Download .json',
            'set.import': '📥 Import Save',
            'set.reset': '⚠️ Reset All Game Data',

            // Credits
            'cred.title': 'Developer Credits',
            'cred.by': 'Created by:',
            'cred.desc': 'Game Concept: A blend of Number Guessing, 2D Mini Open-World RPG, Math & Physics Learning, and Anime Characters.',

            // Level Titles
            'lv.1': 'Novice',
            'lv.3': 'Junior Analyst',
            'lv.5': 'Numeria Scholar',
            'lv.8': 'Logic Master',
            'lv.10': 'Numeria Legend',

            // Quests
            'quest.modalTitle': 'Academy Quest Board & Missions',
            'quest.claim': '🎁 Claim Reward',
            'quest.done': '✅ Completed',
            'quest.replayBoss': '🎬 Replay Boss Epilogue',
            'quest.replayPhysics': '🎬 Replay Physics Epilogue',
            'quest.q_talk_npcs.title': 'Greet Academy Friends',
            'quest.q_talk_npcs.desc': 'Talk to 2 different character NPCs in Numeria Town.',
            'quest.q_clear_stage1.title': 'Logic Warm-Up',
            'quest.q_clear_stage1.desc': 'Clear Stage 1 in the Math track.',
            'quest.q_read_book.title': 'Archive Scholar',
            'quest.q_read_book.desc': 'Read at least 1 study book in the Grand Library.',
            'quest.q_clear_physics.title': 'Physics Experiment',
            'quest.q_clear_physics.desc': 'Clear 1 stage in the Physics CLO 1 track.',
            'quest.q_endless_wave3.title': 'Endless Endurance',
            'quest.q_endless_wave3.desc': 'Reach at least Wave 3 in Endless Mode.',
            'quest.q_defeat_boss.title': 'Guardian Vanquisher',
            'quest.q_defeat_boss.desc': 'Defeat the Stage 5 Boss (Calculus Altar).',
            'quest.q_fish_catch.title': 'Relaxed Angler',
            'quest.q_fish_catch.desc': 'Catch 3 fish at the Northwest Pond with Pak Kaito.',

            // Achievements
            'ach.modalTitle': 'Trophy Room & Adventurer Stats',
            'ach.progress': '🏆 {done} / {total} Achievements Unlocked',
            'ach.unlocked': 'UNLOCKED',
            'ach.locked': 'LOCKED',
            'ach.stat.level': 'Level & Title',
            'ach.stat.stages': 'Stages Cleared',
            'ach.stat.boss': 'Bosses Defeated',
            'ach.stat.endless': 'Endless Record',
            'ach.stat.fish': 'Fish Caught',
            'ach.stat.books': 'Books Read',
            'ach.ach_first_step.title': 'First Step',
            'ach.ach_first_step.desc': 'Clear at least 1 Math Stage.',
            'ach.ach_bookworm.title': 'Archive Bookworm',
            'ach.ach_bookworm.desc': 'Read at least 2 books in the Grand Library.',
            'ach.ach_social.title': 'Friend of Numeria',
            'ach.ach_social.desc': 'Talk to 4 different NPCs in Numeria Town.',
            'ach.ach_fisher.title': 'Skilled Angler',
            'ach.ach_fisher.desc': 'Catch at least 3 fish at the Northwest Pond.',
            'ach.ach_physicist.title': 'Physics CLO 1 Graduate',
            'ach.ach_physicist.desc': 'Clear all Physics Stages F1, F2, and F3.',
            'ach.ach_endless5.title': 'Unstoppable',
            'ach.ach_endless5.desc': 'Reach at least Wave 5 in Endless Mode.',
            'ach.ach_boss_slayer.title': 'Guardian Slayer',
            'ach.ach_boss_slayer.desc': 'Defeat the Stage 5 Boss (Calculus Altar).',
            'ach.ach_fashion.title': 'Scholar Style',
            'ach.ach_fashion.desc': 'Own at least 2 Overworld Sprite Accessories.',
            'ach.ach_level5.title': 'Numeria Scholar',
            'ach.ach_level5.desc': 'Reach Level 5 on your character profile.',
            'ach.ach_quest_master.title': 'Academy Hero',
            'ach.ach_quest_master.desc': 'Claim rewards from at least 4 Academy Quests.',

            // NPC Dialogue
            'npc.activeRole': 'Active Character',
            'npc.next': '💬 Next ▶',
            'npc.replay': '🔄 Replay Chat',
            'npc.close': 'Close (ESC)',
            'npc.fishBtn': '🎣 Start Fishing!',
            'npc.hintHtml': 'Click text or press <b>SPACE</b> to continue',

            // Fishing Mini-Game
            'fish.modalTitle': 'Numeria Fishing Pond (Pak Kaito)',
            'fish.caughtLabel': 'Caught:',
            'fish.goldLabel': 'Gold',
            'fish.ready': '🎣 Ready to fish at Numeria Pond! Click "Cast Line" or press SPACE.',
            'fish.casting': '🌊 Line cast into the pond... waiting for a bite...',
            'fish.bite': '🐟 FISH ON! Press SPACE or click PULL inside the green/gold zone!',
            'fish.btnCast': '🎣 Cast Line (SPACE)',
            'fish.btnWait': '⏳ Waiting for Fish...',
            'fish.btnPull': '⚡ PULL LINE NOW! (SPACE)',
            'fish.legendGreen': '■ Green Zone = Common Fish',
            'fish.legendGold': '■ Gold Zone = Rare / Legendary Fish',
            'fish.winRare': '🌟 PERFECT CATCH!',
            'fish.winNormal': '✨ Nice Catch!',
            'fish.winMiss': '😅 Just Missed!',
            'fish.rarity.rare': 'RARE',
            'fish.rarity.legend': 'LEGENDARY',
            'fish.rarity.normal': 'COMMON',
            'fish.rarity.miss': 'CONSOLATION',

            // Stage UI
            'stage.forfeit': '🏳️ Back to Town',
            'stage.submit': 'Guess!',
            'stage.winTitle': 'Outstanding Victory!',
            'stage.loseTitle': 'Challenge Failed!',
            'stage.continue': 'Continue Adventure ➡️',
            'stage.tabMath': '📐 Math',
            'stage.tabPhysics': '⚛️ Physics CLO 1',
            'stage.tabBoss': '🐉 Boss Battle',
            'stage.tabEndless': '🔥 Endless Mode',

            // Toasts
            'toast.levelUp': '⭐ LEVEL UP! Lv.{lv} ({title}) • Bonus +{gold} Gold!',
            'toast.questDone': '📜 Quest Complete: "{title}"! Claim your reward in Quick Menu (TAB).',
            'toast.questClaimed': '🎁 Claimed "{title}": +{gold} Gold, +{exp} EXP{bonus}!',
            'toast.achUnlocked': '🏆 Achievement Unlocked: "{title}"!',
            'toast.accLocked': '🔒 Requires Level {lv} to unlock {name}!',
            'toast.accNoGold': '🪙 Not enough Gold! Need {cost} Gold for {name}.',
            'toast.accBought': '✨ Accessory "{name}" purchased & equipped!',
            'toast.saveExported': '📤 Save Code exported & copied to clipboard!',
            'toast.saveDownloaded': '⬇️ Save file .json downloaded!',
            'toast.saveImported': '📥 Save loaded! Your progress has been restored.',
            'toast.importEmpty': 'Save code is empty.',
            'toast.importInvalid': 'Invalid save format.',
            'toast.importWrongApp': 'Save data does not belong to Numeria Chronicles.',
            'toast.importFail': 'Failed to read save code. Make sure the code is complete.',

            // Character Roles & NPC Areas
            'char.role.alya': 'High Intellect / Analyst',
            'char.role.ren': 'High Focus / Time Manipulator',
            'char.role.kanna': 'Extreme Intuition / Token Harvester',
            'char.role.daisuke': 'Max Speed / Rapid Guesser',
            'char.role.elena': 'Balanced / Book Master',
            'char.role.kaito': 'Numeria Master Angler',
            'npc.area.alya': 'Northeast Study Garden',
            'npc.area.ren': 'Southeast Crystal Garden',
            'npc.area.kanna': 'Southwest Flower Garden',
            'npc.area.daisuke': 'Northwest Pond Bridge',
            'npc.area.elena': 'East Library Veranda',
            'npc.area.kaito': 'Northwest Pond Bank',

            // Visual Novel Prologue / Epilogue UI
            'vn.skip': '⏭️ Skip Cutscene',
            'vn.intercomTitle': '📢 ACADEMY INTERCOM',
            'vn.labyrinthLoc': 'Numeric Labyrinth • Field Trial',
            'vn.morningSuffix': 'Morning',
            'vn.phase': 'Phase',
            'vn.next': 'Click screen or press [SPACE] to continue ▼',
            'vn.enterWorld': 'Click screen or press [SPACE] to enter Numeria World ▶',
            'vn.headmaster': 'Headmaster of Numeria Academy',
            'vn.narrator': 'Narration',

            // Patch 1.2B: Quick Menu Daily/Review, Topic Mastery, Paid Hint, Patch Notes
            'qm.dailyTitle': 'Daily Challenge',
            'qm.dailyDesc': '5 mixed Math & Physics questions + Streak bonus',
            'qm.reviewTitle': 'Review Mistakes',
            'qm.reviewDesc': 'Re-practice questions you previously missed',
            'topic.algebra': 'Algebra & Equations',
            'topic.calculus': 'Calculus & Derivatives',
            'topic.units': 'Units & Sig Figs',
            'topic.vectors': '2D / 3D Vectors',
            'topic.kinematics': 'Kinematics',
            'topic.dynamics': 'Newtonian Dynamics',
            'ach.masteryTitle': '📊 Topic Mastery',
            'ach.openReviewBtn': '🔁 Review Mistakes ({n})',
            'mastery.noData': 'No attempts yet',
            'mastery.needsPractice': 'Needs practice',
            'hint.tier1Btn': '💡 Key Formula ({cost} 🪙)',
            'hint.tier2Btn': '💡 First Step ({cost} 🪙)',
            'hint.maxUsed': '💡 Paid Hint (Max)',
            'hint.tier1Label': 'Key Formula',
            'hint.tier2Label': 'First Step',
            'hint.noGold': 'Not enough Gold! You need {cost} Gold for this hint.',
            'dr.modalTitle': 'Daily Challenge & Review Mistakes',
            'dr.tabDaily': '📅 Daily Challenge',
            'dr.tabReview': '🔁 Review Mistakes',
            'dr.readyTag': 'READY',
            'dr.doneTag': 'DONE',
            'dr.streakBadge': '🔥 Streak: {n} day(s) (Best: {best})',
            'dr.subjMath': '📐 Math / Calculus',
            'dr.subjPhysics': '⚛️ Physics CLO 1',
            'dr.submitBtn': 'Submit & Check ✓',
            'dr.calcBtn': '🧮 Calculator',
            'dr.nextBtn': 'Next Question ➡️',
            'dr.finishBtn': 'View Results 🏁',
            'dr.closeBtn': 'Close',
            'dr.invalidInput': 'Please enter a valid number first (e.g. 12 or 34.17)!',
            'dr.correctTitle': 'Correct Answer!',
            'dr.wrongTitle': 'Not Quite — Review the Steps',
            'dr.keyLabel': 'Answer',
            'dr.formulaTitle': 'Key Formula',
            'dr.stepsTitle': 'Step-by-Step Calculation',
            'dr.reviewCleared': 'Awesome! Mastered and cleared from your mistakes queue.',
            'dr.alreadyDoneTitle': 'Today’s Daily Challenge Complete!',
            'dr.alreadyDoneDesc': 'Today’s score: {score}/5 • Active streak: {streak} consecutive day(s). Come back tomorrow for a fresh set!',
            'dr.totalDone': 'Total Cleared',
            'dr.practiceAgain': '🔁 Practice Today’s Set Again (No Extra Rewards)',
            'dr.practiceDoneNote': 'Practice run complete — today’s daily reward was already claimed.',
            'dr.dailyFinishTitle': 'Daily Challenge Complete!',
            'dr.dailyFinishScore': 'You answered {score} out of {total} mixed questions correctly today.',
            'dr.reviewEmptyTitle': 'No Mistakes Recorded Yet!',
            'dr.reviewEmptyDesc': 'Any missed questions in the Physics Arena or Daily Challenge will automatically appear here for spaced review.',
            'dr.reviewFinishTitle': 'Review Session Complete!',
            'dr.reviewFinishDesc': 'You solved {score} out of {total} questions. Remaining in queue: {remaining}.',
            'pn.modalTitle': 'Patch Notes & Changelog',
            'pn.sub': 'Version history of Numeria Chronicles from initial launch to the latest update.',
            'touch.action': 'Action',
            'touch.talk': 'Talk',
            'touch.enter': 'Enter',
            'touch.open': 'Open'
        }
    };

    // English 2-way NPC conversations (ID stays in overworld.js as default)
    const NPC_CONVO_EN = {
        playerReplies: {
            alya: {
                ack: 'Interesting! I will note that down to make my analysis even sharper.',
                outro: 'Thanks for the tip. Let us conquer Numeria’s challenges together!'
            },
            ren: {
                ack: 'Makes sense. With proper timing, anything can be overcome.',
                outro: 'Understood. See you around the plaza later.'
            },
            kanna: {
                ack: 'Ooh, that sounds super fun! My intuition says today is our lucky day!',
                outro: 'Awesome, thanks a bunch! Good luck to you too!'
            },
            daisuke: {
                ack: 'Nice! Sounds like a real challenge—I cannot wait to try it!',
                outro: 'Got it, leave it to me! Heading to the arena now!'
            },
            elena: {
                ack: 'A valuable note. Combining theory with field practice is always the best method.',
                outro: 'Thank you for the chat. Let us keep expanding our knowledge in Numeria!'
            }
        },
        npcs: {
            alya: [
                { side: 'npc', mood: 'happy', text: 'Hello! I am organizing sequence and calculus notes right in front of the Quest Board.' },
                { side: 'player', mood: 'thinking', text: 'Any quick tips for tackling tricky Physics or Calculus problems?' },
                { side: 'npc', mood: 'determined', text: 'Use the Scientific Calculator in your Bag (TAB) for trigonometry, and check the Quest Board behind me for bonus Gold & EXP!' },
                { side: 'player', mood: 'happy', replyKey: 'outro' }
            ],
            ren: [
                { side: 'npc', mood: 'idle', text: 'Time flows calmly in Numeria today... but inside the Boss arena, every second counts.' },
                { side: 'player', mood: 'surprised', text: 'How much does answer speed matter against the Stage 5 Boss?' },
                { side: 'npc', mood: 'determined', text: 'Answering within 12 seconds triggers a 35-damage CRITICAL hit! And try Endless Mode to practice combos.' },
                { side: 'player', mood: 'determined', replyKey: 'ack' }
            ],
            kanna: [
                { side: 'npc', mood: 'happy', text: 'Hey hey! The flowers near the Market are blooming bright today—a sign of huge luck!' },
                { side: 'player', mood: 'happy', text: 'You are always full of energy! Anything good to check out at the Shop or Altar?' },
                { side: 'npc', mood: 'determined', text: 'Stock up on Focus Potions at the Market for +15s in Stages, then spin the Crystal at the South Altar!' },
                { side: 'player', mood: 'happy', replyKey: 'outro' }
            ],
            daisuke: [
                { side: 'npc', mood: 'happy', text: 'Yo! Running around Numeria Town feels so spacious now, right? Perfect warm-up!' },
                { side: 'player', mood: 'thinking', text: 'You look pumped up. What is your go-to strategy for tough exams?' },
                { side: 'npc', mood: 'determined', text: 'Speed and focus! With me you get +50% town speed and Instant Recovery in Stages. Let us crush the Boss!' },
                { side: 'player', mood: 'determined', replyKey: 'ack' }
            ],
            elena: [
                { side: 'npc', mood: 'happy', text: 'Welcome to central Numeria. Have you read the Physics CLO 1 books at the Grand Library?' },
                { side: 'player', mood: 'thinking', text: 'Besides helping with exam questions, do Library books give any other bonuses?' },
                { side: 'npc', mood: 'determined', text: 'Reading new books grants EXP, completes the Archive Quest, and saves them to your Bag (TAB) forever!' },
                { side: 'player', mood: 'happy', replyKey: 'outro' }
            ],
            kaito: [
                { side: 'npc', mood: 'happy', text: 'Ho-ho! The pond water is crystal clear today! Prime Koi and Legendary Goldfish are biting!' },
                { side: 'player', mood: 'surprised', text: 'Whoa, can we go fishing here at Numeria Pond, Pak Kaito?' },
                { side: 'npc', mood: 'determined', text: 'Of course! Click "🎣 Start Fishing!" below, then pull the line right inside the green or gold zone!' },
                { side: 'player', mood: 'happy', text: 'Awesome, Pak Kaito! Time to relax and hunt for rare fish!' }
            ]
        }
    };

    function getLang() {
        const l = Numeria.playerState && Numeria.playerState.language;
        return l === 'en' ? 'en' : 'id';
    }

    function t(key, params) {
        const lang = getLang();
        let str = (DICT[lang] && DICT[lang][key] !== undefined)
            ? DICT[lang][key]
            : (DICT.id[key] !== undefined ? DICT.id[key] : key);
        if (params && typeof params === 'object') {
            Object.keys(params).forEach(k => {
                str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(params[k]));
            });
        }
        return str;
    }

    function applyI18n() {
        const lang = getLang();
        document.documentElement.lang = lang;

        document.querySelectorAll('[data-i18n]').forEach(el => {
            el.innerText = t(el.dataset.i18n);
        });
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            el.innerHTML = t(el.dataset.i18nHtml);
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = t(el.dataset.i18nPlaceholder);
        });

        // Update language switchers in Lobby & Settings
        const lobbyBtn = document.getElementById('btn-lang-toggle-lobby');
        if (lobbyBtn) {
            lobbyBtn.innerText = lang === 'en' ? '🌐 EN ⇄ ID' : '🌐 ID ⇄ EN';
        }
        const btnId = document.getElementById('btn-lang-id');
        const btnEn = document.getElementById('btn-lang-en');
        if (btnId) btnId.classList.toggle('active', lang === 'id');
        if (btnEn) btnEn.classList.toggle('active', lang === 'en');

        if (Numeria.updateHUD) Numeria.updateHUD();
        if (Numeria.QuestManager && document.getElementById('modal-quests')?.classList.contains('active')) {
            Numeria.QuestManager.render();
        }
        if (Numeria.AchievementManager && document.getElementById('modal-achievements')?.classList.contains('active')) {
            Numeria.AchievementManager.render();
        }
        if (Numeria.PatchNotesManager && document.getElementById('modal-patch-notes')?.classList.contains('active')) {
            Numeria.PatchNotesManager.render();
        }
        if (Numeria.DailyReviewManager && Numeria.DailyReviewManager.isOpen()) {
            Numeria.DailyReviewManager.renderHeaderMeta();
            Numeria.DailyReviewManager.updateTabBadges();
            Numeria.DailyReviewManager.updatePaidHintButton();
        }
    }

    function setLang(lang) {
        const next = (lang === 'en') ? 'en' : 'id';
        if (Numeria.playerState) {
            Numeria.playerState.language = next;
            if (Numeria.saveGame) Numeria.saveGame();
        }
        applyI18n();
        if (Numeria.showToast) {
            Numeria.showToast(next === 'en' ? '🌐 Language switched to English!' : '🌐 Bahasa diubah ke Bahasa Indonesia!', '#4fc3f7');
        }
    }

    // Full English Prologue Scripts (5 characters x 7 lines matching data.js structure)
    const PROLOGUE_SCRIPTS_EN = {
        alya: {
            classroom: 'Class 2-A Logic',
            lines: [
                { phase: 1, speakerType: 'character', mood: 'happy', text: 'Phew... finally finished! Derivatives, linear equations, and SI unit conversions—all neatly summarized in one notebook.' },
                { phase: 1, speakerType: 'character', mood: 'thinking', text: 'Wait... if the Logic Exam today includes Physics vectors too, I should double-check my trigonometric decomposition formulas.' },
                { phase: 1, speakerType: 'character', mood: 'idle', text: 'The morning breeze feels calm. Nothing beats starting the day with clear logic and clean calculations.' },
                { phase: 2, speakerType: 'intercom', mood: 'surprised', effect: 'intercom_bell', text: 'Attention all students of Numeria Academy! Today’s Written Logic Exam has been upgraded into a LIVE FIELD TRIAL!' },
                { phase: 2, speakerType: 'intercom', mood: 'thinking', text: 'Prepare yourselves—activating the Numeric Labyrinth projection across all classrooms in 3... 2... 1!' },
                { phase: 3, speakerType: 'narrator', mood: 'surprised', effect: 'transform_labyrinth', text: 'A surge of cyan light sweeps across the desks! The classroom dissolves into glowing stone avenues and ancient mathematical portals.' },
                { phase: 3, speakerType: 'character', mood: 'determined', text: 'A live Numeric Labyrinth? Perfect! Let us analyze every pattern and clear every stage in Numeria!' }
            ]
        },
        ren: {
            classroom: 'Class 2-B Focus',
            lines: [
                { phase: 1, speakerType: 'character', mood: 'idle', text: 'Tick... tock... Seven minutes before the morning bell. Every second wasted is a calculation left unfinished.' },
                { phase: 1, speakerType: 'character', mood: 'thinking', text: 'People panic when the timer drops below ten seconds. Yet that is precisely when clarity matters most.' },
                { phase: 1, speakerType: 'character', mood: 'idle', text: 'My pocket watch is calibrated. Whatever exam they throw at us today, I will bend time to my rhythm.' },
                { phase: 2, speakerType: 'intercom', mood: 'surprised', effect: 'intercom_bell', text: 'Attention all students of Numeria Academy! Today’s exam is now a real-time Field Trial inside the Numeric Labyrinth!' },
                { phase: 2, speakerType: 'intercom', mood: 'thinking', text: 'Every puzzle is timed. Stay sharp—initiating spatial projection in 3... 2... 1!' },
                { phase: 3, speakerType: 'narrator', mood: 'surprised', effect: 'transform_labyrinth', text: 'Violet energy ripples through the air! The classroom floor transforms into the grand cobblestone plaza of Numeria.' },
                { phase: 3, speakerType: 'character', mood: 'determined', text: 'Timed trials? Just my specialty. With Time Stop on my side, not even the Boss will outpace me.' }
            ]
        },
        kanna: {
            classroom: 'Class 1-C Casual',
            lines: [
                { phase: 1, speakerType: 'character', mood: 'happy', text: 'Yay! I found a four-leaf clover on the way to school today! That means my luck gauge is at 100%!' },
                { phase: 1, speakerType: 'character', mood: 'thinking', text: 'Hmm, I only skimmed half the math notes last night... good thing my intuition never lets me down!' },
                { phase: 1, speakerType: 'character', mood: 'happy', text: 'I wonder if the Academy Market has new lucky charms or Gacha Crystals today!' },
                { phase: 2, speakerType: 'intercom', mood: 'surprised', effect: 'intercom_bell', text: 'Attention all students! Today’s exam is officially a Live Field Trial inside the Numeric Labyrinth!' },
                { phase: 2, speakerType: 'intercom', mood: 'thinking', text: 'Earn Gold, Spin Tokens, and rare abilities as you clear stages! Launching projection in 3... 2... 1!' },
                { phase: 3, speakerType: 'narrator', mood: 'surprised', effect: 'transform_labyrinth', text: 'Sparkling emerald and gold light fills the room! The desks vanish, revealing the vibrant pixel world of Numeria Town.' },
                { phase: 3, speakerType: 'character', mood: 'determined', text: 'Whoa, awesome!! Let us harvest tons of Gold and Tokens—lucky streak, here I come!' }
            ]
        },
        daisuke: {
            classroom: 'Class 2-D Tactics',
            lines: [
                { phase: 1, speakerType: 'character', mood: 'determined', text: 'Alright! Warm-up done, hoodie zipped, brain locked in—today I am smashing the fastest clear record!' },
                { phase: 1, speakerType: 'character', mood: 'idle', text: 'Sitting still for a two-hour written test is way too boring. I need real action and speed!' },
                { phase: 1, speakerType: 'character', mood: 'thinking', text: 'Wait, why are the classroom lights flickering? Is the Academy pulling another surprise event?' },
                { phase: 2, speakerType: 'intercom', mood: 'surprised', effect: 'intercom_bell', text: 'Attention all students! Forget written tests—today is a Live Field Trial inside the Numeric Labyrinth!' },
                { phase: 2, speakerType: 'intercom', mood: 'happy', text: 'Speed, combos, and rapid deduction will be rewarded! Activating portal in 3... 2... 1!' },
                { phase: 3, speakerType: 'narrator', mood: 'surprised', effect: 'transform_labyrinth', text: 'A bolt of golden wind flashes across the room! The academy transforms into the expansive town of Numeria.' },
                { phase: 3, speakerType: 'character', mood: 'determined', text: 'YES!! Now THAT is what I call an exam! Watch my Wind Stride tear through every stage!' }
            ]
        },
        elena: {
            classroom: 'Class 3-A Archive',
            lines: [
                { phase: 1, speakerType: 'character', mood: 'idle', text: 'A quiet morning in the Archive classroom... nothing is more reassuring than the scent of ancient formula tomes.' },
                { phase: 1, speakerType: 'character', mood: 'thinking', text: 'Newton’s Laws, vector resolution, prime number theory—every riddle in this academy has a key hidden in the books.' },
                { phase: 1, speakerType: 'character', mood: 'happy', text: 'Once you understand the underlying principle, even the hardest puzzle becomes crystal clear.' },
                { phase: 2, speakerType: 'intercom', mood: 'surprised', effect: 'intercom_bell', text: 'Attention all students of Numeria Academy! Today’s examination will take place live inside the Numeric Labyrinth!' },
                { phase: 2, speakerType: 'intercom', mood: 'thinking', text: 'The Grand Library will remain open to aid your journey. Initiating transformation in 3... 2... 1!' },
                { phase: 3, speakerType: 'narrator', mood: 'surprised', effect: 'transform_labyrinth', text: 'Crimson runes glow across the floor! The classroom opens into the sunlit plaza and Grand Library of Numeria.' },
                { phase: 3, speakerType: 'character', mood: 'determined', text: 'Very well. With my tome in hand and knowledge as my guide, let us unravel every mystery of Numeria!' }
            ]
        }
    };

    function getEpilogueEn(type, char) {
        const firstName = char.name.split(' ')[0];
        const isPhysics = (type === 'physics');
        return {
            classroom: isPhysics ? 'Physics CLO 1 Laboratory' : 'Numeria Calculus Altar',
            lines: isPhysics ? [
                { phase: 3, speakerType: 'narrator', mood: 'happy', text: `All Physics CLO 1 trials—Units & Measurement, Vectors, and Kinematics & Newton’s Laws—have been conquered by ${char.name}!` },
                { phase: 3, speakerType: 'intercom', mood: 'idle', effect: 'intercom_bell', text: `Congratulations, ${firstName}! You have proven true mastery of analytical physics both in theory and inside the Numeric Labyrinth.` },
                { phase: 1, speakerType: 'character', mood: 'happy', text: 'Formulas are never just memorization—once you grasp the logic behind them, every problem can be solved step by step!' },
                { phase: 1, speakerType: 'character', mood: 'determined', text: 'Our adventure in Numeria is far from over. Let us return to town, finish more quests, and set new records!' }
            ] : [
                { phase: 3, speakerType: 'narrator', mood: 'determined', text: `Golden light illuminates the Calculus Altar! The Stage 5 Guardian Boss finally falls before ${char.name}’s sharp deduction.` },
                { phase: 3, speakerType: 'intercom', mood: 'surprised', effect: 'intercom_bell', text: `Extraordinary, ${firstName}! The Numeric Labyrinth is stable once more. You officially earn the honor of Guardian Vanquisher!` },
                { phase: 1, speakerType: 'character', mood: 'happy', text: 'We actually did it! Thanks to all the books, tools, and abilities that helped us reach this moment.' },
                { phase: 1, speakerType: 'character', mood: 'determined', text: 'Now let us head back to Numeria Town—Endless Mode, Physics trials, and Academy Quests still await!' }
            ]
        };
    }

    Numeria.I18n = { DICT, NPC_CONVO_EN, PROLOGUE_SCRIPTS_EN, getEpilogueEn, getLang, t, applyI18n, setLang };
    Numeria.t = t;
    Numeria.getLang = getLang;
    Numeria.setLang = setLang;
    Numeria.applyI18n = applyI18n;
})();
