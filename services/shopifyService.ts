// Service to interact with Shopify Admin API
// Using a hybrid approach: GraphQL for robust product data, REST for easier base64 image handling.

export interface ShopifyProductInput {
  title: string;
  descriptionHtml: string;
  price: string;
  tags: string[];
  image: string | null;
}

export const createShopifyProduct = async (data: ShopifyProductInput) => {
  const shopUrl = localStorage.getItem('shopify_shop_url');
  const accessToken = localStorage.getItem('shopify_admin_token') || import.meta.env.VITE_SHOPIFY_ADMIN_ACCESS_TOKEN;

  if (!shopUrl || !accessToken) {
    throw new Error("Please configure Shopify credentials in Settings first.");
  }

  // Ensure clean shop URL (e.g., "shop.myshopify.com")
  const cleanShopUrl = shopUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const apiVersion = '2024-04'; // Use a stable recent version

  // 1. Create Product Draft via GraphQL
  const createProductQuery = `
    mutation productCreate($input: ProductInput!) {
      productCreate(input: $input) {
        product {
          id
          title
          onlineStoreUrl
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  // Format price
  const cleanPrice = data.price.replace(/[^0-9.]/g, '');

  const variables = {
    input: {
      title: data.title,
      descriptionHtml: data.descriptionHtml,
      variants: [
        {
          price: cleanPrice,
          inventoryItem: {
            tracked: true
          }
        }
      ],
      tags: data.tags,
      status: "DRAFT" // Always create as draft for safety
    }
  };

  try {
    const response = await fetch(`https://${cleanShopUrl}/admin/api/${apiVersion}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': accessToken
      },
      body: JSON.stringify({ query: createProductQuery, variables })
    });

    const json = await response.json();

    if (json.errors) {
      throw new Error(`API Error: ${json.errors[0].message}`);
    }

    const userErrors = json.data?.productCreate?.userErrors;
    if (userErrors && userErrors.length > 0) {
      throw new Error(`Creation Error: ${userErrors[0].message}`);
    }

    const product = json.data?.productCreate?.product;

    // 2. Upload Image via REST API (if exists)
    // We use REST here because it handles base64 attachments significantly easier than GraphQL staged uploads without a backend.
    if (data.image && product?.id) {
      const productId = product.id.split('/').pop(); // Extract numeric ID from GraphQL GID
      const base64Data = data.image.split(',')[1]; // Remove 'data:image/jpeg;base64,' prefix

      await fetch(`https://${cleanShopUrl}/admin/api/${apiVersion}/products/${productId}/images.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': accessToken
        },
        body: JSON.stringify({
          image: {
            attachment: base64Data,
            alt: data.title
          }
        })
      });
    }

    return product;
  } catch (error) {
    console.error("Shopify Sync Error:", error);
    throw error;
  }
};
