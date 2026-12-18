"use client";

import { useEffect, useState } from "react";
import dataset from "@/lib/dataset.json";
import { hitungCopras, validate } from "@/lib/copras";
import { TooltipProvider } from "@/components/Tooltip";
import { AlternatifStep, KriteriaStep, MatriksStep } from "@/components/DataSteps";
import { PerhitunganStep } from "@/components/PerhitunganStep";
import { HasilStep, SimulasiStep } from "@/components/HasilStep";

const STORAGE_KEY = "spk-copras-picker-v1";

// Ubah format dataset.json ({C1: .., C2: ..}) menjadi {kode, nama, nilai: {...}}
function dataAwal() {
  return {
    kriteria: dataset.kriteria.map((k) => ({ ...k })),
    alternatif: dataset.alternatif.map((a) => {
      const nilai = {};
      dataset.kriteria.forEach((k) => (nilai[k.kode] = a[k.kode]));
      return { kode: a.kode, nama: a.nama, nilai };
    }),
  };
}

const STEPS = [
  { id: "kriteria", label: "Kriteria", sub: "Bobot & jenis" },
  { id: "alternatif", label: "Alternatif", sub: "Data picker" },
  { id: "matriks", label: "Matriks", sub: "Peta nilai" },
  { id: "perhitungan", label: "Perhitungan", sub: "6 langkah COPRAS", hasil: true },
  { id: "hasil", label: "Hasil", sub: "Ranking & rekomendasi", hasil: true },
  { id: "simulasi", label: "Simulasi", sub: "Uji bobot", hasil: true },
];

export default function Home() {
  const [data, setData] = useState(dataAwal);
  const [step, setStep] = useState("kriteria");
  const [hasil, setHasil] = useState(null);
  const [errors, setErrors] = useState([]);
  const [pilih, setPilih] = useState("A20");

  // Simpan/muat data di browser (localStorage) supaya perubahan tidak hilang saat refresh
  useEffect(() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s) setData(JSON.parse(s));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }, [data]);

  const ubahData = (fn) => {
    setData((d) => fn(structuredClone(d)));
    setHasil(null); // data berubah → hasil lama tidak berlaku
  };

  const prosesHitung = () => {
    const errs = validate(data.alternatif, data.kriteria);
    setErrors(errs);
    if (errs.length) return setHasil(null);
    const h = hitungCopras(data.alternatif, data.kriteria);
    setHasil(h);
    if (!data.alternatif.some((a) => a.kode === pilih)) setPilih(h.hasil[0].kode);
    setStep("hasil");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetData = () => {
    if (!confirm("Kembalikan semua data ke dataset awal?")) return;
    setData(dataAwal());
    setHasil(null);
    setErrors([]);
    setStep("kriteria");
  };

  const telusuri = (kode) => {
    setPilih(kode);
    setStep("perhitungan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalBobot = data.kriteria.reduce((s, k) => s + Number(k.bobot), 0);
  const nBen = data.kriteria.filter((k) => k.jenis === "benefit").length;
  const idx = STEPS.findIndex((s) => s.id === step);

  return (
    <TooltipProvider>
      <main className="wrap">
        <header className="top">
          <div>
            <p className="eyebrow">Sistem Pendukung Keputusan · Metode COPRAS</p>
            <h1>Pemilihan Picker Terbaik</h1>
            <div className="stats">
              <span><b>{data.alternatif.length}</b> picker</span>
              <span><b>{data.kriteria.length}</b> kriteria ({nBen} benefit, {data.kriteria.length - nBen} cost)</span>
              <span>Total bobot <b className={Math.abs(totalBobot - 1) < 1e-6 ? "" : "bad"}>{totalBobot.toFixed(2).replace(".", ",")}</b></span>
              <span className={hasil ? "okc" : "muted"}>{hasil ? "● Sudah dihitung" : "○ Belum dihitung"}</span>
            </div>
          </div>
          <div className="actions">
            <button className="ghost" onClick={resetData}>Reset Data</button>
            <button className="primary" onClick={prosesHitung}>Hitung COPRAS</button>
          </div>
        </header>

        {errors.length > 0 && (
          <div className="alert" role="alert">
            <strong>Data belum bisa dihitung:</strong>
            <ul>{errors.slice(0, 8).map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        )}

        <nav className="stepper" aria-label="Langkah">
          {STEPS.map((s, n) => {
            const locked = s.hasil && !hasil;
            return (
              <button key={s.id} className={"step" + (step === s.id ? " active" : "") + (n < idx ? " done" : "")}
                disabled={locked} onClick={() => setStep(s.id)} title={locked ? "Tekan Hitung COPRAS dulu" : ""}>
                <span className="step-no">{n + 1}</span>
                <span className="step-txt"><span className="step-label">{s.label}</span><span className="step-sub">{locked ? "Hitung dulu" : s.sub}</span></span>
              </button>
            );
          })}
        </nav>

        {step === "kriteria" && <KriteriaStep data={data} ubahData={ubahData} totalBobot={totalBobot} />}
        {step === "alternatif" && <AlternatifStep data={data} ubahData={ubahData} />}
        {step === "matriks" && <MatriksStep data={data} onHitung={prosesHitung} />}
        {step === "perhitungan" && hasil && <PerhitunganStep data={data} h={hasil} pilih={pilih} setPilih={setPilih} />}
        {step === "hasil" && hasil && <HasilStep data={data} h={hasil} onTelusuri={telusuri} />}
        {step === "simulasi" && hasil && <SimulasiStep data={data} h={hasil} />}

        {idx < 2 && (
          <div className="next">
            <button className="ghost" onClick={() => setStep(STEPS[idx + 1].id)}>Lanjut: {STEPS[idx + 1].label} →</button>
          </div>
        )}
      </main>
    </TooltipProvider>
  );
}
