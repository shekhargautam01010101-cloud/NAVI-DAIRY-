import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { products as starterProducts } from "../data/products.js";
import { api } from "../lib/api.js";

const CatalogContext = createContext(starterProducts);

export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(starterProducts);

  useEffect(() => {
    const refresh = () => api("/products").then((saved) => {
      if (Array.isArray(saved) && saved.length) setCatalog(saved.map((product) => ({ ...product, id: product.id || product.productId })));
    }).catch(() => {
      // The local shared catalog remains available when the API is not configured.
    });
    const refreshEvent = () => refresh();
    refresh();
    window.addEventListener("niva-catalog-updated", refreshEvent);
    return () => window.removeEventListener("niva-catalog-updated", refreshEvent);
  }, []);

  const value = useMemo(() => catalog, [catalog]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
