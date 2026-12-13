"use client";

import { useEffect, useState } from "react";
import { useOpeningStatus } from "@/components/useOpeningStatus";
import { site, type Weekday } from "@/content/site";
import { settimanaOre, type SettimanaOre } from "@/data/chiusure";
import { hoursPlaceholder } from "@/data/locale";
import { formatDayRanges } from "@/lib/opening";

function uguale(a: SettimanaOre, b: SettimanaOre): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function HoursTable({ iniziale }: { iniziale: SettimanaOre }) {
  const status = useOpeningStatus();
  const [settimana, setSettimana] = useState(iniziale);

  useEffect(() => {
    const update = () => {
      const next = settimanaOre();
      setSettimana((prev) => (uguale(prev, next) ? prev : next));
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rv hours-card">
      {settimana.righe.map((riga) => {
        const today = riga.day === status.today;
        const ore = riga.ore ?? (site.hours ? site.hours[riga.day as Weekday] : null);
        return (
          <div key={riga.day} className={today ? "hours-row is-today" : "hours-row"}>
            <span>
              <span className={riga.timbro ? "hours-nome is-chiuso" : "hours-nome"}>
                {riga.nome}
                {!settimana.datata && today ? site.openingCopy.todaySuffix : ""}
              </span>
              {riga.nota ? <span className="hours-nota">{riga.nota}</span> : null}
            </span>
            {riga.timbro ? (
              <span className="feste-timbro is-chiusi">{riga.timbro}</span>
            ) : (
              <span className="hours-time">{ore ? formatDayRanges(ore) : hoursPlaceholder}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
