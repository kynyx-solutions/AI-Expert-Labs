# AIxperts Labs: colours and typography

The rules every page of the website follows. Use them for any new page or section, and check new work against them before it ships.

- **Source:** the palette comes from the live site, https://aixpertslabs.com (captured December 2026).
- **Tokens:** defined in [`src/index.css`](../src/index.css) under `@theme`.
- **Shared components:** [`src/ui.tsx`](../src/ui.tsx).

---

## 1. Colour palette

### Core colours

| Swatch | Name | Hex | Tailwind class | Use it for |
|---|---|---|---|---|
| ![](https://placehold.co/24x24/050816/050816.png) | Navy | `#050816` | `bg-navy` | Dark sections, page headers, footer, dark cards |
| ![](https://placehold.co/24x24/0b1224/0b1224.png) | Navy 800 | `#0b1224` | `bg-navy-800` | Raised panels on navy (e.g. the agent demo window) |
| ![](https://placehold.co/24x24/151d33/151d33.png) | Navy 700 | `#151d33` | `bg-navy-700` | Chips, progress tracks and tags on navy |
| ![](https://placehold.co/24x24/0f172a/0f172a.png) | Ink | `#0f172a` | `text-ink` | Headings and strong text on light backgrounds |
| ![](https://placehold.co/24x24/ffffff/ffffff.png) | White | `#ffffff` | `bg-white` | Default page background |
| ![](https://placehold.co/24x24/f8fafc/f8fafc.png) | Paper | `#f8fafc` | `bg-paper` | Alternate light sections, logo tiles, hover fills |
| ![](https://placehold.co/24x24/e2e8f0/e2e8f0.png) | Line | `#e2e8f0` | `border-line` | Card borders, dividers |
| ![](https://placehold.co/24x24/cbd5e1/cbd5e1.png) | Line strong | `#cbd5e1` | `border-line-strong` | Input borders, hovered card borders |

### Text greys (Tailwind `slate`)

| Hex | Class | Use it for |
|---|---|---|
| `#475569` | `text-slate-600` | Body text on white or paper |
| `#64748b` | `text-slate-500` | Secondary text, captions, notes |
| `#94a3b8` | `text-slate-400` | Body text on navy |
| `#cbd5e1` | `text-slate-300` | Secondary text on navy |
| `#f8fafc` | `text-slate-50` | Headings on navy |

### Accent: orange (the brand action colour)

| Swatch | Hex | Class | Use it for |
|---|---|---|---|
| ![](https://placehold.co/24x24/f97316/f97316.png) | `#f97316` | `bg-orange-500` | Primary buttons, active states, highlights |
| ![](https://placehold.co/24x24/ea580c/ea580c.png) | `#ea580c` | `hover:bg-orange-600` | Primary button hover |
| ![](https://placehold.co/24x24/c2410c/c2410c.png) | `#c2410c` | `text-orange-700` | Small orange text on light backgrounds: eyebrows, links |
| ![](https://placehold.co/24x24/fb923c/fb923c.png) | `#fb923c` | `text-orange-400` | Small orange text on navy |
| — | `#f97316` at 10% | `bg-orange-500/10` | Tinted highlight on navy (selected step, agent hand-off) |

### Secondary: indigo (from the logo)

| Swatch | Hex | Class | Use it for |
|---|---|---|---|
| ![](https://placehold.co/24x24/6366f1/6366f1.png) | `#6366f1` | `indigo-500` | Only in the soft glow behind dark headers (`HERO_GLOW` in `src/ui.tsx`), at 22% opacity |

### Functional colours

| Hex | Class | Use it for |
|---|---|---|
| `#22c55e` / `#166534` | `border-green-500`, `text-green-800` on `bg-green-50` | Success messages, "verified" states |
| `#dc2626` | `text-red-600` | Form errors |
| `#25D366` | `bg-[#25D366]` | The WhatsApp button only (WhatsApp brand colour) |
| `#0d9488` | `bg-teal-600` | Only inside HelloGini cards (HelloGini's own brand colour) |

---

## 2. Colour rules

**Do**
- Use orange for **one** main action per section: the primary button. Everything else stays navy, ink or slate.
- Alternate section backgrounds white → paper → white, with a navy section for emphasis (page header, steps, CTA).
- On dark headers, keep the glow subtle: `HERO_GLOW` already gives the indigo top-right and orange bottom-left.
- Use `text-orange-700` (not 500) for small orange text on white. Orange-500 is too light to read at small sizes.
- Keep body text at slate-600 or darker on light, and slate-400 or lighter on navy.

**Don't**
- No new colours outside this list: no blue, purple, teal or rainbow gradients in content sections.
- No two-colour headings (one word orange, the rest dark). Headings are a single colour.
- No gradient buttons or gradient text. The one place gradients are used is `GlowCard` (below): soft tinted card backgrounds, the icon tile, corner glow and hover border.
- No `zinc`, `gray` or `neutral` greys. Use `slate` only.
- No hard-coded hex values in components. Add a token to `@theme` first if something new is truly needed.

> The homepage hero (top of `src/App.tsx`) is kept as it is on the live site, including its video, and is exempt from these rules.

---

## 3. Typography

### Font families

| Role | Font | Tailwind class | Weights used | Where |
|---|---|---|---|---|
| Headings / display | **Outfit** | `font-display` | 600 (semibold) | All h1–h3, big numbers, card titles |
| Body / UI | **Inter** | `font-sans` (default) | 400, 500, 600 | Paragraphs, buttons, nav, forms |
| Labels | **JetBrains Mono** | `font-mono` | 400 | Small uppercase eyebrows and step numbers |

Outfit, Inter and JetBrains Mono load from Google Fonts in [`index.html`](../index.html). The families are set in `src/index.css` (`--font-display`, `--font-sans`, `--font-mono`).

### Type scale

| Element | Size (mobile → desktop) | Line height | Letter spacing | Classes |
|---|---|---|---|---|
| Page title (h1) | 40px → 64px | 1.04 | -0.025em | `font-display font-semibold text-[40px] md:text-[64px] leading-[1.04] tracking-[-0.025em]` |
| Section title (h2) | 36px → 52px | 1.05 | -0.02em | `font-display font-semibold text-4xl md:text-[52px] leading-[1.05] tracking-[-0.02em]` |
| Small section title | 30px → 40px | 1.1 | -0.02em | `font-display font-semibold text-3xl md:text-[40px] leading-[1.1]` |
| Card title (h3) | 20px–24px | 1.2 | -0.01em | `font-display font-semibold text-xl md:text-2xl` |
| Lead paragraph | 18px → 20px | relaxed | normal | `text-lg md:text-xl leading-relaxed` |
| Body | 15px–17px | relaxed | normal | `text-[15px]` / `text-[17px] leading-relaxed` |
| Eyebrow | 12px, uppercase | normal | 0.12em | `font-mono text-xs uppercase tracking-[0.12em] text-orange-700` |
| Caption / note | 13px | normal | normal | `text-[13px] text-slate-500` |

### Typography rules
- Write headings in sentence case and end them with a full stop ("We also teach what we build.").
- Use one weight for headings (semibold, 600). Don't use bold 700+ in Outfit.
- Keep paragraphs under about 70 characters a line (`max-w-[640px]` for leads).
- Never set body text in Outfit, or headings in Inter.

---

## 4. Components

Use the shared components in [`src/ui.tsx`](../src/ui.tsx) rather than restyling by hand.

| Component | What it looks like |
|---|---|
| `ButtonLink` primary | Orange-500 pill, white semibold text, orange-600 on hover |
| `ButtonLink` dark | Navy pill, white text |
| `ButtonLink` outline / outline-light | 1px border pill on light / on navy |
| `PageHero` | Full-screen (`min-h-[100svh]`, content centred vertically) dark page header. `centered` gives centred text with an 84px h1 (Services, About, Work, Contact) with eyebrow, h1, lead, up to two buttons and an optional aside card. It carries `data-hero` and extra top padding because the navbar sits on top of it. The `background` prop picks the backdrop; every page uses `video` (a looping video from `public/video/` under a dark overlay; academy pages use a blue `#08134d` overlay). `stage` (navy with `.hero-stage` + `.hero-grid`) and `blue` remain as fallbacks. `inset: true` shows the video smaller in the centre with faded edges (HelloGini). Privacy and Terms have no hero, just a plain white heading. Keep videos at 1080p or less, muted, no audio track. On load the text fades and rises in sequence and the aside slides in from the right |
| Navbar | Transparent over a `data-hero` header, with white links and a white logo (`brightness-0 invert`). After 10px of scroll, or on pages without a hero (Enroll), it turns white with the real logo colours. A page without a hero must add its own ~144px top padding |
| `Section` | `tone="white" \| "paper" \| "dark"`, max width 1200px, 24–32px side padding |
| `SectionHeader` | Eyebrow + h2 + optional intro |
| `InfoCard` | Plain white card, `rounded-3xl`, `border border-line`, 28–32px padding. Use it only for side panels next to forms; content grids use `GlowCard` |
| `Steps` | Process steps in a 2–4 column grid, each marked with a short orange bar (no numbers) |
| `CtaBand` | Navy card with a heading and the primary button |
| `GlowCard` | Feature card that fades up on scroll (staggered by `index`). Each card takes one of four tones from the logo colours plus brand orange: `orange` (orange→amber), `indigo` (indigo→blue), `violet` (violet→pink) and `sky` (sky→cyan). Tones cycle in that order, or you can set `tone`. Each tone has a light tinted background, a strong gradient icon tile, a corner glow, and a matching gradient border plus lift on hover. Keep backgrounds at the 100 tint or lighter so text stays readable. Use it for every content card grid on the site. For cards with custom content, wrap them in `GlowShell` and add `GlowIcon` / `GlowLabel` in the same tone (`toneAt(index)`). Don't number cards. Forms and info panels stay plain white |
| `EnquiryForm` | Labelled inputs (`inputCls`), orange submit button, inline success message |

### Shape and spacing
- **Corner radius:**
  - Cards: `rounded-3xl` (24px).
  - Tiles and inputs: `rounded-2xl` (16px) / `rounded-xl`.
  - Buttons and chips: `rounded-full`.
- **Borders:** 1px `border-line`. Use shadows only on floating elements (menus, popups).
- **Section spacing:**
  - Standard sections (`Section`, page headers): `py-14 md:py-20` (56px mobile, 80px desktop).
  - Homepage main sections: `py-16 md:py-20`.
  - Logo strip and final CTA band: `py-14 md:py-16`.
  - Section heading → content: `mb-8 md:mb-10`.
  - Don't add more padding than this between sections. If a section feels cramped, reduce its content instead.
- **Content width:** `max-w-[1200px] mx-auto`.

---

## 5. No numbering

Don't use decorative numbers (01, 02, Step 01…) anywhere on the site: not on cards, steps, lists or legal clauses. Use a short orange bar or dot as the marker. Real data stays, such as course days ("Day 1") and durations.

## 6. Checklist for a new page

1. Start with `PageHero`, then build sections with `Section` + `SectionHeader`.
2. Use only the classes in this document. Search the new file for `#`, `zinc`, `gray`, `blue` and `purple` before committing.
3. Include one orange primary action per screen.
4. Set `document.title` to `Page name | AIxperts Labs`.
5. Check the page at 390px wide (mobile) for sideways scrolling.
