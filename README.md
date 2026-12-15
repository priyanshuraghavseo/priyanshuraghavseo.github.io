# SEO Executive & SEO Specialist Portfolio

A static, framework-free portfolio for an SEO professional. The page reads like a search experience: the hero is a #1 organic result whose sitelinks are real navigation, the About section is a knowledge panel, and the Insights section is a Search Console style performance report. A live card in the hero measures the page's own Core Web Vitals in the visitor's browser.

- HTML5, CSS3 and vanilla JavaScript (ES2020+). No build step, no dependencies.
- Dark and light themes. With no saved choice it follows the visitor's system setting; the toggle remembers the choice in `localStorage`.
- Total transfer for the page, CSS and JS is about 43 KB gzipped, plus Google Fonts.

## File structure

```
seo-portfolio/
├── index.html              All content and SEO metadata
├── css/style.css           Design tokens, components, motion, themes
├── js/script.js            Interactions (one file, each feature isolated)
├── assets/
│   ├── images/og-image.png Social preview image (1200 × 630)
│   ├── icons/apple-touch-icon.png
│   └── resume.pdf          Placeholder: replace with your resume
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── _headers                Security headers for Netlify / Cloudflare Pages
└── README.md
```

## Run locally

Open `index.html` directly in a browser, or serve the folder (recommended, so behaviour matches production):

```bash
cd seo-portfolio
python3 -m http.server 8080
# then open http://localhost:8080
```

When the page runs on `localhost` or from a file, the browser console lists any `[PLACEHOLDER]` text still on the page.

## Customize

### 1. Personal details

Search the project for these and replace every occurrence:

| Search for | Replace with | Where |
| --- | --- | --- |
| `[YOUR NAME]` | Your full name | index.html (title, meta, hero, panels, footer, JSON-LD) |
| `YN` | Your initials | index.html (header mark, SERP favicon, knowledge panel) |
| `you@example.com` | Your email | index.html (links, `data-copy`, form `data-recipient`, JSON-LD) |
| `linkedin.com/in/your-profile` | Your LinkedIn URL | index.html (4 places + JSON-LD `sameAs`) |
| `https://www.example.com/` | Your production URL | index.html head, robots.txt, sitemap.xml |
| `[YOUR LOCATION]`, `[YOUR CITY]`, `[COUNTRY CODE, e.g. IN]` | Your location | About panel, meta description, JSON-LD |
| `[X YEARS]`, `[NUMBER OF ...]` | Verified figures only | About panel |

Every placeholder is wrapped in `class="ph"`, which draws a dotted underline so it is easy to spot. Remove the class when you fill it in.

### 2. Profile photo (optional)

Add `assets/images/profile.webp` (640 × 480 or larger) and replace the `<span class="kpanel__monogram">` inside `.kpanel__media` with the `<img>` shown in the HTML comment above it. Then add `"image": "https://www.example.com/assets/images/profile.webp"` to the `Person` in the JSON-LD.

### 3. Case studies (most important)

The six projects in `#projects` are **sample structures with realistic methodology, not your work**. Each card carries a "Sample" flag. For each one:

1. Rewrite the card summary (challenge, approach, key actions, tools) for a real project.
2. Rewrite the hidden `<div class="case-study" hidden>` block below it. This is what opens in the dialog: Challenge, Research, Strategy, Execution, Results, Learnings.
3. Replace result placeholders with figures you can prove, and add a Search Console screenshot in the evidence slot:
   ```html
   <img src="assets/images/case-1-gsc.webp" width="1200" height="600" alt="Search Console clicks before and after the audit, March to August" loading="lazy" decoding="async">
   ```
4. Delete the `<span class="sample-flag">Sample</span>`.
5. Delete any sample you can't replace. Filter counts update automatically. The `data-category` attribute (`technical`, `content`, `strategy`, `analytics`) decides which filter shows the card.

If a project has no numbers you can share, keep the methodology and deliverables and write "Results not shareable under NDA" instead of a number.

Each case study has a shareable link: `https://yourdomain.com/#case-technical-audit` opens that study directly (the ids are on each `<article class="project">`).

### 4. Experience, expertise, certifications

- **Experience:** copy a `<li class="timeline__item">` block per role. Keep official job titles exactly as they were.
- **Expertise:** set the "Depth" line in each card honestly, or delete it.
- **Certifications:** list only ones you have earned. Replace the `<p class="cert__verify">` placeholder with a real verification link (instructions in the HTML comment).
- **Recommendations:** a ready-made section is commented out in index.html. Uncomment it only for genuine recommendations, quoted exactly.

### 5. Contact form

By default the form validates input, then opens the visitor's email app with the message filled in. It never claims a message was sent.

To receive messages directly, create a form endpoint (for example Formspree, Getform or Basin), then set it in `js/script.js`:

```js
const CONFIG = {
  formEndpoint: 'https://formspree.io/f/your-id',
  ...
};
```

The form posts `FormData` with fields `name`, `email`, `company`, `message` and an empty spam-trap field `website`. If you use `_headers`, add the endpoint's origin to `connect-src`.

### 6. Dashboard

The Insights section uses seeded, generated data and is labelled "Illustrative demo data" in three places. Keep those labels unless you replace the generator in `initDashboard()` with real, anonymised numbers you have permission to publish. Never connect it to a live analytics account from the browser: any key in front-end code is public.

### 7. Theme default

The site follows the visitor's system theme. To always open in dark mode, change the inline script in `<head>` to:

```html
<script>try{var t=localStorage.getItem("theme");document.documentElement.setAttribute("data-theme",t==="light"?"light":"dark")}catch(e){document.documentElement.setAttribute("data-theme","dark")}</script>
```

Then recompute the CSP hash (see Security).

## Deploy

All paths are relative, so the folder works as-is on any static host.

**GitHub Pages**
1. Push the folder contents to a repository (files at the repo root).
2. Settings → Pages → Deploy from a branch → `main` / root.
3. Add your custom domain in the same screen, then update the URLs listed above.

**Netlify**
1. Drag the folder onto app.netlify.com/drop, or connect the repository with no build command and publish directory `.`.
2. `_headers` is applied automatically.

**Vercel**
1. Import the repository, framework preset "Other", no build command, output directory `.`.
2. For security headers, add a `vercel.json`:
   ```json
   {
     "headers": [
       {
         "source": "/(.*)",
         "headers": [
           { "key": "X-Content-Type-Options", "value": "nosniff" },
           { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
           { "key": "X-Frame-Options", "value": "DENY" }
         ]
       }
     ]
   }
   ```
   Copy the `Content-Security-Policy` value from `_headers` into the same list.

## After the site is live

1. Add the domain to Google Search Console and submit `https://yourdomain.com/sitemap.xml`.
2. Inspect the homepage URL in Search Console and request indexing.
3. Check structured data with the Rich Results Test and the Schema Markup Validator.
4. Check the social preview with LinkedIn Post Inspector.
5. Run PageSpeed Insights on the live URL. The hero card shows this page's own vitals for each visitor, so it is worth keeping the page fast.

## SEO notes

- One `<h1>` (name, role and headline together), logical `h2`/`h3` order.
- `ProfilePage` + `Person` JSON-LD. It contains no employer, awards or credentials. Add `worksFor`, `alumniOf` or `hasCredential` only with real, verifiable data.
- Canonical, Open Graph, Twitter card, `robots` meta, `robots.txt` and `sitemap.xml` are in place with `example.com` placeholders.
- Case study details sit in the HTML (in hidden blocks), so they are crawlable. For the strongest ranking potential on individual projects, consider giving each finished case study its own page (`/case-studies/technical-seo-audit/`) with its own title, description and canonical, and link to it from the card.
- Replace `og-image.png` with a version that shows your name.

## Performance and accessibility

- No framework or library. Animations use `transform` and `opacity`, and stop for `prefers-reduced-motion`.
- Scroll reveals only hide content after the visitor starts scrolling, so crawlers, screenshots and visitors who don't scroll always see the full page.
- Optional: self-host Inter and Space Grotesk as subset WOFF2 files and `preload` the heading weight, to remove the third-party font request.
- Keyboard: skip link, visible focus, `Escape` closes the menu and dialog, arrow keys move through the chart, native `<dialog>` and `<details>`.
- Charts have a text summary and a "Show chart data as a table" view. Status is shown with shape and text as well as colour.
- Colour tokens meet WCAG 2.2 AA contrast for text in both themes.

## Security

- No inline event handlers; user input is only ever written with `textContent`.
- `_headers` sets a strict Content-Security-Policy. It allows the one inline theme script by hash. If you change that script, recompute the hash:
  ```bash
  python3 -c "import re,hashlib,base64;s=open('index.html').read();m=re.search(r'<script>(try\{.*?)</script>',s,re.S);print(base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode())"
  ```
- The contact form has a spam-trap field and blocks double submits. Add rate limiting or a CAPTCHA at your form service if spam becomes a problem.

## Pre-publish checklist

**Identity and links**
- [ ] `[YOUR NAME]` and `YN` initials replaced everywhere, including `<title>`, meta tags and JSON-LD
- [ ] Email replaced in links, the copy button (`data-copy`), the form (`data-recipient`) and JSON-LD
- [ ] LinkedIn URL replaced (hero, about panel, contact, footer, JSON-LD `sameAs`)
- [ ] Location, years of experience and other About panel figures filled in with verifiable values
- [ ] Availability text in the hero is accurate ("Open to SEO Specialist opportunities")
- [ ] `assets/resume.pdf` replaced with your real resume

**Content honesty**
- [ ] Every "Sample" case study replaced with real work, or deleted
- [ ] No `[ORGANIC CLICKS CHANGE]`-style placeholder left; every number has evidence
- [ ] Experience lists official job titles and real dates
- [ ] Expertise "Depth" lines set honestly or removed
- [ ] Certifications are earned and link to a verification page, or the section is removed
- [ ] Recommendations section left commented out unless you have genuine quotes
- [ ] Dashboard still labelled "Illustrative demo data" (or replaced with real, permitted data)

**SEO and sharing**
- [ ] `https://www.example.com/` replaced in canonical, `og:url`, `og:image`, `twitter:image`, JSON-LD, `robots.txt` and `sitemap.xml`
- [ ] `og-image.png` replaced with an image that shows your name (1200 × 630)
- [ ] Meta description rewritten in your own words (about 150 characters)
- [ ] `og:locale` matches your audience (`en_IN`, `en_GB`, `en_US`...)
- [ ] `dateModified` in JSON-LD and `lastmod` in `sitemap.xml` updated

**Functionality**
- [ ] Contact form tested: either `formEndpoint` set and a test message received, or the email-app fallback opens with your address
- [ ] All links open the right destination; no `example.com` links remain
- [ ] Checked on a phone, in both themes, and with keyboard only
- [ ] Browser console on `localhost` reports no remaining placeholders
- [ ] Lighthouse run on the live URL (mobile)
