import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "wouter";
import { BookingLink } from "@/components/SiteLayout";
import { BOOKING_CONFIG, CONTACT } from "@/site-config";

export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <p className={`eyebrow ${light ? "eyebrow-light" : ""}`}>{children}</p>;
}

export function PageHero({
  title,
  intro,
  media,
  booking = false,
  actions,
  className = "",
}: {
  title: ReactNode;
  intro: ReactNode;
  media: ReactNode;
  booking?: boolean;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`page-hero ${className}`.trim()}>
      <div className="site-shell page-hero-grid">
        <div className="page-hero-media">{media}</div>
        <div className="page-hero-copy">
          <h1>{title}</h1>
          <p>{intro}</p>
          {booking ? <BookingLink className="booking-button-light" /> : null}
          {actions}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  light = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  light?: boolean;
}) {
  return (
    <div className={`section-heading ${light ? "section-heading-light" : ""}`}>
      {eyebrow ? <Eyebrow light={light}>{eyebrow}</Eyebrow> : null}
      <h2>{title}</h2>
      {intro ? <p>{intro}</p> : null}
    </div>
  );
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  const isExternal = href.startsWith("http") || href.startsWith("mailto:");
  const content = (
    <>
      <span>{children}</span>
      <ArrowRight aria-hidden="true" />
    </>
  );

  return isExternal ? (
    <a className="arrow-link" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {content}
    </a>
  ) : (
    <Link className="arrow-link" href={href}>
      {content}
    </Link>
  );
}

export function ContactCta() {
  return (
    <section className="contact-cta">
      <div className="site-shell contact-cta-grid">
        <div>
          <Eyebrow light>Kontakt</Eyebrow>
          <h2>
            Bereit für Deinen
            <br />
            Neustart in Bewegung?
          </h2>
          <p>
            Egal ob akute Beschwerden, chronische Schmerzen oder der Wunsch nach mehr Beweglichkeit: Wir sind für Dich da. Melde Dich jetzt für ein unverbindliches Erstgespräch oder direkt zur Therapie an.
          </p>
          <BookingLink className="booking-button-light" />
        </div>
        <div className="contact-cta-details">
          <a href={CONTACT.phoneHref}>
            <Phone aria-hidden="true" />
            <span>{CONTACT.phoneLabel}</span>
          </a>
          <a href={`mailto:${CONTACT.email}`}>
            <Mail aria-hidden="true" />
            <span>{CONTACT.email}</span>
          </a>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MapPin aria-hidden="true" />
            <span>
              {CONTACT.name}, {CONTACT.address}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

const CANCELLATION_NOTICE = "24-Stunden-Absagefrist: Bitte sagen Sie Termine mindestens 24 Stunden vorher ab. Andernfalls wird eine Ausfallgebühr in Höhe des jeweiligen verschriebenen Heilmittels fällig. Bei Krankheit mit entsprechendem Nachweis.";
const PRESCRIPTION_BOOKING_NOTICE = "Wenn Du ein ärztliches Rezept hast, buche bitte möglichst alle sechs Termine direkt mit. Da wir häufig vier bis sechs Wochen im Voraus ausgebucht sind, können sonst größere Lücken zwischen den Terminen entstehen.";

export function BookingSection({ showCancellationNotice = false }: { showCancellationNotice?: boolean }) {
  return (
    <section className="booking-section" id="terminbuchung">
      <div className="site-shell booking-section-grid">
        <div>
          <Eyebrow>Online-Terminreservierung</Eyebrow>
          <h2>Termin online buchen</h2>
          <p className="booking-section-intro">
            Willkommen in unserem Online-Reservierungssystem. Wähle direkt eine verfügbare Therapieleistung und reserviere Deinen Termin.
          </p>
          <p className="booking-prescription-notice">{PRESCRIPTION_BOOKING_NOTICE}</p>
          {showCancellationNotice ? (
            <p className="booking-cancellation-notice">{CANCELLATION_NOTICE}</p>
          ) : null}
          <a
            className="arrow-link booking-fallback-link"
            href={BOOKING_CONFIG.iframeUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span>Terminbuchung in neuem Fenster öffnen</span>
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
        <div className="theorg-iframe-shell">
          <iframe
            className="theorg-iframe"
            src={BOOKING_CONFIG.iframeUrl}
            title="THEORG Online-Terminreservierung Physiowerk Bodensee"
            height="750"
            width="100%"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </section>
  );
}
