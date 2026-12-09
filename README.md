# 🌌 Numeria Chronicles — Patch 1.0

**Numeria Chronicles** adalah game **2D Anime RPG Edukasi Matematika & Fisika** berbasis browser (HTML5 Canvas, Vanilla JavaScript, CSS) yang berjalan **100% offline** tanpa dependensi eksternal.

> **Dibuat oleh:** **Zenkahon**  
> **Repository:** https://github.com/zenkahon-gif/GameWeb-Numerical-Chronichle

---

## ✨ Fitur Utama (Patch 1.0 Release)

- **🗺️ Overworld 2D Pixel Art (`2000×1400`)**
  - Kamera follow halus, *click-to-move*, *sliding collision* (Air Mancur, Kolam + Jembatan Kayu, bangunan, properti), dan **Minimap** interaktif.
  - 4 Distrik utama: **Gerbang Ujian**, **Perpustakaan Agung**, **Pasar & Toko Perkakas**, dan **Altar Kemampuan & Gacha**.
- **💬 5 Karakter Anime & Dialog NPC 2-Arah**
  - 5 karakter dapat dimainkan (*Alya, Ren, Kanna, Daisuke, Elena*) lengkap dengan sprite pixel art `32×40`, stat unik, dan ability bawaan.
  - Dialog NPC 2-arah bergaya RPG Anime (Player di kiri, NPC di kanan) dengan animasi *talking bounce*, mood + emote, typewriter, dan *voice blip* Web Audio unik tiap karakter.
  - **NPC Pak Kaito & Mini-Game Mancing** (*Timing Bar*) di tepi Kolam Barat Laut.
- **📐 Jalur Matematika, ⚛️ Fisika CLO 1, 🐉 Boss Battle & 🔥 Mode Endless**
  - Tebak angka logika, pola deret, aljabar, kalkulus, serta **Generator Soal Fisika Dinamis** lengkap dengan analisis langkah.
  - **Boss Battle (Stage 5)** dengan 3 fase, HP bar, sistem combo & serangan Kritikal.
  - **Mode Endless** (Time Attack) dengan rekor Wave & High Score.
  - **Kalkulator Ilmiah** bawaan (mode Derajat `DEG`) langsung di dalam Tas.
- **📜 Quest, ⭐ EXP/Level, 🎩 Aksesoris Pixel Art & 🎬 Prolog/Epilog VN**
  - Papan Misi & Quest Log (terhubung ke **Menu Cepat `TAB`**), sistem Level & Gelar, 5 Aksesoris Sprite Overworld, serta Prolog & Epilog Visual Novel.
- **🎵 BGM Lo-Fi/Chiptune, 🏆 Trophy Room & 💾 Export/Import Save**
  - Musik latar & SFX Web Audio (100% offline) dengan slider volume terpisah, 10 Prestasi + Statistik Pemain, serta fitur backup save kode `NUM1:` (Base64) & unduh `.json`.

---

## 🎮 Cara Menjalankan

### Opsi 1 — Langsung di Browser (100% Offline)
Cukup buka file `index.html` menggunakan browser modern (Chrome / Edge / Firefox).

### Opsi 2 — Menggunakan Server Lokal Python (Disarankan)
```bash
python main.py
```
Lalu buka alamat lokal yang ditampilkan (umumnya `http://localhost:8000`).

---

## ⌨️ Kontrol Singkat

| Tombol | Fungsi |
| :--- | :--- |
| `W A S D` / Panah / Klik Peta | Berjalan di Kota Numeria |
| `E` / `Spasi` | Berinteraksi dengan bangunan, NPC, & Papan Misi |
| `TAB` | Membuka Menu Cepat (Tas, Altar, Panduan, Karakter, Quest, Prestasi) |
| `ESC` | Menutup modal aktif / Membuka Menu Sistem (Pause) |

---

## ©️ Hak Cipta & Lisensi

**Copyright (c) 2026 Zenkahon. All Rights Reserved.**

Lihat file [LICENSE](LICENSE) untuk informasi lengkap. Dilarang menyalin, memodifikasi, mendistribusikan ulang, atau mengklaim karya ini tanpa izin tertulis dari pembuat.
