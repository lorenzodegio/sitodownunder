import Image from "next/image";
import Link from "next/link";
import { Lucine } from "@/components/Lucine";
import { MenuMobile } from "@/components/MenuMobile";
import { NavPagine } from "@/components/NavPagine";
import { site } from "@/content/site";
import { nataleAttivo } from "@/lib/natale";
import { pagineNav, vociMobile } from "@/lib/navigazione";
import { faseDecorazione } from "@/lib/season";
import { whatsappLink } from "@/lib/whatsapp";

export async function Header({ testaChiara = false }: { testaChiara?: boolean }) {
  const fase = await faseDecorazione();
  const natale = nataleAttivo();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="logo" href="/" aria-label="Down Under Cafè, home">
          <Image className="logo-tondo" src="/logo-duc.svg" alt="" width={40} height={40} unoptimized priority />
          <span className="logo-parola">
            {site.logo.word} <span className="logo-cafe">{site.logo.cafe}</span>
          </span>
        </Link>
        <NavPagine pagine={pagineNav(natale)} />
        <div className="header-tools">
          <a className="btn-secondario btn-header" href={site.phone.tel}>
            {site.header.cta}
          </a>
          <MenuMobile
            voci={vociMobile(natale)}
            motto={site.hero.lines.join(" ")}
            chiama={{ href: site.phone.tel, label: "Chiama" }}
            whatsapp={{ href: whatsappLink("Ciao, vorrei prenotare un tavolo."), label: "Prenota su WhatsApp" }}
          />
        </div>
      </div>
      {fase === "natale" ? <Lucine suChiaro={testaChiara} /> : null}
    </header>
  );
}
