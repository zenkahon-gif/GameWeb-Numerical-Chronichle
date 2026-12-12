// ===================================================
// NUMERIA CHRONICLES - OVERWORLD TILEMAP, COLLISION & MINIMAP
// Modularized in Patch 1.2A (classic script, window.Numeria)
// ===================================================
(function() {
    'use strict';
    const Numeria = window.Numeria;
    const PixelArt = Numeria.PixelArt;

    Numeria.OverworldMapMixin = {
        layoutDistricts() {
            const cx = 1008;
            const cy = 720;
            this.plazaCenter = { x: cx, y: cy };

            const gate = this.districts.find(d => d.id === 'stage_gate');
            const altar = this.districts.find(d => d.id === 'altar');
            const market = this.districts.find(d => d.id === 'market');
            const library = this.districts.find(d => d.id === 'library');

            if (gate) { gate.x = cx; gate.y = 224; gate.radius = 74; }
            if (altar) { altar.x = cx; altar.y = 1120; altar.radius = 74; }
            if (market) { market.x = 336; market.y = cy; market.radius = 74; }
            if (library) { library.x = 1680; library.y = cy; library.radius = 74; }
        },

        buildTilemap() {
            this.buildPixelAssets();
            this.layoutDistricts();
            const w = this.worldWidth;
            const h = this.worldHeight;
            const s = this.sprites;
            const { canvas, ctx } = PixelArt.makeCanvas(w, h);
            const tileSize = 32;
            const cx = this.plazaCenter.x; // 1008
            const cy = this.plazaCenter.y; // 720

            // 1. Grass meadow grid across 2000x1400 world
            for (let ty = 0; ty < h; ty += tileSize) {
                for (let tx = 0; tx < w; tx += tileSize) {
                    const hash = Math.abs((tx * 73 + ty * 139) >> 4) % s.grass.length;
                    ctx.drawImage(s.grass[hash], tx, ty, tileSize, tileSize);
                }
            }

            // 2. Exact 32px-Grid Cobblestone Roads (Pass 1: borders, Pass 2: seamless tiles!)
            this.roadRects = [
                { x: 320, y: 672, w: 1376, h: 96 },   // Main East-West Avenue (3 tiles tall)
                { x: 960, y: 224, w: 96, h: 896 },    // Main North-South Avenue (3 tiles wide)
                { x: 512, y: 416, w: 448, h: 64 },    // NW Pond Bridge Walkway (flush with bridge x=512..608)
                { x: 1056, y: 416, w: 256, h: 64 },   // NE Study Terrace Walkway (meets x=1312)
                { x: 512, y: 896, w: 448, h: 64 },    // SW Flower Garden Walkway (clear of fence y=976)
                { x: 1056, y: 928, w: 256, h: 64 }    // SE Crystal Terrace Walkway (meets x=1312)
            ];

            // Pass 1: unified dark stone border behind all roads so T-junctions have zero seam
            this.roadRects.forEach(r => {
                PixelArt.rect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, '#3d3932');
            });
            // Pass 2: cobblestone tiles snapped cleanly to 32px grid
            this.roadRects.forEach(r => {
                for (let py = r.y; py < r.y + r.h; py += tileSize) {
                    for (let px = r.x; px < r.x + r.w; px += tileSize) {
                        const pv = ((px / tileSize) + (py / tileSize)) & 1;
                        ctx.drawImage(s.path[pv], px, py, tileSize, tileSize);
                    }
                }
            });

            // 3. Exact 32px-Grid Stone Pads under each building (6x5 tiles = 192x160)
            const districtPads = [];
            this.districts.forEach(d => {
                const padW = 192;
                const padH = 160;
                const px0 = Math.round((d.x - padW / 2) / tileSize) * tileSize;
                const py0 = Math.round((d.y - padH / 2 + 16) / tileSize) * tileSize;
                districtPads.push({ x: px0, y: py0, w: padW, h: padH });
                PixelArt.rect(ctx, px0 - 4, py0 - 4, padW + 8, padH + 8, '#3f4756');
                for (let py = py0; py < py0 + padH; py += tileSize) {
                    for (let px = px0; px < px0 + padW; px += tileSize) {
                        ctx.drawImage(s.path[0], px, py, tileSize, tileSize);
                    }
                }
            });

            // Helper for exact 32px-grid plaza terraces (zero tile overflow!)
            const drawGridTerrace = (rect, borderColor) => {
                PixelArt.rect(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, borderColor);
                for (let py = rect.y; py < rect.y + rect.h; py += tileSize) {
                    for (let px = rect.x; px < rect.x + rect.w; px += tileSize) {
                        ctx.drawImage(s.plaza, px, py, tileSize, tileSize);
                    }
                }
            };

            // 4. Grand Central Plaza Terrace (9x9 tiles = 288x288 at x=864, y=576)
            const centralPlaza = { x: 864, y: 576, w: 288, h: 288 };
            drawGridTerrace(centralPlaza, '#3b4354');

            // 4B. Northwest Serene Pond + Exact-Aligned Wooden Bridge + Lily Pads
            const pond = this.pondRect; // { x: 416, y: 256, w: 288, h: 160 }
            const bridge = this.bridgeRect; // { x: 512, y: 248, w: 96, h: 176 }
            PixelArt.rect(ctx, pond.x - 10, pond.y - 10, pond.w + 20, pond.h + 20, '#3d7843');
            PixelArt.rect(ctx, pond.x - 6, pond.y - 6, pond.w + 12, pond.h + 12, '#7d7463');
            PixelArt.rect(ctx, pond.x, pond.y, pond.w, pond.h, '#1a7594');
            PixelArt.rect(ctx, pond.x + 8, pond.y + 8, pond.w - 16, pond.h - 16, '#249ec2');
            PixelArt.rect(ctx, pond.x + 18, pond.y + 16, pond.w - 36, pond.h - 32, '#2fb7db');
            // Lily pads
            [[pond.x + 30, pond.y + 34], [pond.x + 54, pond.y + 106], [pond.x + 226, pond.y + 36], [pond.x + 216, pond.y + 110]].forEach(([lx, ly]) => {
                PixelArt.rect(ctx, lx, ly, 16, 12, '#2d7a40');
                PixelArt.rect(ctx, lx + 2, ly + 2, 12, 8, '#47a154');
                PixelArt.rect(ctx, lx + 10, ly + 4, 4, 2, '#1a7594');
                PixelArt.rect(ctx, lx + 5, ly + 3, 4, 4, '#ff85b3');
            });
            // Wooden bridge flush with NW walkway (x=512..608, y=248..424)
            PixelArt.rect(ctx, bridge.x, bridge.y, bridge.w, bridge.h, '#4d301c');
            for (let by = bridge.y + 4; by < bridge.y + bridge.h - 4; by += 12) {
                PixelArt.rect(ctx, bridge.x + 6, by, bridge.w - 12, 10, '#9c663d');
                PixelArt.rect(ctx, bridge.x + 6, by, bridge.w - 12, 2, '#bd8355');
            }
            PixelArt.rect(ctx, bridge.x, bridge.y, 6, bridge.h, '#6e472b');
            PixelArt.rect(ctx, bridge.x + bridge.w - 6, bridge.y, 6, bridge.h, '#6e472b');

            // 4C. Northeast Study Terrace (7x5 tiles = 224x160, exact 32px grid!)
            drawGridTerrace(this.studyTerrace, '#3b4354');

            // 4D. Southwest Flower Garden (cleanly separated from SW walkway y=896..960!)
            const fg = this.flowerGarden; // { x: 416, y: 992, w: 288, h: 160 }
            for (let fx = fg.x; fx < fg.x + fg.w; fx += 32) {
                ctx.drawImage(s.fenceH, fx, fg.y - 16, 32, 20);
                ctx.drawImage(s.fenceH, fx, fg.y + fg.h, 32, 20);
            }
            for (let fgy = fg.y + 14; fgy <= fg.y + fg.h - 22; fgy += 32) {
                for (let fgx = fg.x + 14; fgx <= fg.x + fg.w - 22; fgx += 32) {
                    const fi = ((fgx + fgy) >> 5) % s.flowers.length;
                    ctx.drawImage(s.flowers[fi], fgx, fgy, 18, 18);
                }
            }

            // 4E. Southeast Crystal Terrace (7x5 tiles = 224x160, exact 32px grid!)
            drawGridTerrace(this.crystalTerrace, '#3a3254');

            // Strict clearance helper: NO trees, bushes, or flowers on ANY road, pad, terrace, pond, or garden!
            const inRect = (x, y, r, pad) => (
                x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad
            );
            const isClear = (x, y, margin = 36) => {
                for (const r of this.roadRects) {
                    if (inRect(x, y, r, margin)) return false;
                }
                for (const p of districtPads) {
                    if (inRect(x, y, p, margin)) return false;
                }
                if (inRect(x, y, centralPlaza, margin)) return false;
                if (inRect(x, y, pond, margin + 12)) return false;
                if (inRect(x, y, this.studyTerrace, margin + 8)) return false;
                if (inRect(x, y, fg, margin + 24)) return false;
                if (inRect(x, y, this.crystalTerrace, margin + 8)) return false;
                for (const d of this.districts) {
                    if (Math.hypot(x - d.x, y - d.y) < d.radius + margin) return false;
                }
                return true;
            };

            // 5. Lush Forest Perimeter around 2000x1400 world
            for (let tx = 16; tx < w - 56; tx += 54) {
                if (isClear(tx + 24, 34, 28)) ctx.drawImage(s.tree, tx, 6, 48, 60);
                if (isClear(tx + 24, h - 50, 28)) ctx.drawImage(s.tree, tx, h - 72, 48, 60);
            }
            for (let ty = 64; ty < h - 90; ty += 60) {
                if (isClear(34, ty + 30, 28)) ctx.drawImage(s.tree, 8, ty, 48, 60);
                if (isClear(w - 34, ty + 30, 28)) ctx.drawImage(s.tree, w - 56, ty, 48, 60);
            }
            // Extra decorative park trees strictly in open grass areas
            const parkTrees = [
                [200, 210], [270, 320], [800, 220], [1180, 220], [1740, 220], [1680, 360],
                [200, 1050], [280, 1180], [800, 1120], [1190, 1120], [1720, 1060], [1660, 1190],
                [760, 520], [1220, 520], [770, 810], [1220, 810]
            ];
            parkTrees.forEach(([tx, ty]) => {
                if (isClear(tx + 24, ty + 30, 28)) ctx.drawImage(s.tree, tx, ty, 48, 60);
            });

            // 6. Decorative Bushes & Flowers strictly in open grass quadrants
            for (let i = 0; i < 120; i++) {
                const fx = ((i * 227 + 83) % (w - 160)) + 80;
                const fy = ((i * 293 + 71) % (h - 160)) + 80;
                if (!isClear(fx, fy, 26)) continue;
                if (i % 4 === 0) {
                    ctx.drawImage(s.bush, Math.floor(fx - 12), Math.floor(fy - 10), 24, 20);
                } else {
                    ctx.drawImage(s.flowers[i % s.flowers.length], Math.floor(fx - 8), Math.floor(fy - 8), 16, 16);
                }
            }

            // 7. Pixel Lampposts placed cleanly beside plaza, avenues & terraces (never inside roads!)
            this.lamps = [];
            const lampPositions = [
                [848, 568], [1168, 568],
                [848, 876], [1168, 876],
                [944, 396], [1072, 396],
                [944, 1012], [1072, 1012],
                [560, 656], [1440, 656],
                [1296, 396], [1552, 396],
                [1296, 1012], [1552, 1012]
            ];
            lampPositions.forEach(([lx, ly]) => {
                ctx.drawImage(s.lamp, Math.floor(lx - 10), Math.floor(ly - 44), 20, 48);
                this.lamps.push({ x: lx, y: ly - 36 });
            });

            // 8. Y-Sorted Scenic World Props aligned cleanly to terraces
            this.worldProps = [
                { type: 'bench', x: cx - 96, y: cy - 104, w: 48, h: 28 },
                { type: 'bench', x: cx + 96, y: cy - 104, w: 48, h: 28 },
                { type: 'bench', x: cx - 96, y: cy + 104, w: 48, h: 28 },
                { type: 'bench', x: cx + 96, y: cy + 104, w: 48, h: 28 },
                { type: 'bench', x: 752, y: 388, w: 48, h: 28 },
                { type: 'noticeBoard', x: 1424, y: 368, w: 70, h: 70, label: 'Papan Misi' },
                { type: 'crystalPillar', x: 1376, y: 1024, w: 40, h: 64 },
                { type: 'crystalPillar', x: 1472, y: 1024, w: 40, h: 64 }
            ];

            // 9. Solid AABB Colliders (Pond water left & right of bridge, Fountain, 4 Buildings, Props)
            this.colliders = [
                // Kolam kiri & kanan jembatan (Jembatan x:512..608 tetap bisa dilewati!)
                { x: pond.x - 4, y: pond.y - 4, w: (bridge.x - pond.x) + 2, h: pond.h + 8 },
                { x: bridge.x + bridge.w + 2, y: pond.y - 4, w: (pond.x + pond.w - (bridge.x + bridge.w)) + 2, h: pond.h + 8 },
                // Air Mancur Tengah
                { x: cx - 44, y: cy - 26, w: 88, h: 54 },
                // Papan Misi & 2 Pilar Kristal
                { x: 1396, y: 354, w: 56, h: 28 },
                { x: 1360, y: 1024, w: 32, h: 26 },
                { x: 1456, y: 1024, w: 32, h: 26 }
            ];
            this.districts.forEach(d => {
                // Badan bangunan padat, tapi bagian depan/tangga pintu tetap terbuka untuk interaksi E
                this.colliders.push({ x: d.x - 56, y: d.y - 46, w: 112, h: 72 });
            });

            this.mapCanvas = canvas;
        },

        isPositionBlocked(px, py) {
            const halfW = 13;
            const halfH = 9;
            const footY = py + 8;
            const left = px - halfW;
            const right = px + halfW;
            const top = footY - halfH;
            const bottom = footY + halfH;
            for (let i = 0; i < this.colliders.length; i++) {
                const c = this.colliders[i];
                if (right > c.x && left < c.x + c.w && bottom > c.y && top < c.y + c.h) {
                    return true;
                }
            }
            return false;
        },

        movePlayerWithCollision(dx, dy) {
            const clampedX = Math.max(64, Math.min(this.worldWidth - 64, this.player.x + dx));
            const clampedY = Math.max(80, Math.min(this.worldHeight - 80, this.player.y + dy));
            const prevX = this.player.x;
            const prevY = this.player.y;

            if (!this.isPositionBlocked(clampedX, this.player.y)) {
                this.player.x = clampedX;
            }
            if (!this.isPositionBlocked(this.player.x, clampedY)) {
                this.player.y = clampedY;
            }
            return {
                movedX: this.player.x - prevX,
                movedY: this.player.y - prevY
            };
        },

        drawMinimap(ctx, viewW, viewH, npcs, tick) {
            // Desktop (>= 760px): tetap 190x133 di kanan bawah; HP (< 760px): ringkas di kanan atas agar bebas dari D-Pad & Tombol Aksi
            const isMobileView = viewW < 760;
            const mmW = isMobileView ? 126 : 190;
            const mmH = Math.round(mmW * (this.worldHeight / this.worldWidth)); // 133 desktop / 88 mobile
            const mmX = viewW - mmW - (isMobileView ? 10 : 14);
            const mmY = isMobileView ? 26 : (viewH - mmH - 14);
            this.minimapRect = { x: mmX, y: mmY, w: mmW, h: mmH };

            const sx = mmW / this.worldWidth;
            const sy = mmH / this.worldHeight;
            const rx = v => mmX + Math.round(v * sx);
            const ry = v => mmY + Math.round(v * sy);
            const rw = v => Math.max(2, Math.round(v * sx));
            const rh = v => Math.max(2, Math.round(v * sy));

            ctx.save();
            // Frame backdrop
            ctx.fillStyle = 'rgba(10, 14, 26, 0.88)';
            ctx.fillRect(mmX - 3, mmY - 18, mmW + 6, mmH + 21);
            ctx.strokeStyle = 'rgba(79, 195, 247, 0.72)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(mmX - 3, mmY - 18, mmW + 6, mmH + 21);

            // Header label
            ctx.font = 'bold 10px Consolas, "Courier New", monospace';
            ctx.fillStyle = '#8ce9ff';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(Numeria.t('ow.minimapTitle'), mmX + 2, mmY - 9);

            // Base grass fill + forest border tint
            ctx.fillStyle = '#244a2c';
            ctx.fillRect(mmX, mmY, mmW, mmH);
            ctx.fillStyle = '#33693d';
            ctx.fillRect(mmX + 5, mmY + 5, mmW - 10, mmH - 10);

            // All Roads (Main avenues + all 4 scenic branch walkways — 100% synced!)
            ctx.fillStyle = '#9c9482';
            this.roadRects.forEach(r => {
                ctx.fillRect(rx(r.x), ry(r.y), rw(r.w), rh(r.h));
            });

            // Central Plaza + Fountain dot
            ctx.fillStyle = '#9aa5b4';
            ctx.fillRect(rx(864), ry(576), rw(288), rh(288));
            ctx.fillStyle = '#38d2f0';
            ctx.fillRect(rx(980), ry(692), rw(56), rh(56));

            // NW Pond + Wooden Bridge
            const p = this.pondRect;
            ctx.fillStyle = '#249ec2';
            ctx.fillRect(rx(p.x), ry(p.y), rw(p.w), rh(p.h));
            const br = this.bridgeRect;
            ctx.fillStyle = '#b37a4c';
            ctx.fillRect(rx(br.x), ry(br.y), rw(br.w), rh(br.h));

            // NE Study Terrace + Notice Board marker
            const st = this.studyTerrace;
            ctx.fillStyle = '#8d99ad';
            ctx.fillRect(rx(st.x), ry(st.y), rw(st.w), rh(st.h));
            ctx.fillStyle = '#ffd152';
            ctx.fillRect(rx(1400), ry(350), 5, 4);

            // SW Flower Garden (colorful meadow dots)
            const fg = this.flowerGarden;
            ctx.fillStyle = '#3b7d47';
            ctx.fillRect(rx(fg.x), ry(fg.y), rw(fg.w), rh(fg.h));
            ctx.strokeStyle = '#8a5b38';
            ctx.lineWidth = 1;
            ctx.strokeRect(rx(fg.x), ry(fg.y), rw(fg.w), rh(fg.h));
            ['#ff7eb6', '#ffd152', '#4fc3f7', '#ff5964'].forEach((col, i) => {
                ctx.fillStyle = col;
                ctx.fillRect(rx(fg.x + 48 + i * 62), ry(fg.y + 45 + (i % 2) * 55), 3, 3);
            });

            // SE Crystal Terrace + Crystal Pillar dots
            const ct = this.crystalTerrace;
            ctx.fillStyle = '#6c638c';
            ctx.fillRect(rx(ct.x), ry(ct.y), rw(ct.w), rh(ct.h));
            ctx.fillStyle = '#d1a3ff';
            ctx.fillRect(rx(1366), ry(1010), 4, 4);
            ctx.fillRect(rx(1462), ry(1010), 4, 4);

            // 4 Districts with crisp letter badges
            const distTags = { stage_gate: 'U', market: 'T', library: 'P', altar: 'A' };
            this.districts.forEach(d => {
                const dx = rx(d.x);
                const dy = ry(d.y);
                ctx.fillStyle = d.color;
                ctx.fillRect(dx - 5, dy - 5, 10, 10);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1;
                ctx.strokeRect(dx - 5, dy - 5, 10, 10);
                ctx.font = 'bold 8px Consolas, "Courier New", monospace';
                ctx.fillStyle = '#090c14';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(distTags[d.id] || '•', dx, dy + 0.5);
            });

            // 4 Town NPCs
            npcs.forEach(npc => {
                const nx = rx(npc.x);
                const ny = ry(npc.y);
                ctx.fillStyle = npc.char.color || '#ffd152';
                ctx.beginPath();
                ctx.arc(nx, ny, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#14111f';
                ctx.lineWidth = 0.8;
                ctx.stroke();
            });

            // Camera viewport rectangle
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
            ctx.lineWidth = 1;
            ctx.strokeRect(rx(this.camera.x), ry(this.camera.y), rw(viewW), rh(viewH));

            // Pulsing Player dot
            const plX = rx(this.player.x);
            const plY = ry(this.player.y);
            ctx.fillStyle = (tick % 2 === 0) ? '#ffffff' : '#00e5ff';
            ctx.beginPath();
            ctx.arc(plX, plY, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#090c14';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.restore();
        }
    };
})();
