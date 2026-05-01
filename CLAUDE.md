# Mama Lê Bao — Project Guide

Vietnamese restaurant landing page built from a Figma reference. Single-page responsive site.

## Stack
Vanilla HTML/CSS/JS — no build step. Open `index.html` directly in a browser.

## Figma source
https://www.figma.com/design/j9evTkOC9cdZxLHiviPXBj/Mama-L%C3%AA-Bao

## Folder layout
```
/
├── index.html              # All section markup, in order
├── css/
│   ├── reset.css           # Normalize + box-sizing reset
│   ├── variables.css       # Colors, spacing, typography tokens
│   ├── layout.css          # Global layout (container, grid utilities)
│   ├── responsive.css      # All @media queries in one place
│   └── sections/           # One file per section (header, hero, ...)
├── js/
│   ├── main.js             # Mobile nav toggle, smooth scroll
│   ├── chefs-slider.js     # Our Chefs carousel
│   ├── testimonials-slider.js  # Testimonials carousel (critical for responsive)
│   ├── menu-tabs.js        # Menu category filter tabs
│   └── calendar.js         # Booking date picker
└── assets/
    ├── images/             # Hero bg, chef photos, menu items, gallery
    ├── icons/              # SVG icons for feature cards, socials
    └── fonts/              # Self-hosted fonts if needed
```

## Design tokens
- **Background:** `#0a0a0a` (body), `#141414` (section elevations)
- **Accent:** `#F5C518` (yellow/gold — buttons, highlights)
- **Text:** `#FFFFFF` primary, `#B0B0B0` secondary
- **Border radius:** 8px cards, 4px buttons
- **Font:** Check Figma — likely Poppins or similar sans-serif for body, a display font for "MAMA LÊ BAO" logo

## Breakpoints
- **Desktop:** ≥ 1024px
- **Tablet:** 640px – 1023px
- **Mobile:** < 640px

All media queries live in `css/responsive.css` — keep section files layout-only.

## Section order (matches Figma)
1. Header (nav + CTA)
2. Hero
3. Feature cards (4 yellow blocks)
4. About Us + stats
5. Our Chefs slider
6. Friday Special banner
7. Menu (with tab filter)
8. Book A Table (calendar + form)
9. Gallery (6-image grid)
10. Testimonials slider ⚠️ responsive-critical
11. Contacts + map
12. Footer

## Assets pipeline
Export from Figma as PNG/SVG and drop into `assets/images/` or `assets/icons/`. Until real assets are exported, placeholder images are used with filenames matching the final asset names so swap-in is one-line.

## Testimonials slider notes
Uses CSS scroll-snap + JS for arrows/dots. On mobile shows 1 card, tablet 2, desktop 3. Avoid fixed widths — use `flex: 0 0 calc(...)` so it reflows correctly.

## Booking form (Web3Forms)
The reservation form POSTs to `https://api.web3forms.com/submit`. Setup:
1. Go to https://web3forms.com/
2. Enter recipient email → get a free access key (no signup, no credit card)
3. Paste the key into `index.html` — replace `PASTE_YOUR_ACCESS_KEY_HERE` in the hidden `access_key` input (inside the booking form)

Free tier: **250 submissions/month unlimited**, spam-protected (honeypot + hCaptcha optional). Emails include: guest count, name, email, phone, and the selected calendar date.

Logic lives in `js/calendar.js` (handles both the date picker and the form submit, since they share state).
