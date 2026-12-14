"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { strisciaFeste, type StrisciaFeste } from "@/data/chiusure";

function uguale(a: StrisciaFeste | null, b: StrisciaFeste | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function AvvisoChiusureVivo({ iniziale }: { iniziale: StrisciaFeste }) {
  const [striscia, setStriscia] = useState<StrisciaFeste | null>(iniziale);

  useEffect(() => {
    const update = () => {
      const next = strisciaFeste();
      setStriscia((prev) => (uguale(prev, next) ? prev : next));
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!striscia) return null;

  return (
    <aside className={`feste-striscia${striscia.restoBreve ? " has-breve" : ""}`} aria-label="Avviso orari delle feste">
      <span className={`feste-timbro is-${striscia.tono}`}>{striscia.timbro}</span>
      <span className="feste-striscia-testo">
        <strong>{striscia.forte}</strong> <span className="feste-resto">{striscia.resto}</span>
        {striscia.restoBreve ? <span className="feste-resto-breve">{striscia.restoBreve}</span> : null}
      </span>
      <Link className="feste-striscia-link" href="/contatti#orari-feste">
        <span className="feste-link">Orari delle feste →</span>
        <span className="feste-link-breve">Orari →</span>
      </Link>
    </aside>
  );
}
