import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BOOKING_CONFIG,
  BRAND_ASSETS,
  CANONICAL_REDIRECTS,
  COACHING_WHATSAPP_URL,
  NAVIGATION,
  SEO,
  SITE_ORIGIN,
  THERACONNECT,
} from "../client/src/site-config";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const clientRoot = join(projectRoot, "client");
const sourceRoot = join(clientRoot, "src");
const publicRoot = join(clientRoot, "public");

function filesBelow(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesBelow(path) : [path];
  });
}

describe("website quality contracts", () => {
  it("keeps every internal literal link on a known route", () => {
    const knownPaths = new Set([
      ...Object.values(SEO).map(entry => entry.path),
      ...Object.keys(CANONICAL_REDIRECTS),
      ...Object.values(CANONICAL_REDIRECTS),
      "/#selbstzahlerangebote",
      "/physiotherapie/#return-to-sport",
      "/404",
      BOOKING_CONFIG.directUrl,
    ]);
    const source = filesBelow(sourceRoot)
      .filter(file => [".ts", ".tsx"].includes(extname(file)))
      .filter(file => !file.endsWith("ComponentShowcase.tsx"))
      .map(file => readFileSync(file, "utf8"))
      .join("\n");
    const hrefs = [...source.matchAll(/href=["'](\/[A-Za-z0-9_/#-]*?)["']/g)].map(match => match[1]);
    const unknown = [...new Set(hrefs.filter(href => !knownPaths.has(href)))];
    expect(unknown).toEqual([]);
  });

  it("lists every self-pay offer separately in the homepage box and links the ZPP courses", () => {
    const home = readFileSync(join(sourceRoot, "pages", "Home.tsx"), "utf8");
    const selfpay = home.match(/"Selbstzahlerleistungen": \[([\s\S]*?)\n  \],/)?.[1] ?? "";
    for (const offer of [
      "Strukturelle Integration / Rolfing, Einzelsitzung (1 h)",
      "Strukturelle Integration / Rolfing, 10er-Serie (Sparpaket)",
      "Krankengymnastik",
      "Manuelle Therapie",
      "Narbenbehandlung (1 h)",
      "Massage",
      "Fango",
      "Kinesio-Tape",
      "Funktionelles Personal Krafttraining (60 min)",
      "Personal Training, 10 × 60 min (Sparpaket)",
      "Return-to-Sport-Test (Preise auf Anfrage)",
    ]) {
      expect(selfpay).toContain(offer);
    }
    expect(selfpay).not.toContain("Narbenbehandlung, Massage");
    expect(home).toContain('<ArrowLink href="/kurse/">ZPP-zertifizierte Onlinekurse ansehen</ArrowLink>');
    expect(home).toContain('id="selbstzahlerangebote"');
    expect(home).not.toContain('href="/selbstzahlerangebote/"');
  });

  it("links the homepage self-pay offer to a local Return-to-Sport-Test email inquiry", () => {
    const home = readFileSync(join(sourceRoot, "pages", "Home.tsx"), "utf8");
    const physiotherapy = readFileSync(join(sourceRoot, "pages", "Physiotherapy.tsx"), "utf8");
    expect(home).toContain('href="/physiotherapie/#return-to-sport"');
    expect(physiotherapy).toContain("Return-to-Sport-Test in Meckenbeuren");
    expect(physiotherapy).toContain('id="return-to-sport"');
    expect(physiotherapy).toContain("Preise auf Anfrage");
    expect(physiotherapy).toContain('href="mailto:info@physiowerk-bodensee.de?subject=Anfrage%20zum%20Return-to-Sport-Test%20in%20Meckenbeuren"');
  });

  it("keeps KG Krankengymnastik first and adds KG-Gerät to statutory services", () => {
    const home = readFileSync(join(sourceRoot, "pages", "Home.tsx"), "utf8");
    const statutory = home.match(/"Angebot Kassenleistungen": \[([\s\S]*?)\n  \],/)?.[1] ?? "";
    const items = [...statutory.matchAll(/^\s*"([^"]+)",?$/gm)].map(match => match[1]);
    expect(items[0]).toBe("KG Krankengymnastik");
    expect(items).toContain("Krankengymnastik am Gerät (KGG)");
  });

  it("keeps SEO metadata and sitemap complete for all twelve pages", () => {
    const entries = Object.values(SEO);
    expect(entries).toHaveLength(12);
    expect(new Set(entries.map(entry => entry.title)).size).toBe(entries.length);
    for (const entry of entries) {
      expect(entry.title.length).toBeGreaterThan(15);
      expect(entry.description.length).toBeGreaterThan(30);
      expect(entry.path === "/" || entry.path.endsWith("/")).toBe(true);
    }

    const sitemap = readFileSync(join(publicRoot, "sitemap.xml"), "utf8");
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
    expect(urls).toEqual(entries.map(entry => new URL(entry.path, SITE_ORIGIN).toString()));
  });

  it("keeps navigation canonical and redirect coverage complete", () => {
    expect(NAVIGATION.every(entry => entry.href.endsWith("/"))).toBe(true);
    expect(Object.keys(CANONICAL_REDIRECTS)).toHaveLength(11);
    expect(Object.values(CANONICAL_REDIRECTS)).toEqual(Object.values(SEO).slice(1).map(entry => entry.path));
  });

  it("bundles all media assets locally so no external CDN is required", () => {
    const files = filesBelow(publicRoot);
    const mediaExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".mp4", ".webm"]);
    const mediaFiles = files.filter(file => mediaExtensions.has(extname(file).toLowerCase()));

    // Self-Hosting: Alle Medien liegen lokal unter client/public/{brand,images,videos}.
    expect(mediaFiles.length).toBeGreaterThan(0);
    for (const file of mediaFiles) {
      const rel = relative(publicRoot, file);
      expect(rel.startsWith("brand/") || rel.startsWith("images/") || rel.startsWith("videos/")).toBe(true);
      expect(statSync(file).size).toBeGreaterThan(0);
    }

    expect(Object.values(BRAND_ASSETS).every(url => url.startsWith("/brand/"))).toBe(true);
  });

  it("never references the Manus CDN or storage proxy in client sources", () => {
    const clientFiles = filesBelow(sourceRoot).filter(file => /\.(ts|tsx|css)$/.test(file));
    for (const file of [...clientFiles, join(clientRoot, "index.html")]) {
      const content = readFileSync(file, "utf8");
      expect(content).not.toContain("files.manuscdn.com");
      expect(content).not.toContain("/manus-storage/");
    }
  });

  it("keeps the HTML entry document clean and mountable", () => {
    const html = readFileSync(join(clientRoot, "index.html"), "utf8");
    expect(html).toContain('<html lang="de">');
    expect(html).toContain('<div id="root"><!--app-html--></div>');
    expect(html).toContain('<!--app-head-->');
    expect(html).toContain('type="module" src="/src/main.tsx"');
    expect(html).not.toMatch(/^@@$|^[+-](?!\+|-)/m);
    expect(html.trimEnd().endsWith("</html>")).toBe(true);
  });

  it("keeps non-home routes lazy-loaded", () => {
    const app = readFileSync(join(sourceRoot, "routes.tsx"), "utf8");
    const lazyPages = ["AppPage", "Blog", "Career", "Coaching", "Contact", "Courses", "Imprint", "Physiotherapy", "Privacy", "Team", "Training"];
    for (const page of lazyPages) {
      expect(app).toContain(`const ${page} = preloadable(() => import("./pages/${page}"))`);
    }
  });

  it("keeps UI transitions fast, buttons tactile and reduced-motion safe", () => {
    const css = readFileSync(join(sourceRoot, "index.css"), "utf8");
    const transitionBlocks = [...css.matchAll(/transition:\s*([^;]+);/g)].map(match => match[1]);
    const durations = transitionBlocks.flatMap(block =>
      [...block.matchAll(/(\d+)ms/g)].map(match => Number(match[1])),
    );
    expect(durations.length).toBeGreaterThan(0);
    expect(Math.max(...durations)).toBeLessThanOrEqual(300);
    expect(css).toMatch(/button:active[\s\S]*transform:\s*scale\(0\.97\)/);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--brand\)/);
  });

  it("shows the approved cancellation notice on the appointment page only", () => {
    const bookingSection = readFileSync(join(sourceRoot, "components", "PageElements.tsx"), "utf8");
    const contactPage = readFileSync(join(sourceRoot, "pages", "Contact.tsx"), "utf8");
    const homePage = readFileSync(join(sourceRoot, "pages", "Home.tsx"), "utf8");
    expect(bookingSection).toContain("Wenn Du ein ärztliches Rezept hast, buche bitte möglichst alle sechs Termine direkt mit. Da wir häufig vier bis sechs Wochen im Voraus ausgebucht sind, können sonst größere Lücken zwischen den Terminen entstehen.");
    expect(bookingSection).toContain(
      "24-Stunden-Absagefrist: Bitte sagen Sie Termine mindestens 24 Stunden vorher ab. Andernfalls wird eine Ausfallgebühr in Höhe des jeweiligen verschriebenen Heilmittels fällig. Bei Krankheit mit entsprechendem Nachweis.",
    );
    expect(contactPage).toContain("<BookingSection showCancellationNotice />");
    expect(homePage).toContain("<BookingSection />");
    expect(homePage).not.toContain("showCancellationNotice");
  });

  it("keeps THEORG and WhatsApp integration exact and accessible", () => {
    const bookingSection = readFileSync(join(sourceRoot, "components", "PageElements.tsx"), "utf8");
    expect(BOOKING_CONFIG.isPlaceholder).toBe(false);
    expect(BOOKING_CONFIG.directUrl).toBe("/kontakt/#terminbuchung");
    expect(BOOKING_CONFIG.iframeUrl).toContain("proxy.sovd.cloud/otrs");
    expect(bookingSection).toContain('title="THEORG Online-Terminreservierung Physiowerk Bodensee"');
    expect(bookingSection).toContain('height="750"');
    expect(bookingSection).toContain('width="100%"');
    expect(bookingSection).toContain('loading="lazy"');
    expect(COACHING_WHATSAPP_URL).toBe(
      "https://wa.me/4917680148726?text=Hallo%20Andreas%2C%20ich%20bin%20interessiert%20am%20Coaching%20Programm%20%22Physiowerk%20Gesundheitscoaching%22.",
    );
    expect(THERACONNECT.qrCode).toBe("/brand/theracode-qr_3bdbe30f.png");
    expect(THERACONNECT.googlePlay).toContain("de.sovdwaer.theraconnect");
    expect(THERACONNECT.appStore).toBe("https://apps.apple.com/de/iphone/today");
  });
});
