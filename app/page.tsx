import { Cucitura } from "@/components/Cucitura";
import { Hero } from "@/components/Hero";
import { LaProposta } from "@/components/LaProposta";
import { PuntiForti } from "@/components/PuntiForti";
import { SiteFrame } from "@/components/SiteFrame";
import { nataleAttivo } from "@/lib/natale";
import { scriptAncoreVecchie } from "@/lib/navigazione";
import { loadSlotVista } from "@/lib/slot-vista";

export const revalidate = 3600;

export default async function HomePage() {
  const vista = await loadSlotVista();

  return (
    <SiteFrame id="top" fineScura>
      {/* Le vecchie ancore (/#menu, /#pranzo…) stanno su QR code e Instagram: portano alla pagina nuova. */}
      <script dangerouslySetInnerHTML={{ __html: scriptAncoreVecchie(nataleAttivo()) }} />
      <Hero />
      <LaProposta vista={vista} />
      <Cucitura da="fondo" a="ink" motivo="mare" />
      <PuntiForti />
    </SiteFrame>
  );
}
