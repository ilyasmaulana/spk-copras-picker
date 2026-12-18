// Helper tampilan (bukan bagian dari perhitungan COPRAS)

export const fmt = (x, d = 6) => (Number.isFinite(x) ? x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }) : "-");
// Angka data mentah apa adanya, dengan koma desimal
export const angka = (v) => (Number.isFinite(Number(v)) && v !== "" ? Number(v).toLocaleString("id-ID", { maximumFractionDigits: 4, useGrouping: false }) : String(v));
export const id = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }) : "-");

// Skor 0..1 per kolom untuk heatmap: 1 = paling baik.
// Benefit: nilai besar = baik. Cost: nilai kecil = baik.
export function skorKolom(alternatif, kriteria) {
  const skor = {};
  for (const k of kriteria) {
    const vals = alternatif.map((a) => Number(a.nilai[k.kode]));
    const min = Math.min(...vals), max = Math.max(...vals);
    skor[k.kode] = (v) => {
      if (max === min) return 0.5;
      const t = (Number(v) - min) / (max - min);
      return k.jenis === "benefit" ? t : 1 - t;
    };
  }
  return skor;
}

// Skala biru berurutan (terang = kurang baik, gelap = lebih baik)
const RAMP = ["#e8f1fc", "#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#0f4a96"];
export function warnaSkor(s) {
  const i = Math.min(RAMP.length - 1, Math.max(0, Math.round(s * (RAMP.length - 1))));
  return { bg: RAMP[i], fg: i >= 4 ? "#ffffff" : "#1d2430" };
}
export const RAMP_LEGEND = RAMP;
