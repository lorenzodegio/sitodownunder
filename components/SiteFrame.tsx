import type { ReactNode } from "react";
import { AvvisoChiusure } from "@/components/AvvisoChiusure";
import { CallBar } from "@/components/CallBar";
import { Cucitura } from "@/components/Cucitura";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export function SiteFrame({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div className="page" id={id}>
      <AvvisoChiusure />
      <Header />
      <main>{children}</main>
      <Cucitura da="fondo" a="ink" motivo="lunga" />
      <Footer />
      <CallBar />
    </div>
  );
}
