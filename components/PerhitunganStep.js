"use client";

import { useState } from "react";
import { angka, fmt } from "@/lib/ui";

/* Langkah 4: Perhitungan — telusuri satu picker, lalu tabel lengkap bisa dibuka */
export function PerhitunganStep({ data, h, pilih, setPilih }) {
  const i = Math.max(0, data.alternatif.findIndex((a) => a.kode === pilih));
  const a = data.alternatif[i];
  const ben = data.kriteria.map((k, j) => ({ k, j })).filter((x) => x.k.jenis === "benefit");
  const cost = data.kriteria.map((k, j) => ({ k, j })).filter((x) => x.k.jenis === "cost");
  const rank = h.hasil.find((r) => r.kode === a.kode).ranking;
  const bonus = h.Q[i] - h.sPlus[i];

  return (
    <>
      <section className="card">
        <div className="cardhead">
          <div>
            <h2>Telusuri perhitungan satu picker</h2>
            <p className="hint">Pilih satu picker untuk melihat angkanya berjalan dari data mentah sampai nilai akhir. Berguna untuk mencocokkan dengan hitungan manual.</p>
          </div>
          <select className="picker" value={a.kode} onChange={(e) => setPilih(e.target.value)} aria-label="Pilih picker">
            {h.hasil.map((r) => <option key={r.kode} value={r.kode}>#{r.ranking} · {r.kode} · {r.nama}</option>)}
          </select>
        </div>

        <ol className="steps-trace">
          <li>
            <div className="st-head"><span className="st-no">2–3</span><div><b>Normalisasi lalu dikali bobot</b><p>Nilai dibagi total kolomnya agar semua kriteria berskala sama (X* = X / ΣX), lalu dikali bobot (d = X* × w).</p></div></div>
            <div className="scroll">
              <table className="tbl trace">
                <thead><tr><th>Kriteria</th><th>Jenis</th><th className="num">Nilai X</th><th className="num">ΣX</th><th className="num">X* = X/ΣX</th><th className="num">w</th><th className="num">d = X*×w</th></tr></thead>
                <tbody>
                  {data.kriteria.map((k, j) => (
                    <tr key={k.kode}>
                      <td><b>{k.kode}</b> <span className="muted">{k.nama}</span></td>
                      <td><span className={"pill " + k.jenis}>{k.jenis === "benefit" ? "▲ benefit" : "▼ cost"}</span></td>
                      <td className="num">{angka(h.X[i][j])}</td>
                      <td className="num">{fmt(h.totalKolom[j], 2)}</td>
                      <td className="num">{fmt(h.normal[i][j])}</td>
                      <td className="num">{angka(k.bobot)}</td>
                      <td className="num strong">{fmt(h.terbobot[i][j])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </li>
          <li>
            <div className="st-head"><span className="st-no">4</span><div><b>Jumlahkan per jenis</b><p>S+ menjumlahkan d pada kriteria benefit, S− pada kriteria cost.</p></div></div>
            <div className="formula">
              <div>S+ = {ben.map((x) => fmt(h.terbobot[i][x.j])).join(" + ")} = <b>{fmt(h.sPlus[i])}</b></div>
              <div>S− = {cost.map((x) => fmt(h.terbobot[i][x.j])).join(" + ")} = <b>{fmt(h.sMinus[i])}</b></div>
            </div>
          </li>
          <li>
            <div className="st-head"><span className="st-no">5</span><div><b>Bobot relatif Qi</b><p>S+ ditambah “bonus” yang makin besar bila S− kecil (nilai cost rendah = lebih baik).</p></div></div>
            <div className="formula">
              <div>Qi = S+ + ΣS− / (S− × Σ(1/S−))</div>
              <div>Qi = {fmt(h.sPlus[i])} + {fmt(h.totalSMinus)} / ({fmt(h.sMinus[i])} × {fmt(h.totalInvers, 4)})</div>
              <div>Qi = {fmt(h.sPlus[i])} + {fmt(bonus)} = <b>{fmt(h.Q[i])}</b></div>
            </div>
          </li>
          <li>
            <div className="st-head"><span className="st-no">6</span><div><b>Utilitas Ui</b><p>Qi dibandingkan dengan Qi tertinggi, jadi picker terbaik selalu 100%.</p></div></div>
            <div className="formula">
              <div>Ui = {fmt(h.Q[i])} / {fmt(h.Qmax)} × 100% = <b>{fmt(h.U[i], 2)}%</b> → peringkat <b>{rank}</b> dari {h.hasil.length}</div>
            </div>
          </li>
        </ol>
      </section>

      <section className="card">
        <h2>Tabel lengkap semua picker</h2>
        <p className="hint">Klik untuk membuka. Baris picker yang sedang ditelusuri ditandai.</p>
        <Lipat title="Langkah 2: Matriks ternormalisasi (X* = X / ΣX)">
          <Matriks data={data} M={h.normal} sel={i} footer={{ label: "Σ X", values: h.totalKolom, d: 2 }} />
        </Lipat>
        <Lipat title="Langkah 3: Matriks ternormalisasi terbobot (d = X* × w)">
          <Matriks data={data} M={h.terbobot} sel={i} />
        </Lipat>
        <Lipat title="Langkah 4–6: S+, S−, Qi, dan Ui" open>
          <div className="scroll">
            <table className="tbl">
              <thead><tr><th>Alt.</th><th className="num">S+i</th><th className="num">S−i</th><th className="num">1/S−i</th><th className="num">Qi</th><th className="num">Ui (%)</th></tr></thead>
              <tbody>
                {data.alternatif.map((x, r) => (
                  <tr key={x.kode} className={r === i ? "sel" : ""} onClick={() => setPilih(x.kode)}>
                    <td className="code">{x.kode}</td><td className="num">{fmt(h.sPlus[r])}</td><td className="num">{fmt(h.sMinus[r])}</td>
                    <td className="num">{fmt(h.inversSMinus[r], 4)}</td><td className="num">{fmt(h.Q[r])}</td><td className="num">{fmt(h.U[r], 2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td>Σ / maks</td><td></td><td className="num">{fmt(h.totalSMinus)}</td><td className="num">{fmt(h.totalInvers, 4)}</td><td className="num">Qmax {fmt(h.Qmax)}</td><td></td></tr></tfoot>
            </table>
          </div>
        </Lipat>
      </section>
    </>
  );
}

function Lipat({ title, children, open = false }) {
  const [o, setO] = useState(open);
  return (
    <div className={"fold" + (o ? " open" : "")}>
      <button className="fold-head" onClick={() => setO(!o)} aria-expanded={o}><span>{o ? "▾" : "▸"}</span> {title}</button>
      {o && <div className="fold-body">{children}</div>}
    </div>
  );
}

function Matriks({ data, M, sel, footer }) {
  return (
    <div className="scroll">
      <table className="tbl">
        <thead><tr><th>Alt.</th>{data.kriteria.map((k) => <th key={k.kode} className="num">{k.kode}</th>)}</tr></thead>
        <tbody>
          {M.map((row, r) => (
            <tr key={r} className={r === sel ? "sel" : ""}><td className="code">{data.alternatif[r].kode}</td>{row.map((v, j) => <td key={j} className="num">{fmt(v)}</td>)}</tr>
          ))}
        </tbody>
        {footer && <tfoot><tr><td>{footer.label}</td>{footer.values.map((v, j) => <td key={j} className="num">{fmt(v, footer.d)}</td>)}</tr></tfoot>}
      </table>
    </div>
  );
}
