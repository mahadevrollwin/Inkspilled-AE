"use client";

import { useState } from "react";
import Image from "@/components/SeoImage";
import LocaleLink from "@/components/LocaleLink";
import { useDictionary } from "@/i18n/locale-context";
import { SERVICE_MENU_ITEMS } from "@/data/services";
import { INKSPILLED_CONTACT } from "@/lib/chatbot-knowledge";
import ShowreelModal, { SHOWREEL_VIDEO_SRC } from "@/components/ShowreelModal";

const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "#",
    icon: (
      <svg viewBox="0 0 448 512" aria-hidden className="h-4 w-4 fill-current">
        <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.83-48.3 93.97 0 111.3 61.9 111.3 142.3V448z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#",
    icon: (
      <svg viewBox="0 0 448 512" aria-hidden className="h-4 w-4 fill-current">
        <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "#",
    icon: (
      <svg viewBox="0 0 512 512" aria-hidden className="h-4 w-4 fill-current">
        <path d="M512 256C512 114.6 397.4 0 256 0S0 114.6 0 256c0 120 82.7 220.8 194.2 248.5V334.2h-56.6v-78.2h56.6v-61.3c0-56.4 33.5-87.3 84.5-87.3 24.5 0 50.1 4.4 50.1 4.4v55.4h-28.2c-27.8 0-36.5 17.3-36.5 35v42h62.3l-10 78.2h-52.4v170.3C429.3 476.8 512 376 512 256z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "#",
    icon: (
      <svg viewBox="0 0 576 512" aria-hidden className="h-4 w-4 fill-current">
        <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z" />
      </svg>
    ),
  },
] as const;

const HEADING_CLASS = "font-display text-[15px] font-bold text-white";
const LINK_CLASS =
  "font-body text-[13px] leading-snug text-white/90 transition-opacity hover:text-white hover:opacity-100";

function FooterLogo() {
  return (
    <a
      href="#"
      aria-label="Back to top"
      className="inline-block transition-opacity hover:opacity-85"
    >
      <Image
        src="/inkspilled-creative-agency-mark.png"
        alt="Inkspilled creative agency mark"
        width={110}
        height={136}
        className="h-auto w-[110px] shrink-0 object-contain"
      />
    </a>
  );
}

function FooterLinkList({
  items,
  onPortfolioClick,
}: {
  items: readonly { label: string; href: string }[];
  onPortfolioClick?: () => void;
}) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`}>
          {item.href === "#" && onPortfolioClick ? (
            <button
              type="button"
              onClick={onPortfolioClick}
              className={`${LINK_CLASS} bg-transparent p-0 text-start`}
            >
              {item.label}
            </button>
          ) : (
            <LocaleLink href={item.href} className={LINK_CLASS}>
              {item.label}
            </LocaleLink>
          )}
        </li>
      ))}
    </ul>
  );
}

function FooterContact() {
  const t = useDictionary();
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center gap-3">
        {SOCIAL_LINKS.map(({ label, href, icon }) => (
          <a
            key={label}
            href={href}
            aria-label={label}
            className="grid h-8 w-8 place-items-center rounded-tl-[8px] rounded-tr-none rounded-br-[8px] rounded-bl-[8px] border border-white text-white transition-opacity hover:opacity-75"
          >
            {icon}
          </a>
        ))}
      </div>
      <address className="space-y-1.5 not-italic">
        <p className="font-body text-[13px] leading-relaxed text-white/90">
          {t.footer.addressLine1}
          <br />
          {t.footer.addressLine2}
        </p>
        <p
          dir="ltr"
          className="w-fit font-body text-[13px] leading-relaxed text-white/90"
        >
          {INKSPILLED_CONTACT.phoneMobile}
        </p>
        {INKSPILLED_CONTACT.phoneOffice !== INKSPILLED_CONTACT.phoneMobile ? (
          <p
            dir="ltr"
            className="w-fit font-body text-[13px] leading-relaxed text-white/90"
          >
            {INKSPILLED_CONTACT.phoneOffice}
          </p>
        ) : null}
      </address>
    </div>
  );
}

export default function Footer() {
  const [showreelOpen, setShowreelOpen] = useState(false);
  const t = useDictionary();
  const serviceLinks = SERVICE_MENU_ITEMS.map((item, index) => ({
    label: t.services.menu[index] || item.title,
    href: item.href,
  }));
  const quickLinks = [
    { label: t.nav.about, href: "/about" },
    { label: t.footer.portfolio, href: "#" },
    { label: t.nav.blog, href: "/blog" },
    { label: t.footer.privacy, href: "/privacy-policy" },
    { label: t.footer.terms, href: "/terms-and-conditions" },
  ];

  return (
    <footer className="bg-black text-white">
      <div className="mx-auto w-full max-w-[1400px] px-6 py-12 md:px-10 md:py-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.7fr)_minmax(0,1.15fr)] lg:gap-x-16">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
            <div className="max-w-[220px] shrink-0">
              <FooterLogo />
              <p className="mt-4 font-body text-[13px] leading-relaxed text-white/80">
                {t.footer.tagline}
              </p>
            </div>
            <FooterContact />
          </div>

          <div>
            <h3 className={HEADING_CLASS}>{t.footer.quickLinks}</h3>
            <div className="mt-5">
              <FooterLinkList
                items={quickLinks}
                onPortfolioClick={() => setShowreelOpen(true)}
              />
            </div>
          </div>

          <div>
            <h3 className={HEADING_CLASS}>{t.footer.services}</h3>
            <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-2.5 sm:grid-cols-2">
              <FooterLinkList items={serviceLinks.slice(0, 4)} />
              <FooterLinkList items={serviceLinks.slice(4)} />
            </div>
          </div>
        </div>

        <p className="mt-12 border-t border-white/10 pt-8 text-center font-body text-[13px] leading-relaxed text-white/80">
          {t.footer.copyright}
        </p>
      </div>

      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
        src={SHOWREEL_VIDEO_SRC}
      />
    </footer>
  );
}
