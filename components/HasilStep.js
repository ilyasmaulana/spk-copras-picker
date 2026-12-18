"use client";

import { useMemo, useState } from "react";
import { hitungCopras } from "@/lib/copras";
import { angka, fmt, id, skorKolom } from "@/lib/ui";
import { useTooltip } from "./Tooltip";

// Kekuatan & kelemahan satu picker dibanding picker lain (dari posisi nilai per kriteria)
function profil(a, kriteria, skor) {
  const s = kriteria.map((k) => ({ k, s: skor[k.kode](a.nilai[k.kode]), v: a.nilai[k.kode] }));
  const kuat = s.filter((x) => x.s >= 0.75).sort((p, q) => q.s - p.s || q.k.bobot - p.k.bobot).slice(0, 3);
  const lemah = s.filter((x) => x.s <= 0.3).sort((p, q) => p.s - q.s || q.k.bobot - p.k.bobot).slice(0, 2);
  const teks = (x) => `${x.k.nama.toLowerCase()} ${angka(x.v)}${x.k.satuan === "%" ? "%" : " " + x.k.satuan}`;
  return { kuat: kuat.map(teks), lemah: lemah.map(teks) };
}

/* ---------------- Langkah 5: Hasil ---------------- */
export function HasilStep({ data, h, onTelusuri }) {
  const tip = useTooltip();
  const [q, setQ] = useState("");
  const skor = useMemo(() => skorKolom(data.alternatif, data.kriteria), [data]);
  const byKode = Object.fromEntries(data.alternatif.map((a, i) => [a.kode, i]));
  const top = h.hasil.slice(0, 3);
  const best = top[0];
  const pBest = profil(data.alternatif[byKode[best.kode]], data.kriteria, skor);
  const maxQ = h.Qmax;
  const cari = q.trim().toLowerCase();

  return (
    <>
      <section className="hero">
        <div className="hero-main">
          <span className="label">Paling direkomendasikan</span>
          <strong>{best.nama}</strong>
          <span className="hero-sub">{best.kode} · Qi {fmt(best.Q)} · Ui 100% · peringkat 1 dari {h.hasil.length}</span>
          {pBest.kuat.length > 0 && <p className="why"><b>Unggul di:</b> {pBest.kuat.join(", ")}.</p>}
          {pBest.lemah.length > 0 && <p className="why muted-on-hero"><b>Catatan:</b> relatif lemah di {pBest.lemah.join(", ")}.</p>}
          <button className="ghost on-hero" onClick={() => onTelusuri(best.kode)}>Lihat perhitungannya →</button>
        </div>
        <div className="podium" aria-label="Tiga besar">
          {[top[1], top[0], top[2]].map((r) => r && (
            <button key={r.kode} className={"pod pod" + r.ranking} onClick={() => onTelusuri(r.kode)} title="Telusuri perhitungan">
              <span className="pod-name">{r.nama}</span>
              <span className="pod-u">{id(r.U, 2)}%</span>
              <span className="pod-block">#{r.ranking}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="cardhead">
          <div>
            <h2>Kenapa urutannya begini?</h2>
            <p className="hint">Panjang batang = nilai <b>Qi</b>. Qi tersusun dari dua bagian: <b>skor benefit (S+)</b> dan <b>bonus cost</b>, yaitu tambahan yang makin besar bila keterlambatan, komplain, dan waktu picking rendah. Arahkan kursor ke batang untuk detailnya.</p>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--s1)" }} />Skor benefit (S+)</span>
            <span><i style={{ background: "var(--s2)" }} />Bonus cost</span>
          </div>
        </div>
        <div className="chart" role="img" aria-label="Grafik batang Qi seluruh picker, terurut dari tertinggi">
          {h.hasil.map((r) => {
            const i = byKode[r.kode];
            const b = h.Q[i] - h.sPlus[i];
            const p = profil(data.alternatif[i], data.kriteria, skor);
            const content = (
              <>
                <b>#{r.ranking} {r.nama} ({r.kode})</b><br />
                Qi {fmt(r.Q)} · Ui {id(r.U, 2)}%<br />
                S+ {fmt(h.sPlus[i])} · bonus cost {fmt(b)}
                {p.kuat.length > 0 && <><br />Kuat: {p.kuat.join(", ")}</>}
                {p.lemah.length > 0 && <><br />Lemah: {p.lemah.join(", ")}</>}
              </>
            );
            return (
              <button key={r.kode} className={"bar-row" + (r.ranking === 1 ? " first" : "")} onClick={() => onTelusuri(r.kode)}
                onMouseMove={(e) => tip(e, content)} onMouseLeave={() => tip(null)}>
                <span className="bar-rank">{r.ranking}</span>
                <span className="bar-name">{r.nama}</span>
                <span className="bar-track">
                  <span className="seg s1" style={{ width: `${(h.sPlus[i] / maxQ) * 100}%` }} />
                  <span className="seg s2" style={{ width: `${(b / maxQ) * 100}%` }} />
                </span>
                <span className="bar-val">{id(r.U, 2)}%</span>
              </button>
            );
          })}
        </div>
        <p className="note">Pada data ini rentang S+ antar picker sempit, sedangkan bonus cost sangat bervariasi. Karena itu jumlah komplain dan keterlambatan paling menentukan urutan.</p>
      </section>

      <section className="card">
        <div className="cardhead">
          <h2>Tabel perangkingan</h2>
          <input className="search" placeholder="Cari nama/kode…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>Rank</th><th>Kode</th><th>Nama Picker</th><th className="num">S+i</th><th className="num">S−i</th><th className="num">Qi</th><th className="num">Ui (%)</th></tr></thead>
            <tbody>
              {h.hasil.filter((r) => !cari || (r.nama + " " + r.kode).toLowerCase().includes(cari)).map((r) => (
                <tr key={r.kode} className={r.ranking === 1 ? "sel" : ""} onClick={() => onTelusuri(r.kode)} title="Klik untuk menelusuri perhitungan">
                  <td className="code">{r.ranking}</td><td className="code">{r.kode}</td><td>{r.nama}</td>
                  <td className="num">{fmt(r.sPlus)}</td><td className="num">{fmt(r.sMinus)}</td>
                  <td className="num">{fmt(r.Q)}</td><td className="num strong">{id(r.U, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ---------------- Langkah 6: Simulasi bobot ---------------- */
export function SimulasiStep({ data, h }) {
  const awal = Object.fromEntries(data.kriteria.map((k) => [k.kode, Number(k.bobot)]));
  const [w, setW] = useState(awal);
  const total = Object.values(w).reduce((s, v) => s + v, 0);
  const sim = useMemo(() => {
    if (total <= 0) return null;
    const kr = data.kriteria.map((k) => ({ ...k, bobot: w[k.kode] / total })); // dinormalisasi agar total = 1
    return hitungCopras(data.alternatif, kr);
  }, [w, total, data]);
  const rankAwal = Object.fromEntries(h.hasil.map((r) => [r.kode, r.ranking]));
  const berubah = JSON.stringify(w) !== JSON.stringify(awal);

  return (
    <section className="card">
      <div className="cardhead">
        <div>
          <h2>Simulasi bobot (analisis sensitivitas)</h2>
          <p className="hint">Geser bobot untuk melihat apakah ranking berubah. Bobot otomatis dinormalisasi supaya totalnya 1. Simulasi ini <b>tidak mengubah data</b>; hasil resmi tetap memakai bobot di langkah Kriteria.</p>
        </div>
        <button className="ghost" disabled={!berubah} onClick={() => setW(awal)}>Kembalikan bobot awal</button>
      </div>
      <div className="sim">
        <div className="sliders">
          {data.kriteria.map((k) => (
            <label key={k.kode} className="slider">
              <span className="sl-top"><b>{k.kode}</b> {k.nama} <span className={"pill " + k.jenis}>{k.jenis === "benefit" ? "▲" : "▼"}</span></span>
              <input type="range" min="0" max="0.5" step="0.01" value={w[k.kode]} onChange={(e) => setW({ ...w, [k.kode]: Number(e.target.value) })} aria-label={`Bobot ${k.nama}`} />
              <span className="sl-val">{total > 0 ? Math.round((w[k.kode] / total) * 100) : 0}%{Math.abs(w[k.kode] - awal[k.kode]) > 1e-9 && <span className="was"> (awal {Math.round(awal[k.kode] * 100)}%)</span>}</span>
            </label>
          ))}
        </div>
        <div className="sim-res">
          {!sim ? <p className="bad">Semua bobot nol; naikkan minimal satu bobot.</p> : (
            <>
              <h3>Ranking hasil simulasi</h3>
              <ol className="simlist">
                {sim.hasil.map((r) => {
                  const d = rankAwal[r.kode] - r.ranking;
                  return (
                    <li key={r.kode} className={r.ranking === 1 ? "first" : ""}>
                      <span className="sl-rank">{r.ranking}</span>
                      <span className="sl-name">{r.nama} <span className="muted">{r.kode}</span></span>
                      <span className={"delta " + (d > 0 ? "up" : d < 0 ? "down" : "same")} title={`Peringkat awal: ${rankAwal[r.kode]}`}>
                        {d > 0 ? `▲ ${d}` : d < 0 ? `▼ ${-d}` : "–"}
                      </span>
                      <span className="sl-u">{id(r.U, 1)}%</span>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
