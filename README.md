# Anatomi 3D

Atlas anatomi manusia 3D dwibahasa (Bahasa Melayu dan Inggeris) untuk pelajar perubatan, doktor dan penerangan kepada pesakit.

**Buka aplikasi: https://syaifularis.github.io/anatomi-3d/**

## Pasang

| Peranti | Cara |
|---|---|
| iPhone / iPad | Buka pautan di Safari, tekan Kongsi, pilih Add to Home Screen |
| Android | Buka di Chrome, menu ⋮, Install app |
| Windows | Buka di Edge atau Chrome, tekan ikon pasang di bar alamat |

Selepas dibuka sekali dengan internet, aplikasi boleh digunakan tanpa internet.

## Apa yang ada

- Lebih 3,000 struktur daripada 19 kumpulan sistem, dengan nama Latin (Terminologia Anatomica)
- Jalur lapisan: tarik pisau ke bawah dari kulit, otot, salur darah, organ hingga tulang
- 16 paparan organ yang boleh dibuka lapisan demi lapisan atau dipisahkan
- Gerakan: jantung berdegup, bernafas, aliran darah, peristalsis, isyarat saraf, siku dan lutut membengkok
- Penerangan "Untuk pesakit" dan "Klinikal"; origo, insersi, saraf dan tindakan bagi 88 otot atau bahagian otot
- Keratan sagital, koronal dan aksial; label; lukis dan kongsi gambar; kuiz

## Had

- Model ialah lelaki dewasa. Organ pembiakan wanita tiada dalam sumber.
- Gerakan ialah ilustrasi, bukan simulasi fisiologi atau biomekanik.
- Untuk pendidikan sahaja, bukan untuk diagnosis atau panduan pembedahan. Kandungan klinikal perlu disemak pakar sebelum penggunaan rasmi.

## Pautan terus

`#v=jantung` membuka paparan organ (otak, jantung, paru, hati, hadam, buahpinggang, mata, telinga, tengkorak, belakang, bahu, tangan, lutut, kaki, endokrin, pembiakan). `#p=Femur` membuka satu struktur.

## Ubah kandungan

- `src/klinik.js`: penerangan pesakit dan klinikal
- `src/otot.js`: origo, insersi, saraf, tindakan
- `tools/nama.mjs`: nama Melayu

Setiap perubahan pada `main` diterbitkan secara automatik oleh GitHub Actions. Model 3D dibina semula hanya apabila fail dalam `tools/` berubah.

## Sumber dan lesen

- Model: [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) (Gauthier Kervyn, Marcin Zielinski), CC BY-SA 4.0, berasaskan *BodyParts3D, © The Database Center for Life Science*, CC BY-SA 2.1 Japan
- Huraian struktur: Wikipedia melalui Z-Anatomy, CC BY-SA
- Perubahan: mesh diringkaskan dan dimampatkan; warna, kumpulan dan lapisan disusun semula; kain penutup ditambah. Label sumber dibetulkan: bahagian atas dan bawah trapezius, sisi ligamen temporomandibular lateral, dan bahagian kolon, rektum dan usus kecil. Label origo/insersi sumber tidak digunakan kerana tidak konsisten.

Seluruh projek ini dikongsi di bawah [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
