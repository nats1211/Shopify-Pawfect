import { useLoaderData, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import { getProductsWithMetadata } from "../services/product.server";

export const loader = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const products = await getProductsWithMetadata(admin);

    return { products };
};

export default function Products() {
    const { products } = useLoaderData();
    const navigate = useNavigate();

    return (
        <s-page>
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "24px",
                }}
            >
                <div>
                    <h1
                        style={{
                            fontSize: "24px",
                            fontWeight: 700,
                            margin: 0,
                        }}
                    >
                        Product Configuration
                    </h1>

                    <p
                        style={{
                            marginTop: "4px",
                            color: "#6d7175",
                            fontSize: "14px",
                        }}
                    >
                        Configure pet matching metadata for your products
                    </p>
                </div>

                <s-badge tone="info">
                    {products.length} Products
                </s-badge>
            </div>

            <s-card>
                <s-table>
                    <s-table-header>
                        <s-table-row>
                            <s-table-header-cell>Name</s-table-header-cell>
                            <s-table-header-cell>Category</s-table-header-cell>
                            <s-table-header-cell>Pet Type</s-table-header-cell>
                            <s-table-header-cell>Status</s-table-header-cell>
                            <s-table-header-cell>Action</s-table-header-cell>
                        </s-table-row>
                    </s-table-header>

                    <s-table-body>
                        {products.map((product) => (
                            <s-table-row key={product.id}>
                                <s-table-cell>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "12px",
                                        }}
                                    >
                                        <img
                                            src={product.featuredImage?.url}
                                            alt={product.title}
                                            width="56"
                                            height="56"
                                            style={{
                                                borderRadius: "12px",
                                                objectFit: "cover",
                                                border: "1px solid #e1e3e5",
                                                background: "#f6f6f7",
                                            }}
                                        />

                                        <div>
                                            <div
                                                style={{
                                                    fontWeight: 600,
                                                    fontSize: "14px",
                                                    color: "#202223",
                                                }}
                                            >
                                                {product.title}
                                            </div>

                                            <div
                                                style={{
                                                    fontSize: "12px",
                                                    color: "#6d7175",
                                                }}
                                            >
                                                ID: {product.id.split("/").pop()}
                                            </div>
                                        </div>
                                    </div>
                                </s-table-cell>

                                <s-table-cell>
                                    {product.metadata?.category ? (
                                        <s-badge>{product.metadata.category}</s-badge>
                                    ) : (
                                        <span style={{ color: "#8c9196" }}>
                                            Not configured
                                        </span>
                                    )}
                                </s-table-cell>

                                <s-table-cell>
                                    {product.metadata?.petType ? (
                                        <s-badge tone="info">
                                            {product.metadata.petType}
                                        </s-badge>
                                    ) : (
                                        <span style={{ color: "#8c9196" }}>
                                            Not configured
                                        </span>
                                    )}
                                </s-table-cell>

                                <s-table-cell>
                                    <s-badge
                                        tone={
                                            product.metadata
                                                ? "success"
                                                : "warning"
                                        }
                                    >
                                        {product.metadata
                                            ? "Configured"
                                            : "Needs Setup"}
                                    </s-badge>
                                </s-table-cell>

                                <s-table-cell>
                                    <s-button
                                        variant={
                                            product.metadata
                                                ? "secondary"
                                                : "primary"
                                        }
                                        onClick={() => {
                                            const productId =
                                                product.id.split("/").pop();

                                            navigate(
                                                `/app/product-config?id=${productId}&title=${encodeURIComponent(
                                                    product.title
                                                )}`
                                            );
                                        }}
                                    >
                                        {product.metadata
                                            ? "Edit Metadata"
                                            : "Configure"}
                                    </s-button>
                                </s-table-cell>
                            </s-table-row>
                        ))}
                    </s-table-body>
                </s-table>
            </s-card>
        </s-page>
    );
}