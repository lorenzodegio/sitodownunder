import { fiocchiProposta, neveProposta } from "@/lib/neve-proposta";

/** Nastro, fiocco e neve sul bordo. Solo nella fase Natale. */
export function BordoProposta({ id }: { id: string }) {
  const neve = neveProposta(id);
  return (
    <>
      <svg className="proposta-neve" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
        <path d={neve.ombra} fill="#9FB4BD" opacity="0.3" transform="translate(0 0.9)" />
        <path d={neve.corpo} fill="#FFFFFF" />
        <path d={neve.luce} fill="none" stroke="#E4EEF2" strokeWidth="0.8" opacity="0.9" />
      </svg>
      <svg className="proposta-nastro" viewBox="0 0 60 60" aria-hidden="true">
        <path d="M37 0 L0 37" stroke="#B5372E" strokeWidth="4.5" strokeLinecap="butt" />
        <path d="M37 0 L0 37" stroke="#8E2A23" strokeWidth="4.5" opacity="0.25" transform="translate(1.2 1.2)" />
      </svg>
      <svg className="proposta-fiocco" viewBox="0 0 120 70" aria-hidden="true">
        <path d="M60 36C44 14 14 6 8 22s22 26 52 14z" fill="#B5372E" stroke="#8E2A23" strokeWidth="3" />
        <path d="M60 36C76 14 106 6 112 22s-22 26-52 14z" fill="#B5372E" stroke="#8E2A23" strokeWidth="3" />
        <path d="M55 42l-12 22M65 42l12 22" stroke="#B5372E" strokeWidth="9" strokeLinecap="round" />
        <rect x="51" y="28" width="18" height="16" rx="5" fill="#8E2A23" />
      </svg>
    </>
  );
}

/** Due fiocchetti bianchi sulla foto. */
export function FiocchiProposta({ id }: { id: string }) {
  return (
    <>
      {fiocchiProposta(id).map((fiocco) => (
        <svg
          key={`${fiocco.left}-${fiocco.top}`}
          className="proposta-stellina"
          viewBox="-10 -10 20 20"
          aria-hidden="true"
          style={{ left: fiocco.left, top: fiocco.top, width: fiocco.size, height: fiocco.size }}
        >
          <path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ))}
    </>
  );
}
