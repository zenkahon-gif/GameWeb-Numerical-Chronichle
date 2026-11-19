"""
Game Tebak Angka - Upgrade ke Numeria Chronicles (Patch 0.9 Beta)
Dibuat dengan HTML5, CSS3, dan JavaScript modular.
Dapat dijalankan langsung di browser tanpa membebani laptop!
"""

import subprocess
import sys
import os

def main():
    print("=" * 60)
    print("  SELAMAT DATANG DI NUMERIA CHRONICLES (PATCH 0.9 BETA)")
    print("  Tebak Angka RPG: Mini Open-World & Karakter Anime")
    print("=" * 60)
    print("1. Jalankan Game Lengkap di Browser (Lobby, Open-World, 5 Karakter, Altar Gacha)")
    print("2. Main Mode Terminal / Konsol Sederhana (Tebak Angka Klasik 1-100)")
    print("=" * 60)

    pilihan = input("Pilih mode (1/2, default 1): ").strip()
    if pilihan == "2":
        import random
        angka_rahasia = random.randint(1, 100)
        print("\n[Mode Terminal] Aku memikirkan angka antara 1 sampai 100.")
        kesempatan = 7
        while kesempatan > 0:
            try:
                tebakan = int(input(f"Sisa tebakan ({kesempatan}): Masukkan angka: "))
                if tebakan == angka_rahasia:
                    print("🎉 Selamat! Tebakanmu BENAR!")
                    break
                elif tebakan < angka_rahasia:
                    print("⬆️ Terlalu KECIL!")
                else:
                    print("⬇️ Terlalu BESAR!")
                kesempatan -= 1
            except ValueError:
                print("Masukkan angka yang valid!")
        if kesempatan == 0:
            print(f"💀 Kesempatan habis! Angka rahasia adalah: {angka_rahasia}")
    else:
        import main
        main.run()

if __name__ == "__main__":
    main()
