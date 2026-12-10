# PACE Mobile

Aplikasi belajar bahasa Inggris dengan React Native dan Expo SDK 58. Kode dipisahkan menjadi components, screens, navigation, context, hooks, utils, theme, dan services.

[Dokumentasi PDF aplikasi](../docs/Dokumentasi_PWAM_PACE.pdf) memuat kerangka aplikasi, navigasi, sembilan layar, login, API PACE, dan hasil pengujian lokal.

## Status deliverable

| Bagian | Status |
| --- | --- |
| Source aplikasi | Folder mobile/ |
| Layar dan navigasi | Login, daftar, beranda, katalog, materi, latihan, hasil, progres, profil; stack dan empat tab |
| Login dan form | Username, password, dan nama divalidasi sesuai kontrak backend PACE |
| API PACE | Register, login, katalog, materi, asesmen, submit, progres, rekomendasi |
| API mitra | Katalog dan cerita destinasi GHOSTING serta katalog makanan BatasKu terhubung |
| Domain API publik | `https://placeholder.stei.site/api` melalui Cloudflare Tunnel |
| APK | Profil EAS `preview` menghasilkan APK release dengan URL publik; tautan APK ditambahkan setelah build |

Kode aplikasi menggunakan JavaScript dengan JSDoc dan pemeriksaan tipe ketat melalui TypeScript. Definisi data dan route berada di src/types.d.ts.

## Yang perlu disiapkan

- Node.js 22.18 atau lebih baru dan npm.
- Android Studio, SDK Android, dan emulator.
- Expo Go yang cocok dengan SDK 58. Expo CLI dapat memasangnya ke emulator.
- Backend PACE yang berjalan dengan data demo.
- Untuk pengumpulan: repository GitHub, URL API HTTPS aktif, akun Expo untuk EAS Build, dan akses minimal dua kelompok mitra.

Aplikasi dan build APK dijalankan dari laptop atau EAS, bukan dari STB.

## Menjalankan di emulator Android

Terminal pertama, dari folder utama repository:

```powershell
cd backend
..\.venv\Scripts\python.exe -m app.seed
..\.venv\Scripts\python.exe -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000
```

Terminal kedua, dari folder utama repository:

```powershell
cd mobile
npm ci
```

Jika .env belum ada, salin .env.example. Konfigurasi emulator:

```dotenv
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api
```

Alamat 10.0.2.2 menunjuk ke localhost laptop dari emulator Android. Jalankan emulator Pixel_6 dari Android Studio Device Manager, lalu:

```powershell
npm run android
```

Gunakan Ctrl+C untuk menghentikan Metro. Setelah mengubah .env, restart dengan `npm run android -- --clear`.

Jika Android SDK tidak ditemukan, set lokasi SDK untuk terminal yang dipakai:

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:Path"
```

Jika npm menampilkan UNABLE_TO_VERIFY_LEAF_SIGNATURE di Windows, gunakan penyimpanan sertifikat sistem:

```powershell
$env:NODE_OPTIONS = "--use-system-ca"
npm ci
```

## Akun demo lokal

Akun pada database demo lokal:

- Username: siswa_demo
- Password: BelajarPace2026!

Ini akun data contoh untuk localhost. Pada STB, buat akun uji melalui tombol Daftar atau POST /api/auth/register, kemudian bagikan kredensial uji sesuai kebutuhan penilaian. Database lokal dan STB terpisah.

Sesi disimpan di Context selama aplikasi terbuka. Setelah aplikasi ditutup atau token kedaluwarsa, pengguna perlu masuk kembali. Progres tetap tersimpan pada server.

## Alur aplikasi

1. Masuk atau daftar akun.
2. Beranda membaca rekomendasi dan ringkasan penguasaan dari API.
3. Tab Belajar menampilkan katalog dan pencarian judul lokal.
4. Materi menampilkan bacaan dari server. Latihan berprasyarat dikunci sampai prasyarat dikuasai.
5. Latihan menampilkan seluruh soal sesi, satu per satu. Pengguna dapat memeriksa jawaban sebelum submit.
6. Hasil menampilkan nilai dan penjelasan yang baru diterima setelah submit.
7. Tab Progres mengambil status terbaru dari server; tab Profil menyediakan logout.

Katalog, materi, dan soal dimuat dari API. Kunci jawaban disimpan di server. Materi seed ditandai belum ditinjau pengelola.

## ApiService.js

Semua URL dan request HTTP berada di `src/services/ApiService.js`. Fungsi `getGhostingDestinations` membaca katalog destinasi nyata dan `getGhostingDestination` mengambil detail destinasi yang dipilih. Fungsi `createAssessment` memulai kuis di PACE.

Respons error PACE dibaca dari detail. Respons yang bukan JSON, seperti halaman HTML dari Nginx atau Cloudflare, dibaca dari status HTTP sehingga pengguna melihat pesan yang jelas untuk 401, 403, 404, 429, dan 5xx. Jika API PACE menolak token dengan 401, aplikasi keluar otomatis dan kembali ke layar Login dengan pesan sesi berakhir. Request memiliki timeout 12 detik.

Data terakhir yang berhasil dimuat dari GHOSTING dan BatasKu disimpan di perangkat dengan AsyncStorage (`src/services/partnerCache.js`). Jika API mitra tidak dapat dihubungi, layar Destinasi, detail destinasi, Katalog BatasKu, dan Food Vocabulary Challenge memakai data tersimpan tersebut. Destinasi dan Katalog BatasKu menampilkan pemberitahuan "Data mungkin tidak terbaru" beserta waktu penyimpanan dan tombol Coba lagi. Data Beranda dan Progres yang sudah tampil juga tidak dihapus saat pembaruan gagal. GET dan submit yang idempotent dapat diulang sekali setelah gangguan jaringan atau HTTP 502/503/504; peringatan retry memakai field terstruktur. Register, login, dan pembuatan sesi tidak diulang otomatis.

## Memakai URL Cloudflare

Atur EXPO_PUBLIC_API_URL di .env ke URL HTTPS server dengan path /api. Pastikan endpoint /api/health dapat diakses, lalu restart Metro.

## API dua kelompok mitra

Di Beranda, pilih **Lihat Destinasi**. PACE memuat katalog dari `GET /api/ghosting/destinations?dataset=real`. Cari berdasarkan nama tempat atau kota. Saat destinasi dipilih, PACE mengambil ringkasan, cerita, dan sumber dari `GET /api/ghosting/destinations/{id}`. Aplikasi menyediakan tautan jika `source` berisi URL web. [Swagger GHOSTING](https://stw.stei.site/api/docs/)

Halaman destinasi menampilkan pilihan kuis tematik berdasarkan `categories` dari GHOSTING. **Kuis Kosakata Wisata Umum** tersedia di semua destinasi. PACE menilai jawaban dan menyimpan progres per konsep. Aplikasi memanggil endpoint publik GHOSTING tanpa kredensial. JWT akun PACE hanya dikirim ke API PACE.

Untuk memakai kuis di aplikasi GHOSTING, backend mereka dapat memanggil API mitra PACE dengan `X-API-Key` yang diberikan PACE dan `learner_ref` berupa ID samaran. PACE mengembalikan soal, skor, dan pembahasan. [Pilihan kuis dan pemetaan tag](../docs/API.md#akses-kelompok-lain)

Di **Belajar → Food Vocabulary**, pengguna dapat membuka tab **Katalog BatasKu** untuk mengambil semua halaman dari `GET https://apaaja.stei.fun/api/foods` tanpa kredensial, atau menekan tombol **Start Challenge** untuk memulai **Food Vocabulary Challenge** yang memanfaatkan data nutrisi langsung dari BatasKu. Materi dan asesmen resmi PACE tetap tersedia meski API mitra sedang bermasalah.

### Food Vocabulary Challenge (Transformasi Data BatasKu)

1. **Alur integrasi**:
   - Pengguna memilih **Start Challenge** di [FoodVocabularyLesson.js](src/components/FoodVocabularyLesson.js), lalu diarahkan ke [FoodChallengeScreen.js](src/screens/FoodChallengeScreen.js).
   - Aplikasi memanggil `getBatasKuFoods()` di [ApiService.js](src/services/ApiService.js) untuk mengambil katalog makanan nyata (`name`, `portion_label`, `sugar`, `salt`, `fat`, `caffeine`, `alcohol`, `is_verified`) beserta paginasi (`page`, `totalPages`).
   - Generator deterministik berbasis template di [foodChallenge.js](src/utils/foodChallenge.js) mengubah data API menjadi hingga 5 soal pilihan ganda berbahasa Inggris yang melatih kosakata nutrisi dan pemahaman label (*amount in serving*, *more/least comparison*, *serving size*, dan *label statement*) dengan urutan soal dan 4 opsi unik yang diacak.
   - Setiap jawaban langsung menampilkan umpan balik (*Correct!* / *Not quite right.*) beserta penjelasan bahasa Inggris, lalu menampilkan skor akhir, ringkasan jawaban, tombol **Try Again**, serta tautan ke asesmen resmi `food-vocabulary` agar progres belajar tetap dapat dicatat ke sistem progres PACE (`/api/assessments` dan `/api/progress`).
2. **Ketergantungan API & Konsistensi Satuan**:
   - Bergantung pada endpoint publik `GET https://apaaja.stei.fun/api/foods?perPage=100&sort=name,id&page={n}` tanpa mengubah kontrak API BatasKu maupun menambah backend baru.
   - Nilai `sugar`, `salt`, `fat`, dan `alcohol` diproses dalam gram (`g`), sedangkan `caffeine` dalam miligram (`mg`), lalu dinormalisasi ke gram (`toGrams`) sebelum perbandingan antar-nutrisi atau antar-makanan dilakukan.
3. **Strategi Penanganan Error**:
   - Timeout request 12 detik (`AbortController`), retry otomatis sekali untuk gangguan jaringan sementara / HTTP `502`/`503`/`504`, serta validasi skema JSON di `ApiService.js`.
   - Nilai nutrisi yang hilang (`null`, `undefined`, `NaN`, atau negatif) dipertahankan sebagai `null` dan **tidak pernah** dianggap `0`; soal tidak akan memakai field yang hilang tersebut.
   - Saat API BatasKu gagal dihubungi atau data tidak cukup/kosong, aplikasi menampilkan pesan ramah dan tombol **Coba lagi** tanpa crash dan tanpa mengganti respons dengan data dummy/mock.

## Pemeriksaan

```powershell
npm run typecheck
npm test
npm run export:android
```

Tes Jest memeriksa validasi form, tombol, layar latihan, Food Vocabulary Challenge, normalisasi data BatasKu, serta penanganan galat ApiService (timeout, 429 dan 502 berupa HTML, API mitra mati, dan logout otomatis saat 401) dengan `fetch` tiruan. Ekspor Android memeriksa bundling; hasil ini bukan APK.

Pengujian emulator mencakup login, katalog, materi, latihan, hasil, progres, prasyarat, pencarian, dan logout menggunakan backend lokal. Hasil pengujian terhadap domain publik dan APK release dicatat di laporan testing.

Smoke test ApiService.js memakai HTTP nyata. Buat database PostgreSQL `pace_mobile_test`, lalu jalankan backend uji dengan koneksi database tersebut dari folder backend:

```powershell
$env:DATABASE_URL = "postgresql://pace:<password>@127.0.0.1:5432/pace_mobile_test"
..\.venv\Scripts\python.exe -m app.seed
..\.venv\Scripts\python.exe -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8011
```

Terminal lain, dari mobile:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://127.0.0.1:8011/api"
npm run test:api
Remove-Item Env:EXPO_PUBLIC_API_URL
```

Smoke test menolak host nonlokal dan membuat akun uji baru. Cakupannya meliputi login, katalog, materi, prasyarat, asesmen, submit bersamaan, nilai, progres, dan respons 401.

## Build APK

Atur EXPO_PUBLIC_API_URL untuk profil preview di EAS ke URL HTTPS server. Dari folder mobile:

```powershell
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build -p android --profile preview
```

Package aplikasi: id.ac.itb.s18224122.pace. Ikon, splash, version, dan versionCode dikonfigurasi di app.json. Verifikasi ikon dan splash pada APK; Expo Go memakai tampilan client-nya sendiri.

Arsip source mengecualikan node_modules, .expo, .env lokal, dan hasil build sementara.

## Rujukan

Mobile Development.pdf halaman 15–17, 71–73, 82–83, 87–92, 112–117, dan 121–127. Pola KatalogKu disesuaikan dengan kontrak PACE; backend tetap FastAPI.

Dokumentasi resmi: [template Expo](https://docs.expo.dev/more/create-expo/) dan [React Navigation](https://reactnavigation.org/docs/getting-started/).
