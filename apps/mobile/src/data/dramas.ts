export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  videoUrl: string;
  subtitles: SubtitleCue[];
}

export interface Drama {
  id: string;
  title: string;
  genre: string;
  synopsis: string;
  accentColor: string;
  isTrending?: boolean;
  episodes: Episode[];
}

export const DRAMAS: Drama[] = [
  {
    id: "rahasia-pewaris-senja",
    title: "Rahasia Pewaris Senja",
    genre: "Romansa • CEO",
    synopsis: "Menyamar sebagai kurir kopi, Arka justru bertemu kembali dengan mantan tunangannya yang kini memimpin perusahaan raksasa.",
    accentColor: "#F04E83",
    isTrending: true,
    episodes: [
      {
        id: "ep-1",
        number: 1,
        title: "Pertemuan di Lantai 28",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        subtitles: [
          { start: 0, end: 5, text: "Maaf, pesanan kopi Americano untuk ruang direksi." },
          { start: 5, end: 10, text: "Tunggu... suara itu tidak mungkin salah." },
          { start: 10, end: 15, text: "Tiga tahun menghilang, sekarang kamu jadi kurir?" }
        ]
      },
      {
        id: "ep-2",
        number: 2,
        title: "Kontrak Satu Bulan",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
        subtitles: [
          { start: 0, end: 6, text: "Tanda tangani perjanjian ini kalau mau toko ibumu aman." },
          { start: 6, end: 15, text: "Bukan dibeli. Ini satu-satunya cara melindungimu." }
        ]
      }
    ]
  },
  {
    id: "janji-di-stasiun-hujan",
    title: "Janji di Stasiun Hujan",
    genre: "Melodrama • Keluarga",
    synopsis: "Sebuah buku harian lama di kereta malam membuka rahasia pengorbanan seorang kakak demi adiknya.",
    accentColor: "#8C5CF6",
    isTrending: true,
    episodes: [
      {
        id: "ep-1",
        number: 1,
        title: "Kereta Terakhir Pukul 23.00",
        videoUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
        subtitles: [
          { start: 0, end: 7, text: "Jangan buka amplop ini sebelum kereta tiba di Jakarta." },
          { start: 7, end: 15, text: "Kakak janji akan menyusul begitu semuanya selesai." }
        ]
      }
    ]
  }
];
