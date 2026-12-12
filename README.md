# 🌌 Numeria Chronicles — Patch 1.2

<p align="center">
  <b>2D Anime Math & Physics Educational RPG • Bilingual (ID & EN) • Mobile-Friendly • 100% Offline</b><br/>
  <a href="https://zenkahon-gif.github.io/GameWeb-Numerical-Chronichle/"><b>▶️ Main Online / Play Online (GitHub Pages)</b></a> •
  <a href="CHANGELOG.md"><b>📋 Patch Notes (CHANGELOG)</b></a> •
  <a href="#-bahasa-indonesia">🇮🇩 Bahasa Indonesia</a> •
  <a href="#-english">🇬🇧 English</a>
</p>

> **Created by:** **Zenkahon**  
> **Repository:** https://github.com/zenkahon-gif/GameWeb-Numerical-Chronichle  
> **Live Demo:** https://zenkahon-gif.github.io/GameWeb-Numerical-Chronichle/

---

## 🇮🇩 Bahasa Indonesia

**Numeria Chronicles** adalah game **2D Anime RPG Edukasi Matematika & Fisika** berbasis browser (HTML5 Canvas, Vanilla JavaScript, CSS) yang berjalan **100% offline** tanpa dependensi eksternal.

### ✨ Fitur Utama (Patch 1.2 — Retention, Study & Mobile Edition)
- **📅 Tantangan Harian Offline & 🔁 Mode Ulas Kesalahan (Baru di 1.2!)** — 5 soal campuran setiap hari (**2 Matematika/Kalkulus + 3 Fisika CLO 1**) berbasis *seed* tanggal (`YYYYMMDD`) lengkap dengan **Streak Harian**, **Ulas Kesalahan**, **Bar Penguasaan per Topik** di Trophy Room, serta **Hint Bertahap Berbiaya Koin** khusus Fisika & Ujian Harian.
- **📱 Mobile-Friendly & 🌐 Bilingual ID/EN** — Tata letak responsif HP (Portrait & Landscape) dengan **D-Pad 4 arah + Tombol Interaksi sentuh**, minimap adaptif, pengalih bahasa instan (`ID ⇄ EN`), Lobby 2 Kolom Anime RPG, serta tombol **Patch Notes** di dalam game.
- **🗺️ Overworld 2D Pixel Art (`2000×1400`)** — Kamera follow halus berbasis `deltaTime` (konsisten di 60Hz–144Hz), *click-to-move*, *sliding collision* (Air Mancur, Kolam + Jembatan Kayu, bangunan, properti), dan **Minimap** interaktif dengan 4 Distrik utama (*Gerbang Ujian*, *Perpustakaan Agung*, *Pasar & Toko*, *Altar Gacha*).
- **💬 5 Karakter Anime & Dialog NPC 2-Arah** — 5 karakter dapat dimainkan (*Alya, Ren, Kanna, Daisuke, Elena*) dengan sprite pixel art `32×40`, dialog 2-arah ala RPG Anime (animasi *talking bounce*, mood + emote, *voice blip* unik tiap karakter), serta **NPC Pak Kaito & Mini-Game Mancing** di tepi Kolam Barat Laut.
- **📐 Matematika, ⚛️ Fisika CLO 1 Dinamis, 🐉 Boss Battle & 🔥 Mode Endless** — Tebak angka logika, aljabar, kalkulus, generator soal fisika dinamis dengan analisis langkah & simbol panah vektor rapi, **Battle Juice** (getar layar, partikel, combo SFX), Boss Stage 5, Mode Endless, serta **Kalkulator Ilmiah (`DEG`)** bawaan.
- **📜 Quest, ⭐ EXP/Level, 🎩 Aksesoris Pixel Art, 🎵 BGM & 💾 Save v2** — Papan Misi & Quest Log, 5 Aksesoris Sprite, Prolog & Epilog VN, musik latar Web Audio (Lo-Fi & Chiptune), 10 Prestasi Trophy Room, serta backup save `NUM1:` / `.json` dengan migrasi otomatis & autosave pindah tab.

> 📋 **Catatan Pembaruan Lengkap (v1.0 → v1.2):** Lihat [CHANGELOG.md](CHANGELOG.md)

### 🎮 Cara Menjalankan
1. **Online:** Buka langsung di [GitHub Pages](https://zenkahon-gif.github.io/GameWeb-Numerical-Chronichle/).
2. **Offline (Browser):** Buka file `index.html` langsung di Chrome / Edge / Firefox.
3. **Server Lokal Python (Disarankan):**
   ```bash
   python main.py
   ```

### ⌨️ Kontrol Singkat
| Tombol | Fungsi |
| :--- | :--- |
| `W A S D` / Panah / Klik Peta | Berjalan di Kota Numeria |
| `E` / `Spasi` | Interaksi bangunan, NPC, & Papan Misi |
| `TAB` | Menu Cepat (Tas, Altar, Panduan, Karakter, Quest, Prestasi) |
| `ESC` | Tutup modal aktif / Menu Sistem (Pause) |

---

## 🇬🇧 English

**Numeria Chronicles** is a browser-based **2D Anime Math & Physics Educational RPG** built with HTML5 Canvas, Vanilla JavaScript, and CSS that runs **100% offline** with zero external dependencies.

### ✨ Key Features (Patch 1.2 — Retention, Study & Mobile Edition)
- **📅 Offline Daily Challenge & 🔁 Review Mistakes (New in 1.2!)** — 5 mixed questions daily (**2 Math/Calculus + 3 Physics CLO 1**) powered by a deterministic date seed (`YYYYMMDD`) with **Daily Streaks**, **Review Mistakes** queue, **Topic Mastery** progress bars in the Trophy Room, and **Tiered Gold Hints** for Physics & Daily trials.
- **📱 Mobile-Friendly & 🌐 Bilingual ID/EN** — Responsive smartphone layouts (Portrait & Landscape) with a **4-way Touch D-Pad + Interact button**, adaptive minimap, instant language toggle (`ID ⇄ EN`), Split 2-Column Anime RPG Lobby, and in-game **Patch Notes**.
- **🗺️ 2D Pixel Art Overworld (`2000×1400`)** — Framerate-independent (`deltaTime`) smooth camera, click-to-move, sliding collision (Fountain, Pond + Wooden Bridge, buildings, props), and an interactive **Minimap** connecting 4 districts (*Exam Gate*, *Grand Library*, *Market & Shop*, *Ability & Gacha Altar*).
- **💬 5 Playable Anime Characters & 2-Way NPC Dialogue** — Play as *Alya, Ren, Kanna, Daisuke,* or *Elena* with `32×40` pixel art sprites, 2-way RPG dialogue (talking bounce, mood gestures, anime emotes, unique Web Audio voice blips), plus **Pak Kaito & the Fishing Mini-Game** at the Northwest Pond.
- **📐 Math, ⚛️ Procedural Physics (CLO 1), 🐉 Boss Battle & 🔥 Endless Mode** — Logic, algebra, calculus, dynamic physics generator with crisp CSS vector arrows & step-by-step analysis, **Battle Juice** (screen shake, spark bursts, combo pitch-up SFX), 3-phase Boss Stage 5, Endless Mode, and built-in **Scientific Calculator (`DEG`)**.
- **📜 Quests, ⭐ EXP/Leveling, 🎩 Pixel Accessories, 🎵 BGM & 💾 Save v2** — Interactive Quest Board, 5 unlockable sprite accessories, Visual Novel prologues/epilogues, offline Web Audio BGM & SFX, 10 Achievements, and portable `NUM1:` / `.json` save backup with schema migration & tab-switch autosave.

> 📋 **Full Version History (v1.0 → v1.2):** See [CHANGELOG.md](CHANGELOG.md)

### 🎮 How to Run
1. **Play Online:** Visit the [GitHub Pages Live Demo](https://zenkahon-gif.github.io/GameWeb-Numerical-Chronichle/).
2. **Offline in Browser:** Open `index.html` directly in Chrome / Edge / Firefox.
3. **Local Python Server (Recommended):**
   ```bash
   python main.py
   ```

### ⌨️ Controls
| Key | Action |
| :--- | :--- |
| `W A S D` / Arrow Keys / Click Map | Move around Numeria Town |
| `E` / `Space` | Interact with buildings, NPCs, & Quest Board |
| `TAB` | Quick Menu (Bag, Altar, Guidebook, Roster, Quests, Achievements) |
| `ESC` | Close active modal / Open System Pause Menu |

---

## ©️ Copyright & License

**Copyright (c) 2026 Zenkahon. All Rights Reserved.**

See [LICENSE](LICENSE) for full details. No part of this project may be copied, modified, redistributed, or claimed without explicit written permission from the author.
