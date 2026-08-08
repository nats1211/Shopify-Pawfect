import { db } from "../db/client.server";
import { products } from "../db/schema.server";
import { eq } from "drizzle-orm";
import { logActivity } from "./activityLog.server";

/**
 * Fetch all the products from shopify + merge with local metadata
 * Used by the products list page
 */

export async function getProductsWithMetadata(admin) {
  const response = await admin.graphql(`
        query {
            products(first: 50) {
              nodes {
                id
                title
                featuredImage {
                    url
                }
                category {
                  id
                  name
                  fullName
                }
              }
            }
        }
    `);

  const result = await response.json();
  const shopifyProducts = result.data.products.nodes;
  const metadata = await db.select().from(products);

  const metadataMap = new Map(
    metadata.map((item) => [item.shopifyProductId, item]),
  );

  return shopifyProducts.map((product) => {
    const productId = product.id.split("/").pop();
    return {
      ...product,
      productId,
      metadata: metadataMap.get(productId) || null,
    };
  });
}

/**
 * Fetch a single Shopify product + merge with local metadata.
 * Used by the product-config page.
 */

export async function getProductWithMetadata(admin, productId) {
  if (!productId || !/^\d+$/.test(productId)) {
    throw new Response(`Invalid product id: ${productId}`, { status: 400 });
  }
  const gid = `gid://shopify/Product/${productId}`;

  const response = await admin.graphql(
    `query GetProduct($id: ID!) {
            product(id: $id) {
                title
                category {
                    id
                    name
                    fullName
                }
            }
        }`,
    { variables: { id: gid } },
  );

  const { data } = await response.json();
  const shopifyCategory = data.product?.category ?? null;

  const metadata = await db
    .select()
    .from(products)
    .where(eq(products.shopifyProductId, productId))
    .limit(1)
    .then((rows) => rows[0] || null);

  return {
    productTitle: data.product?.title ?? null,
    shopifyCategory,
    metadata,
  };
}

/**
 * Upsert product metadata into the local DB.
 * Used by the product-config action.
 */
export async function saveProductMetadata(productId, payload) {
  const { category, petType, ageGroup, size, activityLevel } = payload;

  const existing = await db
    .select()
    .from(products)
    .where(eq(products.shopifyProductId, productId))
    .limit(1)
    .then((rows) => rows[0] || null);

  if (existing) {
    await db
      .update(products)
      .set({ category, petType, ageGroup, size, activityLevel })
      .where(eq(products.shopifyProductId, productId));

    await logActivity({
      actionType: "product_updated",
      description: `Updated metadata for product ${productId}`,
      metadata: {
        productId,
        before: {
          category: existing.category,
          petType: existing.petType,
          ageGroup: existing.ageGroup,
          size: existing.size,
          activityLevel: existing.activityLevel,
        },
        after: payload,
      },
    });
  } else {
    await db.insert(products).values({
      shopifyProductId: productId,
      category,
      petType,
      ageGroup,
      size,
      activityLevel,
    });

    await logActivity({
      actionType: "product_created",
      description: `Configured metadata for product ${productId}`,
      metadata: { productId, ...payload },
    });
  }
}
