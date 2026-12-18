/**
 * Implementasi metode COPRAS (Complex Proportional Assessment)
 * Mengikuti tahapan pada materi kuliah SPK:
 *   1. Menyiapkan atribut (alternatif, kriteria, bobot, nilai)
 *   2. Normalisasi matriks            X*ij = Xij / Σ Xij
 *   3. Normalisasi matriks terbobot   dij  = X*ij × wj
 *   4. Indeks maksimal & minimal      S+i  = Σ dij (benefit), S−i = Σ dij (cost)
 *   5. Bobot relatif                  Qi   = S+i + ΣS−i / (S−i × Σ(1/S−i))
 *   6. Utilitas kuantitatif           Ui   = Qi / Qmax × 100%
 *
 * Seluruh perhitungan memakai presisi penuh (tanpa pembulatan di tengah proses).
 * Pembulatan hanya dilakukan saat menampilkan angka.
 */

/** Cek apakah data memenuhi syarat sebelum dihitung. Mengembalikan daftar pesan error. */
export function validate(alternatives, criteria) {
  const errors = [];
  if (alternatives.length < 20) errors.push(`Jumlah alternatif minimal 20 (saat ini ${alternatives.length}).`);
  if (criteria.length < 5) errors.push(`Jumlah kriteria minimal 5 (saat ini ${criteria.length}).`);

  const totalBobot = criteria.reduce((s, c) => s + Number(c.bobot), 0);
  if (Math.abs(totalBobot - 1) > 1e-6) errors.push(`Total bobot harus 1 (saat ini ${totalBobot.toFixed(4).replace(".", ",")}).`);

  if (!criteria.some((c) => c.jenis === "cost"))
    errors.push("COPRAS membutuhkan minimal 1 kriteria cost (S−i dipakai sebagai pembagi).");

  for (const a of alternatives) {
    for (const c of criteria) {
      const v = Number(a.nilai[c.kode]);
      if (!Number.isFinite(v) || v < 0) errors.push(`Nilai ${a.kode} pada ${c.kode} harus angka ≥ 0.`);
    }
  }
  for (const c of criteria) {
    const total = alternatives.reduce((s, a) => s + Number(a.nilai[c.kode]), 0);
    if (total <= 0) errors.push(`Total nilai kriteria ${c.kode} tidak boleh 0 (pembagi normalisasi).`);
  }
  return errors;
}

export function hitungCopras(alternatives, criteria) {
  // Tahap 1: matriks keputusan X (baris = alternatif, kolom = kriteria)
  const X = alternatives.map((a) => criteria.map((c) => Number(a.nilai[c.kode])));
  const w = criteria.map((c) => Number(c.bobot));

  // Tahap 2: normalisasi — setiap nilai dibagi total kolomnya
  const totalKolom = criteria.map((_, j) => X.reduce((s, baris) => s + baris[j], 0));
  const normal = X.map((baris) => baris.map((x, j) => x / totalKolom[j]));

  // Tahap 3: normalisasi terbobot — dikali bobot kriteria
  const terbobot = normal.map((baris) => baris.map((x, j) => x * w[j]));

  // Tahap 4: S+i (jumlah kolom benefit) dan S−i (jumlah kolom cost)
  const sPlus = terbobot.map((baris) =>
    baris.reduce((s, d, j) => (criteria[j].jenis === "benefit" ? s + d : s), 0)
  );
  const sMinus = terbobot.map((baris) =>
    baris.reduce((s, d, j) => (criteria[j].jenis === "cost" ? s + d : s), 0)
  );

  // Tahap 5: bobot relatif Qi
  const totalSMinus = sMinus.reduce((s, v) => s + v, 0);
  const inversSMinus = sMinus.map((v) => 1 / v);
  const totalInvers = inversSMinus.reduce((s, v) => s + v, 0);
  const Q = sPlus.map((sp, i) => sp + totalSMinus / (sMinus[i] * totalInvers));

  // Tahap 6: utilitas kuantitatif Ui (%)
  const Qmax = Math.max(...Q);
  const U = Q.map((q) => (q / Qmax) * 100);

  // Perangkingan: Qi terbesar = peringkat 1
  const hasil = alternatives
    .map((a, i) => ({ kode: a.kode, nama: a.nama, sPlus: sPlus[i], sMinus: sMinus[i], Q: Q[i], U: U[i] }))
    .sort((p, q) => q.Q - p.Q)
    .map((h, idx) => ({ ...h, ranking: idx + 1 }));

  return { X, totalKolom, normal, terbobot, sPlus, sMinus, inversSMinus, totalSMinus, totalInvers, Q, Qmax, U, hasil };
}
