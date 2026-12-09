import json

from .config import Settings
from .database import connect, initialize

ConceptSeed = tuple[str, str, str, str, int, str | None, int]
MaterialSeed = tuple[str, str, str, str]
QuestionSeed = tuple[str, list[str], int, str]

FOOD_CONCEPT_ID: str = "food-vocabulary"
FOOD_CONTENT_VERSION: int = 2
MUSEUM_HISTORY_CONCEPT_ID: str = "museum-history-vocabulary"
CRAFTS_TRADITIONS_CONCEPT_ID: str = "crafts-traditions-vocabulary"
BEACH_RIVER_CONCEPT_ID: str = "beach-river-vocabulary"

CONCEPTS: list[ConceptSeed] = [
    ("greetings", "Greetings and introductions", "introductions", "vocabulary", 4, None, 1),
    ("daily-vocabulary", "Daily activities", "daily-routines", "vocabulary", 4, None, 2),
    (
        "daily-reading",
        "Reading a daily routine",
        "daily-routines",
        "reading",
        4,
        "daily-vocabulary",
        3,
    ),
    ("travel-vocabulary", "Travel vocabulary", "travel", "vocabulary", 4, None, 4),
    (FOOD_CONCEPT_ID, "Food vocabulary", "food", "vocabulary", 4, None, 5),
    (MUSEUM_HISTORY_CONCEPT_ID, "Museums and history", "travel", "vocabulary", 4, None, 6),
    (CRAFTS_TRADITIONS_CONCEPT_ID, "Crafts and traditions", "travel", "vocabulary", 4, None, 7),
    (BEACH_RIVER_CONCEPT_ID, "Beaches and rivers", "travel", "vocabulary", 4, None, 8),
]

MATERIALS: list[MaterialSeed] = [
    (
        "greetings-material",
        "greetings",
        "Berkenalan dalam bahasa Inggris",
        "Hello berarti halo. Good morning berarti selamat pagi. Untuk memperkenalkan diri, "
        "gunakan 'My name is ...'. Untuk menanyakan nama, gunakan 'What is your name?'. "
        "Nice to meet you berarti senang berkenalan denganmu.",
    ),
    (
        "daily-vocabulary-material",
        "daily-vocabulary",
        "Kosakata kegiatan sehari-hari",
        "Wake up: bangun tidur. Eat breakfast: sarapan. Go to school: pergi ke sekolah. "
        "Read a book: membaca buku. Sleep: tidur. Contoh: I eat breakfast in the morning.",
    ),
    (
        "daily-reading-material",
        "daily-reading",
        "Bacaan singkat: Rani's morning",
        "Rani wakes up at six. She eats breakfast at home. She goes to school at seven. "
        "She reads a book in class. After school, she plays with her friends.",
    ),
    (
        "travel-vocabulary-material",
        "travel-vocabulary",
        "Kosakata bahasa Inggris untuk berwisata",
        "Sebelum pergi: destination berarti tujuan wisata, itinerary berarti rencana perjalanan, "
        "dan station berarti stasiun.\n\n"
        "Di tempat wisata: ticket berarti tiket, entrance berarti pintu masuk, exit berarti "
        "pintu keluar, map berarti peta, dan guide berarti pemandu.\n\n"
        "Saat berkunjung: museum berarti museum, opening hours berarti jam buka, "
        "dan souvenir berarti oleh-oleh.\n\n"
        "Contoh: 'Our destination is the museum.' (Tujuan kami adalah museum.) "
        "'Where is the entrance?' (Di mana pintu masuknya?) "
        "'The guide shows us a map.' (Pemandu menunjukkan peta kepada kami.) "
        "'The museum opens at nine.' (Museum buka pukul sembilan.)",
    ),
    (
        "food-vocabulary-material",
        FOOD_CONCEPT_ID,
        "Bahasa Inggris untuk mencatat makanan di BatasKu",
        "Pilih makanan di tab Catat. Di food catalog (katalog makanan), cari fried rice "
        "(nasi goreng) atau sweet iced tea (es teh manis). One serving berarti satu porsi. "
        "Untuk nasi goreng, contohnya one plate (satu piring). Untuk es teh manis, "
        "contohnya one glass (satu gelas).\n\n"
        "Baca kandungan per serving (per porsi). Sugar berarti gula, salt berarti garam, "
        "fat berarti lemak, caffeine berarti kafein, dan alcohol berarti alkohol. "
        "Gula, garam, lemak, dan alkohol ditulis dalam g (gram). Kafein ditulis dalam mg "
        "(miligram). 'Sugar: 22 g per serving' berarti ada 22 gram gula dalam satu porsi. "
        "Kalau angka ditandai estimated, itu artinya perkiraan.\n\n"
        "Catat porsimu. 'I had one serving of fried rice.' artinya 'Saya makan satu "
        "porsi nasi goreng.' Kalau kamu minum dua gelas es teh manis dan satu porsinya "
        "satu gelas, catat two servings (dua porsi).\n\n"
        "Lihat ringkasan di Beranda. Daily limit berarti batas harian, consumed berarti "
        "jumlah yang sudah dikonsumsi, dan remaining berarti sisa dari batas harian. "
        "'How much is left today?' artinya 'Berapa yang tersisa hari ini?'",
    ),
    (
        "museum-history-vocabulary-material",
        MUSEUM_HISTORY_CONCEPT_ID,
        "Kosakata bahasa Inggris untuk museum dan sejarah",
        "Saat melihat pameran: exhibit berarti pajangan, collection berarti koleksi, dan "
        "artifact berarti benda buatan manusia dari masa lampau. Portrait adalah gambar atau "
        "foto seseorang. Label adalah keterangan singkat di dekat pajangan.\n\n"
        "Saat mengamati jejak sejarah: monument berarti monumen, inscription berarti tulisan "
        "yang dipahat pada permukaan, dan century berarti rentang seratus tahun atau abad. "
        "Preserve berarti menjaga sesuatu agar tetap ada dan terawat.\n\n"
        "Museum Sandi mengenalkan persandian. Secret message berarti pesan rahasia. "
        "Contoh: 'Read the label next to the artifact.' (Baca keterangan di samping benda "
        "bersejarah.) 'The museum preserves old photographs.' (Museum merawat foto-foto lama.)",
    ),
    (
        "crafts-traditions-vocabulary-material",
        CRAFTS_TRADITIONS_CONCEPT_ID,
        "Kosakata bahasa Inggris untuk kerajinan dan tradisi",
        "Saat melihat batik dan kerajinan: artisan adalah perajin, fabric berarti kain, "
        "pattern berarti pola atau motif, dan dye berarti pewarna. Weave berarti menenun "
        "benang menjadi kain. Handmade berarti dibuat dengan tangan.\n\n"
        "Workshop bisa berarti tempat perajin bekerja. Headpiece berarti penutup atau hiasan "
        "kepala, seperti blangkon. Tradition adalah kebiasaan yang diteruskan antargenerasi. "
        "Festival adalah perayaan atau acara bersama.\n\n"
        "Contoh: 'The artisan makes a pattern on the fabric.' (Perajin membuat motif pada "
        "kain.) 'We saw a handmade headpiece.' (Kami melihat penutup kepala buatan tangan.)",
    ),
    (
        "beach-river-vocabulary-material",
        BEACH_RIVER_CONCEPT_ID,
        "Kosakata bahasa Inggris untuk pantai dan sungai",
        "Di pantai: shore berarti tepi perairan atau tepian laut, wave berarti ombak, dan "
        "sand berarti pasir. Sunrise berarti matahari terbit. Low tide berarti air laut "
        "sedang surut.\n\n"
        "Di sungai: riverbank berarti tepi sungai, current berarti arus, dan bridge berarti "
        "jembatan. Life jacket adalah pelampung yang dikenakan seperti rompi. Litter berarti "
        "sampah yang dibuang sembarangan.\n\n"
        "Contoh: 'We watched the sunrise at the beach.' (Kami melihat matahari terbit di "
        "pantai.) 'The river has a strong current.' (Arus sungai itu kuat.)",
    ),
]

QUESTION_SETS: dict[str, list[QuestionSeed]] = {
    "greetings": [
        (
            "Apa arti 'Hello'?",
            ["Halo", "Tidur", "Buku", "Sekolah"],
            0,
            "Hello digunakan untuk menyapa.",
        ),
        (
            "Sapaan yang tepat pada pagi hari adalah ...",
            ["Good night", "Good morning", "Goodbye", "Thank you"],
            1,
            "Good morning berarti selamat pagi.",
        ),
        (
            "Lengkapi: 'My ... is Rani.'",
            ["book", "school", "name", "morning"],
            2,
            "My name is Rani berarti nama saya Rani.",
        ),
        (
            "Bagaimana menanyakan nama?",
            ["Where is my book?", "I am sleeping.", "Goodbye!", "What is your name?"],
            3,
            "Pertanyaan 'What is your name?' digunakan untuk menanyakan nama.",
        ),
        (
            "Arti 'Nice to meet you' adalah ...",
            ["Senang berkenalan denganmu", "Selamat tidur", "Saya lapar", "Ini buku"],
            0,
            "Ungkapan ini digunakan saat berkenalan.",
        ),
    ],
    "daily-vocabulary": [
        (
            "Apa arti 'wake up'?",
            ["Bangun tidur", "Membaca", "Berlari", "Tidur"],
            0,
            "Wake up berarti bangun tidur.",
        ),
        (
            "Bahasa Inggris 'sarapan' adalah ...",
            ["read a book", "eat breakfast", "go to school", "sleep"],
            1,
            "Eat breakfast berarti sarapan.",
        ),
        (
            "Apa arti 'go to school'?",
            ["Pulang ke rumah", "Bermain", "Pergi ke sekolah", "Membaca buku"],
            2,
            "Go to school berarti pergi ke sekolah.",
        ),
        (
            "Lengkapi: 'I ... a book.'",
            ["sleep", "eat", "wake", "read"],
            3,
            "Read a book berarti membaca buku.",
        ),
        (
            "Kata yang berarti 'tidur' adalah ...",
            ["sleep", "read", "eat", "go"],
            0,
            "Sleep berarti tidur.",
        ),
    ],
    "daily-reading": [
        (
            "Rani wakes up at six. What time does Rani wake up?",
            ["At six", "At seven", "At eight", "At nine"],
            0,
            "Kalimat menyebutkan Rani bangun pada pukul enam.",
        ),
        (
            "She eats breakfast at home. Where does she eat breakfast?",
            ["At school", "At home", "At the park", "At the shop"],
            1,
            "At home berarti di rumah.",
        ),
        (
            "She goes to school at seven. Where does she go?",
            ["To the park", "To the shop", "To school", "To bed"],
            2,
            "Kalimat menyebutkan Rani pergi ke sekolah.",
        ),
        (
            "She reads a book in class. What does she read?",
            ["A map", "A letter", "A menu", "A book"],
            3,
            "A book berarti sebuah buku.",
        ),
        (
            "After school, she plays with her friends. When does she play?",
            ["After school", "Before breakfast", "At midnight", "Before waking up"],
            0,
            "After school berarti setelah sekolah.",
        ),
    ],
    "travel-vocabulary": [
        (
            "Sebelum masuk ke museum, petugas meminta tiket. 'Please show your ...'",
            ["map", "ticket", "souvenir", "itinerary"],
            1,
            "Ticket berarti tiket. Petugas meminta pengunjung menunjukkan tiket masuknya.",
        ),
        (
            "Kamu ingin melihat letak museum dan taman di satu lembar. Apa yang kamu perlukan?",
            ["A ticket", "A souvenir", "A map", "A station"],
            2,
            "A map adalah peta yang menunjukkan letak berbagai tempat.",
        ),
        (
            "'Where is the entrance?' Apa yang sedang kamu cari?",
            ["Pintu masuk", "Pintu keluar", "Loket tiket", "Stasiun"],
            0,
            "Entrance berarti pintu masuk. Gunakan pertanyaan ini untuk menanyakan letaknya.",
        ),
        (
            "Siapa yang memandu rombongan dan menceritakan sejarah tempat wisata?",
            ["A visitor", "A driver", "A seller", "A guide"],
            3,
            "A guide berarti pemandu, yaitu orang yang menemani pengunjung dan menjelaskan tempat.",
        ),
        (
            "'Our destination is the museum.' Apa arti destination dalam kalimat ini?",
            ["Rencana perjalanan", "Tujuan wisata", "Jam buka", "Pintu masuk"],
            1,
            "Destination berarti tempat yang dituju. Dalam kalimat ini, tujuannya adalah museum.",
        ),
        (
            "Setelah selesai berkunjung, papan mana yang menunjukkan jalan keluar?",
            ["Entrance", "Tickets", "Exit", "Opening hours"],
            2,
            "Exit berarti pintu atau jalan keluar. Entrance berarti pintu masuk.",
        ),
        (
            "Di mana kamu menunggu kereta? 'I wait for the train at the ...'",
            ["station", "museum", "entrance", "park"],
            0,
            "Station berarti stasiun, tempat penumpang bisa menunggu kereta.",
        ),
        (
            "'The museum opens at nine.' Kapan museum mulai buka?",
            ["Pukul tujuh", "Pukul delapan", "Pukul sepuluh", "Pukul sembilan"],
            3,
            "Opens at nine berarti mulai buka pukul sembilan.",
        ),
        (
            "Nina ingin tahu kapan museum buka dan tutup. Bagian mana yang perlu dia baca?",
            ["Opening hours", "Destination", "Souvenirs", "Exit"],
            0,
            "Opening hours adalah jam buka yang memberi tahu kapan tempat bisa dikunjungi.",
        ),
        (
            "'I bought a souvenir for my sister.' Apa yang dibeli?",
            ["Peta", "Oleh-oleh", "Tiket kereta", "Rencana perjalanan"],
            1,
            "A souvenir berarti oleh-oleh atau benda kenang-kenangan dari suatu tempat.",
        ),
        (
            "Rencana Dina berisi museum pukul 9 dan taman pukul 11. Apa nama rencana itu?",
            ["A ticket", "A guide", "A map", "An itinerary"],
            3,
            "An itinerary adalah rencana perjalanan yang bisa memuat tujuan, urutan, dan waktu.",
        ),
        (
            "'Our itinerary says: museum first, park second.' Tempat mana yang dikunjungi dulu?",
            ["Taman", "Stasiun", "Museum", "Toko oleh-oleh"],
            2,
            "Museum first berarti museum dikunjungi pertama dalam rencana perjalanan.",
        ),
        (
            "Tempat yang memamerkan benda bersejarah disebut ...",
            ["museum", "station", "exit", "entrance"],
            0,
            "Museum adalah tempat yang bisa menyimpan dan memamerkan benda bersejarah.",
        ),
        (
            "'The guide shows us a map.' Apa yang ditunjukkan pemandu?",
            ["Sebuah tiket", "Sebuah peta", "Sebuah oleh-oleh", "Sebuah rencana perjalanan"],
            1,
            "Shows us a map berarti menunjukkan sebuah peta kepada kami.",
        ),
        (
            "Kamu ingin bertanya letak pintu keluar. Kalimat mana yang tepat?",
            [
                "Where is the museum?",
                "Where is the entrance?",
                "Where is the station?",
                "Where is the exit?",
            ],
            3,
            "Where is the exit? berarti Di mana pintu keluarnya?",
        ),
    ],
    MUSEUM_HISTORY_CONCEPT_ID: [
        (
            "Di museum, kamu melihat sebuah benda dipajang untuk pengunjung. Apa namanya?",
            ["A ticket", "An exhibit", "An entrance", "A station"],
            1,
            "An exhibit berarti sebuah pajangan yang bisa dilihat pengunjung.",
        ),
        (
            "'The museum has a collection of old photographs.' Apa arti collection?",
            ["Jadwal", "Tiket", "Ruangan", "Koleksi"],
            3,
            "A collection adalah kumpulan benda. Pada contoh ini, bendanya adalah foto lama.",
        ),
        (
            "'The clay pot is an artifact.' Apa yang dimaksud dengan artifact?",
            [
                "Benda buatan manusia dari masa lampau",
                "Pintu masuk museum",
                "Foto wajah baru",
                "Peta kota",
            ],
            0,
            "An artifact adalah benda buatan manusia dari masa lampau, seperti tembikar lama.",
        ),
        (
            "Kamu melihat lukisan yang menggambarkan wajah seseorang. Apa istilahnya?",
            ["A monument", "A map", "A portrait", "A ticket"],
            2,
            "A portrait adalah gambar, lukisan, atau foto yang menggambarkan seseorang.",
        ),
        (
            "'Read the label next to the sword.' Apa yang diminta untuk kamu baca?",
            ["Keterangan di samping pedang", "Tiket masuk", "Peta perjalanan", "Jadwal kereta"],
            0,
            "A label adalah keterangan singkat. Next to the sword berarti di samping pedang.",
        ),
        (
            "Tugu seperti Monas bisa disebut apa dalam bahasa Inggris?",
            ["A portrait", "A workshop", "A collection", "A monument"],
            3,
            "A monument adalah bangunan atau tugu yang dibuat untuk mengenang sesuatu.",
        ),
        (
            "Kamu melihat tulisan yang dipahat pada batu. Apa istilahnya?",
            ["A doorway", "An inscription", "An exhibit ticket", "A photograph"],
            1,
            "An inscription adalah tulisan pada suatu permukaan, misalnya pahatan pada batu.",
        ),
        (
            "A century adalah rentang waktu berapa tahun?",
            ["Sepuluh tahun", "Lima puluh tahun", "Seratus tahun", "Seribu tahun"],
            2,
            "A century berarti satu abad atau seratus tahun.",
        ),
        (
            "'The museum preserves old photographs.' Apa yang dilakukan museum?",
            [
                "Menjual foto",
                "Menggambar foto",
                "Menghitung foto",
                "Menjaga foto lama tetap terawat",
            ],
            3,
            "Preserve berarti menjaga sesuatu agar tetap ada dan terawat.",
        ),
        (
            "Di Museum Sandi kamu membaca istilah 'secret message'. Apa artinya?",
            ["Pesan rahasia", "Papan petunjuk", "Foto lama", "Undangan pameran"],
            0,
            "Secret berarti rahasia dan message berarti pesan. Secret message berarti pesan rahasia.",
        ),
    ],
    CRAFTS_TRADITIONS_CONCEPT_ID: [
        (
            "Orang yang membuat kerajinan dengan keterampilan tangan disebut apa?",
            ["A visitor", "A driver", "An artisan", "A guide"],
            2,
            "An artisan adalah perajin. Perajin bisa membuat batik, keramik, atau kerajinan lain.",
        ),
        (
            "'The artisan draws on the fabric.' Perajin menggambar di atas apa?",
            ["Kaca", "Kain", "Batu", "Kayu"],
            1,
            "Fabric berarti kain, misalnya kain yang dipakai untuk membuat batik.",
        ),
        (
            "Apa sebutan untuk motif yang berulang pada kain batik?",
            ["A pattern", "A workshop", "A festival", "A headpiece"],
            0,
            "A pattern adalah pola atau motif. Motif bisa berupa bentuk yang berulang.",
        ),
        (
            "'She uses blue dye for the cloth.' Apa yang ia gunakan?",
            ["Benang biru", "Kertas biru", "Gunting biru", "Pewarna biru"],
            3,
            "Dye berarti pewarna. Blue dye berarti pewarna biru.",
        ),
        (
            "'They weave thread into cloth.' Apa yang mereka lakukan?",
            ["Mencuci kain", "Melipat kain", "Menenun benang menjadi kain", "Menggambar di kain"],
            2,
            "Weave berarti menenun. Benang disilangkan untuk membentuk kain.",
        ),
        (
            "Sebuah tas diberi label 'handmade'. Bagaimana tas itu dibuat?",
            ["Dengan tangan", "Di dalam museum", "Untuk dipinjam", "Dari logam"],
            0,
            "Handmade berarti dibuat dengan tangan.",
        ),
        (
            "'We visited the artisan's workshop.' Tempat apa yang dikunjungi?",
            ["Ruang kelas", "Tempat perajin bekerja", "Stasiun", "Loket masuk"],
            1,
            "Dalam kalimat ini, workshop berarti ruang atau tempat perajin bekerja.",
        ),
        (
            "Saat melihat blangkon, kamu membaca 'traditional headpiece'. Benda ini dikenakan di mana?",
            ["Tangan", "Pinggang", "Kaki", "Kepala"],
            3,
            "Headpiece berarti penutup atau hiasan kepala. Blangkon adalah salah satu contohnya.",
        ),
        (
            "'This dance is part of a local tradition.' Apa arti tradition?",
            ["Kebiasaan yang diwariskan", "Rencana perjalanan", "Alat musik", "Bahan pakaian"],
            0,
            "A tradition adalah kebiasaan yang diteruskan, misalnya tarian atau upacara setempat.",
        ),
        (
            "Di suatu perayaan ada pertunjukan musik dan stan kerajinan. Apa istilah untuk acaranya?",
            ["A fabric", "A pattern", "A festival", "A monument"],
            2,
            "A festival adalah acara perayaan, misalnya perayaan seni dan budaya.",
        ),
    ],
    BEACH_RIVER_CONCEPT_ID: [
        (
            "'We walked along the shore.' Di mana mereka berjalan?",
            ["Di dalam museum", "Di stasiun", "Di tengah laut", "Di tepian laut"],
            3,
            "Shore berarti tepian perairan. Di pantai, kata ini berarti tepian laut.",
        ),
        (
            "'A small wave reached my feet.' Apa yang menyentuh kaki?",
            ["Ombak kecil", "Jembatan kecil", "Pasir kering", "Rompi pelampung"],
            0,
            "A wave berarti ombak atau gelombang air.",
        ),
        (
            "'The children built a castle out of sand.' Apa bahannya?",
            ["Batu", "Kayu", "Pasir", "Kain"],
            2,
            "Sand berarti pasir. A sandcastle adalah istana yang dibuat dari pasir.",
        ),
        (
            "Pagi-pagi di Sanur, matahari mulai muncul. Apa istilahnya?",
            ["Sunset", "Sunrise", "Low tide", "Riverbank"],
            1,
            "Sunrise berarti matahari terbit. Sunset berarti matahari terbenam.",
        ),
        (
            "Apa arti 'low tide' di pantai?",
            [
                "Air laut sedang surut",
                "Ombak sedang tinggi",
                "Arus sungai sedang kuat",
                "Hujan turun",
            ],
            0,
            "Low tide berarti keadaan saat permukaan air laut rendah atau surut.",
        ),
        (
            "'We sat on the riverbank.' Di mana mereka duduk?",
            ["Di jembatan", "Di dalam perahu", "Di tengah sungai", "Di tepi sungai"],
            3,
            "Riverbank adalah tepian sungai, tempat daratan berbatasan dengan air sungai.",
        ),
        (
            "'The river has a strong current.' Apa yang kuat?",
            ["Angin", "Arus air", "Jembatan", "Sinar matahari"],
            1,
            "Current dalam konteks sungai berarti arus atau aliran air.",
        ),
        (
            "'We crossed the bridge over the river.' Mereka menyeberang lewat apa?",
            ["Perahu", "Tepian sungai", "Jembatan", "Pantai"],
            2,
            "A bridge adalah jembatan. Dalam kalimat ini, jembatan melintas di atas sungai.",
        ),
        (
            "'Put on your life jacket before boarding the boat.' Apa yang perlu dipakai?",
            ["Rompi pelampung", "Topi", "Jas hujan", "Sarung tangan"],
            0,
            "A life jacket adalah pelampung yang dipakai seperti rompi saat berada di air.",
        ),
        (
            "Kamu melihat papan bertuliskan 'Do not leave litter'. Apa yang dilarang ditinggalkan?",
            ["Jejak kaki", "Perahu", "Peta", "Sampah"],
            3,
            "Litter berarti sampah yang dibuang sembarangan. Papan itu mengingatkan untuk membawa sampahmu.",
        ),
    ],
    FOOD_CONCEPT_ID: [
        (
            "Di tab Catat, kamu ingin mencari nasi goreng. Nama bahasa Inggrisnya apa?",
            ["Sweet iced tea", "One plate", "Fried rice", "Food catalog"],
            2,
            "Fried rice berarti nasi goreng.",
        ),
        (
            "Kamu melihat 'Serving: one plate' pada nasi goreng. Berapa ukuran satu porsinya?",
            ["Satu piring", "Satu gelas", "Dua piring", "Satu gram"],
            0,
            "One plate berarti satu piring. Serving menunjukkan ukuran satu porsi.",
        ),
        (
            "Satu porsi es teh manis adalah satu gelas. Kamu minum dua gelas. Apa yang dicatat?",
            ["One serving", "One plate", "Two grams", "Two servings"],
            3,
            "Two servings berarti dua porsi. Dua gelas dihitung sebagai dua porsi di contoh ini.",
        ),
        (
            "Label es teh berbunyi 'Sugar: 22 g per serving'. Apa artinya?",
            [
                "Garam 22 gram per porsi",
                "Gula 22 gram per porsi",
                "Gula 22 mg per porsi",
                "22 porsi",
            ],
            1,
            "Sugar berarti gula, g berarti gram, dan per serving berarti per porsi.",
        ),
        (
            "Kamu ingin membaca kandungan garam pada nasi goreng. Kolom mana yang kamu cari?",
            ["Salt", "Sugar", "Fat", "Serving"],
            0,
            "Salt berarti garam.",
        ),
        (
            "Pada label nasi goreng ada tulisan 'Fat: 18 g'. Kandungan apa yang ditampilkan?",
            ["Gula", "Garam", "Kafein", "Lemak"],
            3,
            "Fat berarti lemak. Pada contoh ini, satu porsi mengandung 18 gram lemak.",
        ),
        (
            "Di katalog minuman tertulis 'Caffeine: 30 mg'. Apa yang sedang kamu baca?",
            ["30 gram kafein", "30 miligram kafein", "30 miligram gula", "30 gram garam"],
            1,
            "Caffeine berarti kafein dan mg berarti miligram.",
        ),
        (
            "Pada ringkasan BatasKu ada kolom 'Alcohol'. Apa artinya?",
            ["Lemak", "Kafein", "Alkohol", "Garam"],
            2,
            "Alcohol berarti alkohol. BatasKu menampilkan jumlahnya dalam gram.",
        ),
        (
            "Angka di katalog diberi keterangan 'Estimated'. Bagaimana kamu membacanya?",
            ["Sudah dikonsumsi", "Batas harian", "Sisa hari ini", "Perkiraan"],
            3,
            "Estimated berarti perkiraan.",
        ),
        (
            "Kamu mau tahu batas untuk hari ini. Istilah mana yang cocok di Beranda?",
            ["Daily limit", "One serving", "Food catalog", "Consumed"],
            0,
            "Daily limit berarti batas harian.",
        ),
        (
            "Di ringkasan gula tertulis 'Consumed: 22 g'. Apa artinya?",
            [
                "Sisa gula adalah 22 gram",
                "Gula yang sudah dikonsumsi adalah 22 gram",
                "Batas gula adalah 22 gram",
                "Ukuran satu porsi adalah 22 gram",
            ],
            1,
            "Consumed menunjukkan jumlah yang sudah dikonsumsi.",
        ),
        (
            "Kamu ingin melihat sisa dari batas harian. Kata mana yang kamu cari di ringkasan?",
            ["Serving", "Consumed", "Remaining", "Estimated"],
            2,
            "Remaining berarti sisa dari batas harian setelah asupan yang tercatat dihitung.",
        ),
        (
            "Kamu melihat 'Serving: one glass' pada es teh. Bagaimana ukuran satu porsinya?",
            ["Satu gelas", "Satu piring", "Dua gelas", "Satu gram"],
            0,
            "One glass berarti satu gelas.",
        ),
        (
            "Kamu baru makan satu porsi nasi goreng. Kalimat mana yang cocok untuk catatanmu?",
            [
                "I had two servings of fried rice.",
                "I had one serving of fried rice.",
                "I had one serving of sweet iced tea.",
                "I had two servings of sweet iced tea.",
            ],
            1,
            "I had one serving of fried rice berarti saya makan satu porsi nasi goreng.",
        ),
        (
            "'How much is left today?' Apa yang kamu tanyakan saat membuka Beranda BatasKu?",
            [
                "Apa nama makanan ini?",
                "Berapa ukuran satu porsi?",
                "Berapa yang sudah dicatat?",
                "Berapa yang tersisa hari ini?",
            ],
            3,
            "How much is left today berarti berapa yang tersisa hari ini. Lihat remaining.",
        ),
    ],
}


def seed_demo(database_url: str) -> None:
    with connect(database_url) as db:
        with db.cursor() as cursor:
            cursor.executemany(
                "INSERT INTO concepts VALUES (%s,%s,%s,%s,%s,%s,%s) ON CONFLICT (id) DO NOTHING",
                CONCEPTS,
            )
        for identifier, concept, title, content in MATERIALS:
            version: int = FOOD_CONTENT_VERSION if concept == FOOD_CONCEPT_ID else 1
            if identifier == "greetings-material":
                version = 2
            db.execute(
                """
                INSERT INTO materials VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (id) DO UPDATE
                SET title=EXCLUDED.title, content=EXCLUDED.content, version=EXCLUDED.version
                WHERE materials.version < EXCLUDED.version AND NOT materials.reviewed
                """,
                (
                    identifier,
                    concept,
                    title,
                    content,
                    version,
                    "PACE: contoh internal, menunggu tinjauan pengelola/guru",
                    "Belum ditetapkan",
                    False,
                ),
            )
        for concept, questions in QUESTION_SETS.items():
            for index, (prompt, options, correct, explanation) in enumerate(questions, 1):
                version = FOOD_CONTENT_VERSION if concept == FOOD_CONCEPT_ID else 1
                if (
                    concept == "daily-reading"
                    or (concept == "greetings" and index in (1, 4))
                    or (concept == "daily-vocabulary" and index in (1, 3))
                ):
                    version = 2
                db.execute(
                    """
                    INSERT INTO questions VALUES (%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (id) DO UPDATE
                    SET prompt=EXCLUDED.prompt, options_json=EXCLUDED.options_json,
                        correct_index=EXCLUDED.correct_index, explanation=EXCLUDED.explanation,
                        version=EXCLUDED.version
                    WHERE questions.version < EXCLUDED.version
                    """,
                    (
                        f"{concept}-q{index}",
                        concept,
                        prompt,
                        json.dumps(options),
                        correct,
                        explanation,
                        version,
                    ),
                )


def main() -> None:
    settings: Settings = Settings.from_env()
    initialize(settings.database_url)
    seed_demo(settings.database_url)
    print("Data demo siap.")


if __name__ == "__main__":
    main()
