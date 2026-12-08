"use client";

import { Mail, MessageCircle } from "lucide-react";
import { Logo } from "@/components/art/Logo";
import { CONTACT } from "@/lib/contact";
import { useHome } from "./context";
import { useNavLinks } from "./Navbar";

export default function Footer() {
  const { t, lang } = useHome();
  const links = [...useNavLinks(), { href: "#elaqe", label: t.nav.contact }];
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/10 bg-navy">
      <div className="container-x flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo tone="dark" />
          <p className="mt-4 text-sm leading-relaxed text-slate-400">{t.footer.about}</p>
          <div className="mt-5 flex flex-col gap-2 text-sm">
            <a
              href={CONTACT.whatsappUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-slate-300 hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" /> {CONTACT.whatsappDisplay}
            </a>
            <a href={CONTACT.mailto(lang)} className="inline-flex items-center gap-2 text-slate-300 hover:text-white">
              <Mail className="h-4 w-4 text-sky-400" aria-hidden="true" /> {CONTACT.email}
            </a>
          </div>
        </div>
        <nav aria-label={t.nav.footerNav} className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-slate-300 transition hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <span>
            © {year} RoboBala. {t.footer.rights}
          </span>
          <span>{t.footer.madeBy}</span>
        </div>
      </div>
    </footer>
  );
}
