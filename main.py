import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

def run():
    os.chdir(DIRECTORY)
    print("=" * 65)
    print("  ✨ NUMERIA CHRONICLES: RIDDLE OF NUMBERS (PATCH 0.9 BETA) ✨")
    print("  Anime 2D Math Adventure & Number Guessing RPG")
    print("=" * 65)
    print(f"  [+] Membuka server lokal di http://localhost:{PORT}")
    print("  [+] Membuka browser default secara otomatis...")
    print("  [+] Tekan Ctrl+C di terminal ini jika ingin menghentikan server.")
    print("=" * 65)

    webbrowser.open(f"http://localhost:{PORT}")

    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n  [!] Server dihentikan. Sampai jumpa lagi!")
            sys.exit(0)

if __name__ == "__main__":
    run()
