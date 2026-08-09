## Repositories
- Embedded App: https://github.com/nats1211/Shopify-Pawfect
- Storefront Theme: https://github.com/nats1211/Shopify-Pawfect-Storefront

## Store Concept
Pawfect Match Co. is a pet product retail store built around a simple insight: pet owners don't all need the same products.
A puppy, a senior dog, and a large-breed dog have very different needs, but most pet e-commerce sites show every customer the same generic catalog.

Pawfect Match Co. surfaces a personalization signal — a match score — on top of the existing catalog, rather than hiding or filtering products outright. 
The goal is to guide the customer toward the right products without removing their ability to browse everything the store offers.

## App Idea
Pawfect is the embedded Shopify app that powers this layer. Merchants tag products with pet profile attributes 
(pet type, age range, size, activity level). On the storefront, shoppers provide (or save) their own pet's profile, and every product 
displays a "X% match for [pet]" indicator based on how closely its tags align with the shopper's pet.

## Key Architecture/Schema Decisions
Embedded app (admin-side): owns the match-score calculation logic as a service. On trigger (e.g. pet profile submitted, or a product page requesting matches),
the service computes a score between a pet profile and product(s) and persists the result to match_scores.

Theme extension (storefront-side): renders the pet profile form and displays the match-percentage badge on product pages, reading from data the app exposes 
(via app proxy) — it doesn't calculate anything itself.

Database: MySQL via Drizzle ORM. Four tables: products, pet_profiles, match_scores, activity_log.

# Why calculation lives in the embedded app, not the theme:
Keeps the scoring logic in one place (server-side, in the app) rather than duplicating it in Liquid/JS on the storefront.
Makes the algorithm easy to iterate on (e.g. change weighting of pet type vs. size) without redeploying theme code.
Storefront stays thin — it's just a display layer that shows whatever percentage the app returns.

# Why product attributes are mirrored into a local products table instead of using Shopify metafields directly:
Storing pet_type, age_group, size, and activity_level as structured enum columns (rather than metafields) makes the 
matching logic simple, indexable SQL rather than repeated Admin API metafield lookups — important since matching potentially runs against 
many products per pet profile.

# Note on scope (single store vs. multi-tenant):
There's no shop_id on any table, meaning this schema is scoped to a single store rather than designed to serve multiple merchants from one app deployment. 
That matches a single-store submission/demo — worth calling out explicitly as a scoping decision (see Tradeoffs) rather than an oversight, 
since a real multi-tenant version would need shop_id added to products, pet_profiles, and likely activity_log.

# Prices/discounts/cart intentionally excluded:
Per your schema notes, pricing, discounts, and cart state are left entirely to Shopify rather than duplicated locally — 
the app only stores what Shopify doesn't already manage (pet-matching attributes and profiles).

## Tradeoffs
# Single-store Scope
it's built for one store, not multi-tenant.
Pro: Simpler schema, fewer joins/filters, faster to build and reason about for a single-store submission.
Con: Not reusable as-is for a real Shopify App Store listing, where one app instance typically serves many merchants.

# Persisted match_scores instead of calculating purely on-the-fly
Pro: Storefront reads are fast — a badge display is a simple lookup, not a live computation across product attributes.
Con: Scores can go stale. If a merchant updates a product's age_group or size after a score was calculated, the stored score won't 
reflect that until it's explicitly recalculated. There's no automatic invalidation trigger tied to products.updated_at — 
staleness is silent unless something re-runs the calculation.

# Full catalog shown with match % vs. filtered/recommended-only view
All products display with a match-percentage badge, rather than filtering the catalog to matches only.
Pro: Customers still see the full catalog (won't miss non-profile-specific items like treats/accessories); lower risk of appearing to "hide" inventory.
Con: Softer personalization than the store concept implies — customers still have to scan everything rather than jump to a curated set. 
The percentage is a signal, not a filter, so the actual discovery improvement is more modest than "recommends products based on pet profile" suggests.

# Product attributes mirrored locally instead of read live from Shopify metafields
pet_type, age_group, size, activity_level live in a local products table, synced from Shopify (presumably via webhook or manual entry), 
rather than queried live from metafields on each request.
Pro: Fast, indexable SQL matching instead of repeated Admin API calls per product.
Con: Introduces a sync responsibility — if a merchant edits product metafields directly in Shopify admin without going through the app, 
the local products table can drift out of sync.

# Single Product Attributes
Each product has exactly one pet_type, age_group, size, and activity_level — single enum columns, not a many-to-many relationship.
Pro: Simple schema, simple matching logic (direct equality/distance comparison between profile and product), easy to query and index.
Con: Doesn't reflect real product catalogs. A product often fits a range — e.g. a toy suitable 
for "medium and large" dogs, or a food suitable for "adult and senior." Forcing a single value means merchants either have to duplicate 
a product listing per size/age variant, or pick one value and under-represent what the product actually fits — which understates match scores 
for pets that would legitimately be a good fit.

## What I'd improve with more time
# Multi-tenant support
Add shop_id to products, pet_profiles, and activity_log, and scope every query by it. 
This is the single biggest gap between "works for one store" and "actually installable by multiple merchants," 
which is the real bar for a Shopify App Store submission.

# Score invalidation instead of silent staleness
Tie match_scores recalculation to products.updated_at — either a webhook-triggered recompute when a product's attributes change, or a 
lazy check (if product.updated_at > match_score.calculated_at, recalculate) before serving a badge. Right now stale scores can sit undetected.

# A true filtered/recommended view, not just a badge
Add a "Recommended for [pet]" collection or toggle so customers can choose between browsing the full catalog (current behavior) 
and seeing a curated, filtered set. This closes the gap between the store's stated concept ("recommends products based on pet profile") 
and what's actually delivered today (a percentage overlay).

# Webhook-driven product sync
Make sure products stays in sync with Shopify via products/update and products/delete webhooks, rather than relying on 
manual entry or one-off syncs — otherwise the local pet-attribute data can silently drift from what's actually in the merchant's catalog.

# Referential safety on activity_log
Keep the JSON metadata approach (it's the right call for flexibility), but add a lightweight cleanup job or soft-delete pattern so 
log entries don't end up pointing at deleted products/profiles indefinitely.

# Weighting/configurability in the match algorithm
Right now the four attributes (pet_type, age_group, size, activity_level) likely contribute equally to the score. With more time, 
I'd let merchants weight attributes differently (e.g. pet_type mismatch should probably disqualify a product entirely, while activity_level mismatch 
might just lower the score) — closer to a real recommendation engine than a flat similarity score.

# Support multi-value product attributes
Replace the single enum columns on products with a many-to-many structure

This lets a single product match multiple sizes/age groups/etc., and the match-score calculation would check "is the pet's value in the product's 
allowed set" instead of a strict equality check — a much more realistic model of how pet products are actually sold.
