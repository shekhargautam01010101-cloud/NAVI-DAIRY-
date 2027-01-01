import products from "../../../shared/products.json";
import commerce from "../../../shared/commerce.json";

export { products, commerce };
export const getProduct = (idOrSlug) => products.find((product) => product.id === idOrSlug || product.slug === idOrSlug);
export const money = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: commerce.currency,
  maximumFractionDigits: 0
}).format(amount);
