export const CHALLENGE_CONSENT_DOC = 'challenge-speaking'
export const CHALLENGE_CONSENT_VERSION = '2026-12-06'
export const CHALLENGE_MIN_AGE = 12

export interface ChallengeConsentState {
  accepted: boolean
  acceptedAt: string | null
  version: string | null
}

export const EMPTY_CONSENT: ChallengeConsentState = {
  accepted: false,
  acceptedAt: null,
  version: null,
}

export interface ConsentRule {
  title: string
  detail: string
}

/**
 * Rules shown in the first-visit gate. Each entry maps to a category that
 * school safeguarding policies and platform community guidelines treat as a
 * violation in a live video room between minors.
 */
export const CHALLENGE_CONSENT_RULES: ConsentRule[] = [
  {
    title: 'Usia minimal 12 tahun',
    detail:
      'Fitur video ini hanya untuk siswa berusia 12 tahun ke atas. Jika kamu belum 12 tahun, jangan melanjutkan.',
  },
  {
    title: 'Tidak ada konten seksual atau vulgar',
    detail:
      'Dilarang menampilkan atau mengirim konten seksual, pakaian terbuka, gestur tidak senonoh, bahasa cabul, maupun tautan dewasa.',
  },
  {
    title: 'Tidak ada pelecehan dan perundungan',
    detail:
      'Dilarang mengejek, mengintimidasi, merendahkan, atau mengganggu peserta lain, termasuk lewat suara, video, maupun obrolan.',
  },
  {
    title: 'Tidak ada ujaran kebencian',
    detail:
      'Dilarang menyerang orang lain karena agama, suku, ras, warna kulit, gender, orientasi, disabilitas, atau kondisi fisik.',
  },
  {
    title: 'Tidak ada ancaman dan kekerasan',
    detail:
      'Dilarang mengancam, memprovokasi perkelahian, atau menunjukkan senjata dan tindakan berbahaya.',
  },
  {
    title: 'Jangan bagikan data pribadi',
    detail:
      'Jangan menyebut alamat rumah, nomor telepon, nama sekolah, lokasi saat ini, atau akun media sosial. Ini melindungimu dari orang asing.',
  },
  {
    title: 'Jangan merekam tanpa izin',
    detail:
      'Dilarang merekam, mengambil tangkapan layar, atau menyebarkan gambar dan suara peserta lain tanpa persetujuan mereka.',
  },
  {
    title: 'Tidak ada spam, iklan, dan penipuan',
    detail:
      'Dilarang berjualan, beriklan, menawarkan judi, meminta uang, atau mengirim tautan mencurigakan.',
  },
  {
    title: 'Gunakan identitas asli',
    detail:
      'Dilarang menyamar sebagai orang lain atau memakai akun milik orang lain.',
  },
]

export const CHALLENGE_CONSENT_CONSEQUENCE =
  'Pelanggaran akan ditindak: peringatan, sesi dihentikan paksa, hingga akun dibatasi atau dinonaktifkan oleh guru atau admin sekolah. Setiap laporan diperiksa.'
