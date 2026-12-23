# Kiara Image Tools
Free browser-based image utilities for https://kiara.qzz.io. No backend, database or build step.

**Features:** compress, resize, crop, PNG↔JPG, WebP, images to PDF, rotate/flip, grayscale, blur, dimensions.
**Stack:** HTML, CSS, vanilla JavaScript, Canvas. One library: jsPDF 2.5.1 from cdnjs (PDF page only).

## Structure
Page `.html` files, `robots.txt`, `sitemap.xml` and `favicon.svg` are in the root. Code is in `assets/css` and `assets/js`.
`image-tools.js` reads each page's `data-tool` value and builds that tool. No file leaves the browser.

## Test locally
    cd kiara-image-tools
    python3 -m http.server 8000
Open http://localhost:8000. Do not double-click the files; paths start at the site root.
Try every tool, a wrong file type, downloads, and a real phone. Watch the browser console (F12).

## Before launch
- Replace `[OWNER_EMAIL]` in contact.html, privacy-policy.html and terms.html.
- Review the legal pages for your situation. No legal compliance is claimed.

## GitHub
Create an empty repository on github.com, then:

    git init
    git add .
    git commit -m "Launch Kiara Image Tools"
    git branch -M main
    git remote add origin https://github.com/YOUR_NAME/kiara-image-tools.git
    git push -u origin main

## Render
New > Static Site > connect the repository. Branch `main`, Root Directory blank, Build Command blank, Publish Directory `.`. Then open every page on the Render URL, plus a made-up address to check the 404 page.

## Custom domain, DNS and HTTPS
1. In the Render site, Settings > Custom Domains, add `kiara.qzz.io`.
2. In the DNS dashboard that manages your qzz.io name, add exactly the records Render shows. Check which record types your provider supports.
3. Remove conflicting records, then click Verify in Render.
4. Wait for the certificate, then open https://kiara.qzz.io and check the padlock.

## Google Search Console
1. Add a **URL prefix** property: `https://kiara.qzz.io`.
2. Choose **HTML tag** verification and copy the meta tag.
3. In `index.html`, replace `<!-- PASTE GOOGLE VERIFICATION META TAG HERE -->` with it.
4. `git add index.html && git commit -m "Verify site" && git push`
5. After Render deploys, click Verify.
6. Sitemaps: submit `https://kiara.qzz.io/sitemap.xml`.
7. URL Inspection: enter a page, Test live URL, then Request indexing.
8. Watch the Pages (indexing) and Performance reports for errors, queries and clicks.

Crawling is Google fetching a page, indexing is storing it, ranking is where it appears. Indexing is not guaranteed and ranking takes time.
Also check pages with the Rich Results Test (search.google.com/test/rich-results) and PageSpeed Insights (pagespeed.web.dev). Searching `site:kiara.qzz.io` gives a rough view only.

## SEO checklist
Unique titles and descriptions, canonicals, sitemap, robots, breadcrumbs and JSON-LD are in place.
FAQPage markup is left out on purpose because it is unlikely to earn a rich result. Expand each tool page with your own examples and screenshots.

## Adsterra
Create banner units, then paste each snippet into `assets/js/ads-config.js` with its matching size. Commit and push.
`home` is the homepage, `top` and `bottom` are tool pages. Leave `bottom` empty to show one ad per page.
Ads run in a sandboxed frame so they cannot read your images. Check that they fill and are counted; if not, ask Adsterra before changing the sandbox. Never click your own ads or ask others to.

## Privacy configuration
No analytics or cookies are set by this code. If you add either, or change ad formats, update privacy-policy.html first and check consent rules for your visitors' countries.

## Troubleshooting
- No styles locally: run the server from the project folder.
- WebP fails: the browser cannot encode it.
- PDF fails: a blocker or network stopped cdnjs.
- Old version showing: check the Render deploy log and hard-refresh.

## Updating
Edit, test locally, then `git add .`, `git commit -m "Describe change"`, `git push`. Render redeploys automatically. Header and footer are repeated in each page, so change all pages together. Add new public pages to sitemap.xml.
