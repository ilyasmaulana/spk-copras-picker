"use client";

import { useMemo, useState } from "react";
import { RAMP_LEGEND, angka, fmt, skorKolom, warnaSkor } from "@/lib/ui";
import { useTooltip } from "./Tooltip";

/* ---------------- Langkah 1: Kriteria ---------------- */
export function KriteriaStep({ data, ubahData, totalBobot }) {
  const set = (i, key, val) => ubahData((d) => { d.kriteria[i][key] = val; return d; });
  const tambah = () => ubahData((d) => {
    const kode = "C" + (Math.max(0, ...d.kriteria.map((k) => +k.kode.slice(1))) + 1);
    d.kriteria.push({ kode, nama: "Kriteria baru", satuan: "", jenis: "benefit", bobot: 0 });
    d.alternatif.forEach((a) => (a.nilai[kode] = 1));
    return d;
  });
  const hapus = (i) => ubahData((d) => {
    const kode = d.kriteria[i].kode;
    d.kriteria.splice(i, 1);
    d.alternatif.forEach((a) => delete a.nilai[kode]);
    return d;
  });
  const ok = Math.abs(totalBobot - 1) < 1e-6;
  const maxB = Math.max(...data.kriteria.map((k) => Number(k.bobot) || 0), 0.01);

  return (
    <section className="card">
      <div className="cardhead">
        <div>
          <h2>Data Kriteria</h2>
          <p className="hint">Tentukan apa saja yang dinilai, seberapa penting (bobot), dan arahnya: <b>Benefit</b> semakin besar semakin baik, <b>Cost</b> semakin kecil semakin baik.</p>
        </div>
        <button className="ghost" onClick={tambah}>+ Tambah Kriteria</button>
      </div>
      <div className="scroll">
        <table className="tbl">
          <thead><tr><th>Kode</th><th>Nama Kriteria</th><th>Satuan</th><th>Jenis</th><th>Bobot</th><th className="wcol">Porsi bobot</th><th></th></tr></thead>
          <tbody>
            {data.kriteria.map((k, i) => (
              <tr key={k.kode}>
                <td className="code">{k.kode}</td>
                <td><input value={k.nama} onChange={(e) => set(i, "nama", e.target.value)} /></td>
                <td><input className="sm" value={k.satuan} onChange={(e) => set(i, "satuan", e.target.value)} /></td>
                <td>
                  <select className={"jenis " + k.jenis} value={k.jenis} onChange={(e) => set(i, "jenis", e.target.value)}>
                    <option value="benefit">▲ Benefit</option>
                    <option value="cost">▼ Cost</option>
                  </select>
                </td>
                <td><input className="num" type="number" step="0.01" min="0" value={k.bobot} onChange={(e) => set(i, "bobot", e.target.value)} /></td>
                <td className="wcol">
                  <div className="wbar"><div style={{ width: `${((Number(k.bobot) || 0) / maxB) * 100}%` }} /></div>
                  <span className="wpct">{Math.round((Number(k.bobot) || 0) * 100)}%</span>
                </td>
                <td><button className="del" onClick={() => hapus(i)} title="Hapus kriteria" aria-label={`Hapus ${k.kode}`}>✕</button></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={4} className="right">Total bobot</td><td className={ok ? "okc" : "bad"}>{fmt(totalBobot, 2)} {ok ? "✓" : "✗ harus 1,00"}</td><td colSpan={2}></td></tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

/* ---------------- Langkah 2: Alternatif ---------------- */
export function AlternatifStep({ data, ubahData }) {
  const [q, setQ] = useState("");
  const setNama = (i, v) => ubahData((d) => { d.alternatif[i].nama = v; return d; });
  const setNilai = (i, kode, v) => ubahData((d) => { d.alternatif[i].nilai[kode] = v; return d; });
  const tambah = () => ubahData((d) => {
    const kode = "A" + (Math.max(0, ...d.alternatif.map((a) => +a.kode.slice(1))) + 1);
    const nilai = {};
    d.kriteria.forEach((k) => (nilai[k.kode] = 1));
    d.alternatif.push({ kode, nama: "Picker baru", nilai });
    return d;
  });
  const hapus = (i) => ubahData((d) => { d.alternatif.splice(i, 1); return d; });
  const cari = q.trim().toLowerCase();

  return (
    <section className="card">
      <div className="cardhead">
        <div>
          <h2>Data Alternatif & Penilaian</h2>
          <p className="hint">Setiap baris adalah satu picker beserta nilainya pada setiap kriteria. Data simulasi kinerja 1 bulan (26 hari kerja); dasar pembentukannya ada di laporan BAB III.</p>
        </div>
        <div className="row">
          <input className="search" placeholder="Cari nama/kode…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="ghost" onClick={tambah}>+ Tambah</button>
        </div>
      </div>
      <div className="scroll">
        <table className="tbl">
          <thead>
            <tr><th>Kode</th><th>Nama Picker</th>
              {data.kriteria.map((k) => <th key={k.kode} title={k.nama}>{k.kode}<span className="th2">{k.satuan}</span></th>)}
              <th></th></tr>
          </thead>
          <tbody>
            {data.alternatif.map((a, i) => (!cari || (a.nama + " " + a.kode).toLowerCase().includes(cari)) && (
              <tr key={a.kode}>
                <td className="code">{a.kode}</td>
                <td><input value={a.nama} onChange={(e) => setNama(i, e.target.value)} /></td>
                {data.kriteria.map((k) => (
                  <td key={k.kode}><input className="num" type="number" step="any" value={a.nilai[k.kode]} onChange={(e) => setNilai(i, k.kode, e.target.value)} /></td>
                ))}
                <td><button className="del" onClick={() => hapus(i)} title="Hapus" aria-label={`Hapus ${a.kode}`}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---------------- Langkah 3: Matriks keputusan (heatmap) ---------------- */
export function MatriksStep({ data, onHitung }) {
  const tip = useTooltip();
  const [sortBy, setSortBy] = useState(null);
  const skor = useMemo(() => skorKolom(data.alternatif, data.kriteria), [data]);
  const rows = useMemo(() => {
    const r = [...data.alternatif];
    if (sortBy) r.sort((a, b) => skor[sortBy](b.nilai[sortBy]) - skor[sortBy](a.nilai[sortBy]));
    return r;
  }, [data, sortBy, skor]);

  return (
    <section className="card">
      <div className="cardhead">
        <div>
          <h2>Matriks Keputusan (X)</h2>
          <p className="hint">Warna menunjukkan posisi nilai dibanding picker lain pada kriteria yang sama. <b>Semakin gelap semakin baik</b>; untuk kriteria cost, nilai kecil diberi warna gelap. Klik judul kolom untuk mengurutkan dari yang terbaik.</p>
        </div>
        <div className="legend-ramp" aria-label="Legenda warna">
          <span>kurang baik</span>
          {RAMP_LEGEND.map((c) => <i key={c} style={{ background: c }} />)}
          <span>lebih baik</span>
        </div>
      </div>
      <div className="scroll">
        <table className="tbl heat">
          <thead>
            <tr>
              <th className={!sortBy ? "sorted" : ""}><button className="thbtn" onClick={() => setSortBy(null)}>Alternatif</button></th>
              {data.kriteria.map((k) => (
                <th key={k.kode} className={sortBy === k.kode ? "sorted" : ""}>
                  <button className="thbtn" onClick={() => setSortBy(k.kode)} title={`Urutkan: ${k.nama}`}>
                    {k.kode} <span className={"pill " + k.jenis}>{k.jenis === "benefit" ? "▲ benefit" : "▼ cost"}</span>
                    <span className="th2">{k.nama}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.kode}>
                <td className="code">{a.kode} <span className="muted">{a.nama}</span></td>
                {data.kriteria.map((k) => {
                  const s = skor[k.kode](a.nilai[k.kode]);
                  const c = warnaSkor(s);
                  return (
                    <td key={k.kode} className="num cell" style={{ background: c.bg, color: c.fg }}
                      onMouseMove={(e) => tip(e, <><b>{a.nama} ({a.kode})</b><br />{k.nama}: <b>{angka(a.nilai[k.kode])}</b> {k.satuan}<br />Posisi: {Math.round(s * 100)}% dari terburuk ke terbaik</>)}
                      onMouseLeave={() => tip(null)}>
                      {angka(a.nilai[k.kode])}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td>Bobot (w)</td>{data.kriteria.map((k) => <td key={k.kode} className="num">{angka(k.bobot)}</td>)}</tr></tfoot>
        </table>
      </div>
      <div className="cta">
        <p>Data siap? Jalankan enam langkah COPRAS untuk mendapatkan ranking.</p>
        <button className="primary" onClick={onHitung}>Hitung COPRAS →</button>
      </div>
    </section>
  );
}
