# 🌸 Numeria Chronicles: Riddle of Numbers (Patch 0.9 Beta)

> **Game Tebak Angka & Math Adventure RPG (Top-Down Mini Open-World)**  
> Estetika Anime Pixel / HoloCure-inspired • Sangat Ringan untuk Laptop • Playable di Browser!

---

## 🎮 Cara Menjalankan Game

Kamu bisa menjalankan game ini dengan **sangat mudah**:

### Cara 1: Menggunakan Script Python (Rekomendasi)
Buka terminal / PowerShell di folder ini, lalu ketik:
```powershell
python main.py
```
*Browser kamu akan otomatis terbuka dan menampilkan game di `http://localhost:8000`!*

### Cara 2: Double Click File Batch di Windows
Cukup klik ganda (double-click) file **`run_game.bat`**.

### Cara 3: Menggunakan File Asli `tebak_angka.py`
```powershell
python tebak_angka.py
```
*Terdapat menu pilihan: langsung buka game versi RPG Web atau coba mode terminal klasik.*

---

## 🗺️ Fitur Utama (Patch 0.9 Beta)

### 1. 🏛️ Lobby & Tampilan Anime (HoloCure Vibe)
- Terdapat badge khusus **`PATCH 0.9 BETA TEST`** di pojok kanan atas.
- Menu Utama: *Mulai Petualangan, Pilihan & Kostum Karakter, Pengaturan (Settings), dan Kredit.*
- UI bergaya anime neon dengan warna cyberpunk & fantasi yang tajam dan nyaman di mata.

### 2. 👗 5 Karakter Anime & Sistem Stat Unik
Setiap karakter memiliki 4 Stat Dasar (Intelektual, Fokus, Kecepatan, Intuisi) dan **2 Kemampuan Bawaan (1 Pasif Umum + 1 Aktif Khusus)**:

| Karakter | Gelar / Role | Stat Unggulan | Kemampuan Bawaan Umum | Kemampuan Khusus (Signature) |
|---|---|---|---|---|
| **Alya Von Leibniz** 🌸 | The Math Prodigy | Intelektual ⭐⭐⭐⭐⭐ | **Formula Sight** (Deteksi ganjil/genap & kelipatan 5 otomatis) | **Deep Analysis** (Analisis mendalam, potong 50% kesalahan) |
| **Ren Chronos** ⏳ | The Time Mage | Fokus ⭐⭐⭐⭐⭐ | **Slow Flow** (Timer stage melambat 20%) | **Time Stop (5s)** (Bekukan waktu 5 detik penuh saat berpikir) |
| **Kanna Fortuna** 🎰 | The Lucky Gambler | Intuisi / Hoki ⭐⭐⭐⭐⭐ | **Jackpot Blessing** (Peluang bonus token & koin 50%) | **Lucky Divination** (Kesalahan tebak tidak mengurangi nyawa) |
| **Daisuke Hayate** ⚡ | The Swift Runner | Kecepatan ⭐⭐⭐⭐⭐ | **Wind Stride** (Jalan di open-world +50% lebih lincah) | **Instant Recovery** (Hapus kesalahan tebakan & bonus waktu) |
| **Elena Bibliotheca** 📖 | The Grand Archivist | Intelektual & Fokus ⭐⭐⭐⭐ | **Scholar Privilege** (Diskon 35% di pasar & buka buku terkunci) | **Formula Revelation** (Bocorkan pola & rumus soal langsung) |

---

### 3. 🌐 Mini Open-World (4 Distrik Interaktif)
Kamu bisa menggerakkan karakter menggunakan **W, A, S, D**, tombol **Panah**, atau **Klik pada peta**:
1. **🏛️ Distrik Gerbang Ujian (North):** Portal masuk ke stage tantangan tebak angka.
2. **📚 Distrik Perpustakaan Agung (East):** Rak buku interaktif tempat mempelajari trik binary search, aljabar, bilangan prima, dan deret/kalkulus. Membaca buku otomatis menyimpannya ke **Tas / Inventory**!
3. **🏪 Distrik Pasar / Bazaar (West):** Pedagang perkakas (Kalkulator Saku, Lensa Analisis, Ramuan Fokus, Tiket Spin, dan Buku Langka).
4. **🔮 Distrik Altar Kemampuan (South):** Tempat mengelola **5 Slot Ability** serta memutar **Gacha Kristal** (1x spin = 1 token, 10x spin = HANYA 5 token / diskon 50%!).

---

### 4. 🎯 Mode Permainan Tebak Angka
- **Klasik Hi-Lo (1-50 & 1-100):** Tebak angka acak dengan petunjuk Lebih Besar/Kecil.
- **Aljabar Linear:** Menemukan nilai $x$ tersembunyi ($ax + b = c$).
- **Pola & Deret:** Barisan aritmatika, geometri, dan deret Fibonacci.
- **Kalkulus Dasar:** Menghitung turunan sederhana $f'(x)$ dan laju perubahan angka.

---

### 5. 🎒 Tas / Inventory & Tools
- **Koleksi Buku Materi:** Baca kembali rumus trik kapan saja saat menghadapi puzzle sulit.
- **Kalkulator Saku:** Mini kalkulator interaktif yang bisa digunakan langsung di dalam game.
- **Lensa Analisis:** Alat pemantau sisa kemungkinan angka.
- **Koleksi Ability:** Daftar seluruh kemampuan yang berhasil didapatkan dari Gacha Altar.

---

## 💻 Mengapa Menggunakan HTML5 Canvas + JS (Bukan Godot)?

1. **Sangat Ringan (Zero Overhead):** Berjalan di 60 FPS mulus di laptop apa pun tanpa memberatkan RAM atau kipas laptop.
2. **Tanpa Perlu Instalasi:** Pemain tidak perlu mengunduh engine Godot (~100 MB) atau setup compiler; cukup buka browser.
3. **Data Berbasis JSON Terstruktur (`js/data.js`):** Semua data karakter, ability, harga toko, buku, dan stage tersusun rapi. Jika nanti kamu ingin porting game ini ke **Godot Engine** atau **Mobile (Android/iOS)**, seluruh desain logika dan rumus sudah 100% siap!
