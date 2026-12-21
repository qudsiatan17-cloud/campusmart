import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button, ButtonLink, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextAreaField, TextField } from "@/components/ui/form-fields";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { TextLink } from "@/components/ui/text-link";
import { contrastRatio } from "@/lib/color";

/**
 * /styleguide — living documentation of the design system (a screenshot of this page goes in the
 * report). It is internal: hidden from search engines, and it can be deleted before production.
 * The hex values below mirror the tokens in globals.css — keep the two in sync.
 */
export const metadata: Metadata = {
  title: "Style guide",
  robots: { index: false, follow: false },
};

const swatches = [
  { name: "canvas", hex: "#faf9f7", use: "Page background" },
  { name: "canvas-alt", hex: "#f1efeb", use: "Alternating section, tiles" },
  { name: "ink", hex: "#1d1d1f", use: "Primary text" },
  { name: "ink-muted", hex: "#5f5f66", use: "Secondary text" },
  { name: "hairline", hex: "#d2d2d7", use: "Dividers" },
  { name: "hairline-soft", hex: "#e8e8ed", use: "Skeletons, soft fills" },
  { name: "edge", hex: "#86868b", use: "Form-field borders" },
  { name: "accent", hex: "#0b7a53", use: "Primary actions" },
  { name: "link", hex: "#0a6b49", use: "Text links" },
  { name: "night", hex: "#000000", use: "Feature sections" },
  { name: "night-raised", hex: "#1d1d1f", use: "Cards on black" },
  { name: "success", hex: "#1e7a36", use: "Positive status" },
  { name: "warning", hex: "#8a4b00", use: "Pending status" },
  { name: "danger", hex: "#d70015", use: "Errors, destructive" },
];

const contrastPairs = [
  { label: "Body text on white", fg: "#1d1d1f", bg: "#ffffff", min: 4.5 },
  { label: "Muted text on white", fg: "#5f5f66", bg: "#ffffff", min: 4.5 },
  { label: "Muted text on grey section", fg: "#5f5f66", bg: "#f1efeb", min: 4.5 },
  { label: "White text on accent button", fg: "#ffffff", bg: "#0b7a53", min: 4.5 },
  { label: "Link on white", fg: "#0a6b49", bg: "#ffffff", min: 4.5 },
  { label: "Link on grey section", fg: "#0a6b49", bg: "#f1efeb", min: 4.5 },
  { label: "Muted text on black", fg: "#a1a1a6", bg: "#000000", min: 4.5 },
  { label: "Link on black", fg: "#2997ff", bg: "#000000", min: 4.5 },
  { label: "Form-field border on white (non-text)", fg: "#86868b", bg: "#ffffff", min: 3 },
  { label: "Success badge", fg: "#1e7a36", bg: "#e5f4e9", min: 4.5 },
  { label: "Warning badge", fg: "#8a4b00", bg: "#fff1dd", min: 4.5 },
  { label: "Danger badge", fg: "#d70015", bg: "#fde9eb", min: 4.5 },
  { label: "Green badge", fg: "#0a6b49", bg: "#e8f1fc", min: 4.5 },
];

// Class names are written out in full so Tailwind can see them at build time.
const typeScale = [
  { token: "text-display", spec: "up to 80 / 1.05 · 600", sample: "Everything on campus", className: "text-display" },
  { token: "text-hero", spec: "up to 56 / 1.07 · 600", sample: "Find what you need", className: "text-hero" },
  { token: "text-headline", spec: "up to 40 / 1.10 · 600", sample: "Featured this week", className: "text-headline" },
  { token: "text-title", spec: "28 / 1.14 · 600", sample: "Calculus textbook", className: "text-title" },
  { token: "text-subtitle", spec: "21 / 1.24 · 600", sample: "Sold by the Book Society", className: "text-subtitle" },
  { token: "text-lead", spec: "21 / 1.38 · 400", sample: "Buy, sell and reserve from people on campus.", className: "text-lead" },
  { token: "text-body", spec: "17 / 1.47 · 400", sample: "Body copy is 17 pixels, the same size Apple uses for reading text.", className: "text-body" },
  { token: "text-callout", spec: "14 / 1.43 · 400", sample: "Secondary information, table text and small buttons.", className: "text-callout" },
  { token: "text-caption", spec: "12 / 1.33 · 400", sample: "Captions, legal text and badges.", className: "text-caption" },
];

const variants: ButtonVariant[] = ["primary", "secondary", "neutral", "danger"];
const sizes: ButtonSize[] = ["sm", "md", "lg"];
const badgeTones: BadgeTone[] = ["neutral", "blue", "success", "warning", "danger", "dark"];

const showcaseProducts = [
  { title: "Calculus: Early Transcendentals", vendor: "Book Society", price: "Rs 2,400", image: "/placeholders/tile-blue.webp" },
  { title: "Society Hoodie 2026", vendor: "AI Society", price: "Rs 3,200", image: "/placeholders/tile-orange.webp" },
  { title: "Resume design (1 hour)", vendor: "Design Club", price: "Rs 1,500", image: "/products/books-library.jpg" },
];

const nav = [
  ["colour", "Colour"],
  ["type", "Type"],
  ["buttons", "Buttons"],
  ["badges", "Badges"],
  ["cards", "Cards"],
  ["forms", "Forms"],
  ["loading", "Loading"],
  ["shape", "Shape & motion"],
];

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8 py-12 md:py-16">
      <h2 id={`${id}-title`} className="text-headline">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default function StyleGuidePage() {
  return (
    <main id="main" className="flex-1">
      <Section spacing="md" tone="gray">
        <Container>
          <SectionHeader
            level={1}
            eyebrow="CampusMart design system"
            title="Style guide"
            description="An Apple-inspired visual language: calm white space, one blue accent, large semibold type, soft rounded shapes."
          />
          <nav aria-label="Style guide sections" className="mt-8">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {nav.map(([id, label]) => (
                <li key={id}>
                  <TextLink href={`#${id}`} className="text-callout">
                    {label}
                  </TextLink>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </Section>

      <Container>
        {/* ------------------------------------------------------------ Colour */}
        <Block id="colour" title="Colour">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {swatches.map((s) => (
              <li key={s.name}>
                <div className="h-20 rounded-tile shadow-tile" style={{ backgroundColor: s.hex }} aria-hidden />
                <p className="mt-2 text-callout font-medium">{s.name}</p>
                <p className="text-caption text-ink-muted">
                  {s.hex} · {s.use}
                </p>
              </li>
            ))}
          </ul>

          <h3 className="mt-12 text-title">Contrast (WCAG 2.1)</h3>
          <p className="mt-2 max-w-2xl text-body text-ink-muted">
            Ratios are computed from the real hex values. Text needs 4.5:1 (AA); borders and icons need 3:1.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-callout">
              <caption className="sr-only">Contrast ratio of each colour pairing</caption>
              <thead className="text-ink-muted">
                <tr className="border-b border-hairline">
                  <th scope="col" className="py-2 pr-4 font-medium">Pairing</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Sample</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Ratio</th>
                  <th scope="col" className="py-2 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {contrastPairs.map((p) => {
                  const ratio = contrastRatio(p.fg, p.bg);
                  const pass = ratio >= p.min;
                  return (
                    <tr key={p.label} className="border-b border-hairline-soft">
                      <th scope="row" className="py-3 pr-4 font-normal">{p.label}</th>
                      <td className="py-3 pr-4">
                        <span className="rounded-field px-3 py-1" style={{ color: p.fg, backgroundColor: p.bg, boxShadow: "inset 0 0 0 1px #e8e8ed" }}>
                          Aa
                        </span>
                      </td>
                      <td className="py-3 pr-4 tabular-nums">{ratio.toFixed(2)}:1 (min {p.min})</td>
                      <td className="py-3">
                        <Badge tone={pass ? "success" : "danger"}>{pass ? "Pass" : "Fail"}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Block>

        {/* -------------------------------------------------------------- Type */}
        <Block id="type" title="Typography">
          <p className="max-w-2xl text-body text-ink-muted">
            Inter is self-hosted with next/font as a look-alike for SF Pro. Headlines are semibold with tight tracking; body copy is 17px.
          </p>
          <dl className="mt-8 divide-y divide-hairline-soft">
            {typeScale.map((t) => (
              <div key={t.token} className="grid gap-2 py-6 md:grid-cols-[14rem_1fr] md:gap-8">
                <dt className="text-callout text-ink-muted">
                  <code className="font-mono text-ink">{t.token}</code>
                  <br />
                  {t.spec}
                </dt>
                <dd className={t.className}>{t.sample}</dd>
              </div>
            ))}
          </dl>
        </Block>

        {/* ----------------------------------------------------------- Buttons */}
        <Block id="buttons" title="Buttons & links">
          <div className="space-y-8">
            {variants.map((variant) => (
              <div key={variant} className="flex flex-wrap items-center gap-4">
                <p className="w-24 text-callout text-ink-muted">{variant}</p>
                {sizes.map((size) => (
                  <Button key={size} variant={variant} size={size}>
                    {size === "sm" ? "Reserve" : size === "md" ? "Reserve now" : "Reserve this item"}
                  </Button>
                ))}
                <Button variant={variant} disabled>
                  Disabled
                </Button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-4">
              <p className="w-24 text-callout text-ink-muted">as a link</p>
              <ButtonLink href="/styleguide#buttons">ButtonLink</ButtonLink>
              <TextLink href="/styleguide#buttons">Text link</TextLink>
            </div>
          </div>
          <div className="tone-night mt-10 flex flex-wrap items-center gap-4 rounded-card bg-night p-8 text-night-ink">
            <p className="w-24 text-callout text-night-muted">on black</p>
            <Button variant="inverse" size="lg">Buy now</Button>
            <TextLink href="/styleguide#buttons" tone="night">Learn more</TextLink>
          </div>
        </Block>

        {/* ------------------------------------------------------------ Badges */}
        <Block id="badges" title="Badges">
          <div className="flex flex-wrap gap-3">
            {badgeTones.map((tone) => (
              <Badge key={tone} tone={tone} dot>
                {tone}
              </Badge>
            ))}
          </div>
          <p className="mt-6 text-callout text-ink-muted">
            Used for vendor status (pending · approved · suspended) and order status (reserved · confirmed · completed · cancelled).
          </p>
        </Block>

        {/* ------------------------------------------------------------- Cards */}
        <Block id="cards" title="Cards & product tiles">
          <div className="grid gap-4 md:grid-cols-3">
            <Card tone="gray"><p className="text-subtitle">Gray tile</p><p className="mt-1 text-body text-ink-muted">18px radius, no border.</p></Card>
            <Card tone="light"><p className="text-subtitle">Light tile</p><p className="mt-1 text-body text-ink-muted">Hairline shadow on white.</p></Card>
            <Card tone="dark"><p className="text-subtitle">Dark tile</p><p className="mt-1 text-body text-night-muted">For black sections.</p></Card>
          </div>

          <h3 className="mt-12 text-title">Product tile (interactive)</h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showcaseProducts.map((p) => (
              <Card as="li" key={p.title} tone="gray" interactive className="p-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-tile">
                  <Image src={p.image} alt={`${p.title} placeholder image`} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="px-2 pb-2 pt-4">
                  <p className="text-subtitle">{p.title}</p>
                  <p className="text-callout text-ink-muted">{p.vendor}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-body font-medium">{p.price}</span>
                    <Button size="sm">Reserve</Button>
                  </div>
                </div>
              </Card>
            ))}
          </ul>
        </Block>

        {/* ------------------------------------------------------------- Forms */}
        <Block id="forms" title="Form fields">
          <div className="grid max-w-3xl gap-6 md:grid-cols-2">
            <TextField label="Email" name="showcase-email" type="email" placeholder="you@students.edu.pk" hint="We only use this to sign you in." />
            <TextField label="Password" name="showcase-password" type="password" defaultValue="short" error="Password must be at least 8 characters." />
            <SelectField label="Category" name="showcase-category" defaultValue="books">
              <option value="books">Books</option>
              <option value="merch">Merch</option>
              <option value="services">Services</option>
            </SelectField>
            <TextField label="Disabled field" name="showcase-disabled" defaultValue="Cannot be edited" disabled />
            <TextAreaField className="md:col-span-2" label="Product description" name="showcase-description" placeholder="Condition, edition, pickup place…" />
          </div>
          <p className="mt-6 text-callout text-ink-muted">
            Click a field to see the blue focus state. Errors use <code className="font-mono">role=&quot;alert&quot;</code> and <code className="font-mono">aria-invalid</code>.
          </p>
        </Block>

        {/* ----------------------------------------------------------- Loading */}
        <Block id="loading" title="Loading skeleton">
          <p className="mb-6 max-w-2xl text-body text-ink-muted">
            Shown by loading.tsx files while data streams in (Milestone 1.5) — the layout does not jump when the real content arrives.
          </p>
          <div className="grid max-w-md gap-4" role="status" aria-label="Loading example">
            <Skeleton className="aspect-[4/3] w-full rounded-tile" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <span className="sr-only">Loading…</span>
          </div>
        </Block>

        {/* ----------------------------------------------------- Shape & motion */}
        <Block id="shape" title="Shape, elevation & motion">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["rounded-field", "12px · inputs", "rounded-field"],
              ["rounded-tile", "18px · tiles", "rounded-tile"],
              ["rounded-card", "28px · feature cards", "rounded-card"],
              ["rounded-pill", "980px · buttons", "rounded-pill"],
            ].map(([token, note, cls]) => (
              <div key={token}>
                <div className={`h-24 bg-canvas-alt ${cls}`} aria-hidden />
                <p className="mt-2 text-callout font-medium">{token}</p>
                <p className="text-caption text-ink-muted">{note}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <div>
              <div className="h-24 rounded-tile bg-canvas shadow-tile" aria-hidden />
              <p className="mt-2 text-callout font-medium">shadow-tile</p>
              <p className="text-caption text-ink-muted">Resting elevation — almost flat.</p>
            </div>
            <div>
              <div className="h-24 rounded-tile bg-canvas shadow-lift" aria-hidden />
              <p className="mt-2 text-callout font-medium">shadow-lift</p>
              <p className="text-caption text-ink-muted">Hover elevation for interactive cards.</p>
            </div>
          </div>
          <p className="mt-8 max-w-2xl text-body text-ink-muted">
            Motion uses <code className="font-mono">cubic-bezier(0.28, 0.11, 0.32, 1)</code> (Apple&apos;s curve) for 200–300 ms and is switched off for visitors who prefer reduced motion.
          </p>
          <p className="mt-8">
            <Link href="/" className="text-link underline-offset-4 hover:underline">
              ← Back to home
            </Link>
          </p>
        </Block>
      </Container>
    </main>
  );
}
