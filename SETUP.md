Setup Instructions

Pawfect is split across two repositories:
Embedded App: https://github.com/nats1211/Shopify-Pawfect
Storefront Theme: https://github.com/nats1211/Shopify-Pawfect-Storefront

Prerequisites
Node.js v18+
npm
A Shopify Partner account (https://partners.shopify.com)
Shopify CLI: npm install -g @shopify/cli@latest
A Shopify development store to install the app on
A MySQL database (local install, Docker, or a hosted instance e.g. PlanetScale)

1. Embedded App Setup
Clone and install
git clone https://github.com/nats1211/Shopify-Pawfect.git
cd Shopify-Pawfect
npm install

Environment variables
Copy the example env file and fill in your values:
HOST=              # your app's tunnel or deployed URL
DATABASE_URL=mysql://user:password@host:3306/pawfect

Database setup (Drizzle + MySQL)
Make sure your MySQL database exists and DATABASE_URL points to it, then generate and run migrations:
npx drizzle-kit generate   # generates SQL migration files from the schema (if not already committed)
npx drizzle-kit migrate    # applies migration files to the database

Migration files live in the drizzle/ (or migrations/) folder in this repo — they're committed, so 
drizzle-kit migrate should apply the existing set as-is without needing to regenerate anything, unless the schema was changed.

Run the app locally
shopify app dev

2. Storefront Theme Setup
git clone https://github.com/nats1211/Shopify-Pawfect-Storefront.git
cd Shopify-Pawfect-Storefront

Pull the live theme (to make sure your local copy matches what's published)
shopify theme pull --store=your-store.myshopify.com

Run locally against your dev store
shopify theme dev --store=your-store.myshopify.com

Push changes back (if you edit theme code)
shopify theme push --store=your-store.myshopify.com

3. Connecting the Two
The theme calls the embedded app via an app proxy to fetch match scores and submit pet profiles. For this to work:
In the Partner Dashboard, under your app's configuration, confirm the App Proxy URL is set and points to your app's running instance
(the HOST from your .env, e.g. https://your-app-url.com/apps/pawfect).
The theme extension's Liquid/JS should reference that proxy path (e.g. /apps/pawfect/match) — confirm this matches what's configured
in the Partner Dashboard.
When running locally, shopify app dev handles tunneling automatically, so the proxy URL updates each session unless you've set up a persistent tunnel/domain.
