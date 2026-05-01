---
name: User preferences (Mama Lê Bao)
description: User wants 100% pixel-accurate reproduction of Figma, full responsive (desktop/tablet/mobile), section-by-section build, clean Claude project structure (CLAUDE.md, memory, etc).
type: user
---

User is building the Mama Lê Bao restaurant site and has these preferences:

1. **100% match the reference** — do not invent design variations. If unsure, ask rather than guess.
2. **Section by section** — build, ship, confirm, next. Don't dump the whole site at once.
3. **Full responsive required** — desktop, tablet, and mobile all must look clean.
4. **Testimonial slider is the known pain-point** — get this right.
5. **Wants proper Claude project structure** — CLAUDE.md, memory/, etc. so future sessions can pick up the project cleanly.

**Why:** User has had issues with testimonial sliders breaking on different screen sizes in past projects.
**How to apply:** When building sliders, always test mental model across breakpoints. Use `flex: 0 0 calc(...)` widths, not fixed pixels. Keep section files layout-only — responsive rules consolidated in `css/responsive.css`.
