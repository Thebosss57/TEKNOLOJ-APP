import { products } from "../data/products.js";

const normalize = (value) =>
  value
    .toString()
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u");

const unique = (list) => [...new Set(list)];

export const catalogService = {
  all() {
    return products;
  },
  featured(limit = 6) {
    return products.slice(0, limit);
  },
  byCategory(category) {
    return products.filter((product) => product.category === category);
  },
  categories() {
    return unique(products.map((product) => product.category));
  },
  find(productId) {
    return products.find((product) => product.id === productId);
  },
  search(query, filters = {}) {
    const normalized = normalize(query);
    return products
      .filter((product) => {
        if (filters.category && product.category !== filters.category) {
          return false;
        }
        if (filters.minPrice && product.price < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice && product.price > filters.maxPrice) {
          return false;
        }
        if (filters.badge && !product.badges.includes(filters.badge)) {
          return false;
        }
        return true;
      })
      .filter((product) => {
        const haystack = normalize(
          `${product.name} ${product.brand} ${product.category} ${product.subCategory}`
        );
        return haystack.includes(normalized);
      });
  },
};

