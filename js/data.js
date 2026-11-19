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
    ]
};
