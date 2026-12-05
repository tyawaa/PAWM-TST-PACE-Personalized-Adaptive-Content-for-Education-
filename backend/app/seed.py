import json

from .config import Settings
from .database import connect, initialize

ConceptSeed = tuple[str, str, str, str, int, str | None, int]
MaterialSeed = tuple[str, str, str, str]
QuestionSeed = tuple[str, list[str], int, str]

FOOD_CONCEPT_ID: str = "food-vocabulary"
FOOD_CONTENT_VERSION: int = 2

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
]

MATERIALS: list[MaterialSeed] = [
    (
        "greetings-material",
        "greetings",
        "Berkenalan dalam bahasa Inggris",
        "Hello berarti halo. Good morning berarti selamat pagi. Untuk memperkenalkan diri, "
        "gunakan 'My name is ...'. Untuk menanyakan nama, gunakan 'What is your name%s'. "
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
]

QUESTION_SETS: dict[str, list[QuestionSeed]] = {
    "greetings": [
        (
            "Apa arti 'Hello'%s",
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
            "Bagaimana menanyakan nama%s",
            ["Where is my book%s", "I am sleeping.", "Goodbye!", "What is your name%s"],
            3,
            "What is your name%s digunakan untuk menanyakan nama.",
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
            "Apa arti 'wake up'%s",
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
            "Apa arti 'go to school'%s",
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
            "Rani wakes up at six. What time does Rani wake up%s",
            ["At six", "At seven", "At eight", "At nine"],
            0,
            "Kalimat menyebutkan Rani bangun pada pukul enam.",
        ),
        (
            "She eats breakfast at home. Where does she eat breakfast%s",
            ["At school", "At home", "At the park", "At the shop"],
            1,
            "At home berarti di rumah.",
        ),
        (
            "She goes to school at seven. Where does she go%s",
            ["To the park", "To the shop", "To school", "To bed"],
            2,
            "Kalimat menyebutkan Rani pergi ke sekolah.",
        ),
        (
            "She reads a book in class. What does she read%s",
            ["A map", "A letter", "A menu", "A book"],
            3,
            "A book berarti sebuah buku.",
        ),
        (
            "After school, she plays with her friends. When does she play%s",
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
            version = FOOD_CONTENT_VERSION if concept == FOOD_CONCEPT_ID else 1
            for index, (prompt, options, correct, explanation) in enumerate(questions, 1):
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
