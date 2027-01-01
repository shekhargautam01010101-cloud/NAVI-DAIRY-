import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
export const catalog = require("../../../shared/products.json");
export const findCatalogProduct = (id) => catalog.find((product) => product.id === id);
