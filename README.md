# Sujnan Acharya — Portfolio

A personal portfolio for **Sujnan Acharya**, BCA graduate (2026) from Karkala,
Karnataka. Built in plain HTML, CSS and JavaScript — no build step, no
dependencies, no framework.

The layout follows a modern Indian scholarship-portal pattern (hero, notice
card, availability band, stats, filterable cards, process, timeline, advisory,
FAQ, footer), repurposed as a job-hunting portfolio.

---

## Run it

```powershell
cd "E:\open chamber  projects\portfolio-v2"
python -m http.server 5174
```

Open <http://127.0.0.1:5174>. Double-clicking `index.html` also works, except
the Inter webfont falls back to the system UI font.

---

## Files

```
portfolio-v2/
├── index.html                          page content + all sections
├── assets/
│   ├── css/style.css                  design system + portfolio overrides
│   ├── js/app.js                      filter buttons, FAQ, modal, counters, résumé bar
│   ├── img/hero-code.jpg              hero photo (Unsplash, free to use)
│   ├── img/sujnan.png                 avatar (GitHub profile picture)
│   └── Sujnan-Acharya-Resume.pdf      résumé download
└── README.md
```

## Sections

1. **Header** — avatar, name, nav, "Open to work" status, Résumé, Hire me
2. **Hero** — photo, portrait, headline, yellow ribbon, primary CTAs
3. **Notice card** — "Open to full-time roles" with résumé / email actions
4. **Availability band** — green "available from day one" strip
5. **About** — short intro + six-stat band with animated counters
6. **Skills** — six cards filtered by area (Data & BI / Web / AI & Vision / Workflow)
7. **Projects** — four detailed project cards
8. **Journey** — education & NSS timeline + certification chips
9. **Working with me** — four promises + direct contact tiles
10. **FAQ** — accordion of recruiter questions
11. **CTA** — email / résumé buttons
12. **Footer** — links, socials and a dismissible résumé bar

## Interactions

- **Important-notice popup** appears on load (once per session, `Understood`/`Esc` closes it)
- **Skill filter buttons** (with `aria-pressed`) filter the cards
- **FAQ** accordion (one open at a time)
- **Hire me / Email me** open a contact modal; submitting it opens the user's
  email app with the message pre-filled (no backend, no data stored)
- **Résumé bar** can be dismissed for the session
- Animated stat counters, scroll reveals, sticky header shadow
- Keyboard: `Esc` closes the open popup or mobile menu; focus stays trapped in dialogs
- Respects `prefers-reduced-motion`

## Editing

| What | Where |
|---|---|
| Name / tagline | `index.html` → header brand, hero `<h1>`, footer |
| Avatar | replace `assets/img/sujnan.png` |
| Hero photo | replace `assets/img/hero-code.jpg` |
| Résumé PDF | replace `assets/Sujnan-Acharya-Resume.pdf` |
| Colours | `assets/css/style.css` → `:root` (`--indigo`, `--yellow`, `--bg`) |
| Stats | the `.stats-band` block (use `data-count` to animate) |
| Skill cards | `<article class="track-card" data-track="...">` |
| Projects | `<article class="project-card">` — tags, text, links |
| Timeline | `.timeline` items |
| FAQ | `.faq` blocks |
| Contact links | search for `sujnan453@gmail.com` |

## Deploy

Drag the folder onto <https://app.netlify.com/drop>, or push to GitHub and
enable Pages (Settings → Pages → main / root). No build step.

## Notes

- Hero photo from Unsplash (free to use).
- The contact form only opens a `mailto:` draft — nothing is sent or stored by
  the site itself.
- Tested at 390 px, 768 px, 1024 px and 1440 px widths.
