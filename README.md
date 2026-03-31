# 📈 LabilTrade Scalping Analyzer

Sebuah Web Application modern berkinerja tinggi yang dirancang khusus untuk **Analisis Scalping Emas (XAUUSD)** secara real-time pada multi-timeframe (M1, M5, M15). 

Aplikasi ini menggabungkan eksekusi pergerakan harga tanpa jeda (Real-time WebSockets), visualisasi bagan candlestick interaktif, serta backend processing bertenaga Python yang dipersiapkan untuk perhitungan algoritma trading level lanjut (Technical Analysis dengan *TA-Lib* dan *Pandas*).

---

## ✨ Fitur Utama
1. ⚡ **Data Real-time**: Menggunakan WebSocket dari FastAPI untuk menembakkan sinyal harga tanpa delay/refresh.
2. 📊 **Interactive Charting**: Visualisasi candlestick premium, ringan, & akurat menggunakan `Lightweight Charts` dari TradingView.
3. 👁️ **Premium Dark Trader UI**: Dirancang dengan Vanilla CSS, memprioritaskan estetik antarmuka trader profesional (Glow effects, warna pergerakan dinamis, indikator sinyal responsif).
4. 🧠 **Algorithmic Engine Ready**: Sudah di-setup dengan dependensi spesifik data-science (TA-Lib, Pandas) di sisi Server.
5. 🗄️ **Robust Architecture**: Menggunakan PostgreSQL untuk menyimpan riwayat market, serta Redis sebagai antarmuka streaming *pub/sub*.
6. 🐳 **Dockerized**: Sepenuhnya di-*containerize* dengan lingkungan terisolasi agar mudah dijalankan (plug & play).

---

## 🛠️ Tech Stack yang Digunakan

### Frontend (User Interface)
*   **React.js (Vite)**: Untuk kecepatan kompilasi dan interaksi antarmuka yang reaktif.
*   **Vanilla CSS**: Styling performa tinggi tanpa utilitas eksternal yang gemuk, murni desain kustom.
*   **Lightweight Charts™**: Menyajikan candlestick dengan sangat cepat.
*   **Lucide React**: Konfigurasi ikon SVG yang minimalis & elegan.

### Backend (Logic & Processing)
*   **Python + FastAPI**: Mesin backend yang sanggup melayani banyak koneksi *Asynchronous* WebSocket bersamaan.
*   **Pandas & TA-Lib**: (Pre-installed) Disiapkan untuk merekayasa perhitungan deret waktu teknikal seperti *RSI*, *MACD*, pola *Bullish/Bearish Engulfing*, dll.
*   **Uvicorn**: Server ASGI yang beroperasi sebagai *lightning-fast backend*.

### Database & Infratruktur
*   **PostgreSQL**: (Database relasional) Menyimpan konfigurasi pengguna & logs trading / order-flow historis.
*   **Redis**: (In-memory datastore) Mentransfer data tick frekuensi tinggi secara mulus.
*   **Docker & Docker Compose**: Orkestrasi environment.

---

## 📁 Struktur Proyek (Directory Layout)

```text
labil-trading-analsiis/
├── backend/
│   ├── Dockerfile         # Konfigurasi container FastAPI & TA-Lib
│   ├── main.py            # Entry point backend, WebSocket server & simulasi market 
│   └── requirements.txt   # Dependensi pip
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx        # Komponen utama UI, Lightweight Charts, WS Client
│   │   ├── index.css      # Desain tema "Dark Mode Premium Trader"
│   │   └── main.jsx       # React initialization
│   ├── Dockerfile         # Konfigurasi container web/React
│   ├── package.json
│   └── vite.config.js     # Setup Vite dev-server agar membaca semua host IP (0.0.0.0)
│
├── docker-compose.yml     # Konfigurasi orkestrasi 4 servis (Frontend, Backend, Postgres, Redis)
└── README.md
```

---

## 🚀 Cara Menjalankan Aplikasi

Karena seluruh ekosistem sudah dibungkus menggunakan Docker, Anda hanya memerlukan **Docker** dan **Docker Compose** terpasang di dalam sistem.

### 1. Jalankan Seluruh Container (Build & Up)
Buka terminal pada direktori root proyek ini, kemudian jalankan:

```bash
docker-compose up --build -d
```
> ***Catatan***: Pada *build* pertama, proses di sisi backend mungkin memakan waktu sebentar karena sistem harus melakukan *compile* C++ library untuk `TA-Lib` langsung dari *source*.

### 2. Akses Aplikasi
- **Frontend (Web Chart / Dashboard UI)**: Buka browser Anda dan tuju alamat [http://localhost:3000](http://localhost:3000)
- **Backend (API Docs)**: Swagger UI bawaan FastAPI dapat diakses melalui [http://localhost:8000/docs](http://localhost:8000/docs)

### Menghentikan Aplikasi
Jika ingin mematikan semua *services*:
```bash
docker-compose down
```

---

## 🔮 Fase Pengembangan Berikutnya (*To-Do*)
Aplikasi yang ada sekarang adalah kerangka dasar reaktif (*Mock Live Engine*). Pengembang dapat melanjutkannya ke langkah:
1. Menghubungkan WebSocket pada `main.py` ke API broker asli (misal: Binance API, Oanda API, atau jembatan MetaTrader 4/5 ZeroMQ).
2. Memasukkan rumus pendeteksian pola kedalam memori pandas/TA-Lib dan meneruskan *flag pattern detected* (seperti `Support Breakout`) ke port sisi web.
3. Menyempurnakan penyimpanan candlestick di dalam PostgreSQL agar chart tidak mereset nilai histori tiap kali server direstart.
