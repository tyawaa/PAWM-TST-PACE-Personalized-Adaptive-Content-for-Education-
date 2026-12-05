import json

from .config import Settings
from .database import connect, initialize

ConceptSeed = tuple[str, str, str, str, int, str | None, int]
MaterialSeed = tuple[str, str, str, str]
QuestionSeed = tuple[str, list[str], int, str]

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
    ("food-vocabulary", "Food vocabulary", "food", "vocabulary", 4, None, 5),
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
        "food-vocabulary",
        "Kosakata bahasa Inggris untuk makanan dan porsi",
        "Di daftar makanan: menu berarti daftar makanan, dish berarti hidangan, "
        "ingredient berarti bahan, dan serving berarti porsi.\n\n"
        "Rasa makanan: sweet berarti manis, salty berarti asin, dan spicy berarti pedas.\n\n"
        "Kandungan per porsi: sugar berarti gula, salt berarti garam, dan fat berarti lemak. "
        "Pada label 'per serving', angka yang ditampilkan berlaku untuk satu porsi. "
        "Huruf 'g' berarti gram.\n\n"
        "Contoh: 'Fried rice is my favorite dish.' (Nasi goreng adalah hidangan favorit saya.) "
        "'Chili is an ingredient.' (Cabai adalah salah satu bahan.) "
        "'How much sugar is in one serving?' (Berapa banyak gula dalam satu porsi?)",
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
    "food-vocabulary": [
        (
            "'One serving' berarti ...",
            ["Satu sendok", "Satu hidangan", "Satu porsi", "Satu bahan"],
            2,
            "Serving berarti porsi. One serving berarti satu porsi.",
        ),
        (
            "Kamu ingin tahu kandungan gula. Kolom mana yang perlu kamu baca?",
            ["Sugar", "Salt", "Fat", "Serving"],
            0,
            "Sugar berarti gula. Kolom sugar menampilkan jumlah gula pada makanan.",
        ),
        (
            "'This soup contains salt.' Apa arti salt?",
            ["Lemak", "Gula", "Porsi", "Garam"],
            3,
            "Salt berarti garam. Kalimat ini berarti sup tersebut mengandung garam.",
        ),
        (
            "'How much fat is in one serving?' Informasi apa yang ditanyakan?",
            ["Garam per porsi", "Lemak per porsi", "Gula per porsi", "Jumlah porsi"],
            1,
            "Fat berarti lemak. In one serving berarti dalam satu porsi.",
        ),
        (
            "'Fried rice is my favorite dish.' Apa arti dish dalam kalimat ini?",
            ["Hidangan", "Porsi", "Bahan", "Daftar makanan"],
            0,
            "Dish berarti hidangan. Pada contoh ini, hidangan favoritnya adalah nasi goreng.",
        ),
        (
            "Di restoran, kamu ingin melihat daftar hidangan. Apa yang kamu minta?",
            ["A serving", "An ingredient", "A dish", "A menu"],
            3,
            "A menu berarti daftar makanan yang bisa dipilih atau dipesan.",
        ),
        (
            "'Chili is an ingredient.' Apa peran cabai dalam kalimat ini?",
            ["Ukuran porsi", "Salah satu bahan", "Nama hidangan", "Daftar makanan"],
            1,
            "An ingredient berarti salah satu bahan yang dipakai untuk membuat makanan.",
        ),
        (
            "'This mango is sweet.' Bagaimana rasa mangga itu?",
            ["Asin", "Pedas", "Manis", "Pahit"],
            2,
            "Sweet berarti manis. Kalimat ini mengatakan bahwa rasa mangganya manis.",
        ),
        (
            "Rasa keripik ini asin. Lengkapi: 'These chips are ...'",
            ["sweet", "spicy", "hot", "salty"],
            3,
            "Salty berarti asin dan digunakan untuk menjelaskan rasa makanan.",
        ),
        (
            "'The chili sauce is spicy.' Bagaimana rasa sambalnya?",
            ["Pedas", "Manis", "Asin", "Hambar"],
            0,
            "Spicy berarti pedas. Kalimat ini menggambarkan rasa sambal.",
        ),
        (
            "Label minuman berbunyi 'Sugar: 4 g per serving'. Apa artinya?",
            [
                "Gula 4 gram per kemasan",
                "Gula 4 gram per porsi",
                "Garam 4 gram per porsi",
                "4 porsi",
            ],
            1,
            "Sugar berarti gula, g berarti gram, dan per serving berarti per porsi.",
        ),
        (
            "Katalog menulis 'Serving: one bowl'. Seperti apa ukuran satu porsinya?",
            ["Satu sendok", "Satu gelas", "Satu mangkuk", "Satu potong"],
            2,
            "One bowl berarti satu mangkuk. Itulah ukuran satu porsi pada contoh ini.",
        ),
        (
            "'Two servings' berarti ...",
            ["Dua porsi", "Dua bahan", "Dua gram", "Dua daftar makanan"],
            0,
            "Two berarti dua dan servings berarti porsi dalam bentuk jamak.",
        ),
        (
            "Kamu mau bertanya jumlah garam dalam satu porsi. Kalimat mana yang tepat?",
            [
                "How much sugar is in one serving?",
                "How much salt is in one serving?",
                "How much fat is in one serving?",
                "How many servings are on the table?",
            ],
            1,
            "Tanyakan 'How much salt is in one serving?' karena salt berarti garam.",
        ),
        (
            "Label contoh berbunyi 'Fat: 3 g, Sugar: 1 g, Salt: 0.5 g per serving'. "
            "Berapa gram lemak dalam satu porsi?",
            ["1 gram", "0,5 gram", "4,5 gram", "3 gram"],
            3,
            "Lemak berarti fat. Pada label contoh, angka di samping fat adalah 3 gram.",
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
            db.execute(
                "INSERT INTO materials VALUES (%s,%s,%s,%s,%s,%s,%s,%s) ON CONFLICT (id) DO NOTHING",
                (
                    identifier,
                    concept,
                    title,
                    content,
                    1,
                    "PACE: contoh internal, menunggu tinjauan pengelola/guru",
                    "Belum ditetapkan",
                    False,
                ),
            )
        for concept, questions in QUESTION_SETS.items():
            for index, (prompt, options, correct, explanation) in enumerate(questions, 1):
                db.execute(
                    "INSERT INTO questions VALUES (%s,%s,%s,%s,%s,%s,%s) ON CONFLICT (id) DO NOTHING",
                    (
                        f"{concept}-q{index}",
                        concept,
                        prompt,
                        json.dumps(options),
                        correct,
                        explanation,
                        1,
                    ),
                )


def main() -> None:
    settings: Settings = Settings.from_env()
    initialize(settings.database_url)
    seed_demo(settings.database_url)
    print("Data demo siap.")


if __name__ == "__main__":
    main()
