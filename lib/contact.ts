import { DICTS, type Lang } from "./i18n";

export const CONTACT = {
  whatsappDisplay: "+994 10 444 28 44",
  email: "yusifrn@code.edu.az",
  /** WhatsApp chat with a ready greeting in the visitor's language. */
  whatsappUrl: (lang: Lang = "az") => `https://wa.me/994104442844?text=${encodeURIComponent(DICTS[lang].contact.waMessage)}`,
  mailto: (lang: Lang = "az") => `mailto:yusifrn@code.edu.az?subject=${encodeURIComponent(DICTS[lang].contact.mailSubject)}`,
} as const;
