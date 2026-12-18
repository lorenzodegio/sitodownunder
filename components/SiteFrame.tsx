import type { ReactNode } from "react";
import { AvvisoChiusure } from "@/components/AvvisoChiusure";
import { Cucitura } from "@/components/Cucitura";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OndaTratteggiata } from "@/components/OndaTratteggiata";

/**
 * `fineScura`: l'ultima sezione della pagina è inchiostro come il footer.
 * Allora niente onda piena: le due sezioni diventano una, divise da un'ondina tratteggiata.
 */
export function SiteFrame({ children, id, fineScura = false }: { children: ReactNode; id?: string; fineScura?: boolean }) {
  return (
    <div className="page" id={id}>
      <AvvisoChiusure />
      <Header />
      <main>{children}</main>
      {fineScura ? <OndaTratteggiata /> : <Cucitura da="fondo" a="ink" motivo="lunga" />}
      <Footer />
    </div>
  );
}
