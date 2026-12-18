"use client";

import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext(() => {});

// Tooltip sederhana yang mengikuti kursor. Panggil show(event, isi) / show(null) untuk menyembunyikan.
export function TooltipProvider({ children }) {
  const [tip, setTip] = useState(null);
  useEffect(() => {
    const hide = () => setTip(null);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("click", hide, true);
    return () => { window.removeEventListener("scroll", hide, true); window.removeEventListener("click", hide, true); };
  }, []);
  const show = (e, content) => setTip(e && content ? { x: e.clientX, y: e.clientY, content } : null);
  return (
    <Ctx.Provider value={show}>
      {children}
      {tip && (
        <div className="tooltip" style={{ left: Math.min(tip.x + 14, (typeof window !== "undefined" ? window.innerWidth : 1200) - 260), top: tip.y + 14 }}>
          {tip.content}
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useTooltip = () => useContext(Ctx);
