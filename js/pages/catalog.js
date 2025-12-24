import { catalogService } from "../services/catalogService.js";
import { productCard } from "../components/productCard.js";

const renderCatalog = (filters = {}) => {
  const list = document.querySelector("#catalog-list");
  const query = document.querySelector("#catalog-search").value;
  const products = query
    ? catalogService.search(query, filters)
    : catalogService.all();
  list.innerHTML = products.map((product) => productCard(product)).join("");
  document.querySelector("#catalog-count").textContent = `${products.length} ürün`;
};

const bindFilters = () => {
  const form = document.querySelector("#filter-form");
  form.addEventListener("input", () => {
    const data = new FormData(form);
    renderCatalog({
      category: data.get("category") || undefined,
      minPrice: data.get("minPrice") ? Number(data.get("minPrice")) : undefined,
      maxPrice: data.get("maxPrice") ? Number(data.get("maxPrice")) : undefined,
      badge: data.get("badge") || undefined,
    });
  });
};

const bindSearch = () => {
  const input = document.querySelector("#catalog-search");
  input.addEventListener("input", () => {
    renderCatalog();
  });
};

document.addEventListener("DOMContentLoaded", () => {
  renderCatalog();
  bindFilters();
  bindSearch();
});

