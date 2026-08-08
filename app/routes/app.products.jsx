import { useLoaderData, useNavigate } from 'react-router';
import { authenticate } from '../shopify.server';
import { getProductsWithMetadata } from '../services/product.server'

export const loader = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const products = await getProductsWithMetadata(admin)
    return { products }
}

export default function Products() {
    const { products } = useLoaderData();
    const navigate = useNavigate();
    return (
        <s-page heading='Products'>
            <s-table>
                {/* Table Header */}
                <s-table-header-row slot='header'>
                    <s-table-header listSlot="primary">Name</s-table-header>
                    <s-table-header>Category</s-table-header>
                    <s-table-header>Pet Type</s-table-header>
                    <s-table-header>Status</s-table-header>
                    <s-table-header>Action</s-table-header>
                </s-table-header-row>
                {/* Table Body */}
                <s-table-body>
                    {products.map((product) => (
                        <s-table-row key={product.id}>
                            <s-table-cell listSlot='primary'><img
                                src={product.featuredImage?.url}
                                alt={''}
                                width="25"
                                height="25"
                                style={{
                                    borderRadius: "8px",
                                    objectFit: "cover",
                                    border: "1px solid #e1e3e5",
                                }}
                            />{product.title}</s-table-cell>
                            <s-table-cell>{product.metadata?.category ?? '-'}</s-table-cell>
                            <s-table-cell>{product.metadata?.petType ?? '-'}</s-table-cell>
                            <s-table-cell>
                                <s-badge tone={product.metadata ? "success" : "warning"}>
                                    {product.metadata ? "Configured" : "Missing"}
                                </s-badge>
                            </s-table-cell>
                            <s-table-cell>
                                <s-button
                                    onClick={() => {
                                        const productId = product.id.split("/").pop();

                                        navigate(
                                            `/app/product-config?id=${productId}&title=${encodeURIComponent(product.title)}`
                                        );
                                    }}
                                >
                                    {product.metadata ? "Edit" : "Configure"}
                                </s-button>
                            </s-table-cell>
                        </s-table-row>
                    ))}
                </s-table-body>
            </s-table>
        </s-page>
    )
}