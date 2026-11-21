// ==========================================
// DATA GAME: TEBAK ANGKA CHRONICLES (PATCH 0.9 BETA)
// ==========================================

window.GAME_DATA = {
    // -------------------------------------------------------------
    // 1. DATA 5 KARAKTER ANIME LENGKAP DENGAN STAT & ABILITY BAWAAN
    // -------------------------------------------------------------
    characters: [
        {
            id: 'alya',
            name: 'Alya Von Leibniz',
            title: 'The Math Prodigy (Sang Jenius Logika)',
            role: 'Intelektual Tinggi / Analyst',
            color: '#4fc3f7',
            avatar: '🌸', // Chibi anime aesthetic placeholder / icon
            portrait: 'Assets Alya/asset_alya.jpg.jpg',
            description: 'Murid teladan Akademi Numeria. Memiliki kemampuan analisis formula matematika di luar nalar manusia biasa.',
            stats: {
                intelektual: 95, // Mempengaruhi kekuatan hint & analisa
                fokus: 70,       // Mempengaruhi kestabilan timer
                kecepatan: 65,   // Kecepatan gerak di Open World
                intuisi: 60      // Peluang tebakan kritikal & drop rate
            },
            innateAbilities: {
                common: {
                    id: 'formula_sight',
                    name: 'Formula Sight',
                    type: 'Passive',
                    desc: 'Otomatis mengetahui apakah angka target ganjil/genap dan kelipatan 5 atau bukan di awal permainan.'
                },
                special: {
                    id: 'deep_analysis',
                    name: 'Deep Analysis (Analisis Mendalam)',
                    type: 'Active',
                    cooldown: 1, // 1x per stage
                    desc: 'Membedah soal secara mendalam: mengeliminasi 50% rentang tebakan yang salah dan memberikan petunjuk khusus!'
                }
            }
        },
        {
            id: 'ren',
            name: 'Ren Chronos',
            title: 'The Time Mage (Pengendali Waktu)',
            role: 'Fokus Tinggi / Time Manipulator',
            color: '#ba68c8',
            avatar: '⏳',
            portrait: 'Assets Ren/asset_ren.jpg.jpg',
            description: 'Penyihir muda dari menara waktu. Mampu memanipulasi detak jam saat memecahkan teka-teki rumit.',
            stats: {
                intelektual: 75,
                fokus: 98,
                kecepatan: 70,
                intuisi: 65
            },
            innateAbilities: {
                common: {
                    id: 'slow_flow',
                    name: 'Slow Flow',
                    type: 'Passive',
                    desc: 'Waktu hitung mundur di setiap stage berjalan 20% lebih lambat secara pasif.'
                },
                special: {
                    id: 'time_stop',
                    name: 'Time Stop (5 Detik)',
                    type: 'Active',
                    cooldown: 1,
                    desc: 'Menghentikan waktu selama 5 detik penuh untuk berpikir tanpa kehilangan waktu stage!'
                }
            }
        },
        {
            id: 'kanna',
            name: 'Kanna Fortuna',
            title: 'The Lucky Gambler (Ahli Hoki & Arithmancy)',
            role: 'Intuisi Ekstrem / Token Harvester',
            color: '#ffd54f',
            avatar: '🎰',
            portrait: 'Assets Kanna/asset_kanna.jpg.jpg',
            description: 'Gadis periang pemilik kasino angka. Mengandalkan firasat tajam dan keberuntungan luar biasa.',
            stats: {
                intelektual: 60,
                fokus: 65,
                kecepatan: 75,
                intuisi: 99
            },
            innateAbilities: {
                common: {
                    id: 'fortune_blessing',
                    name: 'Jackpot Blessing',
                    type: 'Passive',
                    desc: 'Peluang 40% mendapatkan 1 Token Gacha ekstra dan +50% Koin Emas saat menyelesaikan stage.'
                },
                special: {
                    id: 'lucky_guess',
                    name: 'Lucky Divination',
                    type: 'Active',
                    cooldown: 1,
                    desc: 'Jika tebakan salah, keberuntungan melindungimu sehingga nyawa/kesempatan TIDAK berkurang!'
                }
            }
        },
        {
            id: 'daisuke',
            name: 'Daisuke Hayate',
            title: 'The Swift Runner (Pelari Cepat Angka)',
            role: 'Kecepatan Maksimal / Rapid Guesser',
            color: '#81c784',
            avatar: '⚡',
            portrait: 'Assets Daisuke/asset_daisuke.jpg.jpg',
            description: 'Ninja pengelana yang terlatih berpikir secepat kilat. Gerakannya di overworld sangat lincah.',
            stats: {
                intelektual: 68,
                fokus: 70,
                kecepatan: 100,
                intuisi: 70
            },
            innateAbilities: {
                common: {
                    id: 'wind_stride',
                    name: 'Wind Stride',
                    type: 'Passive',
                    desc: 'Kecepatan jalan karakter di Open World meningkat 50%. Menjelajahi distrik jadi secepat kilat!'
                },
                special: {
                    id: 'quick_recovery',
                    name: 'Instant Recovery',
                    type: 'Active',
                    cooldown: 1,
                    desc: 'Menghapus kesalahan tebakan terakhir dan menambahkan bonus +5 detik ke timer stage.'
                }
            }
        },
        {
            id: 'elena',
            name: 'Elena Bibliotheca',
            title: 'The Grand Archivist (Penjaga Arsip Perpustakaan)',
            role: 'Keseimbangan / Book Master',
            color: '#ff8a80',
            avatar: '📖',
            portrait: 'Assets Elena/asset_elena.jpg.jpg',
            description: 'Pustakawan agung kerajaan yang hafal seluruh buku matematika kuno dan rumus kalkulus dasar.',
            stats: {
                intelektual: 88,
                fokus: 85,
                kecepatan: 65,
                intuisi: 75
            },
            innateAbilities: {
                common: {
                    id: 'archivist_discount',
                    name: 'Scholar Privilege',
                    type: 'Passive',
                    desc: 'Diskon 35% untuk semua buku dan item di Pasar, serta otomatis bisa membuka buku terkunci Tier 1 di Perpustakaan.'
                },
                special: {
                    id: 'ancestral_formula',
                    name: 'Formula Revelation',
                    type: 'Active',
                    cooldown: 1,
                    desc: 'Memunculkan rumus pintas/catatan rahasia yang langsung membongkar pola angka di stage saat ini.'
                }
            }
        }
    ],

    // -------------------------------------------------------------
    // 2. DAFTAR ABILITY YANG DAPAT DIBELI / DIDAPATKAN DARI SPIN
    // -------------------------------------------------------------
    equipableAbilities: [
        {
            id: 'extra_hint_1',
            name: 'Hint Tambahan (+1 Clue)',
            rarity: 'Common',
            cost: 80,
            icon: '💡',
            desc: 'Memberikan 1 petunjuk tambahan di stage (misal: sisa selisih puluhan atau rentang sempit).'
        },
        {
            id: 'calculator_sync',
            name: 'Pocket Calculator Sync',
            rarity: 'Common',
            cost: 100,
            icon: '🧮',
            desc: 'Membuka fitur kalkulator mini otomatis di layar saat menghadapi soal aljabar & kalkulus.'
        },
        {
            id: 'shield_mistake',
            name: 'Calculated Shield',
            rarity: 'Rare',
            cost: 180,
            icon: '🛡️',
            desc: 'Melindungi dari 1 kali penalti tebakan salah di setiap stage tanpa mengurangi sisa tebakan.'
        },
        {
            id: 'prime_sensor',
            name: 'Sensor Bilangan Prima',
            rarity: 'Rare',
            cost: 200,
            icon: '🔍',
            desc: 'Mendeteksi apakah angka rahasia merupakan bilangan prima atau bilangan komposit.'
        },
        {
            id: 'time_hourglass',
            name: 'Hourglass of Chronos',
            rarity: 'Epic',
            cost: 320,
            icon: '⏱️',
            desc: 'Menambah +10 detik secara instan di setiap stage tantangan berwaktu.'
        },
        {
            id: 'double_token_blessing',
            name: 'Token Magnet',
            rarity: 'Epic',
            cost: 350,
            icon: '🎟️',
            desc: 'Setiap menyelesaikan stage berpeluang 50% mendapat tambahan 1 Token Spin Gacha.'
        },
        {
            id: 'omniscient_lens',
            name: 'Omniscient Lens (Lensa Mahatahu)',
            rarity: 'Legendary',
            cost: 600,
            icon: '🔮',
            desc: 'Membocorkan digit pertama dari angka rahasia atau membatasi pilihan hanya tersisa 3 angka!'
        }
    ],

    // -------------------------------------------------------------
    // 3. DAFTAR BUKU DI PERPUSTAKAAN (MATERI BACAAN & INTERAKSI)
    // -------------------------------------------------------------
    libraryBooks: [
        {
            id: 'book_math_basics',
            title: 'Vol 1: Seni Tebak Angka & Binary Search',
            category: 'Logika Dasar',
            locked: false,
            desc: 'Strategi membagi dua (Divide & Conquer) untuk menebak angka 1-100 hanya dalam maksimal 7 kali tebak!',
            content: `
<h3>BAB 1: Seni Divide and Conquer (Binary Search)</h3>
<p>Saat menebak angka antara 1 sampai 100:</p>
<ul>
    <li><b>Tebakan 1:</b> Tebaklah angka tengah yaitu <b>50</b>.</li>
    <li>Jika petunjuk mengatakan <i>"Terlalu Kecil"</i>, artinya angka rahasia ada di rentang 51 - 100.</li>
    <li>Jika <i>"Terlalu Besar"</i>, angka rahasia ada di 1 - 49.</li>
    <li><b>Tebakan 2:</b> Ambil titik tengah baru: 75 (jika lebih besar) atau 25 (jika lebih kecil).</li>
</ul>
<p>Dengan teknik ini, kamu dijamin menemukan angka rahasia dalam <b>maksimal 7 tebakan</b>! Ini adalah teknik dasar para master Arithmancy.</p>
            `
        },
        {
            id: 'book_algebra_mystery',
            title: 'Vol 2: Aljabar Kuno & Persamaan Linear',
            category: 'Aljabar',
            locked: false,
            desc: 'Rahasia mengungkap variabel x yang tersembunyi di balik persamaan misterius.',
            content: `
<h3>BAB 2: Menemukan Si Misterius 'X'</h3>
<p>Dalam stage Aljabar, kamu akan menemukan teka-teki seperti:</p>
<blockquote><b>"3x + 9 = 36, berapakah nilai x?"</b></blockquote>
<p><b>Cara Pemecahan Kilat:</b></p>
<ol>
    <li>Pindahkan konstanta ke ruas kanan: 3x = 36 - 9 = 27</li>
    <li>Bagi dengan koefisien x: x = 27 / 3 = <b>9</b>.</li>
</ol>
<p><b>Trik Cepat Soal Kata:</b> Jika soal menyebut "Sebuah angka jika dikalikan 4 lalu dikurangi 6 menghasilkan 26", buat model: 4n - 6 = 26 &rarr; 4n = 32 &rarr; n = 8!</p>
            `
        },
        {
            id: 'book_prime_secrets',
            title: 'Vol 3: Rahasia Bilangan Prima & Saringan Eratosthenes',
            category: 'Teori Bilangan',
            locked: true,
            requiredStage: 2,
            price: 120,
            desc: 'Hanya bisa dibuka setelah menyelesaikan Stage 2 atau dibeli di Pasar! Mengupas angka yang tak bisa dibagi.',
            content: `
<h3>BAB 3: Rahasia Bilangan Prima (2 s.d 100)</h3>
<p>Bilangan prima adalah bilangan yang hanya habis dibagi 1 dan dirinya sendiri.</p>
<p><b>Daftar Prima di Bawah 50:</b><br>
<span style="color:#ffd54f; font-weight:bold;">2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47</span></p>
<p><b>Ciri Khusus:</b></p>
<ul>
    <li>Angka <b>2</b> adalah satu-satunya bilangan prima genap!</li>
    <li>Jika jumlah digit sebuah angka kelipatan 3 (contoh 51 &rarr; 5+1=6), maka pasti BUKAN prima!</li>
    <li>Angka berakhiran 5 (kecuali 5 itu sendiri) bukan prima.</li>
</ul>
            `
        },
        {
            id: 'book_calculus_patterns',
            title: 'Vol 4: Pola Barisan, Deret & Dasar Turunan',
            category: 'Kalkulus & Pola',
            locked: true,
            requiredStage: 4,
            price: 250,
            desc: 'Buku langka perpustakaan lantai atas! Membuka rahasia laju perubahan dan tebak deret angka.',
            content: `
<h3>BAB 4: Pola Deret & Dasar Turunan (Calculus)</h3>
<p><b>1. Pola Fibonacci:</b> 1, 1, 2, 3, 5, 8, 13, 21, 34... Setiap angka adalah penjumlahan dua angka sebelumnya!</p>
<p><b>2. Aturan Pangkat Turunan Dasar:</b></p>
<p>Jika f(x) = a * x<sup>n</sup>, maka turunannya f'(x) = n * a * x<sup>n-1</sup>.</p>
<p><i>Contoh:</i> f(x) = 3x<sup>2</sup>. Turunannya adalah f'(x) = 2 * 3 * x<sup>1</sup> = 6x.<br>
Jika ditanya: berapakah f'(4)? Jawabannya 6 * 4 = <b>24</b>!</p>
<p>Gunakan rumus ini di Stage Tantangan Boss Kalkulus!</p>
            `
        }
    ],

    // -------------------------------------------------------------
    // 4. ITEM & TOOLS DI TOKO / PASAR
    // -------------------------------------------------------------
    shopItems: [
        {
            id: 'item_calculator',
            name: 'Kalkulator Saku Kuno',
            type: 'tool',
            cost: 120,
            icon: '🧮',
            desc: 'Alat bantu hitung praktis. Bisa dibuka kapan saja dari Tas/Inventory untuk membantu perhitungan.'
        },
        {
            id: 'item_focus_potion',
            name: 'Ramuan Fokus (Focus Elixir)',
            type: 'consumable',
            cost: 50,
            icon: '🧪',
            desc: 'Minuman berenergi scholar. Menambah +15 detik ekstra untuk stage berikutnya.'
        },
        {
            id: 'item_lucky_ticket',
            name: 'Tiket Spin Gacha Altar',
            type: 'token',
            cost: 90,
            icon: '🎟️',
            desc: '1 Token resmi untuk memutar Altar Kemampuan di Distrik Altar.'
        },
        {
            id: 'item_lens',
            name: 'Kaca Pembesar Analisis (Detective Lens)',
            type: 'tool',
            cost: 150,
            icon: '🔍',
            desc: 'Tool di tas yang dapat menampilkan sisa kemungkinan angka secara visual.'
        }
    ],

    // -------------------------------------------------------------
    // 5. STAGE GAME (TANTANGAN MATEMATIKA & TEBAK ANGKA)
    // -------------------------------------------------------------
    stages: [
        {
            id: 1,
            name: 'Stage 1: Hutan Pemula (Classic Hi-Lo 1-50)',
            mode: 'classic_hilo',
            minRange: 1,
            maxRange: 50,
            maxGuesses: 7,
            timeLimit: 45,
            rewardGold: 100,
            rewardTokens: 2,
            desc: 'Tebak angka rahasia antara 1 sampai 50 dengan bantuan petunjuk Lebih Tinggi atau Lebih Rendah!'
        },
        {
            id: 2,
            name: 'Stage 2: Lembah Aljabar (Misteri Nilai X)',
            mode: 'algebra',
            maxGuesses: 5,
            timeLimit: 50,
            rewardGold: 150,
            rewardTokens: 2,
            desc: 'Pecahkan persamaan aljabar linear untuk menemukan angka rahasia!'
        },
        {
            id: 3,
            name: 'Stage 3: Menara Prima & Rentang 1-100',
            mode: 'classic_hilo',
            minRange: 1,
            maxRange: 100,
            maxGuesses: 7,
            timeLimit: 40,
            rewardGold: 200,
            rewardTokens: 2,
            desc: 'Tebak angka 1-100 dengan bantuan deteksi bilangan prima dan petunjuk kelipatan!'
        },
        {
            id: 4,
            name: 'Stage 4: Labirin Pola & Deret Angka',
            mode: 'pattern',
            maxGuesses: 4,
            timeLimit: 45,
            rewardGold: 280,
            rewardTokens: 3,
            desc: 'Temukan angka lanjutan dari barisan aritmatika, geometri, dan deret Fibonacci mistis!'
        },
        {
            id: 5,
            name: 'Stage 5: Altar Boss Kalkulus & Laju Perubahan',
            mode: 'calculus',
            maxGuesses: 4,
            timeLimit: 60,
            rewardGold: 450,
            rewardTokens: 4,
            desc: 'Ujian akhir murid agung: Hitung nilai turunan fungsi atau batas limit untuk membuka rahasia kerajaan!'
        }
    ],

    // -------------------------------------------------------------
    // 6. BUKU GUIDEBOOK FISIKA 1 - CLO 1 (PERPUSTAKAAN & TAS)
    // -------------------------------------------------------------
    physicsBooks: [
        {
            id: 'book_physics_f1',
            title: 'Fisika Vol 1 (F1): Satuan, Angka Penting & Vektor',
            category: 'Fisika 1 — CLO 1',
            track: 'physics',
            clo: 'CLO 1',
            locked: false,
            desc: '7 Besaran Pokok SI, konversi prefix & non-10, aturan Angka Penting, komponen vektor, dot-product, dan cross-product lengkap dengan kamus simbol & manipulasi aljabar.',
            content: `
<h3>FISIKA F1: SATUAN, ANGKA PENTING & VEKTOR (CLO 1)</h3>

<h4>1. Tujuh Besaran Pokok SI</h4>
<table border="1" cellpadding="6" cellspacing="0" style="width:100%; border-collapse:collapse; border-color:#313d66; font-size:12px; margin-bottom:12px;">
    <tr style="background:#1c233c; color:#4fc3f7;">
        <th>No</th><th>Besaran Pokok</th><th>Simbol Besaran</th><th>Satuan SI</th><th>Simbol Satuan</th><th>Dimensi</th>
    </tr>
    <tr><td>1</td><td>Panjang</td><td>l</td><td>meter</td><td>m</td><td>[L]</td></tr>
    <tr><td>2</td><td>Massa</td><td>m</td><td>kilogram</td><td>kg</td><td>[M]</td></tr>
    <tr><td>3</td><td>Waktu</td><td>t</td><td>sekon (detik)</td><td>s</td><td>[T]</td></tr>
    <tr><td>4</td><td>Kuat Arus Listrik</td><td>I</td><td>ampere</td><td>A</td><td>[I]</td></tr>
    <tr><td>5</td><td>Suhu Termodinamika</td><td>T</td><td>kelvin</td><td>K</td><td>[Θ]</td></tr>
    <tr><td>6</td><td>Jumlah Zat</td><td>n</td><td>mol</td><td>mol</td><td>[N]</td></tr>
    <tr><td>7</td><td>Intensitas Cahaya</td><td>I<sub>v</sub></td><td>kandela</td><td>cd</td><td>[J]</td></tr>
</table>

<h4>2. Konversi Prefix SI & Konversi Non-10</h4>
<p><b>Daftar Prefix SI Umum:</b> Giga (G = 10<sup>9</sup>), Mega (M = 10<sup>6</sup>), kilo (k = 10<sup>3</sup>), senti (c = 10<sup>-2</sup>), mili (m = 10<sup>-3</sup>), mikro (μ = 10<sup>-6</sup>), nano (n = 10<sup>-9</sup>).</p>

<blockquote><b>Rumus Konversi Prefix SI:</b> X<sub>SI</sub> = X<sub>prefix</sub> · 10<sup>p</sup></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>X<sub>SI</sub></b> : nilai besaran dalam satuan dasar SI (contoh: m, s, g, A)</li>
    <li><b>X<sub>prefix</sub></b> : nilai besaran dalam satuan berawalan prefix (contoh: km, ms, μA)</li>
    <li><b>10<sup>p</sup></b> : faktor pengali pangkat sepuluh sesuai prefix (tanpa satuan; p adalah pangkat prefix)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari persamaan awal: X<sub>SI</sub> = X<sub>prefix</sub> · 10<sup>p</sup></li>
    <li>Untuk mencari nilai dalam satuan ber-prefix (X<sub>prefix</sub>), bagi kedua ruas dengan 10<sup>p</sup>: X<sub>prefix</sub> = X<sub>SI</sub> / 10<sup>p</sup> = X<sub>SI</sub> · 10<sup>-p</sup>.</li>
</ol>

<blockquote><b>Rumus Konversi Kecepatan (Non-10):</b> v<sub>km/jam</sub> = v<sub>m/s</sub> × 3.6<br>
<small>(Asal faktor: 1 km = 1000 m dan 1 jam = 3600 s, sehingga 1 m/s = (1/1000 km) / (1/3600 jam) = 3600/1000 km/jam = 3.6 km/jam)</small></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>v<sub>km/jam</sub></b> : kelajuan atau kecepatan dalam satuan kilometer per jam (km/jam)</li>
    <li><b>v<sub>m/s</sub></b> : kelajuan atau kecepatan dalam satuan SI meter per sekon (m/s)</li>
    <li><b>3.6</b> : faktor konversi rasio waktu dan panjang (3600 s/jam dibagi 1000 m/km)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Persamaan dasar: v<sub>km/jam</sub> = v<sub>m/s</sub> × 3.6</li>
    <li>Untuk mengonversi dari km/jam menuju m/s, bagi kedua ruas dengan 3.6: v<sub>m/s</sub> = v<sub>km/jam</sub> / 3.6.</li>
</ol>

<blockquote><b>Rumus Konversi Suhu (Non-10):</b> T<sub>K</sub> = T<sub>C</sub> + 273.15</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>T<sub>K</sub></b> : suhu mutlak dalam satuan SI Kelvin (K)</li>
    <li><b>T<sub>C</sub></b> : suhu dalam skala Celcius (°C)</li>
    <li><b>273.15</b> : konstanta pergeseran titik nol skala Celcius terhadap nol mutlak Kelvin (K)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Persamaan dasar: T<sub>K</sub> = T<sub>C</sub> + 273.15</li>
    <li>Untuk mencari suhu Celcius dari Kelvin, kurangi kedua ruas dengan 273.15 (pindah ruas): T<sub>C</sub> = T<sub>K</sub> - 273.15.</li>
</ol>

<h4>3. Aturan Angka Penting (A.P.) & Pembulatan</h4>
<ul>
    <li>Semua angka bukan nol adalah Angka Penting (contoh: 24.5 memiliki 3 A.P.).</li>
    <li>Angka nol di antara angka bukan nol adalah A.P. (contoh: 1004 memiliki 4 A.P.).</li>
    <li>Angka nol di sebelah kiri angka bukan nol pertama BUKAN A.P. (contoh: 0.0045 memiliki 2 A.P.).</li>
    <li>Angka nol di kanan tanda desimal setelah angka bukan nol adalah A.P. (contoh: 2.300 memiliki 4 A.P.).</li>
    <li><b>Penjumlahan / Pengurangan:</b> hasil akhir mengikuti jumlah <b>angka di belakang koma paling sedikit</b>.</li>
    <li><b>Perkalian / Pembagian:</b> hasil akhir mengikuti jumlah <b>Angka Penting (A.P.) paling sedikit</b>.</li>
    <li><b>Pembulatan:</b> jika digit berikutnya &lt; 5 bulatkan ke bawah; jika &gt; 5 bulatkan ke atas; jika tepat 5 bulatkan ke angka genap terdekat (atau ke atas sesuai instruksi soal).</li>
</ul>

<h4>4. Komponen Vektor & Basis Satuan (î, ĵ, k̂)</h4>
<blockquote><b>Rumus Komponen Vektor 2D:</b> A<sub>x</sub> = |A⃗| cos θ &nbsp;&nbsp;dan&nbsp;&nbsp; A<sub>y</sub> = |A⃗| sin θ</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>A<sub>x</sub></b> : komponen vektor A⃗ pada sumbu-x (satuan mengikuti vektor, misal m, m/s, atau N)</li>
    <li><b>A<sub>y</sub></b> : komponen vektor A⃗ pada sumbu-y (satuan sama dengan A⃗)</li>
    <li><b>|A⃗|</b> : besar atau panjang (magnitudo) vektor A⃗ (satuan sama dengan A⃗, bernilai ≥ 0)</li>
    <li><b>θ</b> : sudut arah vektor A⃗ yang diukur berlawanan jarum jam dari sumbu-x positif (derajat ° atau radian rad)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Kuadratkan dan jumlahkan kedua komponen: A<sub>x</sub><sup>2</sup> + A<sub>y</sub><sup>2</sup> = |A⃗|<sup>2</sup>(cos<sup>2</sup>θ + sin<sup>2</sup>θ) = |A⃗|<sup>2</sup>(1), sehingga diperoleh magnitudo: |A⃗| = √(A<sub>x</sub><sup>2</sup> + A<sub>y</sub><sup>2</sup>).</li>
    <li>Bagi A<sub>y</sub> dengan A<sub>x</sub>: A<sub>y</sub> / A<sub>x</sub> = (|A⃗| sin θ) / (|A⃗| cos θ) = tan θ, sehingga arah sudut θ = arctan(A<sub>y</sub> / A<sub>x</sub>) dengan memperhatikan kuadran.</li>
</ol>

<blockquote><b>Rumus Vektor Basis 3D & Magnitudo:</b> A⃗ = A<sub>x</sub> î + A<sub>y</sub> ĵ + A<sub>z</sub> k̂ &nbsp;&nbsp;dan&nbsp;&nbsp; |A⃗| = √(A<sub>x</sub><sup>2</sup> + A<sub>y</sub><sup>2</sup> + A<sub>z</sub><sup>2</sup>)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>A⃗</b> : vektor tiga dimensi (satuan mengikuti besaran fisik, misal m atau N)</li>
    <li><b>A<sub>x</sub>, A<sub>y</sub>, A<sub>z</sub></b> : komponen skalar vektor A⃗ berturut-turut pada sumbu x, y, dan z (satuan sama dengan A⃗)</li>
    <li><b>î, ĵ, k̂</b> : vektor satuan basis yang masing-masing menunjuk ke arah sumbu +x, +y, dan +z (tak bersatuan, panjang = 1)</li>
    <li><b>|A⃗|</b> : besar (magnitudo) vektor A⃗ dalam ruang 3D (satuan sama dengan A⃗)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Kuadratkan kedua ruas persamaan magnitudo: |A⃗|<sup>2</sup> = A<sub>x</sub><sup>2</sup> + A<sub>y</sub><sup>2</sup> + A<sub>z</sub><sup>2</sup>.</li>
    <li>Untuk mencari komponen A<sub>z</sub> yang belum diketahui, pindahkan A<sub>x</sub><sup>2</sup> + A<sub>y</sub><sup>2</sup> ke ruas kiri: A<sub>z</sub><sup>2</sup> = |A⃗|<sup>2</sup> - A<sub>x</sub><sup>2</sup> - A<sub>y</sub><sup>2</sup>, lalu akarkan: A<sub>z</sub> = ±√(|A⃗|<sup>2</sup> - A<sub>x</sub><sup>2</sup> - A<sub>y</sub><sup>2</sup>).</li>
</ol>

<h4>5. Operasi Vektor</h4>
<blockquote><b>Rumus Penjumlahan Vektor:</b> R⃗ = A⃗ + B⃗ = (A<sub>x</sub> + B<sub>x</sub>)î + (A<sub>y</sub> + B<sub>y</sub>)ĵ + (A<sub>z</sub> + B<sub>z</sub>)k̂</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>R⃗</b> : vektor resultan hasil penjumlahan (satuan sama dengan A⃗ dan B⃗)</li>
    <li><b>A⃗, B⃗</b> : dua vektor yang dijumlahkan (harus memiliki dimensi dan satuan yang sama)</li>
    <li><b>A<sub>x</sub>, A<sub>y</sub>, A<sub>z</sub></b> : komponen sumbu x, y, z dari vektor A⃗</li>
    <li><b>B<sub>x</sub>, B<sub>y</sub>, B<sub>z</sub></b> : komponen sumbu x, y, z dari vektor B⃗</li>
    <li><b>î, ĵ, k̂</b> : vektor satuan basis sumbu +x, +y, dan +z (tak bersatuan)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari R⃗ = A⃗ + B⃗, jika R⃗ dan A⃗ diketahui untuk mencari B⃗, pindahkan A⃗ ke ruas kiri: B⃗ = R⃗ - A⃗.</li>
    <li>Secara komponen: B<sub>x</sub> = R<sub>x</sub> - A<sub>x</sub>, B<sub>y</sub> = R<sub>y</sub> - A<sub>y</sub>, dan B<sub>z</sub> = R<sub>z</sub> - A<sub>z</sub>.</li>
</ol>

<blockquote><b>Rumus Perkalian Skalar dengan Vektor:</b> C⃗ = k · A⃗ = (k · A<sub>x</sub>)î + (k · A<sub>y</sub>)ĵ + (k · A<sub>z</sub>)k̂</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>C⃗</b> : vektor baru hasil perkalian skalar (satuan = satuan k × satuan A⃗)</li>
    <li><b>k</b> : bilangan skalar pengali (bisa tak bersatuan atau besaran skalar seperti massa)</li>
    <li><b>A⃗</b> : vektor awal dengan komponen (A<sub>x</sub>, A<sub>y</sub>, A<sub>z</sub>)</li>
    <li><b>î, ĵ, k̂</b> : vektor satuan basis sumbu +x, +y, dan +z (tak bersatuan)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari C⃗ = k · A⃗ (dengan k ≠ 0), bagi kedua ruas dengan skalar k: A⃗ = (1 / k) · C⃗.</li>
    <li>Besar vektor hasilnya adalah |C⃗| = |k| · |A⃗|, dan arahnya berbalik 180° jika k &lt; 0.</li>
</ol>

<blockquote><b>Rumus Dot-Product (Perkalian Titik):</b> A⃗ · B⃗ = |A⃗| |B⃗| cos φ = A<sub>x</sub> B<sub>x</sub> + A<sub>y</sub> B<sub>y</sub> + A<sub>z</sub> B<sub>z</sub></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>A⃗ · B⃗</b> : hasil kali titik antara vektor A⃗ dan B⃗ berupa besaran skalar (satuan = satuan A⃗ × satuan B⃗)</li>
    <li><b>|A⃗|</b> : besar (magnitudo) vektor A⃗</li>
    <li><b>|B⃗|</b> : besar (magnitudo) vektor B⃗</li>
    <li><b>φ</b> : sudut terkecil di antara vektor A⃗ dan B⃗ ketika pangkalnya berimpit (0° ≤ φ ≤ 180°)</li>
    <li><b>A<sub>x</sub>, A<sub>y</sub>, A<sub>z</sub></b> : komponen vektor A⃗ pada sumbu x, y, z</li>
    <li><b>B<sub>x</sub>, B<sub>y</sub>, B<sub>z</sub></b> : komponen vektor B⃗ pada sumbu x, y, z</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Samakan kedua bentuk: |A⃗| |B⃗| cos φ = A<sub>x</sub> B<sub>x</sub> + A<sub>y</sub> B<sub>y</sub> + A<sub>z</sub> B<sub>z</sub>.</li>
    <li>Bagi kedua ruas dengan |A⃗| |B⃗| untuk mencari cos φ: cos φ = (A<sub>x</sub> B<sub>x</sub> + A<sub>y</sub> B<sub>y</sub> + A<sub>z</sub> B<sub>z</sub>) / (|A⃗| |B⃗|).</li>
    <li>Ambil invers kosinus: φ = arccos[(A⃗ · B⃗) / (|A⃗| |B⃗|)].</li>
</ol>

<blockquote><b>Rumus Cross-Product (Perkalian Silang):</b><br>
A⃗ × B⃗ = (A<sub>y</sub> B<sub>z</sub> - A<sub>z</sub> B<sub>y</sub>)î + (A<sub>z</sub> B<sub>x</sub> - A<sub>x</sub> B<sub>z</sub>)ĵ + (A<sub>x</sub> B<sub>y</sub> - A<sub>y</sub> B<sub>x</sub>)k̂<br>
dan besarnya: |A⃗ × B⃗| = |A⃗| |B⃗| sin φ</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>A⃗ × B⃗</b> : vektor hasil perkalian silang yang tegak lurus terhadap bidang A⃗ dan B⃗ (satuan = satuan A⃗ × satuan B⃗)</li>
    <li><b>|A⃗ × B⃗|</b> : besar (magnitudo) vektor hasil perkalian silang</li>
    <li><b>|A⃗|</b> : besar (magnitudo) vektor A⃗</li>
    <li><b>|B⃗|</b> : besar (magnitudo) vektor B⃗</li>
    <li><b>φ</b> : sudut apit terkecil antara vektor A⃗ dan B⃗ (0° ≤ φ ≤ 180°)</li>
    <li><b>A<sub>x</sub>, A<sub>y</sub>, A<sub>z</sub> dan B<sub>x</sub>, B<sub>y</sub>, B<sub>z</sub></b> : komponen Kartesian vektor A⃗ dan B⃗</li>
    <li><b>î, ĵ, k̂</b> : vektor satuan basis sumbu +x, +y, dan +z</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari |A⃗ × B⃗| = |A⃗| |B⃗| sin φ, bagi kedua ruas dengan |A⃗| |B⃗|: sin φ = |A⃗ × B⃗| / (|A⃗| |B⃗|).</li>
    <li>Perhatikan aturan anti-komutatif saat membalik urutan: B⃗ × A⃗ = -(A⃗ × B⃗).</li>
</ol>

<h4>6. Contoh Soal Analitis Lengkap</h4>
<div style="background:#161b30; padding:12px; border-radius:8px; border:1px solid #313d66;">
    <p><b>Soal:</b> Dua vektor posisi diberikan oleh A⃗ = 3î + 4ĵ (m) dan B⃗ = 2î - 1ĵ (m). Tentukan hasil perkalian titik A⃗ · B⃗ dan besar sudut apit φ antara kedua vektor tersebut!</p>
    <p><b>Diketahui:</b></p>
    <ul>
        <li>A<sub>x</sub> = 3 m, A<sub>y</sub> = 4 m, A<sub>z</sub> = 0 m</li>
        <li>B<sub>x</sub> = 2 m, B<sub>y</sub> = -1 m, B<sub>z</sub> = 0 m</li>
    </ul>
    <p><b>Ditanyakan:</b> Nilai A⃗ · B⃗ (dalam m<sup>2</sup>) dan sudut φ (dalam derajat).</p>
    <p><b>Pemrosesan Rumus:</b></p>
    <ol>
        <li>Gunakan dot-product komponen: A⃗ · B⃗ = A<sub>x</sub> B<sub>x</sub> + A<sub>y</sub> B<sub>y</sub> + A<sub>z</sub> B<sub>z</sub>.</li>
        <li>Hitung masing-masing panjang vektor: |A⃗| = √(A<sub>x</sub><sup>2</sup> + A<sub>y</sub><sup>2</sup>) dan |B⃗| = √(B<sub>x</sub><sup>2</sup> + B<sub>y</sub><sup>2</sup>).</li>
        <li>Susun ulang definisi dot-product: |A⃗| |B⃗| cos φ = A⃗ · B⃗ &rarr; cos φ = (A⃗ · B⃗) / (|A⃗| |B⃗|), maka φ = arccos[(A⃗ · B⃗) / (|A⃗| |B⃗|)].</li>
    </ol>
    <p><b>Perhitungan Bertahap:</b></p>
    <ol>
        <li>A⃗ · B⃗ = (3)(2) + (4)(-1) + (0)(0) = 6 - 4 + 0 = 2 m<sup>2</sup>.</li>
        <li>|A⃗| = √(3<sup>2</sup> + 4<sup>2</sup>) = √(9 + 16) = √25 = 5 m.</li>
        <li>|B⃗| = √(2<sup>2</sup> + (-1)<sup>2</sup>) = √(4 + 1) = √5 ≈ 2.236 m.</li>
        <li>cos φ = 2 / (5 × 2.236) = 2 / 11.180 ≈ 0.1789.</li>
        <li>φ = arccos(0.1789) ≈ 79.7°.</li>
    </ol>
    <p><b>Jawaban Akhir:</b> Nilai A⃗ · B⃗ = <b>2 m<sup>2</sup></b> dan sudut di antara keduanya adalah <b>79.7°</b>.</p>
</div>
            `
        },
        {
            id: 'book_physics_f2',
            title: 'Fisika Vol 2 (F2): Koordinat, Posisi, Kecepatan & Percepatan',
            category: 'Fisika 1 — CLO 1',
            track: 'physics',
            clo: 'CLO 1',
            locked: false,
            desc: 'Sistem koordinat (Kartesian, Silinder, Bola), perpindahan vs jarak, kecepatan/percepatan rata-rata & sesaat, serta 5 Persamaan Kinematika lengkap dengan manipulasi aljabar.',
            content: `
<h3>FISIKA F2: KOORDINAT, POSISI, KECEPATAN & PERCEPATAN (CLO 1)</h3>

<h4>1. Sistem Koordinat Posisi (Kartesian, Silinder & Bola)</h4>
<blockquote><b>Koordinat Kartesian (x, y, z):</b> r⃗ = x î + y ĵ + z k̂</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>r⃗</b> : vektor posisi titik terhadap titik asal O(0, 0, 0) (satuan meter, m)</li>
    <li><b>x, y, z</b> : koordinat jarak sejajar sumbu x, sumbu y, dan sumbu z (m)</li>
    <li><b>î, ĵ, k̂</b> : vektor satuan basis arah +x, +y, dan +z (tak bersatuan)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Besar jarak radial dari titik asal: |r⃗| = √(x<sup>2</sup> + y<sup>2</sup> + z<sup>2</sup>).</li>
    <li>Mengambil komponen tunggal dengan dot-product: x = r⃗ · î, y = r⃗ · ĵ, z = r⃗ · k̂.</li>
</ol>

<blockquote><b>Koordinat Silinder (ρ, φ, z) &rarr; Kartesian:</b> x = ρ cos φ, &nbsp; y = ρ sin φ, &nbsp; z = z</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>ρ</b> : jarak proyeksi titik pada bidang xy dari sumbu-z (radius silinder, m, ρ ≥ 0)</li>
    <li><b>φ</b> : sudut azimut pada bidang xy diukur dari sumbu +x menuju +y (rad atau °)</li>
    <li><b>z</b> : ketinggian titik sejajar sumbu-z (m)</li>
    <li><b>x, y</b> : koordinat Kartesian pada bidang datar (m)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus (Kartesian &rarr; Silinder):</b></p>
<ol>
    <li>Kuadratkan x dan y lalu jumlahkan: x<sup>2</sup> + y<sup>2</sup> = ρ<sup>2</sup>(cos<sup>2</sup>φ + sin<sup>2</sup>φ) = ρ<sup>2</sup> &rarr; ρ = √(x<sup>2</sup> + y<sup>2</sup>).</li>
    <li>Bagi y dengan x: y / x = (ρ sin φ) / (ρ cos φ) = tan φ &rarr; φ = arctan(y / x).</li>
</ol>

<blockquote><b>Koordinat Bola (r, θ, φ) &rarr; Kartesian:</b> x = r sin θ cos φ, &nbsp; y = r sin θ sin φ, &nbsp; z = r cos θ</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>r</b> : jarak radial langsung dari titik asal (0, 0, 0) ke titik partikel (m, r ≥ 0)</li>
    <li><b>θ</b> : sudut polar yang diukur dari sumbu +z ke vektor posisi (0 ≤ θ ≤ 180°)</li>
    <li><b>φ</b> : sudut azimut proyeksi di bidang xy dari sumbu +x (0 ≤ φ &lt; 360°)</li>
    <li><b>x, y, z</b> : koordinat Kartesian 3D (m)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus (Kartesian &rarr; Bola):</b></p>
<ol>
    <li>Jumlah kuadrat: x<sup>2</sup> + y<sup>2</sup> + z<sup>2</sup> = r<sup>2</sup> sin<sup>2</sup>θ (cos<sup>2</sup>φ + sin<sup>2</sup>φ) + r<sup>2</sup> cos<sup>2</sup>θ = r<sup>2</sup> &rarr; r = √(x<sup>2</sup> + y<sup>2</sup> + z<sup>2</sup>).</li>
    <li>Dari z = r cos θ, bagi kedua ruas dengan r: cos θ = z / r &rarr; θ = arccos(z / r).</li>
    <li>Bagi y dengan x: y / x = tan φ &rarr; φ = arctan(y / x).</li>
</ol>

<h4>2. Perpindahan vs Jarak Tempuh & Kecepatan</h4>
<blockquote><b>Rumus Perpindahan & Jarak Tempuh:</b> Δx = x<sub>2</sub> - x<sub>1</sub> &nbsp;&nbsp;dan&nbsp;&nbsp; d = |Δx<sub>1</sub>| + |Δx<sub>2</sub>| + ...</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>Δx</b> : perpindahan atau perubahan posisi bersih (besaran vektor 1D, m)</li>
    <li><b>x<sub>1</sub></b> : posisi awal benda (m)</li>
    <li><b>x<sub>2</sub></b> : posisi akhir benda (m)</li>
    <li><b>d</b> : jarak tempuh total sepanjang lintasan yang dilalui (besaran skalar ≥ 0, m)</li>
    <li><b>|Δx<sub>1</sub>|, |Δx<sub>2</sub>|</b> : nilai mutlak panjang masing-masing segmen gerak searah (m)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari Δx = x<sub>2</sub> - x<sub>1</sub>, pindahkan -x<sub>1</sub> ke ruas kiri untuk mencari posisi akhir: x<sub>2</sub> = x<sub>1</sub> + Δx.</li>
    <li>Untuk mencari posisi awal x<sub>1</sub>, pindahkan Δx ke ruas kanan: x<sub>1</sub> = x<sub>2</sub> - Δx.</li>
</ol>

<blockquote><b>Rumus Kecepatan Rata-rata:</b> v<sub>ave</sub> = Δx / Δt = (x<sub>2</sub> - x<sub>1</sub>) / (t<sub>2</sub> - t<sub>1</sub>)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>v<sub>ave</sub></b> : kecepatan rata-rata selama selang waktu (m/s)</li>
    <li><b>Δx</b> : perpindahan bersih (x<sub>2</sub> - x<sub>1</sub>) (m)</li>
    <li><b>Δt</b> : selang waktu (t<sub>2</sub> - t<sub>1</sub>) (s)</li>
    <li><b>x<sub>1</sub>, x<sub>2</sub></b> : posisi awal dan posisi akhir (m)</li>
    <li><b>t<sub>1</sub>, t<sub>2</sub></b> : waktu awal dan waktu akhir (s)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Kalikan kedua ruas dengan Δt untuk mencari perpindahan: Δx = v<sub>ave</sub> · Δt.</li>
    <li>Bagi perpindahan dengan v<sub>ave</sub> (v<sub>ave</sub> ≠ 0) untuk mencari selang waktu: Δt = Δx / v<sub>ave</sub>.</li>
</ol>

<blockquote><b>Rumus Kecepatan & Percepatan Sesaat:</b> v(t) = dx / dt &nbsp;&nbsp;dan&nbsp;&nbsp; a(t) = dv / dt = d<sup>2</sup>x / dt<sup>2</sup><br>
<small>(Aturan turunan polinomial: jika f(t) = c · t<sup>n</sup>, maka df/dt = n · c · t<sup>n-1</sup>)</small></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>v(t)</b> : kecepatan sesaat sebagai fungsi waktu t (m/s)</li>
    <li><b>a(t)</b> : percepatan sesaat sebagai fungsi waktu t (m/s<sup>2</sup>)</li>
    <li><b>x</b> : fungsi posisi terhadap waktu x(t) (m)</li>
    <li><b>t</b> : variabel waktu (s)</li>
    <li><b>dx/dt</b> : turunan pertama posisi terhadap waktu (laju perubahan sesaat posisi, m/s)</li>
    <li><b>dv/dt</b> : turunan pertama kecepatan terhadap waktu (laju perubahan sesaat kecepatan, m/s<sup>2</sup>)</li>
    <li><b>c, n</b> : konstanta koefisien dan pangkat bilangan real pada suku fungsi waktu</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari v(t) = dx / dt, kalikan secara diferensial dx = v(t) dt lalu integralkan dari t<sub>0</sub> ke t: x(t) - x(t<sub>0</sub>) = ∫ v(t) dt.</li>
    <li>Dari a(t) = dv / dt, bentuk integral kebalikannya menjadi: v(t) - v(t<sub>0</sub>) = ∫ a(t) dt.</li>
</ol>

<h4>3. Lima Persamaan Kinematika Percepatan Konstan</h4>

<blockquote><b>Persamaan 1:</b> v = v<sub>0</sub> + a · t</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>v</b> : kecepatan akhir pada saat t (m/s)</li>
    <li><b>v<sub>0</sub></b> : kecepatan awal pada saat t = 0 (m/s)</li>
    <li><b>a</b> : percepatan konstan benda (m/s<sup>2</sup>)</li>
    <li><b>t</b> : selang waktu gerak sejak t = 0 (s)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Pindahkan v<sub>0</sub> ke ruas kiri: v - v<sub>0</sub> = a · t.</li>
    <li>Bagi kedua ruas dengan t untuk mencari percepatan: a = (v - v<sub>0</sub>) / t.</li>
    <li>Bagi kedua ruas dengan a untuk mencari waktu: t = (v - v<sub>0</sub>) / a.</li>
</ol>

<blockquote><b>Persamaan 2:</b> x - x<sub>0</sub> = v<sub>0</sub> · t + ½ · a · t<sup>2</sup></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>x</b> : posisi akhir benda pada saat t (m)</li>
    <li><b>x<sub>0</sub></b> : posisi awal benda pada saat t = 0 (m)</li>
    <li><b>v<sub>0</sub></b> : kecepatan awal pada t = 0 (m/s)</li>
    <li><b>a</b> : percepatan konstan (m/s<sup>2</sup>)</li>
    <li><b>t</b> : waktu tempuh (s)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Untuk mencari a: pindahkan v<sub>0</sub> · t ke ruas kiri &rarr; (x - x<sub>0</sub>) - v<sub>0</sub> · t = ½ · a · t<sup>2</sup>.</li>
    <li>Kalikan kedua ruas dengan 2 lalu bagi dengan t<sup>2</sup>: a = 2[(x - x<sub>0</sub>) - v<sub>0</sub> · t] / t<sup>2</sup>.</li>
    <li>Untuk mencari v<sub>0</sub>: v<sub>0</sub> = [(x - x<sub>0</sub>) - ½ · a · t<sup>2</sup>] / t = (x - x<sub>0</sub>)/t - ½ · a · t.</li>
</ol>

<blockquote><b>Persamaan 3 (Tanpa Waktu t):</b> v<sup>2</sup> = v<sub>0</sub><sup>2</sup> + 2 · a · (x - x<sub>0</sub>)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>v</b> : kecepatan akhir (m/s)</li>
    <li><b>v<sub>0</sub></b> : kecepatan awal (m/s)</li>
    <li><b>a</b> : percepatan konstan (m/s<sup>2</sup>)</li>
    <li><b>x</b> : posisi akhir benda (m)</li>
    <li><b>x<sub>0</sub></b> : posisi awal benda (m)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Pindahkan v<sub>0</sub><sup>2</sup> ke ruas kiri: v<sup>2</sup> - v<sub>0</sub><sup>2</sup> = 2 · a · (x - x<sub>0</sub>).</li>
    <li>Untuk mencari percepatan a: bagi kedua ruas dengan 2(x - x<sub>0</sub>) &rarr; a = (v<sup>2</sup> - v<sub>0</sub><sup>2</sup>) / [2 · (x - x<sub>0</sub>)].</li>
    <li>Untuk mencari perpindahan Δx = x - x<sub>0</sub>: bagi dengan 2a &rarr; (x - x<sub>0</sub>) = (v<sup>2</sup> - v<sub>0</sub><sup>2</sup>) / (2 · a).</li>
</ol>

<blockquote><b>Persamaan 4 (Tanpa Percepatan a):</b> x - x<sub>0</sub> = ½ · (v<sub>0</sub> + v) · t</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>x</b> : posisi akhir benda (m)</li>
    <li><b>x<sub>0</sub></b> : posisi awal benda (m)</li>
    <li><b>v<sub>0</sub></b> : kecepatan awal (m/s)</li>
    <li><b>v</b> : kecepatan akhir (m/s)</li>
    <li><b>t</b> : waktu tempuh (s)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Kalikan kedua ruas dengan 2: 2(x - x<sub>0</sub>) = (v<sub>0</sub> + v) · t.</li>
    <li>Untuk mencari waktu t: bagi dengan (v<sub>0</sub> + v) &rarr; t = 2(x - x<sub>0</sub>) / (v<sub>0</sub> + v).</li>
    <li>Untuk mencari v: bagi dengan t lalu kurangi v<sub>0</sub> &rarr; v = [2(x - x<sub>0</sub>) / t] - v<sub>0</sub>.</li>
</ol>

<blockquote><b>Persamaan 5 (Tanpa Kecepatan Awal v<sub>0</sub>):</b> x - x<sub>0</sub> = v · t - ½ · a · t<sup>2</sup></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>x</b> : posisi akhir benda (m)</li>
    <li><b>x<sub>0</sub></b> : posisi awal benda (m)</li>
    <li><b>v</b> : kecepatan akhir pada saat t (m/s)</li>
    <li><b>a</b> : percepatan konstan (m/s<sup>2</sup>)</li>
    <li><b>t</b> : waktu tempuh (s)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Pindahkan -½ · a · t<sup>2</sup> ke ruas kiri dan (x - x<sub>0</sub>) ke ruas kanan: ½ · a · t<sup>2</sup> = v · t - (x - x<sub>0</sub>).</li>
    <li>Kalikan dengan 2 dan bagi dengan t<sup>2</sup>: a = 2[v · t - (x - x<sub>0</sub>)] / t<sup>2</sup>.</li>
    <li>Untuk mencari v: v = [(x - x<sub>0</sub>) + ½ · a · t<sup>2</sup>] / t = (x - x<sub>0</sub>)/t + ½ · a · t.</li>
</ol>

<h4>4. Contoh Soal Analitis Lengkap</h4>
<div style="background:#161b30; padding:12px; border-radius:8px; border:1px solid #313d66;">
    <p><b>Soal:</b> Sebuah kereta api bergerak lurus dengan percepatan konstan dari kecepatan awal 10 m/s menjadi 26 m/s dalam waktu 4 s. Hitung percepatan kereta dan perpindahannya selama selang waktu tersebut!</p>
    <p><b>Diketahui:</b></p>
    <ul>
        <li>v<sub>0</sub> = 10 m/s</li>
        <li>v = 26 m/s</li>
        <li>t = 4 s</li>
        <li>x<sub>0</sub> = 0 m (titik acuan awal)</li>
    </ul>
    <p><b>Ditanyakan:</b> Percepatan konstan a (m/s<sup>2</sup>) dan perpindahan Δx = x - x<sub>0</sub> (m).</p>
    <p><b>Pemrosesan Rumus:</b></p>
    <ol>
        <li>Dari Persamaan 1: v = v<sub>0</sub> + a · t &rarr; v - v<sub>0</sub> = a · t &rarr; a = (v - v<sub>0</sub>) / t.</li>
        <li>Setelah nilai a didapat, substitusikan ke Persamaan 2: x - x<sub>0</sub> = v<sub>0</sub> · t + ½ · a · t<sup>2</sup>.</li>
    </ol>
    <p><b>Perhitungan Bertahap:</b></p>
    <ol>
        <li>a = (26 - 10) / 4 = 16 / 4 = 4 m/s<sup>2</sup>.</li>
        <li>Δx = (10)(4) + ½ · (4) · (4<sup>2</sup>) = 40 + 2 · 16 = 40 + 32 = 72 m.</li>
    </ol>
    <p><b>Jawaban Akhir:</b> Percepatan kereta adalah <b>4 m/s<sup>2</sup></b> dan perpindahannya adalah <b>72 m</b>.</p>
</div>
            `
        },
        {
            id: 'book_physics_f3',
            title: 'Fisika Vol 3 (F3): Dinamika Gaya & Hukum Newton',
            category: 'Fisika 1 — CLO 1',
            track: 'physics',
            clo: 'CLO 1',
            locked: false,
            desc: 'Hukum I, II, III Newton, Gaya Berat, Normal, Tegangan Tali, serta penurunan rumus lengkap kasus Katrol, Bidang Miring, Elevator, dan Balok Mendorong Balok.',
            content: `
<h3>FISIKA F3: DINAMIKA GAYA & HUKUM NEWTON (CLO 1)</h3>

<h4>1. Hukum I, II, dan III Newton</h4>
<blockquote><b>Hukum I Newton (Kelembaman / Kesetimbangan):</b> ΣF⃗ = 0</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>ΣF⃗</b> : resultan (penjumlahan vektor) seluruh gaya luar yang bekerja pada benda (Newton, N)</li>
    <li><b>0</b> : vektor nol yang berarti percepatan benda nol (diam atau bergerak lurus beraturan)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Uraikan persamaan vektor ΣF⃗ = 0 ke tiap sumbu koordinat secara terpisah: ΣF<sub>x</sub> = 0 dan ΣF<sub>y</sub> = 0.</li>
    <li>Gaya-gaya searah sumbu positif diseimbangkan dengan gaya arah negatif: ΣF<sub>kanan</sub> = ΣF<sub>kiri</sub> dan ΣF<sub>atas</sub> = ΣF<sub>bawah</sub>.</li>
</ol>

<blockquote><b>Hukum II Newton (Dinamika Gerak):</b> ΣF⃗ = m · a⃗</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>ΣF⃗</b> : resultan seluruh gaya eksternal yang bekerja pada sistem benda (N = kg·m/s<sup>2</sup>)</li>
    <li><b>m</b> : massa inersia benda (kg)</li>
    <li><b>a⃗</b> : vektor percepatan yang dialami benda searah dengan resultan gaya (m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Untuk mencari percepatan: bagi kedua ruas dengan m (m &gt; 0) &rarr; a = ΣF / m.</li>
    <li>Untuk mencari massa benda: bagi kedua ruas dengan a (a ≠ 0) &rarr; m = ΣF / a.</li>
    <li>Secara komponen: ΣF<sub>x</sub> = m · a<sub>x</sub> dan ΣF<sub>y</sub> = m · a<sub>y</sub>.</li>
</ol>

<blockquote><b>Hukum III Newton (Aksi - Reaksi):</b> F⃗<sub>AB</sub> = -F⃗<sub>BA</sub></blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>F⃗<sub>AB</sub></b> : gaya aksi yang dikerjakan benda A pada benda B (N)</li>
    <li><b>F⃗<sub>BA</sub></b> : gaya reaksi yang dikerjakan benda B pada benda A (N)</li>
    <li><b>tanda minus (-)</b> : menunjukkan arah gaya reaksi tepat berlawanan (180°) terhadap gaya aksi</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Pindahkan -F⃗<sub>BA</sub> ke ruas kiri: F⃗<sub>AB</sub> + F⃗<sub>BA</sub> = 0 (berlaku pada dua benda yang berbeda).</li>
    <li>Untuk besar gayanya (magnitudo): |F⃗<sub>AB</sub>| = |F⃗<sub>BA</sub>|.</li>
</ol>

<h4>2. Gaya-Gaya Dasar Mekanika</h4>
<blockquote><b>Gaya Berat (Gravitasi Permukaan):</b> F<sub>g</sub> = m · g</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>F<sub>g</sub></b> : gaya berat benda yang mengarah ke pusat bumi / vertikal ke bawah (N)</li>
    <li><b>m</b> : massa benda (kg)</li>
    <li><b>g</b> : percepatan gravitasi lokal (umumnya g = 9.8 m/s<sup>2</sup> atau 9.81 m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Untuk mencari massa dari berat: bagi kedua ruas dengan g &rarr; m = F<sub>g</sub> / g.</li>
    <li>Untuk mencari percepatan gravitasi lokal: bagi dengan m &rarr; g = F<sub>g</sub> / m.</li>
</ol>

<blockquote><b>Gaya Normal pada Bidang Datar Diam (a<sub>y</sub> = 0):</b> ΣF<sub>y</sub> = F<sub>N</sub> - F<sub>g</sub> = 0 &rarr; F<sub>N</sub> = m · g</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>ΣF<sub>y</sub></b> : resultan gaya pada arah sumbu-y tegak lurus permukaan (N)</li>
    <li><b>F<sub>N</sub></b> : gaya normal yang diberikan bidang tegak lurus menjauhi permukaan kontak (N)</li>
    <li><b>F<sub>g</sub></b> : gaya berat benda ke arah bawah (N)</li>
    <li><b>m</b> : massa benda (kg)</li>
    <li><b>g</b> : percepatan gravitasi (m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Substitusikan F<sub>g</sub> = m · g ke ΣF<sub>y</sub> = F<sub>N</sub> - m · g = 0, pindahkan -m · g ke ruas kanan &rarr; F<sub>N</sub> = m · g.</li>
    <li>Jika ada gaya tekan ke bawah F<sub>tekan</sub>: F<sub>N</sub> - m · g - F<sub>tekan</sub> = 0 &rarr; F<sub>N</sub> = m · g + F<sub>tekan</sub>.</li>
</ol>

<blockquote><b>Gaya Tegangan Tali (Benda Tergantung Vertikal):</b> T = m · (g + a<sub>y</sub>) &nbsp;&nbsp;(untuk diam a<sub>y</sub> = 0 &rarr; T = m · g)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>T</b> : gaya tegangan tali yang menarik beban ke arah atas sepanjang tali (N)</li>
    <li><b>m</b> : massa benda yang digantung (kg)</li>
    <li><b>g</b> : percepatan gravitasi bumi (m/s<sup>2</sup>)</li>
    <li><b>a<sub>y</sub></b> : percepatan vertikal benda (positif jika dipercepat ke atas, negatif ke bawah, m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari Hukum II Newton arah vertikal: T - m · g = m · a<sub>y</sub> &rarr; pindahkan -m · g ke ruas kanan: T = m · g + m · a<sub>y</sub> = m(g + a<sub>y</sub>).</li>
    <li>Untuk mencari percepatan a<sub>y</sub>: bagi T = m(g + a<sub>y</sub>) dengan m lalu kurangi g &rarr; a<sub>y</sub> = (T / m) - g.</li>
    <li>Untuk mencari massa beban: m = T / (g + a<sub>y</sub>).</li>
</ol>

<h4>3. Penurunan Rumus Empat Kasus Klasik</h4>

<blockquote><b>Kasus 1 — Katrol Meja Licin (M di meja mendatar, m menggantung):</b><br>
Persamaan Benda M: T = M · a &nbsp;&nbsp;|&nbsp;&nbsp; Persamaan Benda m: m · g - T = m · a<br>
Hasil Penurunan: a = (m · g) / (M + m) &nbsp;&nbsp;dan&nbsp;&nbsp; T = (M · m · g) / (M + m)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>M</b> : massa balok di atas meja horizontal licin (kg)</li>
    <li><b>m</b> : massa beban yang menggantung bebas lewat katrol licin tak bermassa (kg)</li>
    <li><b>T</b> : gaya tegangan tali penghubung kedua balok (N)</li>
    <li><b>a</b> : besar percepatan gerak bersama kedua benda (m/s<sup>2</sup>)</li>
    <li><b>g</b> : percepatan gravitasi (m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Substitusikan T = M · a ke persamaan beban gantung m · g - T = m · a &rarr; m · g - M · a = m · a.</li>
    <li>Pindahkan -M · a ke ruas kanan: m · g = M · a + m · a = (M + m) · a.</li>
    <li>Bagi kedua ruas dengan (M + m): a = (m · g) / (M + m).</li>
    <li>Substitusikan a kembali ke T = M · a: T = (M · m · g) / (M + m).</li>
    <li>Untuk mencari massa M jika a dan m diketahui: dari m · g = (M + m)a &rarr; M = [m(g - a)] / a.</li>
</ol>

<blockquote><b>Kasus 2 — Bidang Miring Licin (Sudut Kemiringan θ):</b><br>
F<sub>gx</sub> = m · g · sin θ, &nbsp;&nbsp; F<sub>gy</sub> = m · g · cos θ, &nbsp;&nbsp; F<sub>N</sub> = m · g · cos θ, &nbsp;&nbsp; a = g · sin θ</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>F<sub>gx</sub></b> : komponen gaya berat sejajar permukaan miring ke arah bawah (N)</li>
    <li><b>F<sub>gy</sub></b> : komponen gaya berat tegak lurus permukaan miring menekan bidang (N)</li>
    <li><b>F<sub>N</sub></b> : gaya normal bidang miring tegak lurus menjauhi bidang (N)</li>
    <li><b>a</b> : percepatan meluncur balok menuruni bidang miring licin (m/s<sup>2</sup>)</li>
    <li><b>m</b> : massa balok (kg)</li>
    <li><b>g</b> : percepatan gravitasi (m/s<sup>2</sup>)</li>
    <li><b>θ</b> : sudut kemiringan bidang terhadap garis horizontal (derajat °)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Pada sumbu tegak lurus bidang (ΣF<sub>y</sub> = 0): F<sub>N</sub> - F<sub>gy</sub> = 0 &rarr; F<sub>N</sub> = m · g · cos θ.</li>
    <li>Pada sumbu sejajar bidang miring (ΣF<sub>x</sub> = m · a): F<sub>gx</sub> = m · a &rarr; m · g · sin θ = m · a.</li>
    <li>Coret (bagi) massa m di kedua ruas: a = g · sin θ.</li>
    <li>Jika percepatan a diketahui untuk mencari sudut kemiringan: sin θ = a / g &rarr; θ = arcsin(a / g).</li>
</ol>

<blockquote><b>Kasus 3 — Elevator / Lift Bergerak Vertikal:</b><br>
ΣF<sub>y</sub> = F<sub>N</sub> - m · g = m · a<sub>y</sub> &nbsp;&rarr;&nbsp; F<sub>N</sub> = m · (g + a<sub>y</sub>)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>ΣF<sub>y</sub></b> : resultan gaya vertikal pada penumpang atau benda di dalam elevator (N)</li>
    <li><b>F<sub>N</sub></b> : gaya normal lantai / bacaan timbangan di dalam elevator (N)</li>
    <li><b>m</b> : massa orang atau benda (kg)</li>
    <li><b>g</b> : percepatan gravitasi bumi (m/s<sup>2</sup>)</li>
    <li><b>a<sub>y</sub></b> : percepatan vertikal elevator (+ jika dipercepat ke atas / diperlambat turun; - jika dipercepat ke bawah, m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Dari F<sub>N</sub> - m · g = m · a<sub>y</sub>, pindahkan -m · g ke ruas kanan: F<sub>N</sub> = m · g + m · a<sub>y</sub> = m(g + a<sub>y</sub>).</li>
    <li>Untuk mencari percepatan elevator dari bacaan F<sub>N</sub>: bagi dengan m lalu kurangi g &rarr; a<sub>y</sub> = (F<sub>N</sub> / m) - g.</li>
    <li>Untuk mencari massa m: bagi kedua ruas dengan (g + a<sub>y</sub>) &rarr; m = F<sub>N</sub> / (g + a<sub>y</sub>).</li>
</ol>

<blockquote><b>Kasus 4 — Balok Mendorong Balok (A dan B bersentuhan di lantai licin):</b><br>
Balok A: F - F<sub>BA</sub> = m<sub>A</sub> · a &nbsp;&nbsp;|&nbsp;&nbsp; Balok B: F<sub>AB</sub> = m<sub>B</sub> · a<br>
Hasil Penurunan: a = F / (m<sub>A</sub> + m<sub>B</sub>) &nbsp;&nbsp;dan&nbsp;&nbsp; F<sub>AB</sub> = (m<sub>B</sub> · F) / (m<sub>A</sub> + m<sub>B</sub>)</blockquote>
<p><b>Kamus Simbol:</b></p>
<ul>
    <li><b>F</b> : gaya dorong eksternal horizontal pada Balok A (N)</li>
    <li><b>F<sub>AB</sub></b> : gaya kontak yang dikerjakan Balok A mendorong Balok B (N)</li>
    <li><b>F<sub>BA</sub></b> : gaya kontak reaksi dari Balok B menahan Balok A (N, besar F<sub>BA</sub> = F<sub>AB</sub>)</li>
    <li><b>m<sub>A</sub>, m<sub>B</sub></b> : massa Balok A dan massa Balok B (kg)</li>
    <li><b>a</b> : percepatan bersama kedua balok (m/s<sup>2</sup>)</li>
</ul>
<p><b>Pemrosesan / Manipulasi Rumus:</b></p>
<ol>
    <li>Jumlahkan persamaan Balok A dan Balok B (F<sub>BA</sub> = F<sub>AB</sub> saling meniadakan): F = m<sub>A</sub> · a + m<sub>B</sub> · a = (m<sub>A</sub> + m<sub>B</sub>) · a.</li>
    <li>Bagi kedua ruas dengan (m<sub>A</sub> + m<sub>B</sub>): a = F / (m<sub>A</sub> + m<sub>B</sub>).</li>
    <li>Substitusikan a ke persamaan Balok B: F<sub>AB</sub> = m<sub>B</sub> · [F / (m<sub>A</sub> + m<sub>B</sub>)] = (m<sub>B</sub> · F) / (m<sub>A</sub> + m<sub>B</sub>).</li>
    <li>Untuk mencari gaya luar F dari gaya kontak F<sub>AB</sub>: F = F<sub>AB</sub> · (m<sub>A</sub> + m<sub>B</sub>) / m<sub>B</sub>.</li>
</ol>

<h4>4. Contoh Soal Analitis Lengkap</h4>
<div style="background:#161b30; padding:12px; border-radius:8px; border:1px solid #313d66;">
    <p><b>Soal:</b> Sebuah balok bermassa 5.0 kg diletakkan di atas bidang miring licin dengan sudut kemiringan 30° terhadap bidang datar (g = 9.8 m/s<sup>2</sup>). Tentukan gaya berat sejajar bidang miring F<sub>gx</sub>, gaya normal F<sub>N</sub>, dan percepatan balok a!</p>
    <p><b>Diketahui:</b></p>
    <ul>
        <li>m = 5.0 kg</li>
        <li>θ = 30° (sin 30° = 0.5; cos 30° ≈ 0.8660)</li>
        <li>g = 9.8 m/s<sup>2</sup></li>
    </ul>
    <p><b>Ditanyakan:</b> Nilai F<sub>gx</sub> (N), F<sub>N</sub> (N), dan percepatan a (m/s<sup>2</sup>).</p>
    <p><b>Pemrosesan Rumus:</b></p>
    <ol>
        <li>Komponen berat sejajar bidang: F<sub>gx</sub> = m · g · sin θ.</li>
        <li>Kesetimbangan tegak lurus bidang (ΣF<sub>y</sub> = 0): F<sub>N</sub> - m · g · cos θ = 0 &rarr; F<sub>N</sub> = m · g · cos θ.</li>
        <li>Hukum II Newton sejajar bidang: F<sub>gx</sub> = m · a &rarr; m · g · sin θ = m · a &rarr; a = g · sin θ.</li>
    </ol>
    <p><b>Perhitungan Bertahap:</b></p>
    <ol>
        <li>F<sub>gx</sub> = (5.0)(9.8)(sin 30°) = 49.0 × 0.5 = 24.5 N.</li>
        <li>F<sub>N</sub> = (5.0)(9.8)(cos 30°) = 49.0 × 0.8660 = 42.434 ≈ 42.43 N.</li>
        <li>a = (9.8)(sin 30°) = 9.8 × 0.5 = 4.9 m/s<sup>2</sup>.</li>
    </ol>
    <p><b>Jawaban Akhir:</b> Gaya F<sub>gx</sub> = <b>24.5 N</b>, gaya normal F<sub>N</sub> ≈ <b>42.43 N</b>, dan percepatan balok a = <b>4.9 m/s<sup>2</sup></b>.</p>
</div>
            `
        }
    ],

    // -------------------------------------------------------------
    // 7. BANK SOAL STAGE FISIKA 1 - CLO 1 (PHYSICS_STAGES)
    // -------------------------------------------------------------
    PHYSICS_STAGES: [
        {
            id: 'F1',
            track: 'physics',
            clo: 'CLO 1',
            name: 'Stage F1: Menara Besaran, Satuan & Vektor',
            mode: 'physics',
            timeLimit: 180,
            maxGuesses: 5,
            rewardGold: 200,
            rewardTokens: 2,
            relatedBookId: 'book_physics_f1',
            desc: 'Uji konversi satuan (km/jam ke m/s, °C ke K), aturan pembulatan Angka Penting, serta magnitudo & dot-product vektor.',
            questions: [
                {
                    id: 'f1_q1',
                    topic: 'Konversi Satuan Kecepatan & 4 Angka Penting',
                    question: 'Konversikan kelajuan 123 km/jam ke dalam satuan SI (m/s) dan tuliskan hasilnya tepat dalam 4 Angka Penting!',
                    unit: 'm/s',
                    answer: 34.17,
                    tolerance: 0.02,
                    hint: 'Gunakan relasi v(km/jam) = v(m/s) × 3.6 lalu bulatkan hasil pembagian ke 4 Angka Penting.',
                    analysis: {
                        diketahui: [
                            'Kelajuan dalam km/jam: v_km/jam = 123 km/jam',
                            'Faktor konversi panjang: 1 km = 1000 m',
                            'Faktor konversi waktu: 1 jam = 3600 s',
                            'Ketentuan ketelitian: 4 Angka Penting (A.P.)'
                        ],
                        ditanyakan: 'Kelajuan dalam satuan m/s (v_m/s) tepat 4 Angka Penting.',
                        pemrosesanRumus: [
                            'Relasi dasar: v_km/jam = v_m/s × 3.6 (karena 3600 s/jam ÷ 1000 m/km = 3.6)',
                            'Untuk memperoleh v_m/s, bagi kedua ruas dengan 3.6:',
                            'v_m/s = v_km/jam / 3.6'
                        ],
                        perhitunganBertahap: [
                            'Substitusi nilai: v_m/s = 123 / 3.6',
                            'Pembagian bertahap: 123 × 10 / 36 = 1230 / 36 = 205 / 6 = 34.16666... m/s',
                            'Pembulatan ke 4 Angka Penting: digit ke-4 adalah 6 diikuti digit ke-5 yaitu 6 (> 5), sehingga dibulatkan ke atas menjadi 34.17'
                        ],
                        jawabanAkhir: '34.17 m/s'
                    }
                },
                {
                    id: 'f1_q2',
                    topic: 'Konversi Suhu Non-10 (°C ke Kelvin)',
                    question: 'Suhu ruang praktikum terukur 40°C. Nyatakan suhu tersebut dalam skala SI Kelvin (K) dengan memakai konstanta 273.15!',
                    unit: 'K',
                    answer: 313.15,
                    tolerance: 0.05,
                    hint: 'Gunakan rumus konversi suhu mutlak T(K) = T(°C) + 273.15.',
                    analysis: {
                        diketahui: [
                            'Suhu Celcius: T_C = 40 °C',
                            'Konstanta offset Kelvin: 273.15 K'
                        ],
                        ditanyakan: 'Suhu mutlak dalam satuan Kelvin (T_K).',
                        pemrosesanRumus: [
                            'Persamaan hubungan skala Celcius dan Kelvin:',
                            'T_K = T_C + 273.15'
                        ],
                        perhitunganBertahap: [
                            'Substitusi nilai T_C = 40:',
                            'T_K = 40 + 273.15',
                            'T_K = 313.15 K'
                        ],
                        jawabanAkhir: '313.15 K'
                    }
                },
                {
                    id: 'f1_q3',
                    topic: 'Aturan Pembulatan Angka Penting (Perkalian)',
                    question: 'Sebuah pelat logam persegi panjang memiliki panjang 14.32 cm dan lebar 2.45 cm. Hitung luas pelat tersebut (cm²) sesuai aturan Angka Penting!',
                    unit: 'cm²',
                    answer: 35.1,
                    tolerance: 0.05,
                    hint: 'Kalikan panjang × lebar, lalu bulatkan mengikuti jumlah Angka Penting paling sedikit dari faktor pengalinya.',
                    analysis: {
                        diketahui: [
                            'Panjang pelat: p = 14.32 cm (memiliki 4 Angka Penting)',
                            'Lebar pelat: l = 2.45 cm (memiliki 3 Angka Penting)'
                        ],
                        ditanyakan: 'Luas pelat A (cm²) sesuai aturan Angka Penting perkalian.',
                        pemrosesanRumus: [
                            'Rumus luas persegi panjang: A = p × l',
                            'Aturan A.P. perkalian: hasil akhir memiliki jumlah A.P. sama dengan faktor dengan A.P. paling sedikit, yaitu 3 A.P.'
                        ],
                        perhitunganBertahap: [
                            'Perkalian penuh: A = 14.32 × 2.45 = 35.084 cm²',
                            'Batasi ke 3 Angka Penting: tiga digit pertama adalah 3, 5, dan 0',
                            'Digit ke-4 adalah 8 (> 5), sehingga digit ke-3 dibulatkan ke atas dari 0 menjadi 1 → 35.1 cm²'
                        ],
                        jawabanAkhir: '35.1 cm²'
                    }
                },
                {
                    id: 'f1_q4',
                    topic: 'Magnitudo (Besar) Vektor',
                    question: 'Diketahui vektor A⃗ = î - 2ĵ (satuan meter). Hitung besar (magnitudo) vektor |A⃗| dan bulatkan hingga 2 angka di belakang koma!',
                    unit: 'm',
                    answer: 2.24,
                    tolerance: 0.02,
                    hint: 'Gunakan teorema Pythagoras komponen |A⃗| = √(A_x² + A_y²).',
                    analysis: {
                        diketahui: [
                            'Komponen sumbu-x: A_x = 1 m',
                            'Komponen sumbu-y: A_y = -2 m',
                            'Komponen sumbu-z: A_z = 0 m'
                        ],
                        ditanyakan: 'Besar vektor |A⃗| (dalam m, dibulatkan 2 desimal).',
                        pemrosesanRumus: [
                            'Rumus magnitudo vektor dari komponen basisnya:',
                            '|A⃗| = √(A_x² + A_y² + A_z²)'
                        ],
                        perhitunganBertahap: [
                            'Substitusi komponen: |A⃗| = √((1)² + (-2)² + 0²)',
                            'Hitung kuadrat: |A⃗| = √(1 + 4) = √5',
                            'Akar kuadrat: √5 ≈ 2.23606... m',
                            'Pembulatan 2 angka desimal (digit ke-3 adalah 6 > 5): 2.24 m'
                        ],
                        jawabanAkhir: '2.24 m'
                    }
                },
                {
                    id: 'f1_q5',
                    topic: 'Operasi Vektor Dot-Product',
                    question: 'Diketahui vektor A⃗ = î - 2ĵ dan vektor B⃗ = 3î + 4ĵ. Hitung hasil perkalian titik (dot-product) A⃗ · B⃗!',
                    unit: '',
                    answer: -5,
                    tolerance: 0.01,
                    hint: 'Kalikan komponen yang seletak lalu jumlahkan: A_x·B_x + A_y·B_y.',
                    analysis: {
                        diketahui: [
                            'Vektor A⃗: A_x = 1, A_y = -2, A_z = 0',
                            'Vektor B⃗: B_x = 3, B_y = 4, B_z = 0'
                        ],
                        ditanyakan: 'Nilai skalar hasil dot-product A⃗ · B⃗.',
                        pemrosesanRumus: [
                            'Rumus dot-product dalam komponen basis Kartesian:',
                            'A⃗ · B⃗ = A_x · B_x + A_y · B_y + A_z · B_z'
                        ],
                        perhitunganBertahap: [
                            'Substitusi tiap komponen: A⃗ · B⃗ = (1)(3) + (-2)(4) + (0)(0)',
                            'Kalikan tiap suku: A⃗ · B⃗ = 3 + (-8) + 0',
                            'Jumlahkan: A⃗ · B⃗ = -5'
                        ],
                        jawabanAkhir: '-5'
                    }
                }
            ]
        },
        {
            id: 'F2',
            track: 'physics',
            clo: 'CLO 1',
            name: 'Stage F2: Lembah Kinematika & Kalkulus Gerak',
            mode: 'physics',
            timeLimit: 210,
            maxGuesses: 5,
            rewardGold: 280,
            rewardTokens: 3,
            relatedBookId: 'book_physics_f2',
            desc: 'Pecahkan kecepatan & percepatan sesaat menggunakan turunan serta analisis 5 Persamaan Kinematika percepatan konstan.',
            questions: [
                {
                    id: 'f2_q1',
                    topic: 'Turunan Fungsi Posisi (Kecepatan Sesaat)',
                    question: 'Posisi sebuah partikel bergerak sepanjang sumbu-x dinyatakan oleh x(t) = t² - 2t (dalam meter, t dalam sekon). Berapakah kecepatan sesaat v(2) pada saat t = 2 s?',
                    unit: 'm/s',
                    answer: 2,
                    tolerance: 0.01,
                    hint: 'Turunkan fungsi posisi x(t) terhadap waktu t untuk memperoleh v(t) = dx/dt, lalu masukkan t = 2.',
                    analysis: {
                        diketahui: [
                            'Fungsi posisi: x(t) = t² - 2t (m)',
                            'Waktu yang ditinjau: t = 2 s'
                        ],
                        ditanyakan: 'Kecepatan sesaat pada t = 2 s, yaitu v(2) (m/s).',
                        pemrosesanRumus: [
                            'Definisi kecepatan sesaat: v(t) = dx / dt',
                            'Gunakan aturan pangkat turunan d(c · tⁿ)/dt = n · c · tⁿ⁻¹ pada setiap suku x(t):',
                            'v(t) = d(t²)/dt - d(2t¹)/dt = 2t¹ - 2t⁰ = 2t - 2'
                        ],
                        perhitunganBertahap: [
                            'Persamaan fungsi kecepatan: v(t) = 2t - 2',
                            'Substitusi t = 2 s: v(2) = 2(2) - 2',
                            'v(2) = 4 - 2 = 2 m/s'
                        ],
                        jawabanAkhir: '2 m/s'
                    }
                },
                {
                    id: 'f2_q2',
                    topic: 'Kinematika Percepatan Konstan (Tanpa Waktu t)',
                    question: 'Sebuah mobil bergerak dari keadaan diam hingga mencapai kelajuan 20 m/s setelah menempuh jarak 100 m dengan percepatan konstan. Hitung percepatan mobil tersebut!',
                    unit: 'm/s²',
                    answer: 2,
                    tolerance: 0.01,
                    hint: 'Gunakan persamaan kinematika ke-3: v² = v₀² + 2a(x - x₀) karena waktu t tidak diketahui.',
                    analysis: {
                        diketahui: [
                            'Kecepatan awal (diam): v₀ = 0 m/s',
                            'Kecepatan akhir: v = 20 m/s',
                            'Perpindahan: Δx = x - x₀ = 100 m'
                        ],
                        ditanyakan: 'Percepatan konstan mobil a (m/s²).',
                        pemrosesanRumus: [
                            'Pilih Persamaan Kinematika 3 (tanpa variabel waktu): v² = v₀² + 2 · a · (x - x₀)',
                            'Pindahkan v₀² ke ruas kiri: v² - v₀² = 2 · a · (x - x₀)',
                            'Bagi kedua ruas dengan 2(x - x₀) untuk mengisolasi a:',
                            'a = (v² - v₀²) / [2 · (x - x₀)]'
                        ],
                        perhitunganBertahap: [
                            'Substitusi angka: a = (20² - 0²) / [2 · 100]',
                            'Hitung pembilang dan penyebut: a = (400 - 0) / 200',
                            'a = 400 / 200 = 2 m/s²'
                        ],
                        jawabanAkhir: '2 m/s²'
                    }
                },
                {
                    id: 'f2_q3',
                    topic: 'Turunan Fungsi Kecepatan (Percepatan Sesaat)',
                    question: 'Kecepatan sesaat suatu partikel memenuhi v(t) = 3t² - 4t (dalam m/s, t dalam sekon). Berapakah percepatan sesaat a(3) pada t = 3 s?',
                    unit: 'm/s²',
                    answer: 14,
                    tolerance: 0.01,
                    hint: 'Turunkan v(t) terhadap waktu t untuk mencari a(t) = dv/dt, lalu substitusi t = 3.',
                    analysis: {
                        diketahui: [
                            'Fungsi kecepatan: v(t) = 3t² - 4t (m/s)',
                            'Waktu yang ditinjau: t = 3 s'
                        ],
                        ditanyakan: 'Percepatan sesaat pada t = 3 s, yaitu a(3) (m/s²).',
                        pemrosesanRumus: [
                            'Definisi percepatan sesaat: a(t) = dv / dt',
                            'Terapkan aturan pangkat d(c · tⁿ)/dt = n · c · tⁿ⁻¹:',
                            'a(t) = d(3t²)/dt - d(4t¹)/dt = (2 · 3)t¹ - (1 · 4)t⁰ = 6t - 4'
                        ],
                        perhitunganBertahap: [
                            'Persamaan fungsi percepatan: a(t) = 6t - 4',
                            'Substitusi t = 3 s: a(3) = 6(3) - 4',
                            'a(3) = 18 - 4 = 14 m/s²'
                        ],
                        jawabanAkhir: '14 m/s²'
                    }
                }
            ]
        },
        {
            id: 'F3',
            track: 'physics',
            clo: 'CLO 1',
            name: 'Stage F3: Benteng Dinamika & Hukum Newton',
            mode: 'physics',
            timeLimit: 240,
            maxGuesses: 5,
            rewardGold: 380,
            rewardTokens: 4,
            relatedBookId: 'book_physics_f3',
            desc: 'Tantangan Hukum Newton: analisis sistem Balok Mendorong Balok, Katrol Meja Licin, dan Elevator yang dipercepat.',
            questions: [
                {
                    id: 'f3_q1',
                    topic: 'Kasus Balok Mendorong Balok',
                    question: 'Balok A (4 kg) dan Balok B (6 kg) diletakkan bersentuhan di atas lantai datar licin. Balok A didorong secara horizontal dengan gaya F = 20 N sehingga keduanya bergerak bersama. Hitung percepatan sistem balok!',
                    unit: 'm/s²',
                    answer: 2,
                    tolerance: 0.01,
                    hint: 'Terapkan Hukum II Newton pada Balok A (F - F_BA = m_A·a) dan Balok B (F_AB = m_B·a) lalu jumlahkan kedua persamaan.',
                    analysis: {
                        diketahui: [
                            'Massa Balok A: m_A = 4 kg',
                            'Massa Balok B: m_B = 6 kg',
                            'Gaya dorong luar: F = 20 N (lantai licin, tanpa gesekan)'
                        ],
                        ditanyakan: 'Percepatan sistem kedua balok a (m/s²).',
                        pemrosesanRumus: [
                            'Hukum II Newton pada Balok A: F - F_BA = m_A · a',
                            'Hukum II Newton pada Balok B: F_AB = m_B · a',
                            'Sesuai Hukum III Newton, besar gaya kontak F_AB = F_BA. Jumlahkan kedua persamaan:',
                            '(F - F_BA) + F_AB = m_A · a + m_B · a → F = (m_A + m_B) · a',
                            'Bagi kedua ruas dengan (m_A + m_B): a = F / (m_A + m_B)'
                        ],
                        perhitunganBertahap: [
                            'Hitung massa total: m_A + m_B = 4 + 6 = 10 kg',
                            'Substitusi ke rumus percepatan: a = 20 / 10',
                            'a = 2 m/s²'
                        ],
                        jawabanAkhir: '2 m/s²'
                    }
                },
                {
                    id: 'f3_q2',
                    topic: 'Kasus Katrol Meja Licin',
                    question: 'Balok bermassa M = 3.3 kg berada di atas meja horizontal licin dan dihubungkan melalui katrol licin tak bermassa ke beban gantung m = 2.1 kg. Dengan g = 9.8 m/s², hitung percepatan sistem (bulatkan 2 desimal)!',
                    unit: 'm/s²',
                    answer: 3.81,
                    tolerance: 0.03,
                    hint: 'Gabungkan persamaan M (T = M·a) dan m (m·g - T = m·a) menjadi a = (m·g)/(M + m).',
                    analysis: {
                        diketahui: [
                            'Massa balok di meja licin: M = 3.3 kg',
                            'Massa beban menggantung: m = 2.1 kg',
                            'Percepatan gravitasi: g = 9.8 m/s²'
                        ],
                        ditanyakan: 'Percepatan sistem katrol a (dalam m/s², bulatkan 2 desimal).',
                        pemrosesanRumus: [
                            'Hukum II Newton pada balok M (arah horizontal): T = M · a',
                            'Hukum II Newton pada beban m (arah vertikal ke bawah): m · g - T = m · a',
                            'Substitusikan T = M · a ke persamaan beban m: m · g - M · a = m · a',
                            'Pindahkan -M · a ke ruas kanan: m · g = (M + m) · a',
                            'Bagi kedua ruas dengan (M + m): a = (m · g) / (M + m)'
                        ],
                        perhitunganBertahap: [
                            'Hitung pembilang (gaya penggerak): m · g = 2.1 × 9.8 = 20.58 N',
                            'Hitung penyebut (massa total sistem): M + m = 3.3 + 2.1 = 5.4 kg',
                            'Bagi kedua nilai: a = 20.58 / 5.4 = 3.8111... m/s²',
                            'Pembulatan 2 angka desimal: 3.81 m/s²'
                        ],
                        jawabanAkhir: '3.81 m/s²'
                    }
                },
                {
                    id: 'f3_q3',
                    topic: 'Kasus Elevator / Lift Dipercepat Naik',
                    question: 'Seseorang bermassa m = 72.2 kg berdiri di atas timbangan di dalam elevator yang bergerak naik dengan percepatan konstan a = 3.2 m/s². Dengan g = 9.8 m/s², berapakah gaya normal F_N (bacaan timbangan)?',
                    unit: 'N',
                    answer: 938.6,
                    tolerance: 0.5,
                    hint: 'Gunakan Hukum II Newton arah vertikal ke atas: F_N - m·g = m·a_y sehingga F_N = m(g + a_y).',
                    analysis: {
                        diketahui: [
                            'Massa orang: m = 72.2 kg',
                            'Percepatan elevator arah naik: a_y = +3.2 m/s²',
                            'Percepatan gravitasi: g = 9.8 m/s²'
                        ],
                        ditanyakan: 'Gaya normal F_N yang bekerja pada orang tersebut (Newton, N).',
                        pemrosesanRumus: [
                            'Gaya vertikal pada orang: F_N ke atas dan gaya berat F_g = m · g ke bawah',
                            'Terapkan Hukum II Newton sumbu-y: ΣF_y = F_N - m · g = m · a_y',
                            'Pindahkan -m · g ke ruas kanan: F_N = m · g + m · a_y',
                            'Faktorkan massa m: F_N = m · (g + a_y)'
                        ],
                        perhitunganBertahap: [
                            'Hitung percepatan total dalam kurung: g + a_y = 9.8 + 3.2 = 13.0 m/s²',
                            'Kalikan dengan massa m: F_N = 72.2 × 13.0',
                            '72.2 × 10 = 722 dan 72.2 × 3 = 216.6 → 722 + 216.6 = 938.6 N'
                        ],
                        jawabanAkhir: '938.6 N'
                    }
                }
            ]
        }
    ],

    // -------------------------------------------------------------
    // 8. NASKAH PROLOG VISUAL NOVEL BERANIMASI (5 KARAKTER)
    // -------------------------------------------------------------
    prologueScripts: {
        alya: {
            classroom: 'Kelas 2-A Logika',
            bgMorning: 'Assets background kelas pagi/background_kelas pagi.jpg',
            bgTransform: 'Assets background kelas sore/background_kelas sore.jpg',
            lines: [
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Alya Von Leibniz',
                    text: 'Hm... seluruh catatan turunan, persamaan linear, hingga konversi satuan SI sudah kurangkum rapi sesuai silabus Kelas 2-A Logika.'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Alya Von Leibniz',
                    text: 'Sebentar lagi Ujian Akhir Akademi Numeria dimulai. Dengan latihan probabilitas semalam, kurasa soal tertulis kali ini tidak akan terlalu sulit...'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Alya Von Leibniz',
                    text: 'Tinggal memeriksa ulang ketelitian angka penting sebelum pengawas membagikan lembar—eh, suara apa itu?'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    effect: 'intercom_bell',
                    text: 'Kriiing—! Perhatian untuk seluruh siswa-siswi Akademi Numeria. Mohon hentikan sejenak aktivitas membaca di kelas masing-masing.'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    text: 'Dewan Guru resmi membatalkan ujian tulis! Ujian Akhir semester ini diganti dengan Metode Ujian Lapangan: Labirin Numerik. Persiapkan logika dan intuisi kalian sekarang!'
                },
                {
                    phase: 3,
                    speakerType: 'narrator',
                    speaker: 'Narasi',
                    effect: 'transform_labyrinth',
                    text: 'BRUUUM...! Lantai Kelas 2-A Logika tiba-tiba bergetar hebat! Dinding kelas dan deretan bangku berpendar biru, menyusun ulang dirinya menjadi gerbang dimensi Labirin Numerik!'
                },
                {
                    phase: 3,
                    speakerType: 'character',
                    speaker: 'Alya Von Leibniz',
                    text: 'Ujian Lapangan di dalam Labirin Numerik?! Menarik sekali... Baiklah, tak ada variabel yang tak bisa kupetakan. Ayo kita pecahkan semua teka-tekinya!'
                }
            ]
        },
        ren: {
            classroom: 'Kelas 2-B Fokus',
            bgMorning: 'Assets background kelas pagi/background_kelas pagi.jpg',
            bgTransform: 'Assets background kelas sore/background_kelas sore.jpg',
            lines: [
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Ren Chronos',
                    text: 'Detik demi detik menuju Ujian Akhir... Suasana Kelas 2-B Fokus pagi ini terasa lebih sunyi dari biasanya.'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Ren Chronos',
                    text: 'Kunci menghadapi ujian bukanlah seberapa cepat membaca soal, melainkan menjaga pikiran tetap tenang ketika waktu terus menyusut.'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Ren Chronos',
                    text: 'Jam saku sudah kusinkronkan. Tinggal menunggu bel ujian—tunggu, kenapa pengeras suara menyala mendadak?'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    effect: 'intercom_bell',
                    text: 'Kriiing—! Pengumuman darurat bagi seluruh murid Akademi Numeria. Sistem evaluasi akhir tahun ini mengalami perubahan total.'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    text: 'Ujian tulis resmi ditiadakan dan diganti menjadi Metode Ujian Lapangan: Labirin Numerik! Hadapi tantangan di bawah tekanan waktu yang sesungguhnya!'
                },
                {
                    phase: 3,
                    speakerType: 'narrator',
                    speaker: 'Narasi',
                    effect: 'transform_labyrinth',
                    text: 'GDERRR...! Ruangan Kelas 2-B Fokus bergetar kencang! Cahaya arloji kuno menyapu jendela, mengubah ruang kelas menjadi koridor misterius Labirin Numerik!'
                },
                {
                    phase: 3,
                    speakerType: 'character',
                    speaker: 'Ren Chronos',
                    text: 'Labirin yang menguji ketahanan di bawah kendali waktu... Tak masalah. Selama fokusku tak goyah, waktu justru berada di pihakku.'
                }
            ]
        },
        kanna: {
            classroom: 'Kelas 1-C Santai',
            bgMorning: 'Assets background kelas pagi/background_kelas pagi.jpg',
            bgTransform: 'Assets background kelas sore/background_kelas sore.jpg',
            lines: [
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Kanna Fortuna',
                    text: 'Hoaaam~ Pagi di Kelas 1-C Santai rasanya adem banget buat santai dulu sebelum Ujian Akhir dimulai!'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Kanna Fortuna',
                    text: 'Sebenarnya aku belum sempat menghafal semua rumus panjang sih... tapi koin keberuntungan dan jepit klover empat daunku hari ini berkilau cerah banget, nih!'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Kanna Fortuna',
                    text: 'Hehe, paling tidak kalau soalnya pilihan angka, firasatku pasti—eh?! Kok interkomnya bunyi kenceng banget?'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    effect: 'intercom_bell',
                    text: 'Kriiing—! Perhatian seluruh murid dari Kelas 1 hingga Kelas 3. Simpan kembali alat tulis dan buku catatan ujian kalian.'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    text: 'Ujian Akhir semester ini diganti dengan Metode Ujian Lapangan: Labirin Numerik! Jelajahi distrik ujian dan buktikan kecerdikan kalian di lapangan!'
                },
                {
                    phase: 3,
                    speakerType: 'narrator',
                    speaker: 'Narasi',
                    effect: 'transform_labyrinth',
                    text: 'DRRRTTT...! Meja-meja di Kelas 1-C Santai bergetar hebat! Kilatan cahaya menyilaukan menyulap seluruh ruang kelas menjadi lorong Labirin Numerik!'
                },
                {
                    phase: 3,
                    speakerType: 'character',
                    speaker: 'Kanna Fortuna',
                    text: 'Waaah, keren banget!! Ujian Lapangan malah terdengar seperti berburu harta karun! Ayo kita cari jackpot koin dan token sebanyak-banyaknya!'
                }
            ]
        },
        daisuke: {
            classroom: 'Kelas 2-D Taktik',
            bgMorning: 'Assets background kelas pagi/background_kelas pagi.jpg',
            bgTransform: 'Assets background kelas sore/background_kelas sore.jpg',
            lines: [
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Daisuke Hayate',
                    text: 'Hup! Pemanasan tangan dan refleks di Kelas 2-D Taktik sudah beres! Duduk diam menunggu Ujian Akhir mulai bikin kakiku gatal rasanya.'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Daisuke Hayate',
                    text: 'Rencanaku simpel: baca pola soal secepat kilat, eliminasi angka yang mustahil, lalu sikat habis poinnya sebelum waktu habis!'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Daisuke Hayate',
                    text: 'Tinggal tunggu tanda masuk ujian... Hah? Tumben banget interkom berbunyi di jam segini!'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    effect: 'intercom_bell',
                    text: 'Kriiing—! Perhatian seluruh pelajar Akademi Numeria. Kepala Sekolah menyampaikan instruksi khusus terkait pelaksanaan Ujian Akhir.'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    text: 'Mulai detik ini, ujian kertas dibatalkan dan diganti dengan Metode Ujian Lapangan: Labirin Numerik! Kelincahan taktik kalian akan diuji secara langsung!'
                },
                {
                    phase: 3,
                    speakerType: 'narrator',
                    speaker: 'Narasi',
                    effect: 'transform_labyrinth',
                    text: 'BRAKKK...! Lantai Kelas 2-D Taktik berguncang keras! Simbol-simbol energi muncul di udara dan merombak ruangan menjadi arena Labirin Numerik!'
                },
                {
                    phase: 3,
                    speakerType: 'character',
                    speaker: 'Daisuke Hayate',
                    text: 'Haha! Akhirnya ujian yang butuh gerakan cepat dan taktik nyata! Bersiaplah, Labirin Numerik—aku akan melesat melewatinya dalam sekejap!'
                }
            ]
        },
        elena: {
            classroom: 'Kelas 3-A Pustaka',
            bgMorning: 'Assets background kelas pagi/background_kelas pagi.jpg',
            bgTransform: 'Assets background kelas sore/background_kelas sore.jpg',
            lines: [
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Elena Bibliotheca',
                    text: 'Di Kelas 3-A Pustaka ini, aku baru saja selesai menyusun arsip referensi aljabar, kalkulus, serta mekanika Fisika untuk menghadapi Ujian Akhir.'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Elena Bibliotheca',
                    text: 'Setiap formula selalu menyimpan pola tersembunyi di balik simbol-simbolnya. Jika dipahami dari akar konsepnya, soal sesulit apa pun pasti ada jawabannya.'
                },
                {
                    phase: 1,
                    speakerType: 'character',
                    speaker: 'Elena Bibliotheca',
                    text: 'Biar kurapikan kacamata dan kitab panduan ini sebentar... Loh, ada siaran mendadak dari ruang Kepala Sekolah?'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    effect: 'intercom_bell',
                    text: 'Kriiing—! Perhatian bagi seluruh siswa Akademi Numeria, terutama tingkat akhir. Mohon dengarkan maklumat resmi ujian semester ini.'
                },
                {
                    phase: 2,
                    speakerType: 'intercom',
                    speaker: 'Kepala Sekolah Akademi Numeria',
                    text: 'Ujian Akhir konvensional diganti dengan Metode Ujian Lapangan: Labirin Numerik! Manfaatkan Perpustakaan Agung, perkakas, dan seluruh ilmu yang kalian kuasai!'
                },
                {
                    phase: 3,
                    speakerType: 'narrator',
                    speaker: 'Narasi',
                    effect: 'transform_labyrinth',
                    text: 'WUUUSSSH...! Getaran mendalam mengguncang Kelas 3-A Pustaka! Aksara rumus kuno berpendar di papan tulis dan lantai, mengubah kelas menjadi lorong Labirin Numerik!'
                },
                {
                    phase: 3,
                    speakerType: 'character',
                    speaker: 'Elena Bibliotheca',
                    text: 'Labirin Numerik kuno benar-benar diaktifkan sebagai ujian lapangan... Menakjubkan! Dengan buku panduan dan arsip ilmu di tangan, mari kita buka semua rahasianya.'
                }
            ]
        }
    }
};

// Alias global untuk memudahkan integrasi Jalur Fisika 1 (CLO 1) & Prolog
window.PHYSICS_BOOKS = window.GAME_DATA.physicsBooks;
window.PHYSICS_STAGES = window.GAME_DATA.PHYSICS_STAGES;
window.PROLOGUE_SCRIPTS = window.GAME_DATA.prologueScripts;
