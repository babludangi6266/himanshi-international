# Himanshi International website (Astro)

## Run
    npm install
    npm run dev       # downloads the photos, then http://localhost:4321
    npm run build     # static site in dist/

## Before going live
1. src/config/site.js: real WhatsApp number, phone, email, address, hours, domain.
2. Check every photo in the browser. To use your own, replace the file in src/assets/photos/.
3. Check the text in src/data/ matches the services and countries you actually offer.

## Deploy
Vercel / Netlify: build command `npm run build`, output folder `dist`.
Then add the site in Google Search Console and submit /sitemap-index.xml,
and create a Google Business Profile for local search.

## Folders
    src/config/       business details
    src/data/         destinations, visa types, FAQs
    src/layouts/      page shell and SEO tags
    src/components/   layout/ effects/ sections/
    src/scripts/      scroll effect, WhatsApp form
    src/pages/        one file per page
    src/styles/       colours and base styles
