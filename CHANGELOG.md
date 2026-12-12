# Changelog — Numeria Chronicles

All notable changes to **Numeria Chronicles** by **Zenkahon** are documented here (Bahasa Indonesia & English).

---

## [1.2] — 2026-12-12 (Retention, Adaptive Study & Polish)
### Bahasa Indonesia
- **Tantangan Harian Offline (Daily Challenge):** 5 soal campuran setiap hari (**2 Matematika/Kalkulus + 3 Fisika CLO 1**) berbasis *seed* tanggal (`YYYYMMDD`), lengkap dengan sistem **Streak Harian**, bonus Koin/EXP/Token, dan integrasi Kalkulator Ilmiah.
- **Mode Ulas Kesalahan (Review Mistakes):** Soal yang salah dijawab di Arena Fisika maupun Tantangan Harian otomatis masuk antrean ulas (FIFO maks 30 soal) agar bisa dilatih ulang dengan hadiah saat berhasil dikuasai.
- **Bar Penguasaan per Topik (Topic Mastery):** Grafik progres akurasi untuk 6 topik (Aljabar, Kalkulus, Satuan, Vektor, Kinematika, Dinamika) di dalam Trophy Room.
- **Hint Bertahap Berbiaya Koin:** Khusus Arena Fisika & Tantangan Harian — Tahap 1 (*Rumus Kunci*, 20 Koin) dan Tahap 2 (*Langkah Awal*, 35 Koin).
- **Battle Juice:** Efek getar arena, percikan partikel, angka melayang, dan nada SFX naik secara musikal mengikuti combo.
- **Catatan Pembaruan (Patch Notes):** Tombol `PATCH 1.2` interaktif di Lobby lengkap dengan indikator `NEW` sekali muncul (ID & EN).
- **Polish Visual & Kecepatan Overworld:** Lobby Split 2 Kolom bergaya Anime RPG, panah vektor CSS tajam (0 kotak `□`), serta normalisasi kecepatan jalan Overworld berbasis `deltaTime` (konsisten di 60Hz–144Hz, Daisuke `+30%`).
- **Mobile-Friendly Polish:** Tata letak responsif penuh untuk HP (Portrait & Landscape) tanpa mengubah tampilan Laptop/PC sedikit pun, dilengkapi **D-Pad 4 arah** + **Tombol Interaksi besar** khusus layar sentuh serta minimap otomatis berpindah ke kanan atas agar bebas dari jempol.
- **Fondasi Kode & Save v2:** Modularisasi `overworld.js` menjadi `ow_sprites.js`, `ow_map.js`, `ow_dialogue.js`, dan `overworld.js`; penambahan `schemaVersion = 2` + `migrateSave()` + autosave `visibilitychange`/`pagehide`; serta *fuzz-test* 12.000+ soal Fisika.

### English
- **Offline Daily Challenge:** 5 mixed questions daily (**2 Math/Calculus + 3 Physics CLO 1**) powered by a deterministic date seed (`YYYYMMDD`) with daily Streak rewards and built-in Scientific Calculator support.
- **Review Mistakes Mode:** Missed Physics Arena & Daily Challenge questions are automatically queued (FIFO cap 30) for spaced review with bonus rewards when mastered.
- **Topic Mastery Bars:** Per-topic accuracy progress bars across 6 Math & Physics topics inside the Trophy Room.
- **Tiered Paid Hints:** Tailored for Physics Arena & Daily Challenge — Tier 1 (*Key Formula*, 20 Gold) and Tier 2 (*First Step*, 35 Gold).
- **Battle Juice:** Arena screen shake, spark burst particles, floating callouts, and ascending combo-pitch SFX.
- **In-Game Patch Notes:** Clickable `PATCH 1.2` Lobby badge with a one-time `NEW` indicator (ID & EN).
- **Visual & Overworld Calibration:** Split 2-Column Anime RPG Lobby, crisp CSS vector arrows (0 tofu boxes), and `deltaTime`-normalized Overworld movement speed (consistent across 60Hz–144Hz, Daisuke `+30%`).
- **Mobile-Friendly Polish:** Full responsive smartphone layout (Portrait & Landscape) with zero impact on Desktop/Laptop views, featuring a **4-way Touch D-Pad**, **large Interact button**, and adaptive top-right minimap placement.
- **Architecture & Save Schema v2:** Split `overworld.js` into 4 clean modules (`ow_sprites.js`, `ow_map.js`, `ow_dialogue.js`, `overworld.js`); added `schemaVersion = 2`, `migrateSave()`, `visibilitychange`/`pagehide` autosave, and 12,000+ Physics fuzz-test coverage.

---

## [1.1] — 2026-12-09 (Bilingual Edition)
### Bahasa Indonesia
- Pengalih bahasa instan **Indonesia ⇄ Inggris** di Lobby & Pengaturan.
- Terjemahan UI inti, Menu Cepat, Overworld, Quest, Trophy Room, Mini-game Mancing, Dialog NPC 2 Arah, Toast, serta seluruh Prolog & Epilog Visual Novel.

### English
- Instant **Indonesian ⇄ English** switcher in Lobby & Settings.
- Full bilingual coverage for core UI, Quick Menu, Overworld, Quests, Trophy Room, Fishing, 2-Way NPC Dialogues, Toast alerts, and all Visual Novel Prologues & Epilogues.

---

## [1.0] — 2026-12-09 (Full Town Release)
### Bahasa Indonesia
- Overworld 2D `2000×1400` berbasis grid 32px dengan kamera smooth, minimap interaktif, kolisi AABB, 5 sprite chibi, dan 5 aksesoris sprite.
- Dialog NPC 2 arah ala Visual Novel, Mini-game Mancing Pak Kaito, 7 Quest Akademi, 10 Prestasi Trophy Room, Boss Stage 5, Mode Endless, dan Arena Fisika CLO 1.
- BGM Web Audio prosedural (Lo-Fi Kota & Chiptune Battle) + Export/Import Save (`NUM1:` & `.json`).

### English
- `2000×1400` 32px-grid 2D Overworld with smooth camera, clickable minimap, AABB collisions, 5 chibi sprites, and 5 sprite accessories.
- 2-way animated NPC Dialogue stage, Pak Kaito Fishing mini-game, 7 Academy Quests, 10 Trophy Room Achievements, Boss Stage 5, Endless Mode, and Physics CLO 1 Arena.
- Procedural Web Audio BGM (Town Lo-Fi & Battle Chiptune) + Save Export/Import (`NUM1:` & `.json`).
