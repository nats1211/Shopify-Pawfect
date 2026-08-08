import { useLoaderData, useFetcher } from "react-router";
import { authenticate } from "../shopify.server";
import { getProductWithMetadata, saveProductMetadata } from '../services/product.server'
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

    const { productTitle, shopifyCategory, metadata } =
        await getProductWithMetadata(admin, productId);

    return { productId, productTitle, metadata, shopifyCategory }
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
    const { productId, productTitle, metadata, shopifyCategory } = useLoaderData();
    const fetcher = useFetcher();

    const suggestedCategory = metadata?.category
        || mapShopifyCategoryToEnum(shopifyCategory?.name);

    const isSaving = fetcher.state === "submitting";
    const result = fetcher.data;

    return (
        <s-page heading={productTitle || "Product Configuration"}>
            <s-section>
                <s-box padding="400" borderWidth="025" borderRadius="200" minInlineSize="200px" background="#f9f9f9" boxShadow="card">
                    <s-stack gap="100">
                        <s-text variant='headingMd' weight='bold'>{productTitle}</s-text>
                        <s-text tone="subdued" size='sm'>Shopify Product ID: {productId}</s-text>
                        {shopifyCategory && (
                            <s-text tone="subdued" size='sm'>Shopify Category: {shopifyCategory.fullName}</s-text>
                        )}
                        <s-badge tone={metadata ? 'success' : 'warning'}>
                            {metadata ? 'Configured' : 'Not Configured'}
                        </s-badge>
                    </s-stack>
                </s-box>
            </s-section>

            {/* success / error banner */}
            {result?.ok && (
                <s-section>
                    <s-banner tone="success">Configuration saved successfully.</s-banner>
                </s-section>
            )}
            {result?.ok === false && (
                <s-section>
                    <s-banner tone="critical">{result.error}</s-banner>
                </s-section>
            )}

            <s-section>
                <s-box borderWidth="025" borderRadius="200" boxShadow="card" overflow="hidden">
                    <s-box padding="500">
                        <s-text variant="headingMd" fontWeight="semibold">
                            Recommendation Configuration
                        </s-text>
                    </s-box>

                    <fetcher.Form method="post">
                        <input type="hidden" name="productId" value={productId} />

                        <s-box paddingInline="500" paddingBlockEnd="500">
                            <s-select label="Category" name="category" value={suggestedCategory || ""}>
                                {CATEGORY_OPTIONS.map((opt) => (
                                    <s-option key={opt.value} value={opt.value}>{opt.label}</s-option>
                                ))}
                            </s-select>

                            <s-select label="Pet Type" name="petType" value={metadata?.petType || ""}>
                                {PET_TYPE_OPTIONS.map((opt) => (
                                    <s-option key={opt.value} value={opt.value}>{opt.label}</s-option>
                                ))}
                            </s-select>

                            <s-select label="Age Group" name="ageGroup" value={metadata?.ageGroup || ""}>
                                {AGE_GROUP_OPTIONS.map((opt) => (
                                    <s-option key={opt.value} value={opt.value}>{opt.label}</s-option>
                                ))}
                            </s-select>

                            <s-select label="Size" name="size" value={metadata?.size || ""}>
                                {SIZE_OPTIONS.map((opt) => (
                                    <s-option key={opt.value} value={opt.value}>{opt.label}</s-option>
                                ))}
                            </s-select>

                            <s-select label="Activity Level" name="activityLevel" value={metadata?.activityLevel || ""}>
                                {ACTIVITY_LEVEL_OPTIONS.map((opt) => (
                                    <s-option key={opt.value} value={opt.value}>{opt.label}</s-option>
                                ))}
                            </s-select>
                        </s-box>

                        <s-box padding="400" borderBlockStartWidth="025">
                            <s-stack direction="inline" justifyContent="end">
                                <s-button type="submit" variant="primary" disabled={isSaving}>
                                    {isSaving ? "Saving..." : "Save Configuration"}
                                </s-button>
                            </s-stack>
                        </s-box>
                    </fetcher.Form>
                </s-box>
            </s-section>
        </s-page>
    );
}