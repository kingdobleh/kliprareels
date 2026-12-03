export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  durationSec: number;
  videoUrl: string;
  subtitles: SubtitleCue[];
}

export interface Drama {
  id: string;
  title: string;
  genre: string;
  synopsis: string;
  posterColor: string;
  isTrending?: boolean;
  isDubbing?: boolean;
  isMandarin?: boolean;
  dailyViews?: number;
  weeklyViews?: number;
  published: boolean;
  episodes: Episode[];
}

export const INITIAL_DRAMAS: Drama[] = [
  {
    id: "rahasia-pewaris-senja",
    title: "Rahasia Pewaris Senja",
    genre: "Romansa • CEO",
    synopsis:
      "Menyamar sebagai kurir kopi demi menyelamatkan usaha keluarga, Arka justru bertemu kembali dengan mantan tunangannya yang kini memimpin perusahaan raksasa.",
    posterColor: "from-[#F04E83] via-[#8C5CF6] to-[#171521]",
    isTrending: true,
    isDubbing: true,
    isMandarin: false,
    dailyViews: 148200,
    weeklyViews: 892000,
    published: true,
    episodes: [
      {
        id: "ep-1",
        number: 1,
        title: "Pertemuan di Lantai 28",
        durationSec: 15,
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        subtitles: [
          { start: 0, end: 5, text: "Maaf, pesanan kopi Americano untuk ruang direksi." },
          { start: 5, end: 10, text: "Tunggu... suara itu tidak mungkin salah." },
          { start: 10, end: 15, text: "Tiga tahun menghilang, sekarang kamu jadi kurir?" },
        ],
      },
      {
        id: "ep-2",
        number: 2,
        title: "Kontrak Satu Bulan",
        durationSec: 15,
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        subtitles: [
          { start: 0, end: 5, text: "Tanda tangani perjanjian ini kalau mau toko ibumu aman." },
          { start: 5, end: 10, text: "Kamu pikir semua masalah bisa dibeli pakai uang?" },
          { start: 10, end: 15, text: "Bukan dibeli. Ini satu-satunya cara melindungimu." },
        ],
      },
      {
        id: "ep-3",
        number: 3,
        title: "Identitas Terbongkar",
        durationSec: 15,
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        subtitles: [
          { start: 0, end: 6, text: "Rapat pemegang saham utama dimulai lima menit lagi." },
          { start: 6, end: 15, text: "Selamat pagi semuanya. Perkenalkan, saya pemilik saham mayoritas." },
        ],
      },
    ],
  },
  {
    id: "janji-di-stasiun-hujan",
    title: "Janji di Stasiun Hujan",
    genre: "Melodrama • Keluarga",
    synopsis:
      "Sebuah buku harian lama yang tertinggal di kereta malam membuka rahasia pengorbanan seorang kakak demi adiknya.",
    posterColor: "from-[#8C5CF6] via-[#3B2667] to-[#171521]",
    isTrending: true,
    published: true,
    episodes: [
      {
        id: "ep-1",
        number: 1,
        title: "Kereta Terakhir Pukul 23.00",
        durationSec: 15,
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
        subtitles: [
          { start: 0, end: 7, text: "Jangan buka amplop ini sebelum kereta tiba di Jakarta." },
          { start: 7, end: 15, text: "Kakak janji akan menyusul begitu semuanya selesai." },
        ],
      },
      {
        id: "ep-2",
        number: 2,
        title: "Halaman yang Hilang",
        durationSec: 15,
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
        subtitles: [
          { start: 0, end: 8, text: "Ternyata selama ini biaya kuliahku dibayar dari tabungan itu." },
          { start: 8, end: 15, text: "Aku harus pulang malam ini juga." },
        ],
      },
    ],
  },
];
