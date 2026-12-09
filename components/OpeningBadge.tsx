"use client";

import { useOpeningStatus } from "@/components/useOpeningStatus";

export function OpeningBadge() {
  const status = useOpeningStatus();

  const lungo = status.festivo?.testo ?? status.text;
  const breve = status.festivo?.breve;

  return (
    <div className="in status">
      <span className={`dot status-dot is-${status.kind}${status.festivo ? " is-feste" : ""}`} aria-hidden="true" />
      <span className={breve ? "status-lungo" : undefined} aria-live="polite">
        {lungo}
      </span>
      {breve ? <span className="status-breve">{breve}</span> : null}
    </div>
  );
}
