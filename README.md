# SPMP · Siklus 6M

Prototipe Sistem Penjaminan Mutu Pendidikan dengan Diagnosis, Siklus 6M, dan Refleksi Mutu.

## Menjalankan secara lokal

Jalankan server statis dari direktori proyek, misalnya:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Buka http://127.0.0.1:4173/ di peramban.

## Demo

Gunakan **Menu demo** untuk menjelajahi enam tahap, status persetujuan, dan Refleksi Mutu. Isian disimpan di localStorage peramban. Data isian sesi pengguna tidak disertakan dalam repository.

Persetujuan, periode evaluasi, dan pengiriman ke Dinas atau ARKAS merupakan simulasi. Prototipe tidak mengirim data ke sistem tersebut.

## Struktur

- `index.html`: halaman utama
- `app.js`: tampilan, alur, dan penyimpanan lokal
- `style.css`: gaya dan tata letak responsif
- `sd-ui.js` dan `sd-ui.css`: fungsi bantu komponen Seragam (tombol, radio, select, tabel); lihat `SERAGAM.md`
- `scripts/seragam-lint.mjs`: pemeriksa kepatuhan Seragam
- `bpmp.html`, `bpmp.js`, `bpmp.css`: Dashboard BPMP (peran pemantau, hanya baca, data contoh). Tidak ada tautan dari aplikasi sekolah; dibuka dari Kontrol Prototipe (grup Dashboard BPMP) atau langsung lewat `bpmp.html?tampilan=ringkasan|daftar|detail`
- `referensi-indikator.json`: referensi indikator
- `tokens/seragam.css`: token Design System Seragam; catatan versi dan cara memperbarui di `SERAGAM.md`

Tidak memerlukan instalasi dependensi atau proses build.
