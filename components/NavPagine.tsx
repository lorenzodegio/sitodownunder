"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { paginaAttiva, type Pagina } from "@/lib/navigazione";

export function NavPagine({ pagine }: { pagine: readonly Pagina[] }) {
  const pathname = usePathname() ?? "/";
  return (
    <nav className="nav-links" aria-label="Pagine">
      {pagine.map((pagina) => {
        const attiva = paginaAttiva(pathname, pagina.href);
        return (
          <Link
            key={pagina.href}
            href={pagina.href}
            className={attiva ? "nav-link is-attiva" : "nav-link"}
            aria-current={attiva ? "page" : undefined}
          >
            {pagina.label}
          </Link>
        );
      })}
    </nav>
  );
}
