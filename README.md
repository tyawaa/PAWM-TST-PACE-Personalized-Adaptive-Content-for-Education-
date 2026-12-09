# PACE

Backend pembelajaran bahasa Inggris untuk siswa SD. PACE menyediakan materi, asesmen, progres per konsep, dan rekomendasi belajar.

Tyara Penelope Lumban Gaol (18224122) dan Daniel Wicaksana Godjali (18224114).

Aplikasi React Native (Expo) tersedia di folder [mobile](mobile/README.md). README aplikasi memuat cara menjalankan emulator Android, akun demo lokal, pengujian, dan persiapan integrasi API dua kelompok.

## Status layanan

Backend menyediakan API lokal melalui Uvicorn dan konfigurasi deployment melalui Docker Compose.

Katalog publik tersedia di [API PACE](https://placeholder.stei.site/api/concepts). Akun uji dibuat pada database server deployment.

PACE menyediakan empat kuis wisata untuk GHOSTING dan satu kuis `food-vocabulary` untuk BatasKu. Lihat [pilihan kuis dan contoh request mitra](docs/API.md#akses-kelompok-lain).

Di sisi aplikasi mobile, data katalog makanan nyata dari API publik BatasKu (`GET https://apaaja.stei.fun/api/foods`) juga ditransformasikan secara langsung menjadi fitur **Food Vocabulary Challenge** melalui tombol **Start Challenge** pada pelajaran `Food Vocabulary` (menghasilkan hingga 5 soal pilihan ganda bahasa Inggris berbasis template deterministik dengan normalisasi satuan `g`/`mg`, umpan balik instan, dan penanganan error/data kosong tanpa data mock). Detail alur integrasi, ketergantungan API, dan penanganan error tersedia di [README aplikasi mobile](mobile/README.md#api-dua-kelompok-mitra).

## Arsitektur

```text
Klien -> Cloudflare Tunnel -> Nginx -> FastAPI -> PostgreSQL
```

FastAPI menjalankan logika asesmen dan rekomendasi. Nginx membatasi request. PostgreSQL 18 menyimpan akun, katalog, sesi asesmen, dan progres pada volume Docker `pace-postgres`. Database, core, gateway, dan tunnel berjalan sebagai kontainer terpisah dengan batas CPU/memori.

## Menjalankan lokal

Gunakan Python 3.12 atau 3.13. Dari folder utama repository (tempat README ini berada), jalankan di PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Jika `.env` belum ada, salin contoh konfigurasi dan buat secret:

```powershell
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```

Buka `.env` dan ganti `JWT_SECRET` dengan hasil perintah tadi. Buat secret acak lain untuk `POSTGRES_PASSWORD`, lalu gunakan password yang sama pada `DATABASE_URL`. Gunakan hasil `token_urlsafe` agar password aman dipakai langsung di URL.

Backend memerlukan PostgreSQL yang sudah berjalan. Untuk menjalankan database melalui Docker dan backend melalui Python lokal:

```powershell
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --wait database
```

Override lokal hanya membuka PostgreSQL pada `127.0.0.1:5432`. Jika memakai PostgreSQL yang sudah terpasang, buat database `pace` dan sesuaikan host, port, user, dan password di `DATABASE_URL`.

```powershell
cd backend
..\.venv\Scripts\python.exe -m app.seed
..\.venv\Scripts\python.exe -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000
```

Buka `http://127.0.0.1:8000/api/docs`. Buat akun melalui `POST /api/auth/register`, salin `access_token` dari respons, lalu masukkan ke **Authorize > HTTPBearer**. Hentikan server dengan `Ctrl+C`.

Koneksi database mengikuti `DATABASE_URL`, yang wajib diisi. Tabel dibuat otomatis saat backend atau seed dijalankan. Seed menyediakan 8 konsep dan 75 soal, termasuk 45 soal untuk empat kuis wisata dan 15 soal untuk `food-vocabulary`. Jalankan ulang seed untuk menambahkan kuis baru ke database yang sudah ada. Materi merupakan data contoh dan ditandai `reviewed: false`.

Di Linux/macOS, gunakan `.venv/bin/python` dari folder utama repository, atau `../.venv/bin/python` dari folder `backend`. Perintah menyalin konfigurasi: `cp .env.example .env`.

## Endpoint

Base path: `/api`. Swagger tersedia di `/api/docs`, OpenAPI di `/api/openapi.json`. Membuka `/api` akan mengarah ke Swagger; tautan lama `/openapi.json` tetap mengarah ke kontrak OpenAPI.

| Metode | Path setelah `/api` | Akses |
| --- | --- | --- |
| GET | `/health` | Publik |
| POST | `/auth/register` | Publik |
| POST | `/auth/login` | Publik |
| GET | `/me` | JWT |
| GET | `/topics` | Publik |
| GET | `/concepts?topic=daily-routines` | Publik |
| GET | `/concepts/{concept_id}/materials` | Publik |
| POST | `/assessments` | JWT |
| GET | `/assessments/{id}` | JWT |
| POST | `/assessments/{id}/submit` | JWT |
| GET | `/progress` | JWT |
| GET | `/recommendations` | JWT |
| GET | `/partner/concepts` | API key |
| POST | `/partner/learners/{ref}/assessments` | API key |
| GET | `/partner/learners/{ref}/assessments/{id}` | API key |
| POST | `/partner/learners/{ref}/assessments/{id}/submit` | API key |
| GET | `/partner/learners/{ref}/progress` | API key |
| GET | `/partner/learners/{ref}/recommendations` | API key |

Contoh register:

```http
POST /api/auth/register
Content-Type: application/json

{"username":"siswa_uji","name":"Siswa Uji","password":"contoh-uji-123"}
```

Respons register berisi JWT yang juga bisa diperoleh lewat `POST /api/auth/login` dengan username dan password yang sama. Contoh membuat asesmen setelah login:

```http
POST /api/assessments
Authorization: Bearer <access_token>
Content-Type: application/json

{"concept_id":"daily-vocabulary"}
```

Format jawaban, respons, dan daftar error ada di [panduan API](docs/API.md).

## Aturan penilaian

- Satu asesmen memuat minimal 5 soal. Nilai dihitung dari persentase jawaban benar.
- Nilai minimal 80 menghasilkan `mastered`; di bawahnya `needs_practice`.
- Konsep berprasyarat baru terbuka setelah prasyarat dikuasai. `daily-reading` memerlukan `daily-vocabulary`.
- Rekomendasi mendahulukan konsep yang perlu latihan, lalu konsep yang belum dinilai.
- Sesi memakai salinan soal dan aturan saat dibuat. Pengiriman ulang jawaban yang sama menghasilkan hasil yang sama; jawaban sesi selesai tidak bisa diganti.
- Progres mengikuti sesi yang dibuat lebih baru. Pengiriman sesi lama tidak menimpanya.

## Akses kelompok lain

Buat key acak dari folder utama repository:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```

Isi `PARTNER_API_KEYS` di `.env` dengan objek JSON. Gunakan key berbeda untuk setiap kelompok, minimal 32 karakter. Ganti placeholder berikut dengan hasil perintah tadi:

```dotenv
PARTNER_API_KEYS='{"kelompok-a":"<key-acak-kelompok-a>","kelompok-b":"<key-acak-kelompok-b>"}'
```

Restart server setelah perubahan `.env`. Untuk Docker, jalankan `docker compose up -d --force-recreate core-service`. Bagikan URL API dan key secara privat. Backend mitra memakai header berikut:

```http
GET /api/partner/concepts
X-API-Key: <key-kelompok>
```

Key disimpan di backend mitra. Data siswa tiap kelompok dipisahkan berdasarkan API key dan `learner_ref`. Cara rotasi key dan penggunaan asesmen mitra ada di [panduan API](docs/API.md).

Buat akun uji `siswa_demo` melalui `POST /api/auth/register` di Swagger, seperti akun lainnya. Tentukan password saat register dan bagikan secara privat.

Akun uji pada server publik: _isi username dan password sebelum pengumpulan._

## Integrasi dengan kelompok lain

PACE terintegrasi dua arah dengan GHOSTING dan BatasKu. Aplikasi PACE memakai data publik kedua kelompok, dan kedua kelompok memakai API mitra PACE untuk menyajikan kuis.

| Arah | Kelompok | Endpoint | Autentikasi | Dipakai untuk |
| --- | --- | --- | --- | --- |
| Mitra → PACE | GHOSTING | `GET https://stw.stei.site/api/ghosting/destinations?dataset=real`, `GET .../destinations/{id}` | Tanpa kredensial | Katalog destinasi dan pemilihan kuis tematik dari `categories` |
| Mitra → PACE | BatasKu | `GET https://apaaja.stei.fun/api/foods?perPage=100&page={n}` | Tanpa kredensial | Katalog makanan dan Food Vocabulary Challenge |
| PACE → mitra | GHOSTING | `/api/partner/...` di `https://placeholder.stei.site` | `X-API-Key` per kelompok | Empat kuis kosakata wisata |
| PACE → mitra | BatasKu | `/api/partner/...` di `https://placeholder.stei.site` | `X-API-Key` per kelompok | Kuis `food-vocabulary` |

Kesepakatan kontrak yang dipakai kedua pihak:

- Respons JSON; katalog memakai paginasi `page`, `perPage`, dan `totalPages`.
- PACE memberi satu API key unik per kelompok melalui kanal privat; key dapat dicabut atau dirotasi tanpa memengaruhi kelompok lain.
- Mitra mengirim `learner_ref` berupa ID samaran, bukan data pribadi siswa.
- Gateway PACE membatasi 10 request/detik (burst 20) dan membalas 429 bila terlampaui.
- Kontrak PACE terdokumentasi di [panduan API](docs/API.md) dan `https://placeholder.stei.site/api/openapi.json`.

Integrasi dipanggil langsung dari aplikasi melalui `mobile/src/services/ApiService.js`, tanpa layanan perantara terpisah. Endpoint katalog GHOSTING dan BatasKu bersifat publik, sehingga tidak ada rahasia yang perlu disembunyikan di server perantara, dan layanan perantara hanya menambah satu titik kegagalan. Layanan integrasi tidak dijalankan di STB.

Penanganan gangguan: timeout 12 detik, retry sekali untuk kegagalan jaringan dan HTTP 502/503/504, validasi skema respons mitra sebelum dipakai, serta pesan galat dan tombol coba lagi. Materi dan latihan PACE tetap berjalan saat API mitra tidak tersedia.

Bukti pemanggilan:

- _Isi sebelum pengumpulan: screenshot aplikasi PACE yang menampilkan data GHOSTING dan BatasKu._
- _Isi sebelum pengumpulan: screenshot atau log pemanggilan `/api/partner/...` dari GHOSTING dan BatasKu._

## Docker dan pengumpulan

Siapkan `.env`, lalu jalankan dari folder utama repository:

```sh
docker compose up -d --build
docker compose exec core-service python -m app.seed
```

API lokal Docker tersedia di `http://127.0.0.1:8080/api/docs`. Ikuti [panduan deployment](docs/DEPLOYMENT.md) untuk STB, Cloudflare Tunnel, akun uji, dan backup.

Pengumpulan Tugas 2 mencakup URL API publik, URL repositori, dan `README.pdf`. URL serta dokumentasi API didaftarkan di API Registry kelas.

## Pengujian

Dari folder utama repository di PowerShell:

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.txt
$env:TEST_DATABASE_URL = "postgresql://pace:<password>@127.0.0.1:5432/pace_test"
cd backend
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
..\.venv\Scripts\python.exe -m ruff check .
..\.venv\Scripts\python.exe -m ruff format --check .
```

Buat database PostgreSQL `pace_test` terlebih dahulu. Tes memerlukan `TEST_DATABASE_URL`, memakai schema acak terpisah yang dihapus setelah selesai, dan tidak memakai tabel aplikasi. Tes memeriksa login, penilaian, prasyarat, submit berulang/bersamaan, kepemilikan sesi, pemisahan mitra, dan persistensi progres.

## Latihan AI

Setelah mengirim asesmen, siswa dapat memilih **Jelaskan jawaban saya** untuk membahas pilihannya atau **Buat soal serupa dengan AI** untuk berlatih lagi. Soal tambahan dapat dijawab langsung di layar hasil dan tidak memengaruhi progres.

Buat kunci proyek di [Google AI Studio](https://aistudio.google.com/apikey), lalu isi `GEMINI_API_KEY` di `.env` pada root proyek. Model bawaan adalah `gemini-3.1-flash-lite` dan dapat diganti melalui `GEMINI_MODEL`. Untuk instalasi Docker Compose, jalankan `docker compose up -d --build core-service gateway` dan `docker compose restart gateway` agar konfigurasi batas waktu Nginx ikut dimuat. Pembahasan bawaan tetap tersedia tanpa kunci.
