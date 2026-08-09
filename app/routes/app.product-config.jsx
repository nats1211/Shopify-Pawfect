import { useLoaderData, useFetcher, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import { getProductWithMetadata, getProductsWithMetadata, saveProductMetadata } from '../services/product.server'
import {
    CATEGORY_OPTIONS,
    PET_TYPE_OPTIONS,
    AGE_GROUP_OPTIONS,
    SIZE_OPTIONS,
    ACTIVITY_LEVEL_OPTIONS
} from '../constants/productOptions'
import { mapShopifyCategoryToEnum } from '../constants/categoryMapping'

export const loader = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const url = new URL(request.url);
    const productId = url.searchParams.get('id');

    // Fetch the current product's details and the full list (same list the
    // Products index page uses) in parallel, so Next/Previous match that order.
    const [{ productTitle, shopifyCategory, metadata }, products] = await Promise.all([
        getProductWithMetadata(admin, productId),
        getProductsWithMetadata(admin),
    ]);

    const currentIndex = products.findIndex(
        (p) => p.id.split("/").pop() === productId
    );

    const prevProduct = currentIndex > 0 ? products[currentIndex - 1] : null;
    const nextProduct =
        currentIndex !== -1 && currentIndex < products.length - 1
            ? products[currentIndex + 1]
            : null;

    return {
        productId,
        productTitle,
        metadata,
        shopifyCategory,
        prevProduct: prevProduct
            ? { id: prevProduct.id.split("/").pop(), title: prevProduct.title }
            : null,
        nextProduct: nextProduct
            ? { id: nextProduct.id.split("/").pop(), title: nextProduct.title }
            : null,
    };
};

export const action = async ({ request }) => {
    await authenticate.admin(request);
    const formData = await request.formData();

    const productId = formData.get('productId');
    const payload = {
        category: formData.get('category'),
        petType: formData.get('petType'),
        ageGroup: formData.get("ageGroup"),
        size: formData.get("size"),
        activityLevel: formData.get("activityLevel"),
    };

    if (Object.values(payload).some((v) => !v) || !productId) {
        return { ok: false, error: "All fields are required." };
    }

    try {
        await saveProductMetadata(productId, payload);
        return { ok: true };
    } catch (err) {
        console.error("Failed to save product metadata:", err);
        return { ok: false, error: "Something went wrong while saving." };
    }
};

export default function ProductMetadataPage() {
    const {
        productId,
        productTitle,
        metadata,
        shopifyCategory,
        prevProduct,
        nextProduct,
    } = useLoaderData();

    const fetcher = useFetcher();
    const navigate = useNavigate();

    const suggestedCategory =
        metadata?.category ||
        mapShopifyCategoryToEnum(shopifyCategory?.name);

    const isSaving = fetcher.state === "submitting";
    const result = fetcher.data;

    const goToProduct = (product) => {
        if (!product) return;

        navigate(
            `/app/product-config?id=${product.id}&title=${encodeURIComponent(
                product.title
            )}`
        );
    };

    return (
        <s-page heading={productTitle || "Product Configuration"}>
            {/* Top Navigation */}
            <s-section>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "16px",
                    }}
                >
                    <s-button onClick={() => navigate("/app/products")}>
                        ← Back to Products
                    </s-button>

                    <div
                        style={{
                            display: "flex",
                            gap: "8px",
                        }}
                    >
                        <s-button
                            disabled={!prevProduct}
                            onClick={() => goToProduct(prevProduct)}
                        >
                            ← Previous
                        </s-button>

                        <s-button
                            disabled={!nextProduct}
                            onClick={() => goToProduct(nextProduct)}
                        >
                            Next →
                        </s-button>
                    </div>
                </div>
            </s-section>

            {/* Success / Error */}
            {result?.ok && (
                <s-section>
                    <s-banner tone="success">
                        Configuration saved successfully.
                    </s-banner>
                </s-section>
            )}

            {result?.ok === false && (
                <s-section>
                    <s-banner tone="critical">
                        {result.error}
                    </s-banner>
                </s-section>
            )}

            {/* Main Layout */}
            <s-section>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "320px 1fr",
                        gap: "24px",
                        alignItems: "start",
                    }}
                >
                    {/* SIDEBAR */}
                    <div>
                        <s-box
                            borderWidth="025"
                            borderRadius="300"
                            padding="500"
                            boxShadow="card"
                        >
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "16px",
                                }}
                            >
                                <div>
                                    <s-text
                                        variant="headingMd"
                                        fontWeight="semibold"
                                    >
                                        {productTitle}
                                    </s-text>
                                </div>

                                <s-badge
                                    tone={
                                        metadata
                                            ? "success"
                                            : "warning"
                                    }
                                >
                                    {metadata
                                        ? "Configured"
                                        : "Needs Configuration"}
                                </s-badge>

                                <div>
                                    <s-text
                                        variant="bodySm"
                                        tone="subdued"
                                    >
                                        Product ID
                                    </s-text>

                                    <div>{productId}</div>
                                </div>

                                {shopifyCategory && (
                                    <div>
                                        <s-text
                                            variant="bodySm"
                                            tone="subdued"
                                        >
                                            Shopify Category
                                        </s-text>

                                        <div>
                                            {shopifyCategory.fullName}
                                        </div>
                                    </div>
                                )}

                                {suggestedCategory && (
                                    <div>
                                        <s-text
                                            variant="bodySm"
                                            tone="subdued"
                                        >
                                            Suggested Category
                                        </s-text>

                                        <s-badge tone="info">
                                            {CATEGORY_OPTIONS.find(
                                                (c) =>
                                                    c.value ===
                                                    suggestedCategory
                                            )?.label ??
                                                suggestedCategory}
                                        </s-badge>
                                    </div>
                                )}
                            </div>
                        </s-box>

                        <div style={{ height: "16px" }} />

                        <s-box
                            borderWidth="025"
                            borderRadius="300"
                            padding="400"
                            boxShadow="card"
                        >
                            <s-text
                                variant="headingSm"
                                fontWeight="semibold"
                            >
                                Recommendation Preview
                            </s-text>

                            <div
                                style={{
                                    marginTop: "12px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "8px",
                                }}
                            >
                                <div>
                                    ✓ {metadata?.petType || "Pet Type"}
                                </div>

                                <div>
                                    ✓ {metadata?.ageGroup || "Age Group"}
                                </div>

                                <div>
                                    ✓ {metadata?.size || "Size"}
                                </div>

                                <div>
                                    ✓{" "}
                                    {metadata?.activityLevel ||
                                        "Activity Level"}
                                </div>
                            </div>
                        </s-box>
                    </div>

                    {/* MAIN FORM */}
                    <div>
                        <s-box
                            borderWidth="025"
                            borderRadius="300"
                            boxShadow="card"
                            overflow="hidden"
                        >
                            <s-box padding="500">
                                <s-text
                                    variant="headingLg"
                                    fontWeight="semibold"
                                >
                                    Recommendation Configuration
                                </s-text>

                                <div
                                    style={{
                                        marginTop: "4px",
                                        color: "#6d7175",
                                    }}
                                >
                                    Configure how this product matches pet
                                    profiles.
                                </div>
                            </s-box>

                            <fetcher.Form method="post">
                                <input
                                    type="hidden"
                                    name="productId"
                                    value={productId}
                                />

                                <s-box
                                    paddingInline="500"
                                    paddingBlockEnd="500"
                                >
                                    {/* Classification */}
                                    <div
                                        style={{
                                            marginBottom: "28px",
                                        }}
                                    >
                                        <s-text
                                            variant="headingMd"
                                            fontWeight="semibold"
                                        >
                                            Product Classification
                                        </s-text>

                                        <div
                                            style={{
                                                marginTop: "16px",
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "16px",
                                            }}
                                        >
                                            <s-select
                                                label="Category"
                                                name="category"
                                                value={
                                                    suggestedCategory ||
                                                    ""
                                                }
                                            >
                                                {CATEGORY_OPTIONS.map(
                                                    (opt) => (
                                                        <s-option
                                                            key={opt.value}
                                                            value={
                                                                opt.value
                                                            }
                                                        >
                                                            {opt.label}
                                                        </s-option>
                                                    )
                                                )}
                                            </s-select>

                                            <s-select
                                                label="Pet Type"
                                                name="petType"
                                                value={
                                                    metadata?.petType ||
                                                    ""
                                                }
                                            >
                                                {PET_TYPE_OPTIONS.map(
                                                    (opt) => (
                                                        <s-option
                                                            key={opt.value}
                                                            value={
                                                                opt.value
                                                            }
                                                        >
                                                            {opt.label}
                                                        </s-option>
                                                    )
                                                )}
                                            </s-select>
                                        </div>
                                    </div>

                                    {/* Matching */}
                                    <div>
                                        <s-text
                                            variant="headingMd"
                                            fontWeight="semibold"
                                        >
                                            Pet Matching Criteria
                                        </s-text>

                                        <div
                                            style={{
                                                marginTop: "16px",
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "16px",
                                            }}
                                        >
                                            <s-select
                                                label="Age Group"
                                                name="ageGroup"
                                                value={
                                                    metadata?.ageGroup ||
                                                    ""
                                                }
                                            >
                                                {AGE_GROUP_OPTIONS.map(
                                                    (opt) => (
                                                        <s-option
                                                            key={opt.value}
                                                            value={
                                                                opt.value
                                                            }
                                                        >
                                                            {opt.label}
                                                        </s-option>
                                                    )
                                                )}
                                            </s-select>

                                            <s-select
                                                label="Size"
                                                name="size"
                                                value={
                                                    metadata?.size || ""
                                                }
                                            >
                                                {SIZE_OPTIONS.map(
                                                    (opt) => (
                                                        <s-option
                                                            key={opt.value}
                                                            value={
                                                                opt.value
                                                            }
                                                        >
                                                            {opt.label}
                                                        </s-option>
                                                    )
                                                )}
                                            </s-select>

                                            <s-select
                                                label="Activity Level"
                                                name="activityLevel"
                                                value={
                                                    metadata?.activityLevel ||
                                                    ""
                                                }
                                            >
                                                {ACTIVITY_LEVEL_OPTIONS.map(
                                                    (opt) => (
                                                        <s-option
                                                            key={opt.value}
                                                            value={
                                                                opt.value
                                                            }
                                                        >
                                                            {opt.label}
                                                        </s-option>
                                                    )
                                                )}
                                            </s-select>
                                        </div>
                                    </div>
                                </s-box>

                                <s-box
                                    padding="400"
                                    borderBlockStartWidth="025"
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent:
                                                "flex-end",
                                        }}
                                    >
                                        <s-button
                                            type="submit"
                                            variant="primary"
                                            disabled={isSaving}
                                        >
                                            {isSaving
                                                ? "Saving..."
                                                : "Save Configuration"}
                                        </s-button>
                                    </div>
                                </s-box>
                            </fetcher.Form>
                        </s-box>
                    </div>
                </div>
            </s-section>
        </s-page>
    );
}