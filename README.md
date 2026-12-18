# SPK Pemilihan Picker Terbaik — Metode COPRAS

Sistem Pendukung Keputusan berbasis web untuk menentukan picker (petugas pengambil barang) terbaik di sebuah hub gudang, menggunakan metode **COPRAS (Complex Proportional Assessment)**.

**Demo:** https://spk-copras-picker.vercel.app

![Halaman hasil](docs/hasil.png)

## Latar belakang

Kinerja picker sering dinilai hanya dari jumlah invoice per hari. Padahal picker yang cepat tapi sering salah ambil barang, terlambat, atau menimbulkan komplain belum tentu yang terbaik. Aplikasi ini menilai 25 picker berdasarkan 6 kriteria sekaligus, termasuk kriteria yang semakin kecil semakin baik (cost).

| Kode | Kriteria | Jenis | Bobot |
|---|---|---|---|
| C1 | Rata-rata invoice per hari | Benefit | 0,25 |
| C2 | Akurasi picking (%) | Benefit | 0,20 |
| C3 | Persentase kehadiran (%) | Benefit | 0,15 |
| C4 | Rata-rata waktu picking per invoice (menit) | Cost | 0,15 |
| C5 | Jumlah keterlambatan per bulan | Cost | 0,10 |
| C6 | Jumlah komplain pelanggan per bulan | Cost | 0,15 |

Data yang dipakai adalah **data simulasi** (nama fiktif) untuk periode satu bulan dengan 26 hari kerja.

## Fitur

- **Alur 6 langkah:** Kriteria → Alternatif → Matriks → Perhitungan → Hasil → Simulasi.
- **Kelola data:** tambah, ubah, dan hapus kriteria maupun alternatif, dengan validasi (minimal 20 alternatif, minimal 5 kriteria, total bobot = 1).
- **Matriks keputusan sebagai heatmap:** warna menunjukkan posisi nilai tiap picker dibanding yang lain, dengan arah benefit/cost sudah diperhitungkan.
- **Telusuri perhitungan per picker:** angka satu picker ditampilkan dari data mentah sampai nilai Ui, lengkap dengan rumusnya.
- **Hasil:** rekomendasi beserta alasannya, podium tiga besar, dan grafik komposisi Qi yang memisahkan skor benefit (S+) dan bonus cost.
- **Simulasi bobot:** bobot bisa digeser untuk melihat apakah ranking berubah (analisis sensitivitas), tanpa mengubah data.

| Matriks (heatmap) | Telusuri perhitungan | Simulasi bobot |
|---|---|---|
| ![Matriks](docs/matriks.png) | ![Perhitungan](docs/perhitungan.png) | ![Simulasi](docs/simulasi.png) |

## Metode COPRAS

1. **Normalisasi:** X*ij = Xij / Σ Xij
2. **Normalisasi terbobot:** dij = X*ij × wj
3. **Indeks benefit dan cost:** S+i = Σ dij (kriteria benefit), S−i = Σ dij (kriteria cost)
4. **Bobot relatif:** Qi = S+i + ΣS−i / (S−i × Σ(1/S−i))
5. **Utilitas:** Ui = Qi / Qmax × 100%

Logika perhitungan ada di [`lib/copras.js`](lib/copras.js) dan dihitung dengan presisi penuh. Hasilnya sudah dicocokkan dengan perhitungan manual di Excel dan dengan contoh soal pada materi kuliah.

## Teknologi

Next.js (React), JavaScript, CSS. Semua perhitungan berjalan di browser, data awal disimpan di `lib/dataset.json`, dan perubahan dari pengguna disimpan di localStorage. Aplikasi di-hosting di Vercel.

## Menjalankan secara lokal

Butuh Node.js versi 20 atau lebih baru.

```bash
npm install
npm run dev
```

Lalu buka http://localhost:3000.

## Struktur

```
app/          halaman utama dan gaya tampilan
components/   langkah-langkah antarmuka (data, perhitungan, hasil, simulasi)
lib/          copras.js (metode), ui.js (helper tampilan), dataset.json
docs/         screenshot untuk README
```

---

Tugas Akhir Project mata kuliah Sistem Pendukung Keputusan, Teknik Informatika, Universitas Pamulang (2026).
Ilyas Maulana
