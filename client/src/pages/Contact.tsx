import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { BookingSection, PageHero, SectionHeading } from "@/components/PageElements";
import { PracticeMap } from "@/components/PracticeMap";
import { Seo } from "@/components/Seo";
import { CONTACT, SEO } from "@/site-config";

const CONTACT_HERO_IMAGE_URL = "/images/kontakt-empfang-677.webp";
const CONTACT_MESSAGE_IMAGE_URL = "/images/XqWXZETIrfFmZHjk.webp";

export default function Contact() {
  return (
    <>
      <Seo {...SEO.contact} />
      <PageHero
        title={<>Kontakt und Anfahrt<br />in Meckenbeuren.</>}
        intro="Ob Termin, Frage oder Beratung – wir freuen uns, von Dir zu hören."
        media={
          <img
            className="contact-hero-photo"
            src={CONTACT_HERO_IMAGE_URL}
            srcSet="/images/kontakt-empfang-480.webp 480w, /images/kontakt-empfang-677.webp 677w"
            sizes="(max-width: 800px) 100vw, 50vw"
            alt="Rezeptübergabe am Empfangstisch im Physiowerk Bodensee"
            width="800"
            height="539"
            decoding="async"
            fetchPriority="high"
          />
        }
      />

      <BookingSection showCancellationNotice />

      <section className="content-section">
        <div className="site-shell contact-page-grid">
          <div>
            <SectionHeading eyebrow="Kontaktformular" title="Nachricht senden" />
            <ContactForm />
            <div className="contact-detail-list">
              <a href={CONTACT.phoneHref}><Phone aria-hidden="true" /><span>{CONTACT.phoneLabel}</span></a>
              <a href={`mailto:${CONTACT.email}`}><Mail aria-hidden="true" /><span>{CONTACT.email}</span></a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`} target="_blank" rel="noreferrer"><MapPin aria-hidden="true" /><span>{CONTACT.company}<br />{CONTACT.street}<br />{CONTACT.city}</span></a>
            </div>
          </div>
          <div>
            <img
              className="contact-message-photo"
              src={CONTACT_MESSAGE_IMAGE_URL}
              alt="Offener Briefkasten als Symbol für Ihre Nachricht an das Physiowerk Bodensee"
              width="800"
              height="539"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <PracticeMap />
    </>
  );
}
