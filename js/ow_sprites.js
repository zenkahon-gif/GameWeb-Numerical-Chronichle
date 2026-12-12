// ===================================================
// NUMERIA CHRONICLES - OVERWORLD PIXEL ART & SPRITES
// Modularized in Patch 1.2A (classic script, window.Numeria)
// ===================================================
(function() {
    'use strict';
    const Numeria = window.Numeria;

    const PixelArt = {
        makeCanvas(w, h) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            return { canvas: c, ctx };
        },
        drawGrid(ctx, rows, palette, ox = 0, oy = 0) {
            for (let y = 0; y < rows.length; y++) {
                const row = rows[y];
                for (let x = 0; x < row.length; x++) {
                    const ch = row[x];
                    if (ch === '.' || ch === ' ') continue;
                    const color = palette[ch];
                    if (!color) continue;
                    ctx.fillStyle = color;
                    ctx.fillRect(ox + x, oy + y, 1, 1);
                }
            }
        },
        rect(ctx, x, y, w, h, color) {
            ctx.fillStyle = color;
            ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
        },
        applyOutline(canvas, outlineColor = '#14111f') {
            const ctx = canvas.getContext('2d');
            const w = canvas.width;
            const h = canvas.height;
            const imgData = ctx.getImageData(0, 0, w, h);
            const data = imgData.data;
            const origAlpha = new Uint8Array(w * h);
            for (let i = 0; i < w * h; i++) {
                origAlpha[i] = data[i * 4 + 3];
            }
            const hex = outlineColor.replace('#', '');
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);

            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const idx = y * w + x;
                    if (origAlpha[idx] !== 0) continue;
                    const hasSolidNeighbor =
                        (x > 0 && origAlpha[idx - 1] > 128) ||
                        (x < w - 1 && origAlpha[idx + 1] > 128) ||
                        (y > 0 && origAlpha[idx - w] > 128) ||
                        (y < h - 1 && origAlpha[idx + w] > 128);
                    if (hasSolidNeighbor) {
                        const p = idx * 4;
                        data[p] = r;
                        data[p + 1] = g;
                        data[p + 2] = b;
                        data[p + 3] = 255;
                    }
                }
            }
            ctx.putImageData(imgData, 0, 0);
        }
    };

    Numeria.PixelArt = PixelArt;

    Numeria.OverworldSpriteMixin = {
        buildPixelAssets() {
            if (this.sprites) return;
            const s = {};

            // 1. Grass Tiles (16x16, 4 variants)
            s.grass = [];
            const grassConfigs = [
                [{ x: 3, y: 4, c: '#6ab56c' }, { x: 4, y: 3, c: '#6ab56c' }, { x: 11, y: 11, c: '#3d7843' }, { x: 12, y: 10, c: '#6ab56c' }],
                [{ x: 2, y: 12, c: '#57a05e' }, { x: 3, y: 11, c: '#6ab56c' }, { x: 9, y: 3, c: '#46864d' }, { x: 10, y: 4, c: '#3d7843' }],
                [{ x: 6, y: 7, c: '#57a05e' }, { x: 7, y: 6, c: '#6ab56c' }, { x: 13, y: 2, c: '#46864d' }, { x: 4, y: 13, c: '#3d7843' }],
                [{ x: 1, y: 2, c: '#46864d' }, { x: 8, y: 9, c: '#57a05e' }, { x: 9, y: 8, c: '#6ab56c' }, { x: 14, y: 13, c: '#3d7843' }]
            ];
            grassConfigs.forEach((tufts, idx) => {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 16);
                PixelArt.rect(ctx, 0, 0, 16, 16, idx % 2 === 0 ? '#4f9556' : '#4c9053');
                PixelArt.rect(ctx, 2, 2, 4, 3, '#57a05e');
                PixelArt.rect(ctx, 10, 8, 4, 4, '#46864d');
                tufts.forEach(t => {
                    PixelArt.rect(ctx, t.x, t.y, 1, 2, t.c);
                });
                s.grass.push(canvas);
            });

            // 2. Cobblestone Path Tiles (16x16, 2 variants)
            s.path = [];
            for (let v = 0; v < 2; v++) {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 16);
                PixelArt.rect(ctx, 0, 0, 16, 16, '#6c655a');
                const stones = v === 0
                    ? [[1, 1, 6, 6, '#b8b09c'], [8, 1, 7, 5, '#ccc4b2'], [1, 8, 8, 7, '#9d9583'], [10, 7, 5, 8, '#b8b09c']]
                    : [[1, 1, 8, 5, '#ccc4b2'], [10, 1, 5, 7, '#9d9583'], [1, 7, 6, 8, '#b8b09c'], [8, 9, 7, 6, '#ccc4b2']];
                stones.forEach(([x, y, w, h, c]) => {
                    PixelArt.rect(ctx, x, y, w, h, c);
                    PixelArt.rect(ctx, x, y, w, 1, '#ded7c6');
                    PixelArt.rect(ctx, x, y + h - 1, w, 1, '#847c6d');
                });
                s.path.push(canvas);
            }

            // 3. Central Plaza Tile (16x16)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 16);
                PixelArt.rect(ctx, 0, 0, 16, 16, '#636e7e');
                PixelArt.rect(ctx, 1, 1, 14, 14, '#9aa5b4');
                PixelArt.rect(ctx, 1, 1, 14, 1, '#b4bfcd');
                PixelArt.rect(ctx, 1, 1, 1, 14, '#b4bfcd');
                PixelArt.rect(ctx, 3, 3, 10, 10, '#7d8898');
                PixelArt.rect(ctx, 4, 4, 8, 8, '#9aa5b4');
                s.plaza = canvas;
            }

            // 4. Pixel Tree (24x30)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(24, 30);
                // Shadow
                PixelArt.rect(ctx, 5, 26, 14, 3, 'rgba(15, 25, 18, 0.38)');
                PixelArt.rect(ctx, 7, 25, 10, 4, 'rgba(15, 25, 18, 0.32)');
                // Trunk
                PixelArt.rect(ctx, 9, 17, 6, 10, '#4d301c');
                PixelArt.rect(ctx, 10, 17, 4, 9, '#6e472b');
                PixelArt.rect(ctx, 11, 18, 1, 7, '#8a5b38');
                // Canopy back
                PixelArt.rect(ctx, 3, 7, 18, 12, '#1e4a29');
                PixelArt.rect(ctx, 5, 3, 14, 17, '#275c34');
                // Mid foliage
                PixelArt.rect(ctx, 4, 8, 16, 9, '#357e44');
                PixelArt.rect(ctx, 6, 4, 12, 11, '#357e44');
                // Highlight clusters
                PixelArt.rect(ctx, 6, 5, 10, 7, '#47a154');
                PixelArt.rect(ctx, 8, 3, 7, 5, '#67c06a');
                PixelArt.rect(ctx, 5, 9, 4, 4, '#47a154');
                PixelArt.rect(ctx, 14, 10, 5, 4, '#47a154');
                s.tree = canvas;
            }

            // 5. Pixel Bush (12x10)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(12, 10);
                PixelArt.rect(ctx, 1, 7, 10, 2, 'rgba(15, 25, 18, 0.35)');
                PixelArt.rect(ctx, 1, 3, 10, 5, '#275c34');
                PixelArt.rect(ctx, 3, 1, 6, 7, '#357e44');
                PixelArt.rect(ctx, 2, 3, 8, 4, '#47a154');
                PixelArt.rect(ctx, 4, 2, 4, 3, '#67c06a');
                s.bush = canvas;
            }

            // 6. Pixel Flowers (8x8, 4 colors)
            s.flowers = [];
            ['#ff7eb6', '#ffd152', '#4fc3f7', '#ff5964'].forEach(petal => {
                const { canvas, ctx } = PixelArt.makeCanvas(8, 8);
                PixelArt.rect(ctx, 3, 4, 2, 3, '#357e44');
                PixelArt.rect(ctx, 2, 5, 1, 1, '#47a154');
                PixelArt.rect(ctx, 5, 5, 1, 1, '#47a154');
                PixelArt.rect(ctx, 3, 1, 2, 1, petal);
                PixelArt.rect(ctx, 3, 3, 2, 1, petal);
                PixelArt.rect(ctx, 2, 2, 1, 2, petal);
                PixelArt.rect(ctx, 5, 2, 1, 2, petal);
                PixelArt.rect(ctx, 3, 2, 2, 1, '#fff3b0');
                s.flowers.push(canvas);
            });

            // 7. Lamppost (10x24)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(10, 24);
                PixelArt.rect(ctx, 2, 21, 6, 2, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 3, 19, 4, 3, '#262b3b');
                PixelArt.rect(ctx, 4, 7, 2, 13, '#262b3b');
                PixelArt.rect(ctx, 4, 8, 1, 11, '#434c66');
                PixelArt.rect(ctx, 2, 1, 6, 2, '#262b3b');
                PixelArt.rect(ctx, 4, 0, 2, 1, '#434c66');
                PixelArt.rect(ctx, 2, 3, 6, 4, '#262b3b');
                PixelArt.rect(ctx, 3, 3, 4, 3, '#ffd166');
                PixelArt.rect(ctx, 4, 4, 2, 2, '#fff3b0');
                s.lamp = canvas;
            }

            // 8. Central Fountain (32x30)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(32, 30);
                // Shadow
                PixelArt.rect(ctx, 2, 23, 28, 6, 'rgba(10, 15, 25, 0.35)');
                // Outer stone rim
                PixelArt.rect(ctx, 4, 14, 24, 12, '#434c66');
                PixelArt.rect(ctx, 2, 16, 28, 9, '#5a657c');
                PixelArt.rect(ctx, 3, 15, 26, 8, '#7b88a3');
                PixelArt.rect(ctx, 5, 14, 22, 2, '#9aa5b4');
                // Water basin
                PixelArt.rect(ctx, 5, 16, 22, 6, '#1b8099');
                PixelArt.rect(ctx, 6, 17, 20, 4, '#29b6d1');
                PixelArt.rect(ctx, 8, 17, 6, 1, '#5ce1f0');
                PixelArt.rect(ctx, 18, 19, 6, 1, '#5ce1f0');
                // Center pillar & top bowl
                PixelArt.rect(ctx, 13, 8, 6, 11, '#5a657c');
                PixelArt.rect(ctx, 14, 8, 4, 10, '#7b88a3');
                PixelArt.rect(ctx, 10, 8, 12, 3, '#9aa5b4');
                PixelArt.rect(ctx, 11, 9, 10, 1, '#29b6d1');
                PixelArt.rect(ctx, 14, 4, 4, 4, '#7b88a3');
                PixelArt.rect(ctx, 15, 3, 2, 2, '#5ce1f0');
                s.fountain = canvas;
            }

            // 9. Building 1: Gerbang Ujian (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow & steps
                PixelArt.rect(ctx, 4, 38, 40, 5, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 11, 37, 26, 5, '#434c66');
                PixelArt.rect(ctx, 13, 35, 22, 3, '#5a657c');
                PixelArt.rect(ctx, 14, 35, 20, 1, '#7b88a3');
                // Left & Right Stone Pillars
                PixelArt.rect(ctx, 6, 10, 10, 28, '#3d4557');
                PixelArt.rect(ctx, 7, 11, 8, 26, '#5a657c');
                PixelArt.rect(ctx, 8, 12, 2, 23, '#7b88a3');
                PixelArt.rect(ctx, 32, 10, 10, 28, '#3d4557');
                PixelArt.rect(ctx, 33, 11, 8, 26, '#5a657c');
                PixelArt.rect(ctx, 34, 12, 2, 23, '#7b88a3');
                // Pillar Capitals & Torch Pedestals
                PixelArt.rect(ctx, 4, 8, 13, 4, '#7b88a3');
                PixelArt.rect(ctx, 31, 8, 13, 4, '#7b88a3');
                PixelArt.rect(ctx, 3, 26, 5, 12, '#3d4557');
                PixelArt.rect(ctx, 4, 27, 3, 10, '#5a657c');
                PixelArt.rect(ctx, 40, 26, 5, 12, '#3d4557');
                PixelArt.rect(ctx, 41, 27, 3, 10, '#5a657c');
                // Archway Top & Banner
                PixelArt.rect(ctx, 10, 4, 28, 12, '#3d4557');
                PixelArt.rect(ctx, 11, 5, 26, 10, '#5a657c');
                PixelArt.rect(ctx, 12, 3, 24, 3, '#7b88a3');
                // Crimson & Gold Banner
                PixelArt.rect(ctx, 16, 6, 16, 7, '#d62849');
                PixelArt.rect(ctx, 16, 6, 16, 1, '#ffd152');
                PixelArt.rect(ctx, 16, 12, 16, 1, '#ffd152');
                PixelArt.rect(ctx, 22, 8, 4, 3, '#ffd152');
                // Portal Interior Void
                PixelArt.rect(ctx, 16, 15, 16, 20, '#1c1230');
                PixelArt.rect(ctx, 18, 14, 12, 2, '#1c1230');
                // Rune glowing strips on pillars
                PixelArt.rect(ctx, 11, 16, 2, 14, '#ff4d79');
                PixelArt.rect(ctx, 35, 16, 2, 14, '#ff4d79');
                s.gate = canvas;
            }

            // 10. Building 2: Pasar & Toko (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow
                PixelArt.rect(ctx, 3, 38, 42, 5, 'rgba(10, 14, 24, 0.4)');
                // Main wooden shop body
                PixelArt.rect(ctx, 6, 16, 34, 23, '#5c361b');
                PixelArt.rect(ctx, 7, 17, 32, 21, '#f0e4cc');
                // Timber beams
                PixelArt.rect(ctx, 7, 17, 3, 21, '#8f5932');
                PixelArt.rect(ctx, 36, 17, 3, 21, '#8f5932');
                PixelArt.rect(ctx, 7, 29, 32, 9, '#8f5932');
                PixelArt.rect(ctx, 8, 30, 30, 7, '#b37444');
                // Shop counter window & stocked items
                PixelArt.rect(ctx, 12, 21, 22, 8, '#3d2514');
                PixelArt.rect(ctx, 14, 24, 3, 4, '#4fc3f7'); // potion 1
                PixelArt.rect(ctx, 19, 25, 3, 3, '#ff5964'); // potion 2
                PixelArt.rect(ctx, 25, 24, 4, 4, '#ffd152'); // gold pouch
                PixelArt.rect(ctx, 30, 23, 3, 5, '#e8dcc4'); // scroll
                // Iconic Red & Cream Striped Awning
                PixelArt.rect(ctx, 4, 11, 38, 9, '#5c1822');
                for (let x = 5; x < 41; x += 4) {
                    PixelArt.rect(ctx, x, 11, 2, 8, '#d93848');
                    PixelArt.rect(ctx, x + 2, 11, 2, 8, '#fff4e0');
                }
                PixelArt.rect(ctx, 5, 19, 36, 2, '#9e2331');
                // Upper Roof & Hanging Coin Sign
                PixelArt.rect(ctx, 6, 6, 34, 6, '#6e4122');
                PixelArt.rect(ctx, 8, 4, 30, 4, '#8f5932');
                PixelArt.rect(ctx, 19, 5, 8, 6, '#3d2514');
                PixelArt.rect(ctx, 21, 6, 4, 4, '#ffd152'); // coin emblem
                // Side Crates & Barrel
                PixelArt.rect(ctx, 39, 30, 7, 8, '#6e4122');
                PixelArt.rect(ctx, 40, 31, 5, 6, '#b37444');
                PixelArt.rect(ctx, 40, 33, 5, 1, '#5c361b');
                PixelArt.rect(ctx, 2, 32, 5, 6, '#6e4122');
                PixelArt.rect(ctx, 3, 33, 3, 4, '#8f5932');
                // Warm lantern on beam
                PixelArt.rect(ctx, 10, 21, 2, 4, '#ffd152');
                s.market = canvas;
            }

            // 11. Building 3: Perpustakaan Agung (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow & steps
                PixelArt.rect(ctx, 3, 38, 42, 5, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 17, 37, 14, 5, '#8e96a6');
                PixelArt.rect(ctx, 18, 35, 12, 3, '#b8c0cf');
                // Cream Stone Walls & Columns
                PixelArt.rect(ctx, 6, 17, 36, 21, '#9c9282');
                PixelArt.rect(ctx, 7, 18, 34, 19, '#e6dfd1');
                PixelArt.rect(ctx, 7, 18, 4, 19, '#cfc5b4');
                PixelArt.rect(ctx, 37, 18, 4, 19, '#cfc5b4');
                // Tall Stained Glass Windows
                [11, 32].forEach(wx => {
                    PixelArt.rect(ctx, wx, 21, 5, 11, '#1a3a6e');
                    PixelArt.rect(ctx, wx + 1, 22, 3, 9, '#4fc3f7');
                    PixelArt.rect(ctx, wx + 2, 23, 1, 3, '#ffd152');
                    PixelArt.rect(ctx, wx + 1, 26, 3, 1, '#b3e5fc');
                });
                // Double Oak Doors + Golden Book Relief
                PixelArt.rect(ctx, 19, 25, 10, 12, '#4a2c18');
                PixelArt.rect(ctx, 20, 26, 4, 11, '#7a4b2b');
                PixelArt.rect(ctx, 24, 26, 4, 11, '#6b4024');
                PixelArt.rect(ctx, 23, 31, 2, 2, '#ffd152');
                // Open book plaque above door
                PixelArt.rect(ctx, 19, 19, 10, 5, '#1a3a6e');
                PixelArt.rect(ctx, 20, 20, 3, 3, '#fff4e0');
                PixelArt.rect(ctx, 25, 20, 3, 3, '#fff4e0');
                PixelArt.rect(ctx, 23, 20, 2, 3, '#f2c14e');
                // Royal Blue Pitched Roof & Gold Trim
                for (let r = 0; r < 14; r++) {
                    const rw = 10 + r * 3;
                    const rx = Math.floor((48 - Math.min(44, rw)) / 2);
                    const wClamp = Math.min(44, rw);
                    PixelArt.rect(ctx, rx, 3 + r, wClamp, 1, r < 3 ? '#1a3a6e' : (r % 2 === 0 ? '#26539c' : '#3974cf'));
                }
                PixelArt.rect(ctx, 3, 16, 42, 2, '#f2c14e');
                PixelArt.rect(ctx, 21, 2, 6, 3, '#f2c14e');
                PixelArt.rect(ctx, 23, 1, 2, 2, '#fff3b0');
                s.library = canvas;
            }

            // 12. Building 4: Altar Kemampuan & Gacha (48x44)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(48, 44);
                // Shadow
                PixelArt.rect(ctx, 4, 37, 40, 6, 'rgba(10, 14, 24, 0.42)');
                // Stepped Octagonal Arcane Dais
                PixelArt.rect(ctx, 5, 27, 38, 12, '#26203a');
                PixelArt.rect(ctx, 7, 25, 34, 12, '#3a3254');
                PixelArt.rect(ctx, 9, 24, 30, 11, '#544a78');
                PixelArt.rect(ctx, 12, 26, 24, 8, '#3a3254');
                // Magic circle floor glow
                PixelArt.rect(ctx, 15, 27, 18, 6, '#483475');
                PixelArt.rect(ctx, 17, 28, 14, 4, '#7c4dff');
                PixelArt.rect(ctx, 20, 29, 8, 2, '#b388ff');
                // Glowing Rune Trim
                PixelArt.rect(ctx, 9, 34, 30, 1, '#b388ff');
                // 4 Corner Mini-Obelisks
                [[7, 14], [37, 14], [5, 24], [39, 24]].forEach(([ox, oy]) => {
                    PixelArt.rect(ctx, ox, oy, 4, 12, '#26203a');
                    PixelArt.rect(ctx, ox + 1, oy + 1, 2, 10, '#544a78');
                    PixelArt.rect(ctx, ox + 1, oy - 2, 2, 3, '#d1a3ff');
                    PixelArt.rect(ctx, ox + 1, oy - 2, 1, 1, '#ffffff');
                });
                // Center Pedestal Base
                PixelArt.rect(ctx, 19, 25, 10, 5, '#26203a');
                PixelArt.rect(ctx, 20, 24, 8, 4, '#70639c');
                PixelArt.rect(ctx, 21, 24, 6, 1, '#b388ff');
                s.altar = canvas;
            }

            // 12B. Extra Town Props (Bench, Notice Board, Scholar Statue, Crystal Pillar, Stone Fence)
            // Park Bench (24x14)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(24, 14);
                PixelArt.rect(ctx, 2, 11, 20, 2, 'rgba(10, 14, 24, 0.35)');
                PixelArt.rect(ctx, 3, 2, 18, 4, '#6e472b');
                PixelArt.rect(ctx, 4, 2, 16, 1, '#9c663d');
                PixelArt.rect(ctx, 3, 4, 18, 1, '#4d301c');
                PixelArt.rect(ctx, 2, 6, 20, 3, '#8a5b38');
                PixelArt.rect(ctx, 3, 6, 18, 1, '#b37a4c');
                PixelArt.rect(ctx, 4, 9, 2, 3, '#2b3245');
                PixelArt.rect(ctx, 18, 9, 2, 3, '#2b3245');
                PixelArt.rect(ctx, 3, 2, 2, 7, '#2b3245');
                PixelArt.rect(ctx, 19, 2, 2, 7, '#2b3245');
                s.bench = canvas;
            }

            // Quest Notice Board (28x28) - prop for Study Garden (ready for Tahap 3B Quests)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(28, 28);
                PixelArt.rect(ctx, 4, 24, 20, 3, 'rgba(10, 14, 24, 0.38)');
                // Wooden posts
                PixelArt.rect(ctx, 5, 16, 3, 10, '#5c361b');
                PixelArt.rect(ctx, 20, 16, 3, 10, '#5c361b');
                PixelArt.rect(ctx, 6, 16, 1, 9, '#8a5b38');
                PixelArt.rect(ctx, 21, 16, 1, 9, '#8a5b38');
                // Roof cap
                PixelArt.rect(ctx, 2, 2, 24, 4, '#26539c');
                PixelArt.rect(ctx, 3, 2, 22, 1, '#4fc3f7');
                PixelArt.rect(ctx, 2, 5, 24, 1, '#ffd152');
                // Cork board frame
                PixelArt.rect(ctx, 3, 6, 22, 12, '#5c361b');
                PixelArt.rect(ctx, 5, 8, 18, 8, '#b58453');
                // Pinned quest flyers
                PixelArt.rect(ctx, 6, 9, 5, 6, '#fff4e0');
                PixelArt.rect(ctx, 7, 11, 3, 1, '#4fc3f7');
                PixelArt.rect(ctx, 7, 13, 3, 1, '#8a5b38');
                PixelArt.rect(ctx, 8, 9, 1, 1, '#ff4d79'); // red pin
                PixelArt.rect(ctx, 12, 9, 5, 5, '#ffe8b6');
                PixelArt.rect(ctx, 13, 11, 3, 1, '#b388ff');
                PixelArt.rect(ctx, 14, 9, 1, 1, '#ffd152');
                PixelArt.rect(ctx, 18, 10, 4, 5, '#e8f7ff');
                PixelArt.rect(ctx, 19, 12, 2, 1, '#26539c');
                PixelArt.rect(ctx, 19, 10, 1, 1, '#00e676');
                s.noticeBoard = canvas;
            }

            // Scholar Monument / Crystal Pillar (20x32)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(20, 32);
                PixelArt.rect(ctx, 3, 28, 14, 3, 'rgba(10, 14, 24, 0.4)');
                PixelArt.rect(ctx, 4, 23, 12, 6, '#3a3254');
                PixelArt.rect(ctx, 5, 22, 10, 5, '#544a78');
                PixelArt.rect(ctx, 6, 22, 8, 1, '#8a7eb5');
                PixelArt.rect(ctx, 7, 12, 6, 11, '#434c66');
                PixelArt.rect(ctx, 8, 12, 4, 10, '#7b88a3');
                PixelArt.rect(ctx, 9, 13, 1, 8, '#b4bfcd');
                // Floating crystal gem on top
                PixelArt.rect(ctx, 8, 3, 4, 8, '#7c4dff');
                PixelArt.rect(ctx, 7, 5, 6, 4, '#b388ff');
                PixelArt.rect(ctx, 9, 4, 2, 5, '#e0c3ff');
                PixelArt.rect(ctx, 9, 5, 1, 2, '#ffffff');
                s.crystalPillar = canvas;
            }

            // Low Garden Fence Segment (16x10)
            {
                const { canvas, ctx } = PixelArt.makeCanvas(16, 10);
                PixelArt.rect(ctx, 1, 7, 14, 2, 'rgba(10, 14, 24, 0.28)');
                PixelArt.rect(ctx, 2, 1, 3, 7, '#6e472b');
                PixelArt.rect(ctx, 11, 1, 3, 7, '#6e472b');
                PixelArt.rect(ctx, 3, 1, 1, 6, '#9c663d');
                PixelArt.rect(ctx, 12, 1, 1, 6, '#9c663d');
                PixelArt.rect(ctx, 0, 3, 16, 2, '#8a5b38');
                PixelArt.rect(ctx, 0, 3, 16, 1, '#b37a4c');
                PixelArt.rect(ctx, 0, 6, 16, 1, '#5c361b');
                s.fenceH = canvas;
            }

            // 13. 5 Upgraded HoloCure-style Anime Chibi Sprites (32x40, 4-dir idle & walk, multi-shade + dark outline)
            s.chars = {};
            const charConfigs = {
                alya: {
                    hair: '#ff9ec7', hairDark: '#c95689', hairHi: '#ffd9eb',
                    skin: '#ffe6d8', skinDark: '#e8bea8', cheek: '#ff8ea6', eye: '#00d8f5', eyeHi: '#aef8ff',
                    outfit: '#1e2c4f', outfitLight: '#334a80', outfitDark: '#121a33',
                    accent: '#00e5ff', accent2: '#008fa1',
                    skirt: '#172340', skirtDark: '#0e1529',
                    sock: '#182138', boot: '#2b3b63', bootDark: '#161f38', clip: '#ff6fa8'
                },
                ren: {
                    hair: '#5c4485', hairDark: '#342252', hairHi: '#9b7fd4',
                    skin: '#ffe5d6', skinDark: '#e6bba4', cheek: '#ff93a8', eye: '#ffc83d', eyeHi: '#fff3ad',
                    outfit: '#202647', outfitLight: '#354075', outfitDark: '#13162b',
                    accent: '#b388ff', accent2: '#ffd152',
                    skirt: '#191e3a', skirtDark: '#0f1224',
                    sock: '#181c36', boot: '#2a2654', bootDark: '#15132e', clip: '#ffd152'
                },
                kanna: {
                    hair: '#f58c38', hairDark: '#b8500d', hairHi: '#ffca85',
                    skin: '#ffe6d6', skinDark: '#e8bca5', cheek: '#ff859b', eye: '#00d66c', eyeHi: '#a6ffd1',
                    outfit: '#1f2b4a', outfitLight: '#354778', outfitDark: '#121a30',
                    accent: '#00e676', accent2: '#ffd152',
                    skirt: '#18223b', skirtDark: '#0f1629',
                    sock: '#1e263b', boot: '#344466', bootDark: '#1c2538', clip: '#00e676'
                },
                daisuke: {
                    hair: '#ffe033', hairDark: '#c49600', hairHi: '#fff8b3',
                    skin: '#ffe2ce', skinDark: '#e3b598', cheek: '#ff90a6', eye: '#4f6b7a', eyeHi: '#a7c5d4',
                    outfit: '#1d2740', outfitLight: '#31426b', outfitDark: '#111829',
                    accent: '#ffe033', accent2: '#00e5ff',
                    skirt: '#161f33', skirtDark: '#0d1321',
                    sock: '#171e30', boot: '#283652', bootDark: '#141d2e', clip: '#ffe033'
                },
                elena: {
                    hair: '#c73248', hairDark: '#821829', hairHi: '#f27286',
                    skin: '#ffe6d8', skinDark: '#e8bea8', cheek: '#ff8ea6', eye: '#ff9d00', eyeHi: '#ffe082',
                    outfit: '#202a4a', outfitLight: '#354678', outfitDark: '#12182e',
                    accent: '#e03a4c', accent2: '#ffd152',
                    skirt: '#2b1929', skirtDark: '#1a0e19',
                    sock: '#241824', boot: '#452828', bootDark: '#261414', clip: '#ffd152'
                },
                kaito: {
                    hair: '#cfd8dc', hairDark: '#90a4ae', hairHi: '#ffffff',
                    skin: '#f5ccb0', skinDark: '#d6a485', cheek: '#e8907e', eye: '#263238', eyeHi: '#78909c',
                    outfit: '#006978', outfitLight: '#26a69a', outfitDark: '#00434d',
                    accent: '#ffd152', accent2: '#e53935',
                    skirt: '#3e3328', skirtDark: '#261e17',
                    sock: '#3e3328', boot: '#5c4028', bootDark: '#362415', clip: '#ffd152'
                }
            };

            const buildCharSpriteFrame = (charId, cfg, dir, pose, f) => {
                const { canvas, ctx } = PixelArt.makeCanvas(32, 40);
                const pal = {
                    O: '#181526',
                    H: cfg.hair, D: cfg.hairDark, L: cfg.hairHi,
                    S: cfg.skin, N: cfg.skinDark, K: cfg.cheek,
                    E: cfg.eye, I: cfg.eyeHi, W: '#ffffff',
                    C: cfg.outfit, V: cfg.outfitLight, U: cfg.outfitDark,
                    A: cfg.accent, G: cfg.accent2,
                    P: cfg.skirt, Q: cfg.skirtDark,
                    T: cfg.sock, B: cfg.boot, R: cfg.bootDark,
                    X: cfg.clip
                };

                const isIdle = pose === 'idle';
                const bodyY = isIdle ? (f === 1 ? 1 : 0) : ((f === 1 || f === 3) ? -1 : 0);
                const headY = bodyY;
                const tailSwing = isIdle ? (f === 1 ? 1 : 0) : (f === 1 ? -1 : (f === 3 ? 1 : 0));
                const isMale = (charId === 'ren' || charId === 'daisuke' || charId === 'kaito');

                const drawLegsFrontBack = () => {
                    const drawLeg = (lx, ly, isBack) => {
                        const skinC = isBack ? pal.N : pal.S;
                        const sockC = isBack ? pal.Q : pal.T;
                        const bootC = isBack ? pal.R : pal.B;
                        if (isMale) {
                            PixelArt.rect(ctx, lx, ly, 4, 5, isBack ? pal.Q : pal.P);
                            PixelArt.rect(ctx, lx + 1, ly, 2, 4, isBack ? pal.P : pal.C);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        } else {
                            PixelArt.rect(ctx, lx, ly, 4, 2, skinC);
                            PixelArt.rect(ctx, lx, ly + 2, 4, 3, sockC);
                            PixelArt.rect(ctx, lx + 1, ly + 2, 1, 2, pal.B);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        }
                    };
                    if (isIdle) {
                        drawLeg(11, 28, false);
                        drawLeg(17, 28, false);
                        return;
                    }
                    if (f === 0) {
                        drawLeg(11, 27, false);
                        drawLeg(17, 29, true);
                    } else if (f === 2) {
                        drawLeg(11, 29, true);
                        drawLeg(17, 27, false);
                    } else {
                        drawLeg(11, 27, false);
                        drawLeg(17, 27, false);
                    }
                };

                const drawLegsSide = () => {
                    const drawLeg = (lx, ly, isBack) => {
                        const bootC = isBack ? pal.R : pal.B;
                        if (isMale) {
                            PixelArt.rect(ctx, lx, ly, 4, 5, isBack ? pal.Q : pal.P);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        } else {
                            PixelArt.rect(ctx, lx, ly, 4, 2, isBack ? pal.N : pal.S);
                            PixelArt.rect(ctx, lx, ly + 2, 4, 3, isBack ? pal.Q : pal.T);
                            PixelArt.rect(ctx, lx, ly + 5, 4, 3, bootC);
                            PixelArt.rect(ctx, lx, ly + 7, 4, 1, pal.R);
                        }
                    };
                    if (isIdle) {
                        drawLeg(12, 28, true);
                        drawLeg(15, 28, false);
                        return;
                    }
                    if (f === 0) {
                        drawLeg(9, 28, true);
                        drawLeg(17, 27, false);
                    } else if (f === 2) {
                        drawLeg(9, 27, false);
                        drawLeg(17, 28, true);
                    } else {
                        drawLeg(13, 27, true);
                        drawLeg(14, 27, false);
                    }
                };

                const drawArmsFrontBack = () => {
                    const armBase = (charId === 'elena') ? pal.C : pal.C;
                    const armHi = pal.V;
                    const armShade = pal.U;
                    let leftY = 18 + bodyY;
                    let rightY = 18 + bodyY;
                    let leftBack = false;
                    let rightBack = false;
                    if (!isIdle) {
                        if (f === 0) { leftY = 19 + bodyY; rightY = 17 + bodyY; leftBack = true; }
                        else if (f === 2) { leftY = 17 + bodyY; rightY = 19 + bodyY; rightBack = true; }
                    }
                    // Left arm
                    PixelArt.rect(ctx, 8, leftY, 3, 6, leftBack ? armShade : armBase);
                    PixelArt.rect(ctx, 9, leftY + 1, 1, 4, leftBack ? armBase : armHi);
                    PixelArt.rect(ctx, 8, leftY + 5, 3, 1, pal.A); // cuff trim
                    PixelArt.rect(ctx, 8, leftY + 6, 3, 2, leftBack ? pal.N : pal.S);
                    // Right arm
                    PixelArt.rect(ctx, 21, rightY, 3, 6, rightBack ? armShade : armBase);
                    PixelArt.rect(ctx, 22, rightY + 1, 1, 4, rightBack ? armBase : armHi);
                    PixelArt.rect(ctx, 21, rightY + 5, 3, 1, pal.A);
                    PixelArt.rect(ctx, 21, rightY + 6, 3, 2, rightBack ? pal.N : pal.S);
                };

                if (dir === 'down') {
                    // Back hair / cape behind body
                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 7, 9 + headY, 3, 12, pal.H);
                        PixelArt.rect(ctx, 22, 9 + headY, 3, 12, pal.H);
                        PixelArt.rect(ctx, 7, 17 + headY, 3, 4, pal.D);
                        PixelArt.rect(ctx, 22, 17 + headY, 3, 4, pal.D);
                        PixelArt.rect(ctx, 8, 21 + headY, 2, 1, pal.D);
                        PixelArt.rect(ctx, 22, 21 + headY, 2, 1, pal.D);
                    } else if (charId === 'kanna') {
                        // Volumetric curved twintails
                        PixelArt.rect(ctx, 3, 7 + headY + tailSwing, 5, 12, pal.H);
                        PixelArt.rect(ctx, 4, 6 + headY + tailSwing, 4, 3, pal.L);
                        PixelArt.rect(ctx, 3, 16 + headY + tailSwing, 5, 4, pal.D);
                        PixelArt.rect(ctx, 4, 20 + headY + tailSwing, 3, 2, pal.D);
                        PixelArt.rect(ctx, 5, 10 + headY + tailSwing, 1, 6, pal.L);
                        PixelArt.rect(ctx, 7, 7 + headY + tailSwing, 1, 2, pal.U); // tie

                        PixelArt.rect(ctx, 24, 7 + headY - tailSwing, 5, 12, pal.H);
                        PixelArt.rect(ctx, 24, 6 + headY - tailSwing, 4, 3, pal.L);
                        PixelArt.rect(ctx, 24, 16 + headY - tailSwing, 5, 4, pal.D);
                        PixelArt.rect(ctx, 25, 20 + headY - tailSwing, 3, 2, pal.D);
                        PixelArt.rect(ctx, 26, 10 + headY - tailSwing, 1, 6, pal.L);
                        PixelArt.rect(ctx, 24, 7 + headY - tailSwing, 1, 2, pal.U);
                    } else if (charId === 'elena') {
                        // Long flowing crimson hair past waist
                        PixelArt.rect(ctx, 6, 9 + headY, 4, 19, pal.D);
                        PixelArt.rect(ctx, 22, 9 + headY, 4, 19, pal.D);
                        PixelArt.rect(ctx, 7, 10 + headY, 2, 15, pal.H);
                        PixelArt.rect(ctx, 23, 10 + headY, 2, 15, pal.H);
                        PixelArt.rect(ctx, 7, 12 + headY, 1, 5, pal.L);
                        PixelArt.rect(ctx, 24, 12 + headY, 1, 5, pal.L);
                        // Capelet behind shoulders
                        PixelArt.rect(ctx, 7, 18 + bodyY, 18, 7, pal.U);
                        PixelArt.rect(ctx, 7, 24 + bodyY, 18, 1, pal.G);
                    }

                    drawLegsFrontBack();

                    // Torso / Academy Blazer
                    const tY = 17 + bodyY;
                    PixelArt.rect(ctx, 11, tY, 10, 8, pal.C);
                    PixelArt.rect(ctx, 12, tY + 1, 8, 5, pal.V);
                    PixelArt.rect(ctx, 11, tY + 7, 10, 1, pal.U);
                    PixelArt.rect(ctx, 11, tY + 1, 1, 6, pal.U);
                    // Skirt / Lower coat
                    PixelArt.rect(ctx, 10, 24 + bodyY, 12, 4, pal.P);
                    PixelArt.rect(ctx, 10, 27 + bodyY, 12, 1, pal.Q);
                    PixelArt.rect(ctx, 13, 24 + bodyY, 1, 4, pal.Q);
                    PixelArt.rect(ctx, 18, 24 + bodyY, 1, 4, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 14, tY, 4, 4, '#eef5ff'); // white shirt
                        PixelArt.rect(ctx, 12, tY + 1, 1, 5, pal.A); // cyan lapel trim
                        PixelArt.rect(ctx, 19, tY + 1, 1, 5, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 4, 2, pal.G); // teal bow
                        PixelArt.rect(ctx, 15, tY + 1, 2, 3, pal.A);
                        PixelArt.rect(ctx, 10, 26 + bodyY, 12, 1, pal.A); // cyan skirt hem
                    } else if (charId === 'ren') {
                        // High aristocratic collar + gold brooch + purple filigree coat
                        PixelArt.rect(ctx, 10, tY - 1, 12, 3, pal.C);
                        PixelArt.rect(ctx, 11, tY - 1, 10, 1, pal.G);
                        PixelArt.rect(ctx, 13, tY, 6, 3, pal.A);
                        PixelArt.rect(ctx, 15, tY + 1, 2, 2, pal.G); // gold brooch
                        PixelArt.rect(ctx, 12, tY + 3, 1, 5, pal.A);
                        PixelArt.rect(ctx, 19, tY + 3, 1, 5, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 20, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 10, 28 + bodyY, 2, 1, pal.G);
                        PixelArt.rect(ctx, 20, 28 + bodyY, 2, 1, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 14, tY, 4, 3, '#eef5ff');
                        PixelArt.rect(ctx, 12, tY + 1, 2, 4, pal.A); // green lapel
                        PixelArt.rect(ctx, 18, tY + 1, 2, 4, pal.G); // gold lapel
                        PixelArt.rect(ctx, 14, tY + 1, 4, 2, '#1a2033'); // dark bow
                        PixelArt.rect(ctx, 15, tY + 4, 2, 1, pal.G); // gold button
                        PixelArt.rect(ctx, 15, tY + 6, 2, 1, pal.G);
                    } else if (charId === 'daisuke') {
                        // Hoodie + cyan drawstrings + open blazer with yellow trim
                        PixelArt.rect(ctx, 10, tY, 12, 2, pal.U);
                        PixelArt.rect(ctx, 11, tY, 10, 1, pal.A);
                        PixelArt.rect(ctx, 13, tY + 1, 6, 6, '#141926'); // inner hoodie
                        PixelArt.rect(ctx, 14, tY + 2, 1, 4, pal.G); // cyan drawstring
                        PixelArt.rect(ctx, 17, tY + 2, 1, 4, pal.G);
                        PixelArt.rect(ctx, 11, tY + 2, 1, 5, pal.A); // yellow lapel
                        PixelArt.rect(ctx, 20, tY + 2, 1, 5, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 12, 1, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 14, tY, 4, 3, '#eef5ff');
                        PixelArt.rect(ctx, 12, tY + 1, 1, 5, pal.A); // crimson lapel
                        PixelArt.rect(ctx, 19, tY + 1, 1, 5, pal.A);
                        PixelArt.rect(ctx, 14, tY + 1, 4, 2, pal.A); // red ribbon
                        PixelArt.rect(ctx, 15, tY + 3, 2, 2, pal.A);
                        PixelArt.rect(ctx, 10, 25 + bodyY, 12, 1, pal.G);
                    }

                    drawArmsFrontBack();

                    // Head & Face (rounded anime chibi face: x=9..22, y=6..17)
                    PixelArt.rect(ctx, 9, 7 + headY, 14, 9, pal.S);
                    PixelArt.rect(ctx, 10, 16 + headY, 12, 1, pal.S);
                    PixelArt.rect(ctx, 12, 17 + headY, 8, 1, pal.N); // tapered chin shade
                    PixelArt.rect(ctx, 9, 9 + headY, 14, 1, pal.N); // subtle brow shade

                    // Expressive 3x3 Anime Eyes
                    // Left eye (11..13, 11..13)
                    PixelArt.rect(ctx, 11, 11 + headY, 3, 1, pal.O); // upper lash
                    PixelArt.rect(ctx, 11, 12 + headY, 3, 2, pal.E); // iris
                    PixelArt.rect(ctx, 12, 12 + headY, 1, 1, pal.O); // pupil
                    PixelArt.rect(ctx, 11, 12 + headY, 1, 1, pal.W); // sparkle
                    PixelArt.rect(ctx, 13, 13 + headY, 1, 1, pal.I); // lower iris glow
                    // Right eye (18..20, 11..13)
                    PixelArt.rect(ctx, 18, 11 + headY, 3, 1, pal.O);
                    PixelArt.rect(ctx, 18, 12 + headY, 3, 2, pal.E);
                    PixelArt.rect(ctx, 19, 12 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 18, 12 + headY, 1, 1, pal.W);
                    PixelArt.rect(ctx, 20, 13 + headY, 1, 1, pal.I);

                    // Blush & Cute Mouth
                    PixelArt.rect(ctx, 10, 14 + headY, 2, 1, pal.K);
                    PixelArt.rect(ctx, 20, 14 + headY, 2, 1, pal.K);
                    if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 14, 15 + headY, 4, 1, '#ffffff'); // confident grin
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 15, 15 + headY, 2, 1, '#e67e8d'); // cheerful smile
                    } else {
                        PixelArt.rect(ctx, 15, 15 + headY, 2, 1, pal.N);
                    }

                    // Elena's 1px Delicate Rimmed Glasses (framing AROUND eyes, never blocking iris!)
                    if (charId === 'elena') {
                        const gf = '#3c445c';
                        PixelArt.rect(ctx, 10, 10 + headY, 5, 1, gf); // left top
                        PixelArt.rect(ctx, 10, 14 + headY, 5, 1, gf); // left bottom
                        PixelArt.rect(ctx, 10, 11 + headY, 1, 3, gf); // left outer
                        PixelArt.rect(ctx, 14, 11 + headY, 1, 3, gf); // left inner
                        PixelArt.rect(ctx, 15, 11 + headY, 2, 1, '#636e8a'); // nose bridge
                        PixelArt.rect(ctx, 17, 10 + headY, 5, 1, gf); // right top
                        PixelArt.rect(ctx, 17, 14 + headY, 5, 1, gf); // right bottom
                        PixelArt.rect(ctx, 17, 11 + headY, 1, 3, gf); // right inner
                        PixelArt.rect(ctx, 21, 11 + headY, 1, 3, gf); // right outer
                    }

                    // Sculpted Hair Crown + Highlight Sheen + Layered Bangs
                    PixelArt.rect(ctx, 9, 4 + headY, 14, 4, pal.H);
                    PixelArt.rect(ctx, 8, 5 + headY, 16, 4, pal.H);
                    PixelArt.rect(ctx, 10, 5 + headY, 12, 1, pal.L); // upper crown sheen
                    PixelArt.rect(ctx, 11, 6 + headY, 4, 1, pal.L);
                    PixelArt.rect(ctx, 17, 6 + headY, 4, 1, pal.L);
                    // Side framing hair locks
                    PixelArt.rect(ctx, 8, 8 + headY, 2, 6, pal.H);
                    PixelArt.rect(ctx, 22, 8 + headY, 2, 6, pal.H);
                    PixelArt.rect(ctx, 8, 12 + headY, 1, 3, pal.D);
                    PixelArt.rect(ctx, 23, 12 + headY, 1, 3, pal.D);
                    // Textured bangs
                    PixelArt.rect(ctx, 10, 8 + headY, 3, 2, pal.H);
                    PixelArt.rect(ctx, 14, 8 + headY, 4, 3, pal.H);
                    PixelArt.rect(ctx, 15, 9 + headY, 2, 2, pal.D);
                    PixelArt.rect(ctx, 19, 8 + headY, 3, 2, pal.H);

                    // Signature Head Details
                    if (charId === 'alya') {
                        // Delicate sakura flower clip
                        PixelArt.rect(ctx, 20, 7 + headY, 3, 3, pal.X);
                        PixelArt.rect(ctx, 21, 8 + headY, 1, 1, '#fff3b0');
                    } else if (charId === 'ren') {
                        // Layered ahoge + spiky bangs
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 15, 2 + headY, 2, 1, pal.L);
                        PixelArt.rect(ctx, 7, 7 + headY, 1, 3, pal.D);
                        PixelArt.rect(ctx, 24, 7 + headY, 1, 3, pal.D);
                    } else if (charId === 'kanna') {
                        // 4-leaf emerald clover clip
                        PixelArt.rect(ctx, 20, 7 + headY, 3, 3, '#00e676');
                        PixelArt.rect(ctx, 21, 8 + headY, 1, 1, '#008c45');
                    } else if (charId === 'daisuke') {
                        // 5 distinct spiky golden hair tufts!
                        PixelArt.rect(ctx, 7, 3 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 11, 2 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 15, 1 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 19, 2 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 22, 3 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 6, 7 + headY, 2, 3, pal.H);
                        PixelArt.rect(ctx, 24, 7 + headY, 2, 3, pal.H);
                        PixelArt.rect(ctx, 6, 10 + headY, 2, 2, pal.D);
                        PixelArt.rect(ctx, 24, 10 + headY, 2, 2, pal.D);
                    } else if (charId === 'kaito') {
                        // Iconic Fisherman Straw Hat + Red Band + Warm Beard
                        PixelArt.rect(ctx, 5, 5 + headY, 22, 2, '#d4a24c');
                        PixelArt.rect(ctx, 6, 4 + headY, 20, 2, '#f0c869');
                        PixelArt.rect(ctx, 9, 2 + headY, 14, 3, '#f0c869');
                        PixelArt.rect(ctx, 10, 2 + headY, 12, 1, '#ffe49e');
                        PixelArt.rect(ctx, 9, 4 + headY, 14, 1, '#e53935');
                        PixelArt.rect(ctx, 13, 16 + headY, 6, 2, '#cfd8dc'); // friendly white beard
                    }
                } else if (dir === 'up') {
                    drawLegsFrontBack();

                    const tY = 17 + bodyY;
                    PixelArt.rect(ctx, 11, tY, 10, 8, pal.C);
                    PixelArt.rect(ctx, 12, tY + 1, 8, 5, pal.V);
                    PixelArt.rect(ctx, 11, tY + 7, 10, 1, pal.U);
                    PixelArt.rect(ctx, 10, 24 + bodyY, 12, 4, pal.P);
                    PixelArt.rect(ctx, 10, 27 + bodyY, 12, 1, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 10, 26 + bodyY, 12, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 10, tY - 1, 12, 3, pal.C);
                        PixelArt.rect(ctx, 11, tY - 1, 10, 1, pal.G);
                        PixelArt.rect(ctx, 15, tY + 2, 2, 6, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 20, 24 + bodyY, 2, 5, pal.C);
                        PixelArt.rect(ctx, 10, 28 + bodyY, 2, 1, pal.G);
                        PixelArt.rect(ctx, 20, 28 + bodyY, 2, 1, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 12, tY + 2, 2, 4, pal.A);
                        PixelArt.rect(ctx, 18, tY + 2, 2, 4, pal.G);
                    } else if (charId === 'daisuke') {
                        // Folded hoodie back with bright yellow rim
                        PixelArt.rect(ctx, 10, tY, 12, 5, pal.U);
                        PixelArt.rect(ctx, 11, tY + 4, 10, 1, pal.A);
                        PixelArt.rect(ctx, 15, tY + 5, 2, 2, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 8, tY + 1, 16, 7, pal.C);
                        PixelArt.rect(ctx, 9, tY + 1, 14, 1, pal.V);
                        PixelArt.rect(ctx, 8, tY + 7, 16, 1, pal.G);
                    }

                    drawArmsFrontBack();

                    // Full back of head & hair
                    PixelArt.rect(ctx, 9, 4 + headY, 14, 12, pal.H);
                    PixelArt.rect(ctx, 8, 5 + headY, 16, 10, pal.H);
                    PixelArt.rect(ctx, 10, 5 + headY, 12, 2, pal.L);
                    PixelArt.rect(ctx, 8, 13 + headY, 16, 3, pal.D);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 8, 14 + headY, 16, 7, pal.H);
                        PixelArt.rect(ctx, 8, 19 + headY, 16, 2, pal.D);
                        PixelArt.rect(ctx, 20, 8 + headY, 3, 3, pal.X);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 14, 2 + headY, 3, 2, pal.H);
                        PixelArt.rect(ctx, 15, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 3, 7 + headY + tailSwing, 5, 13, pal.H);
                        PixelArt.rect(ctx, 3, 17 + headY + tailSwing, 5, 3, pal.D);
                        PixelArt.rect(ctx, 24, 7 + headY - tailSwing, 5, 13, pal.H);
                        PixelArt.rect(ctx, 24, 17 + headY - tailSwing, 5, 3, pal.D);
                        PixelArt.rect(ctx, 20, 7 + headY, 3, 3, '#00e676');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, 3 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 11, 2 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 15, 1 + headY, 3, 3, pal.L);
                        PixelArt.rect(ctx, 19, 2 + headY, 3, 3, pal.H);
                        PixelArt.rect(ctx, 22, 3 + headY, 3, 3, pal.H);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 7, 14 + headY, 18, 13, pal.H);
                        PixelArt.rect(ctx, 8, 23 + headY, 16, 4, pal.D);
                        PixelArt.rect(ctx, 11, 15 + headY, 10, 4, pal.L);
                    } else if (charId === 'kaito') {
                        PixelArt.rect(ctx, 5, 5 + headY, 22, 2, '#d4a24c');
                        PixelArt.rect(ctx, 6, 4 + headY, 20, 2, '#f0c869');
                        PixelArt.rect(ctx, 9, 2 + headY, 14, 3, '#f0c869');
                        PixelArt.rect(ctx, 9, 4 + headY, 14, 1, '#e53935');
                    }
                } else {
                    // Side profile view (facing RIGHT; mirrored horizontally for LEFT)
                    if (charId === 'kanna') {
                        PixelArt.rect(ctx, 4, 7 + headY + tailSwing, 6, 13, pal.D);
                        PixelArt.rect(ctx, 5, 7 + headY + tailSwing, 5, 9, pal.H);
                        PixelArt.rect(ctx, 6, 7 + headY + tailSwing, 3, 4, pal.L);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 6, 9 + headY, 6, 18, pal.D);
                        PixelArt.rect(ctx, 7, 10 + headY, 4, 14, pal.H);
                    } else if (charId === 'alya') {
                        PixelArt.rect(ctx, 8, 10 + headY, 4, 11, pal.D);
                        PixelArt.rect(ctx, 9, 10 + headY, 3, 8, pal.H);
                    }

                    drawLegsSide();

                    const tY = 17 + bodyY;
                    PixelArt.rect(ctx, 11, tY, 9, 8, pal.C);
                    PixelArt.rect(ctx, 15, tY + 1, 5, 5, pal.V);
                    PixelArt.rect(ctx, 11, tY + 1, 2, 7, pal.U);
                    PixelArt.rect(ctx, 10, 24 + bodyY, 10, 4, pal.P);
                    PixelArt.rect(ctx, 10, 27 + bodyY, 10, 1, pal.Q);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 18, tY + 1, 3, 3, pal.A);
                        PixelArt.rect(ctx, 17, tY + 1, 2, 3, pal.G);
                        PixelArt.rect(ctx, 10, 26 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 10, tY - 1, 11, 3, pal.C);
                        PixelArt.rect(ctx, 10, tY - 1, 11, 1, pal.G);
                        PixelArt.rect(ctx, 12, tY, 8, 2, pal.A);
                        PixelArt.rect(ctx, 19, tY + 1, 1, 3, pal.G);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 2, 5, pal.G);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 17, tY + 1, 3, 4, pal.A);
                        PixelArt.rect(ctx, 18, tY + 3, 2, 2, pal.G);
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, tY, 6, 5, pal.U);
                        PixelArt.rect(ctx, 7, tY, 6, 1, pal.A);
                        PixelArt.rect(ctx, 18, tY + 1, 2, 6, pal.A);
                        PixelArt.rect(ctx, 10, 24 + bodyY, 10, 1, pal.A);
                    } else if (charId === 'elena') {
                        PixelArt.rect(ctx, 8, tY + 1, 12, 7, pal.C);
                        PixelArt.rect(ctx, 9, tY + 1, 10, 1, pal.V);
                        PixelArt.rect(ctx, 8, tY + 7, 12, 1, pal.G);
                        PixelArt.rect(ctx, 17, tY + 2, 3, 3, pal.A);
                    }

                    // Side Head & Smooth Chibi Profile Face (no protruding beak)
                    PixelArt.rect(ctx, 10, 7 + headY, 11, 9, pal.S);
                    PixelArt.rect(ctx, 11, 16 + headY, 9, 1, pal.S);
                    PixelArt.rect(ctx, 12, 17 + headY, 7, 1, pal.N);
                    PixelArt.rect(ctx, 16, 14 + headY, 2, 1, pal.K);
                    // Side 3x3 Eye
                    PixelArt.rect(ctx, 17, 11 + headY, 3, 1, pal.O);
                    PixelArt.rect(ctx, 17, 12 + headY, 3, 2, pal.E);
                    PixelArt.rect(ctx, 18, 12 + headY, 1, 1, pal.O);
                    PixelArt.rect(ctx, 17, 12 + headY, 1, 1, pal.W);

                    if (charId === 'elena') {
                        PixelArt.rect(ctx, 16, 10 + headY, 4, 1, '#3c445c');
                        PixelArt.rect(ctx, 16, 14 + headY, 4, 1, '#3c445c');
                        PixelArt.rect(ctx, 15, 11 + headY, 2, 1, '#3c445c');
                    }

                    // Hair on profile
                    PixelArt.rect(ctx, 9, 4 + headY, 12, 4, pal.H);
                    PixelArt.rect(ctx, 10, 5 + headY, 10, 1, pal.L);
                    PixelArt.rect(ctx, 9, 7 + headY, 6, 8, pal.H);
                    PixelArt.rect(ctx, 9, 12 + headY, 4, 3, pal.D);
                    PixelArt.rect(ctx, 17, 7 + headY, 4, 3, pal.H);

                    if (charId === 'alya') {
                        PixelArt.rect(ctx, 15, 7 + headY, 3, 3, pal.X);
                        PixelArt.rect(ctx, 16, 8 + headY, 1, 1, '#fff3b0');
                    } else if (charId === 'ren') {
                        PixelArt.rect(ctx, 12, 2 + headY, 4, 2, pal.H);
                        PixelArt.rect(ctx, 13, 2 + headY, 2, 1, pal.L);
                    } else if (charId === 'kanna') {
                        PixelArt.rect(ctx, 15, 7 + headY, 3, 3, '#00e676');
                    } else if (charId === 'daisuke') {
                        PixelArt.rect(ctx, 7, 3 + headY, 4, 3, pal.H);
                        PixelArt.rect(ctx, 12, 1 + headY, 4, 3, pal.L);
                        PixelArt.rect(ctx, 17, 2 + headY, 4, 3, pal.H);
                    } else if (charId === 'kaito') {
                        PixelArt.rect(ctx, 6, 5 + headY, 19, 2, '#d4a24c');
                        PixelArt.rect(ctx, 8, 2 + headY, 14, 3, '#f0c869');
                        PixelArt.rect(ctx, 8, 4 + headY, 14, 1, '#e53935');
                    }

                    // Foreground arm with clear swing
                    let armX = 14;
                    let armY = 18 + bodyY;
                    if (!isIdle) {
                        if (f === 0) { armX = 11; armY = 19 + bodyY; }
                        else if (f === 2) { armX = 17; armY = 17 + bodyY; }
                    }
                    PixelArt.rect(ctx, armX, armY, 3, 5, pal.C);
                    PixelArt.rect(ctx, armX + 1, armY + 1, 1, 3, pal.V);
                    PixelArt.rect(ctx, armX, armY + 4, 3, 1, pal.A);
                    PixelArt.rect(ctx, armX, armY + 5, 3, 2, pal.S);
                }

                PixelArt.applyOutline(canvas, '#14111f');
                return canvas;
            };

            Object.keys(charConfigs).forEach(charId => {
                const cfg = charConfigs[charId];
                s.chars[charId] = {};
                ['down', 'up', 'side'].forEach(dir => {
                    s.chars[charId][dir] = {
                        idle: [
                            buildCharSpriteFrame(charId, cfg, dir, 'idle', 0),
                            buildCharSpriteFrame(charId, cfg, dir, 'idle', 1)
                        ],
                        walk: [
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 0),
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 1),
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 2),
                            buildCharSpriteFrame(charId, cfg, dir, 'walk', 3)
                        ]
                    };
                });
            });

            this.sprites = s;
        },

        updateTrailParticles(pool, spawnCounter, x, y, dx, dy, charColor, isMoving) {
            for (let i = pool.length - 1; i >= 0; i--) {
                const p = pool[i];
                p.x += p.vx;
                p.y += p.vy;
                p.alpha -= p.decay;
                if (p.alpha <= 0) {
                    pool.splice(i, 1);
                }
            }

            if (!isMoving) return 0;

            const nextCount = spawnCounter + 1;
            if (nextCount % 3 === 0 && pool.length < 36) {
                const len = Math.hypot(dx, dy) || 1;
                const backX = -dx / len;
                const backY = -dy / len;
                const count = (nextCount % 6 === 0) ? 2 : 1;
                for (let k = 0; k < count; k++) {
                    const isFoot = k === 0;
                    pool.push({
                        x: x + backX * (8 + Math.random() * 8) + (Math.random() - 0.5) * 14,
                        y: y + (isFoot ? -2 : -24) + backY * 4 + (Math.random() - 0.5) * 8,
                        vx: backX * (0.35 + Math.random() * 0.45) + (Math.random() - 0.5) * 0.25,
                        vy: -0.25 - Math.random() * 0.45 + backY * 0.2,
                        size: isFoot ? (Math.random() < 0.5 ? 4 : 3) : 3,
                        color: (k === 1 && Math.random() < 0.35) ? '#ffffff' : (charColor || '#4fc3f7'),
                        alpha: isFoot ? 0.85 : 0.72,
                        decay: 0.028 + Math.random() * 0.018
                    });
                }
            }
            return nextCount;
        },

        drawCharacterEntity(ctx, opts) {
            const {
                char,
                px,
                py,
                facing = 'down',
                isMoving = false,
                walkFrame = 0,
                idleTimer = 0,
                auraColor,
                tick = 0,
                trailParticles = [],
                showParticles = true,
                showNameTag = false,
                isNpc = false,
                isNearNpc = false,
                accessoryId = 'none'
            } = opts;

            const charColor = char.color || '#4fc3f7';
            const ringColor = auraColor || charColor;
            const charSet = this.sprites.chars[char.id] || this.sprites.chars.alya;
            const dirKey = (facing === 'up' || facing === 'down') ? facing : 'side';
            const dirFrames = charSet[dirKey] || charSet.down;
            const idleIdx = (Math.sin(idleTimer) > 0.25) ? 1 : 0;
            const sprite = isMoving
                ? (dirFrames.walk[walkFrame % dirFrames.walk.length] || dirFrames.walk[0])
                : (dirFrames.idle[idleIdx] || dirFrames.idle[0]);

            const isBouncing = isMoving && (walkFrame === 1 || walkFrame === 3);
            const shadowScale = isBouncing ? 0.88 : (isMoving ? 0.96 : (idleIdx === 1 ? 1.03 : 1));

            // 1. Subtle ground aura ellipse + layered transparent drop shadow under feet
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(px, py, Math.round(22 * shadowScale), Math.round(8 * shadowScale), 0, 0, Math.PI * 2);
            ctx.fillStyle = isNearNpc ? 'rgba(255, 209, 82, 0.28)' : `${ringColor}28`;
            ctx.fill();
            ctx.lineWidth = isNearNpc ? 2.4 : 1.8;
            ctx.strokeStyle = isNearNpc ? '#ffd152' : `${ringColor}aa`;
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(px, py + 1, Math.round(17 * shadowScale), Math.round(6 * shadowScale), 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(6, 9, 18, 0.45)';
            ctx.fill();

            ctx.beginPath();
            ctx.ellipse(px, py + 1, Math.round(11 * shadowScale), Math.round(4 * shadowScale), 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(4, 6, 14, 0.35)';
            ctx.fill();
            ctx.restore();

            // 2. Movement trail & character-color aura motes
            if (showParticles && trailParticles.length > 0) {
                for (let i = 0; i < trailParticles.length; i++) {
                    const p = trailParticles[i];
                    ctx.save();
                    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
                    ctx.fillStyle = p.color;
                    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
                    ctx.restore();
                }
            }

            // 3. Pixel-crisp 32x40 sprite @ 2.25x (72x90) anchored at feet
            ctx.save();
            ctx.translate(px, py);
            if (facing === 'left') {
                ctx.scale(-1, 1);
            }
            ctx.drawImage(sprite, -36, -84, 72, 90);
            if (accessoryId && accessoryId !== 'none') {
                const bodyShift = isMoving ? (isBouncing ? -2 : 0) : (idleIdx === 1 ? 2 : 0);
                this.drawCharacterAccessory(ctx, accessoryId, facing, bodyShift, tick);
            }
            ctx.restore();

            // 4. Signature character floating pixel motes
            if (showParticles) {
                this.drawCharAccentSpark(ctx, char.id, charColor, px, py - 38, tick);
            }

            // 5. Floating crisp pixel name tag above head (+ NPC chat badge when near)
            if (showNameTag) {
                const firstName = char.name.split(' ')[0];
                const label = isNpc ? `${firstName} • NPC` : firstName;
                ctx.font = 'bold 11px Consolas, "Courier New", monospace';
                const nw = ctx.measureText(label).width + 12;
                const tagX = Math.floor(px - nw / 2);
                const bounceLift = isBouncing ? -3 : (idleIdx === 1 && !isMoving ? 2 : 0);
                const tagY = py - 98 + bounceLift;
                ctx.fillStyle = 'rgba(12, 16, 28, 0.88)';
                ctx.fillRect(tagX, tagY, nw, 17);
                ctx.strokeStyle = isNearNpc ? '#ffd152' : ringColor;
                ctx.lineWidth = isNearNpc ? 2 : 1.5;
                ctx.strokeRect(tagX, tagY, nw, 17);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = isNearNpc ? '#ffd152' : '#ffffff';
                ctx.fillText(label, px, tagY + 9);

                if (isNpc && isNearNpc) {
                    const bY = tagY - 20 + ((tick % 2 === 0) ? 0 : -2);
                    ctx.fillStyle = '#ffd152';
                    ctx.fillRect(px - 11, bY, 22, 14);
                    ctx.fillRect(px - 2, bY + 14, 4, 3);
                    ctx.fillStyle = '#14111f';
                    ctx.fillRect(px - 7, bY + 5, 3, 3);
                    ctx.fillRect(px - 1, bY + 5, 3, 3);
                    ctx.fillRect(px + 5, bY + 5, 3, 3);
                }
            }
        },

        drawCharacterAccessory(ctx, accessoryId, facing, bodyShift, tick) {
            // Drawn in local sprite space (origin at feet, sprite rect is -36..-84, 72x90, scale ~2.25)
            const y0 = -84 + bodyShift;
            if (accessoryId === 'headband') {
                ctx.fillStyle = '#14111f';
                ctx.fillRect(-19, y0 + 14, 38, 7);
                ctx.fillStyle = '#e53935';
                ctx.fillRect(-17, y0 + 15, 34, 5);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(-4, y0 + 15, 8, 5);
                if (facing === 'up') {
                    ctx.fillStyle = '#e53935';
                    ctx.fillRect(-6, y0 + 20, 4, 9);
                    ctx.fillRect(2, y0 + 20, 4, 11);
                }
            } else if (accessoryId === 'glasses_gold' && facing !== 'up') {
                ctx.fillStyle = '#ffd152';
                if (facing === 'down') {
                    ctx.fillRect(-15, y0 + 23, 12, 2);
                    ctx.fillRect(-15, y0 + 31, 12, 2);
                    ctx.fillRect(-15, y0 + 23, 2, 10);
                    ctx.fillRect(-5, y0 + 23, 2, 10);
                    ctx.fillRect(-3, y0 + 25, 6, 2);
                    ctx.fillRect(3, y0 + 23, 12, 2);
                    ctx.fillRect(3, y0 + 31, 12, 2);
                    ctx.fillRect(3, y0 + 23, 2, 10);
                    ctx.fillRect(13, y0 + 23, 2, 10);
                } else {
                    ctx.fillRect(1, y0 + 23, 12, 2);
                    ctx.fillRect(1, y0 + 31, 12, 2);
                    ctx.fillRect(1, y0 + 23, 2, 10);
                    ctx.fillRect(11, y0 + 23, 2, 10);
                    ctx.fillRect(-4, y0 + 25, 5, 2);
                }
            } else if (accessoryId === 'hat_wizard') {
                // Dark indigo wizard hat with gold band & glowing star tip
                ctx.fillStyle = '#14111f';
                ctx.fillRect(-25, y0 + 10, 50, 7);
                ctx.fillRect(-16, y0 - 2, 32, 13);
                ctx.fillRect(-10, y0 - 11, 20, 10);
                ctx.fillRect(-4, y0 - 17, 10, 7);
                ctx.fillStyle = '#2d1e5c';
                ctx.fillRect(-23, y0 + 11, 46, 5);
                ctx.fillRect(-14, y0, 28, 11);
                ctx.fillRect(-8, y0 - 9, 16, 9);
                ctx.fillRect(-2, y0 - 15, 6, 6);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(-14, y0 + 7, 28, 4);
                ctx.fillStyle = (tick % 2 === 0) ? '#fff59d' : '#4fc3f7';
                ctx.fillRect(0, y0 - 14, 3, 3);
            } else if (accessoryId === 'halo_crown') {
                const floatY = Math.round(Math.sin(tick * 0.6) * 2);
                const cy = y0 - 6 + floatY;
                ctx.fillStyle = '#14111f';
                ctx.fillRect(-15, cy + 4, 30, 9);
                ctx.fillRect(-15, cy - 2, 6, 7);
                ctx.fillRect(-4, cy - 5, 8, 10);
                ctx.fillRect(9, cy - 2, 6, 7);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(-13, cy + 5, 26, 7);
                ctx.fillRect(-13, cy, 4, 6);
                ctx.fillRect(-2, cy - 3, 4, 9);
                ctx.fillRect(9, cy, 4, 6);
                ctx.fillStyle = (tick % 2 === 0) ? '#00e5ff' : '#ffffff';
                ctx.fillRect(-1, cy + 6, 2, 3);
                ctx.fillRect(-9, cy + 7, 2, 2);
                ctx.fillRect(7, cy + 7, 2, 2);
            }
        },

        drawCharAccentSpark(ctx, charId, charColor, cx, cy, tick) {
            const p = tick % 6;
            const wave = Math.round(Math.sin(tick * 0.7) * 4);
            if (charId === 'alya') {
                // Cyan math diamond + pink sakura petal
                ctx.fillStyle = '#00e5ff';
                ctx.fillRect(cx + 25, cy - 12 + wave, 3, 3);
                ctx.fillRect(cx + 26, cy - 14 + wave, 1, 7);
                ctx.fillRect(cx + 23, cy - 11 + wave, 7, 1);
                ctx.fillStyle = '#ffb3d6';
                ctx.fillRect(cx - 28, cy + 4 - wave, 4, 3);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 27, cy + 5 - wave, 2, 1);
            } else if (charId === 'ren') {
                // Orbiting gold & violet chronos sparkles
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(cx - 28, cy - 10 - wave, 4, 4);
                ctx.fillStyle = '#14111f';
                ctx.fillRect(cx - 27, cy - 9 - wave, 2, 2);
                ctx.fillStyle = '#b388ff';
                ctx.fillRect(cx + 24, cy + 2 + wave, 3, 5);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx + 25, cy + 4 + wave, 1, 1);
            } else if (charId === 'kanna') {
                // Emerald 4-leaf clover spark + golden coin glint
                ctx.fillStyle = '#00e676';
                ctx.fillRect(cx + 25, cy - 12 + wave, 4, 4);
                ctx.fillStyle = '#b9f6ca';
                ctx.fillRect(cx + 26, cy - 11 + wave, 2, 2);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(cx - 28, cy + 1 - wave, 4, 4);
                ctx.fillStyle = '#ffffff';
                if (p % 2 === 0) ctx.fillRect(cx - 27, cy + 2 - wave, 2, 2);
            } else if (charId === 'daisuke') {
                // Yellow & cyan lightning wind sparks
                const off = (p % 2 === 0) ? 0 : 4;
                ctx.fillStyle = '#ffe033';
                ctx.fillRect(cx - 30 + off, cy - 8, 5, 2);
                ctx.fillRect(cx - 28 + off, cy - 6, 5, 2);
                ctx.fillStyle = '#00e5ff';
                ctx.fillRect(cx + 23 - off, cy + 4, 6, 2);
                ctx.fillRect(cx + 25 - off, cy + 1, 3, 2);
            } else if (charId === 'elena') {
                // Crimson & gold arcane tome rune embers
                ctx.fillStyle = '#ff5964';
                ctx.fillRect(cx + 25, cy - 10 + wave, 3, 4);
                ctx.fillStyle = '#ffd152';
                ctx.fillRect(cx + 26, cy - 9 + wave, 1, 2);
                ctx.fillRect(cx - 28, cy - 2 - wave, 4, 3);
                ctx.fillStyle = '#fff3b0';
                if (p % 2 === 1) ctx.fillRect(cx - 27, cy - 1 - wave, 2, 1);
            }
        }
    };
})();
