// ===================================================
// NUMERIA CHRONICLES - GENERATOR SOAL FISIKA DINAMIS (Tahap 2)
// Memakai pool angka terkurasi supaya jawaban bersih (tanpa bug floating-point).
// ===================================================
window.Numeria = window.Numeria || {};

(function() {
    'use strict';
    const Numeria = window.Numeria;

    // Deterministic seeded PRNG (Mulberry32) untuk Tantangan Harian offline & pengujian
    function createSeededRng(seedInput) {
        let h = 2166136261 >>> 0;
        const str = String(seedInput ?? '0');
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        let a = h >>> 0;
        return function() {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    let activeRng = Math.random;
    const rand = () => activeRng();
    const pick = arr => arr[Math.floor(rand() * arr.length)];
    const r2 = n => Math.round(n * 100) / 100;
    const r1 = n => Math.round(n * 10) / 10;
    // Format angka bersih untuk ditampilkan (hilangkan ekor floating-point)
    const f = n => String(Number(Number(n).toFixed(4)));
    // Suku polinom "a t² + b t" untuk teks soal
    const poly = (a, b, v) => `${a === 1 ? '' : a}${v}² ${b < 0 ? '-' : '+'} ${Math.abs(b)}${v}`;
    const vec = (x, y) => `${x}î ${y < 0 ? '-' : '+'} ${Math.abs(y)}ĵ`;

    const F1 = {
        speed() {
            const kmh = pick([54, 72, 90, 108, 126, 144, 162, 123, 135]);
            const exact = kmh / 3.6;
            const ans = Number(exact.toPrecision(4));
            return {
                topicKey: 'units',
                topic: 'Konversi Satuan Kecepatan & 4 Angka Penting',
                question: `Konversikan kelajuan ${kmh} km/jam ke dalam satuan SI (m/s) dan tuliskan hasilnya tepat dalam 4 Angka Penting!`,
                unit: 'm/s',
                answer: ans,
                tolerance: 0.02,
                hint: 'Gunakan relasi v(km/jam) = v(m/s) × 3.6 lalu bulatkan hasil pembagian ke 4 Angka Penting.',
                analysis: {
                    diketahui: [`Kelajuan: v = ${kmh} km/jam`, '1 km = 1000 m dan 1 jam = 3600 s', 'Ketelitian: 4 Angka Penting (A.P.)'],
                    ditanyakan: 'Kelajuan dalam satuan m/s tepat 4 Angka Penting.',
                    pemrosesanRumus: ['Relasi dasar: v_km/jam = v_m/s × 3.6', 'Bagi kedua ruas dengan 3.6:', 'v_m/s = v_km/jam / 3.6'],
                    perhitunganBertahap: [`v_m/s = ${kmh} / 3.6 = ${f(exact)} m/s`, `Dibulatkan ke 4 A.P. menjadi ${ans}`],
                    jawabanAkhir: `${ans} m/s`
                }
            };
        },
        temp() {
            const tc = pick([15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80]);
            const ans = Number((tc + 273.15).toFixed(2));
            return {
                topicKey: 'units',
                topic: 'Konversi Suhu Non-10 (°C ke Kelvin)',
                question: `Suhu ruang praktikum terukur ${tc}°C. Nyatakan suhu tersebut dalam skala SI Kelvin (K) dengan memakai konstanta 273.15!`,
                unit: 'K',
                answer: ans,
                tolerance: 0.05,
                hint: 'Gunakan rumus konversi suhu mutlak T(K) = T(°C) + 273.15.',
                analysis: {
                    diketahui: [`Suhu Celcius: T_C = ${tc} °C`, 'Konstanta offset Kelvin: 273.15 K'],
                    ditanyakan: 'Suhu mutlak dalam satuan Kelvin (T_K).',
                    pemrosesanRumus: ['Hubungan skala Celcius dan Kelvin:', 'T_K = T_C + 273.15'],
                    perhitunganBertahap: [`T_K = ${tc} + 273.15`, `T_K = ${ans} K`],
                    jawabanAkhir: `${ans} K`
                }
            };
        },
        area() {
            const [p, l] = pick([[14.32, 2.45], [12.48, 3.15], [16.24, 2.35], [11.64, 4.25], [15.12, 3.45], [13.26, 2.65]]);
            const full = p * l;
            const ans = Number(full.toPrecision(3));
            return {
                topicKey: 'units',
                topic: 'Aturan Pembulatan Angka Penting (Perkalian)',
                question: `Sebuah pelat logam persegi panjang memiliki panjang ${p} cm dan lebar ${l} cm. Hitung luas pelat tersebut (cm²) sesuai aturan Angka Penting!`,
                unit: 'cm²',
                answer: ans,
                tolerance: 0.05,
                hint: 'Kalikan panjang × lebar, lalu bulatkan mengikuti jumlah Angka Penting paling sedikit dari faktor pengalinya.',
                analysis: {
                    diketahui: [`Panjang pelat: p = ${p} cm (4 Angka Penting)`, `Lebar pelat: l = ${l} cm (3 Angka Penting)`],
                    ditanyakan: 'Luas pelat A (cm²) sesuai aturan Angka Penting perkalian.',
                    pemrosesanRumus: ['Rumus luas: A = p × l', 'Aturan A.P. perkalian: hasil mengikuti A.P. paling sedikit, yaitu 3 A.P.'],
                    perhitunganBertahap: [`Perkalian penuh: A = ${p} × ${l} = ${f(full)} cm²`, `Dibulatkan ke 3 A.P. menjadi ${ans} cm²`],
                    jawabanAkhir: `${ans} cm²`
                }
            };
        },
        magnitude() {
            const nz = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
            const ax = pick(nz), ay = pick(nz);
            const raw = Math.hypot(ax, ay);
            const ans = r2(raw);
            return {
                topicKey: 'vectors',
                topic: 'Magnitudo (Besar) Vektor',
                question: `Diketahui vektor A⃗ = ${vec(ax, ay)} (satuan meter). Hitung besar (magnitudo) vektor |A⃗| dan bulatkan hingga 2 angka di belakang koma!`,
                unit: 'm',
                answer: ans,
                tolerance: 0.02,
                hint: 'Gunakan teorema Pythagoras komponen |A⃗| = √(A_x² + A_y²).',
                analysis: {
                    diketahui: [`Komponen sumbu-x: A_x = ${ax} m`, `Komponen sumbu-y: A_y = ${ay} m`],
                    ditanyakan: 'Besar vektor |A⃗| (dalam m, dibulatkan 2 desimal).',
                    pemrosesanRumus: ['Rumus magnitudo vektor dari komponennya:', '|A⃗| = √(A_x² + A_y²)'],
                    perhitunganBertahap: [`|A⃗| = √((${ax})² + (${ay})²)`, `|A⃗| = √(${ax * ax} + ${ay * ay}) = √${ax * ax + ay * ay}`, `√${ax * ax + ay * ay} ≈ ${f(raw)} → ${ans} m`],
                    jawabanAkhir: `${ans} m`
                }
            };
        },
        dot() {
            const pool = [-4, -3, -2, -1, 1, 2, 3, 4, 5];
            const ax = pick(pool), ay = pick(pool), bx = pick(pool), by = pick(pool);
            const ans = ax * bx + ay * by;
            return {
                topicKey: 'vectors',
                topic: 'Operasi Vektor Dot-Product',
                question: `Diketahui vektor A⃗ = ${vec(ax, ay)} dan vektor B⃗ = ${vec(bx, by)}. Hitung hasil perkalian titik (dot-product) A⃗ · B⃗!`,
                unit: '',
                answer: ans,
                tolerance: 0.01,
                hint: 'Kalikan komponen yang seletak lalu jumlahkan: A_x·B_x + A_y·B_y.',
                analysis: {
                    diketahui: [`Vektor A⃗: A_x = ${ax}, A_y = ${ay}`, `Vektor B⃗: B_x = ${bx}, B_y = ${by}`],
                    ditanyakan: 'Nilai skalar hasil dot-product A⃗ · B⃗.',
                    pemrosesanRumus: ['Rumus dot-product dalam komponen:', 'A⃗ · B⃗ = A_x · B_x + A_y · B_y'],
                    perhitunganBertahap: [`A⃗ · B⃗ = (${ax})(${bx}) + (${ay})(${by})`, `A⃗ · B⃗ = ${ax * bx} + (${ay * by})`, `A⃗ · B⃗ = ${ans}`],
                    jawabanAkhir: `${ans}`
                }
            };
        }
    };

    const F2 = {
        velocityFromPosition() {
            const a = pick([1, 2, 3, 4]), b = pick([-6, -4, -2, 2, 4, 6]), t0 = pick([2, 3, 4]);
            const ans = 2 * a * t0 + b;
            return {
                topicKey: 'kinematics',
                topic: 'Turunan Fungsi Posisi (Kecepatan Sesaat)',
                question: `Posisi sebuah partikel bergerak sepanjang sumbu-x dinyatakan oleh x(t) = ${poly(a, b, 't')} (dalam meter, t dalam sekon). Berapakah kecepatan sesaat v(${t0}) pada saat t = ${t0} s?`,
                unit: 'm/s',
                answer: ans,
                tolerance: 0.01,
                hint: `Turunkan x(t) terhadap waktu untuk memperoleh v(t) = dx/dt, lalu masukkan t = ${t0}.`,
                analysis: {
                    diketahui: [`Fungsi posisi: x(t) = ${poly(a, b, 't')} (m)`, `Waktu yang ditinjau: t = ${t0} s`],
                    ditanyakan: `Kecepatan sesaat v(${t0}) (m/s).`,
                    pemrosesanRumus: ['Definisi: v(t) = dx / dt', 'Aturan pangkat d(c · tⁿ)/dt = n · c · tⁿ⁻¹:', `v(t) = ${2 * a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)}`],
                    perhitunganBertahap: [`v(t) = ${2 * a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, `v(${t0}) = ${2 * a}(${t0}) ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, `v(${t0}) = ${ans} m/s`],
                    jawabanAkhir: `${ans} m/s`
                }
            };
        },
        kinematicsNoTime() {
            const v0 = pick([0, 4, 6, 10]), a = pick([2, 3, 4, 5]), dt = pick([3, 4, 5, 6]);
            const v = v0 + a * dt;
            const dx = (v * v - v0 * v0) / (2 * a); // selalu bulat: = v0*dt + a*dt²/2 ... diverifikasi di tes
            const dxExact = v0 * dt + a * dt * dt / 2;
            const dist = Number.isInteger(dx) ? dx : dxExact;
            const startTxt = v0 === 0 ? 'dari keadaan diam' : `dengan kelajuan awal ${v0} m/s`;
            return {
                topicKey: 'kinematics',
                topic: 'Kinematika Percepatan Konstan (Tanpa Waktu t)',
                question: `Sebuah mobil bergerak ${startTxt} hingga mencapai kelajuan ${v} m/s setelah menempuh jarak ${dist} m dengan percepatan konstan. Hitung percepatan mobil tersebut!`,
                unit: 'm/s²',
                answer: a,
                tolerance: 0.01,
                hint: 'Gunakan persamaan kinematika ke-3: v² = v₀² + 2a(x - x₀) karena waktu t tidak diketahui.',
                analysis: {
                    diketahui: [`Kecepatan awal: v₀ = ${v0} m/s`, `Kecepatan akhir: v = ${v} m/s`, `Perpindahan: Δx = ${dist} m`],
                    ditanyakan: 'Percepatan konstan mobil a (m/s²).',
                    pemrosesanRumus: ['Persamaan Kinematika 3: v² = v₀² + 2 · a · Δx', 'Pindahkan v₀²: v² - v₀² = 2 · a · Δx', 'a = (v² - v₀²) / (2 · Δx)'],
                    perhitunganBertahap: [`a = (${v}² - ${v0}²) / (2 · ${dist})`, `a = (${v * v} - ${v0 * v0}) / ${2 * dist}`, `a = ${v * v - v0 * v0} / ${2 * dist} = ${a} m/s²`],
                    jawabanAkhir: `${a} m/s²`
                }
            };
        },
        accelFromVelocity() {
            const a = pick([2, 3, 4, 5]), b = pick([-5, -4, -3, -2, 2, 3, 4]), t0 = pick([2, 3, 4]);
            const ans = 2 * a * t0 + b;
            return {
                topicKey: 'kinematics',
                topic: 'Turunan Fungsi Kecepatan (Percepatan Sesaat)',
                question: `Kecepatan sesaat suatu partikel memenuhi v(t) = ${poly(a, b, 't')} (dalam m/s, t dalam sekon). Berapakah percepatan sesaat a(${t0}) pada t = ${t0} s?`,
                unit: 'm/s²',
                answer: ans,
                tolerance: 0.01,
                hint: `Turunkan v(t) terhadap waktu untuk mencari a(t) = dv/dt, lalu substitusi t = ${t0}.`,
                analysis: {
                    diketahui: [`Fungsi kecepatan: v(t) = ${poly(a, b, 't')} (m/s)`, `Waktu yang ditinjau: t = ${t0} s`],
                    ditanyakan: `Percepatan sesaat a(${t0}) (m/s²).`,
                    pemrosesanRumus: ['Definisi: a(t) = dv / dt', 'Aturan pangkat d(c · tⁿ)/dt = n · c · tⁿ⁻¹:', `a(t) = ${2 * a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)}`],
                    perhitunganBertahap: [`a(t) = ${2 * a}t ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, `a(${t0}) = ${2 * a}(${t0}) ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, `a(${t0}) = ${ans} m/s²`],
                    jawabanAkhir: `${ans} m/s²`
                }
            };
        }
    };

    const F3 = {
        blocks() {
            const a = pick([2, 3, 4, 5]), mA = pick([2, 3, 4, 5, 6]), mB = pick([3, 4, 5, 6, 7, 8]);
            const F = a * (mA + mB);
            return {
                topicKey: 'dynamics',
                topic: 'Kasus Balok Mendorong Balok',
                question: `Balok A (${mA} kg) dan Balok B (${mB} kg) diletakkan bersentuhan di atas lantai datar licin. Balok A didorong secara horizontal dengan gaya F = ${F} N sehingga keduanya bergerak bersama. Hitung percepatan sistem balok!`,
                unit: 'm/s²',
                answer: a,
                tolerance: 0.01,
                hint: 'Terapkan Hukum II Newton pada sistem gabungan: F = (m_A + m_B) · a.',
                analysis: {
                    diketahui: [`Massa Balok A: m_A = ${mA} kg`, `Massa Balok B: m_B = ${mB} kg`, `Gaya dorong luar: F = ${F} N (lantai licin)`],
                    ditanyakan: 'Percepatan sistem kedua balok a (m/s²).',
                    pemrosesanRumus: ['Hukum II Newton A: F - F_BA = m_A · a', 'Hukum II Newton B: F_AB = m_B · a', 'Dengan F_AB = F_BA (Hukum III) dijumlahkan: F = (m_A + m_B) · a', 'a = F / (m_A + m_B)'],
                    perhitunganBertahap: [`m_A + m_B = ${mA} + ${mB} = ${mA + mB} kg`, `a = ${F} / ${mA + mB}`, `a = ${a} m/s²`],
                    jawabanAkhir: `${a} m/s²`
                }
            };
        },
        pulley() {
            const M = pick([2.0, 2.5, 3.0, 3.3, 4.0, 4.5]), m = pick([1.5, 2.0, 2.1, 2.5, 3.0]);
            const num = m * 9.8, den = M + m;
            const ans = r2(num / den);
            return {
                topicKey: 'dynamics',
                topic: 'Kasus Katrol Meja Licin',
                question: `Balok bermassa M = ${M} kg berada di atas meja horizontal licin dan dihubungkan melalui katrol licin tak bermassa ke beban gantung m = ${m} kg. Dengan g = 9.8 m/s², hitung percepatan sistem (bulatkan 2 desimal)!`,
                unit: 'm/s²',
                answer: ans,
                tolerance: 0.03,
                hint: 'Gabungkan persamaan M (T = M·a) dan m (m·g - T = m·a) menjadi a = (m·g)/(M + m).',
                analysis: {
                    diketahui: [`Massa balok di meja licin: M = ${M} kg`, `Massa beban menggantung: m = ${m} kg`, 'Percepatan gravitasi: g = 9.8 m/s²'],
                    ditanyakan: 'Percepatan sistem katrol a (m/s², 2 desimal).',
                    pemrosesanRumus: ['Balok M: T = M · a', 'Beban m: m · g - T = m · a', 'Substitusi T: m · g = (M + m) · a', 'a = (m · g) / (M + m)'],
                    perhitunganBertahap: [`Pembilang: m · g = ${m} × 9.8 = ${f(num)} N`, `Penyebut: M + m = ${M} + ${m} = ${f(den)} kg`, `a = ${f(num)} / ${f(den)} = ${f(num / den)} → ${ans} m/s²`],
                    jawabanAkhir: `${ans} m/s²`
                }
            };
        },
        elevator() {
            const m = pick([50, 55, 60, 65, 70, 72.2, 80]), ay = pick([1.2, 2.0, 2.2, 3.2]), dir = pick([1, -1]);
            const total = 9.8 + dir * ay;
            const ans = r1(m * total);
            const up = dir === 1;
            return {
                topicKey: 'dynamics',
                topic: up ? 'Kasus Elevator / Lift Dipercepat Naik' : 'Kasus Elevator / Lift Dipercepat Turun',
                question: `Seseorang bermassa m = ${m} kg berdiri di atas timbangan di dalam elevator yang bergerak ${up ? 'naik' : 'turun'} dengan percepatan konstan a = ${ay} m/s². Dengan g = 9.8 m/s², berapakah gaya normal F_N (bacaan timbangan)?`,
                unit: 'N',
                answer: ans,
                tolerance: 0.5,
                hint: `Hukum II Newton arah vertikal: F_N = m(g ${up ? '+' : '-'} a) karena percepatan elevator ${up ? 'ke atas' : 'ke bawah'}.`,
                analysis: {
                    diketahui: [`Massa orang: m = ${m} kg`, `Percepatan elevator ${up ? 'naik' : 'turun'}: a_y = ${up ? '+' : '-'}${ay} m/s²`, 'g = 9.8 m/s²'],
                    ditanyakan: 'Gaya normal F_N (Newton).',
                    pemrosesanRumus: ['ΣF_y = F_N - m · g = m · a_y', 'F_N = m · (g + a_y)', up ? 'a_y bernilai positif (ke atas)' : 'a_y bernilai negatif (ke bawah)'],
                    perhitunganBertahap: [`g + a_y = 9.8 ${up ? '+' : '-'} ${ay} = ${f(total)} m/s²`, `F_N = ${m} × ${f(total)} = ${ans} N`],
                    jawabanAkhir: `${ans} N`
                }
            };
        },
        incline() {
            const m = pick([4, 5, 6, 8, 10, 12]);
            const ans = r1(m * 9.8 * 0.5);
            return {
                topicKey: 'dynamics',
                topic: 'Kasus Bidang Miring Licin',
                question: `Sebuah balok bermassa ${m} kg diletakkan di atas bidang miring licin dengan sudut kemiringan 30° (sin 30° = 0.5, g = 9.8 m/s²). Hitung komponen gaya berat sejajar bidang miring F_gx!`,
                unit: 'N',
                answer: ans,
                tolerance: 0.1,
                hint: 'Komponen berat sejajar bidang: F_gx = m · g · sin θ.',
                analysis: {
                    diketahui: [`m = ${m} kg`, 'θ = 30° (sin 30° = 0.5)', 'g = 9.8 m/s²'],
                    ditanyakan: 'Komponen gaya berat sejajar bidang F_gx (N).',
                    pemrosesanRumus: ['Uraikan gaya berat pada sumbu sejajar bidang miring:', 'F_gx = m · g · sin θ'],
                    perhitunganBertahap: [`F_gx = ${m} × 9.8 × 0.5`, `F_gx = ${f(m * 9.8)} × 0.5 = ${ans} N`],
                    jawabanAkhir: `${ans} N`
                }
            };
        }
    };

    function withIds(stageId, list) {
        return list.map((q, i) => Object.assign({ id: `${String(stageId).toLowerCase()}_dyn_q${i + 1}` }, q));
    }

    function withRng(rng, fn) {
        const prev = activeRng;
        activeRng = typeof rng === 'function' ? rng : Math.random;
        try {
            return fn();
        } finally {
            activeRng = prev;
        }
    }

    Numeria.PhysicsGenerator = {
        createSeededRng,
        generateStageQuestions(stageId, rng) {
            return withRng(rng, () => {
                const id = String(stageId).toUpperCase();
                if (id === 'F1') {
                    return withIds(id, [F1.speed(), F1.temp(), F1.area(), F1.magnitude(), F1.dot()]);
                }
                if (id === 'F2') {
                    return withIds(id, [F2.velocityFromPosition(), F2.kinematicsNoTime(), F2.accelFromVelocity()]);
                }
                if (id === 'F3') {
                    const third = rand() < 0.5 ? F3.elevator() : F3.incline();
                    return withIds(id, [F3.blocks(), F3.pulley(), third]);
                }
                return null;
            });
        },
        generateDailyPhysics(seed, count = 3) {
            const rng = typeof seed === 'function' ? seed : createSeededRng(seed);
            return withRng(rng, () => {
                const pools = [
                    [F1.speed, F1.temp, F1.area, F1.magnitude, F1.dot],
                    [F2.velocityFromPosition, F2.kinematicsNoTime, F2.accelFromVelocity],
                    [F3.blocks, F3.pulley, F3.elevator, F3.incline]
                ];
                const out = [];
                for (let i = 0; i < count; i++) {
                    const group = pools[i % pools.length];
                    const fn = pick(group);
                    out.push(fn());
                }
                return withIds('daily_phys', out);
            });
        }
    };
})();
