# Exchange Helper – Design Tokens & System

## Color Palette

### Primary Colors (Light Mode)
```css
--ink: #1d3557;         /* Primary text (navy) */
--paper: #f3f6f9;       /* Page background */
--surface: #ffffff;     /* Card/component background */
--muted: #5b6b7f;       /* Secondary text */
--line: #d4dde8;        /* Borders & dividers */
```

### Primary Colors (Dark Mode)
```css
--ink: #e4ecf5;         /* Primary text (light) */
--paper: #121a24;       /* Page background */
--surface: #1b2633;     /* Card/component background */
--muted: #9fb0c3;       /* Secondary text */
--line: #2e3d4f;        /* Borders & dividers */
```

### Hero/Section Colors
```css
/* Light Mode */
--hero: #14233d;        /* Hero section background */
--hero-text: #eef3f9;   /* Hero text */
--hero-muted: #a9b9cd;  /* Hero secondary text */

/* Dark Mode */
--hero: #0b121b;        /* Hero section background */
--hero-text: #9fb0c3;   /* Hero text */
--hero-muted: #6b7f99;  /* Hero secondary text */
```

### Accent Colors
```css
/* Light Mode */
--yes: #5cc3ad;         /* Success/positive (teal) */
--focus: #f4d35e;       /* Focus outline (golden) */
--idle: #2e4466;        /* Inactive state */

/* Dark Mode */
--yes: #5cc3ad;         /* Success/positive (teal) */
--focus: #8a7420;       /* Focus outline (darker gold) */
--idle: #25354b;        /* Inactive state */
```

### Category Colors (from index.html stats)
```
--costly: #c27c0e;      /* Problems/warnings (orange) */
--blocked: #a4161a;     /* Critical issues (red) */
--before: #2a7f6f;      /* Pre-exchange (teal) */
--during: #1d3557;      /* During exchange (navy) */
--after: #b26b00;       /* Post-exchange (brown) */
```


### Shape and depth (style.css)
```css
--radius: 10px;        /* cards, panels */
--radius-sm: 6px;      /* tags, small boxes */
--shadow: ...;         /* resting card; darker in dark mode */
--shadow-hover: ...;   /* card on hover */
--hero / --hero-text / --hero-muted / --yes   /* now also defined in style.css */
```

---

## Typography

### Font Families
- **Headings** (h1–h3, .brand): Bricolage Grotesque, "Segoe UI", system-ui, sans-serif
- **Body** (p, text, label): Atkinson Hyperlegible, system-ui, sans-serif

### Sizing & Spacing

| Element | Size | Weight | Line Height | Usage |
|---------|------|--------|-------------|-------|
| h1 | clamp(2.2–3.6rem via vw) | 800 | 1.08 | Page titles |
| h2 | clamp(1.8–2.9rem) | 700–800 | 1.08 | Section headings |
| h3 | 1.3rem | 700 | 1.08 | Subsection headings |
| .brand | 1.45rem | 700 | 1.08 | Logo/nav wordmark |
| Body | 1.0625rem | 400 | 1.6 | Main content |
| .muted | 0.95rem | 400 | 1.5 | Helper text, hints |
| .big | clamp(2.3–4.4rem) | 800 | 1.08 | Emphasis text |

### Letter Spacing
- Headings: -0.015em to -0.025em (tighter for impact)
- Body: Normal

---

## Spacing & Layout

### Container
```css
.wrap {
  max-width: 68rem;              /* Primary container */
  margin: 0 auto;
  padding: 0 clamp(1.1rem, 4vw, 3rem);  /* Fluid padding */
}
```

### Common Gaps
- Large section gap: 2.5rem–3rem
- Item gap (flex/grid): 1rem–1.5rem
- Border spacing: 0.5rem–1rem

### Padding
- Navbar: padding-block 1.25rem
- Cards: 1–1.5rem
- Input fields: 0.7rem
- Buttons: 0.3rem 0.9rem to 0.9rem 1.5rem

---

## Component Styles

### Navbar (.top)
```css
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding-block: 1.25rem;
}

.top nav {
  display: flex;
  gap: 1.4rem;
  align-items: center;
}

.top nav a {
  text-decoration: none;
}

.top nav a:hover {
  text-decoration: underline;
  text-underline-offset: 5px;
}

.top nav a.open {
  border: 2px solid currentColor;
  padding: 0.3rem 0.9rem;
  border-radius: 6px;
  font-weight: 700;
}
```

### Focus States
```css
a:focus-visible, button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
  border-radius: 2–4px;
}
```

### Cards & Lists
```css
.guide-list {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--line);
}

.guide-list a {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  padding: 1.5rem;
  background: var(--surface);
  text-decoration: none;
}
```

### Buttons
```css
.button {
  display: inline-block;
  padding: 0.9rem 1.5rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 700;
  border: 2px solid currentColor;
}

.button.primary {
  background: var(--paper);
  color: var(--ink);
  border-color: var(--paper);
}
```

### Chip/Toggle Buttons
```css
.chip {
  font-weight: 700;
  padding: 0.5rem 0.95rem;
  border-radius: 999px;
  border: 2px solid var(--ink);
  background: transparent;
  color: var(--ink);
  cursor: pointer;
}

.chip[aria-pressed="true"] {
  background: var(--ink);
  color: var(--paper);
}
```

---

## Responsive Design

### Breakpoints
- **Mobile**: max-width 46–52rem
  - Single-column layouts
  - Reduced font sizes
  - Stacked components
  
- **Tablet**: 52–68rem
  - 2-column layouts
  - Standard font sizes
  
- **Desktop**: 68rem+
  - Multi-column layouts
  - Full features

### Fluid Sizing (clamp)
```css
/* Responsive padding */
padding: 0 clamp(1.1rem, 4vw, 3rem);

/* Responsive heading sizes */
font-size: clamp(2.2rem, 5vw, 3.6rem);

/* Responsive spacing */
margin-top: clamp(1.5rem, 4vw, 3rem);
```

### Media Queries
```css
@media (prefers-reduced-motion: reduce) {
  /* Disable animations for accessibility */
}

@media (prefers-color-scheme: dark) {
  /* Dark mode overrides */
}

@media (max-width: 46rem) {
  /* Mobile-specific adjustments */
}
```

---

## Accessibility Features

### Color Contrast (WCAG AA Compliant)
- Primary text on background: 4.5:1 or greater
- Secondary text: 3:1 or greater
- Focus indicators: 3px solid with high contrast

### Focus Management
- All interactive elements have visible focus states
- Focus outline: 3px solid var(--focus)
- Keyboard navigation supported throughout

### Semantic HTML
- `<nav aria-label="Main">` for navigation regions
- `<button>` with `aria-pressed` for toggles
- `<main>` for primary content
- `<footer>` for footer content

### Reduced Motion
Respects `prefers-reduced-motion: reduce`:
- Disables animations and transitions
- Keeps essential interactions instant

---

## Usage Guide

### Adding New Components
1. Use `clamp()` for responsive sizing
2. Reference CSS variables for colors
3. Use flexbox/grid for layout
4. Test in both light and dark modes
5. Ensure 44px minimum touch targets
6. Include focus-visible styles

### Extending Colors
If a new color is needed:
1. Add to both `:root` rules (light & dark)
2. Use meaningful variable name (e.g., `--warning`)
3. Test contrast against backgrounds
4. Document in DESIGN_TOKENS.md

### Mobile-First
- Design for small screens first
- Use `max-width` media queries for larger screens
- Use flexible units (rem, em, %) instead of px
- Test on actual devices

---

## Resources

- **Font Pairing**: Bricolage Grotesque + Atkinson Hyperlegible (from Google Fonts)
- **Color Reference**: CSS variables in `<style>` blocks and style.css
- **Favicon**: SVG format (img/favicon.svg)
- **Logo**: SVG format (img/logo.svg)

---

**Exchange Helper Design System v1.0**
Last updated: 2026-11-27
