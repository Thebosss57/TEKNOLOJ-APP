import { catalogService } from "../services/catalogService.js";
import { cartStore } from "../state/cartStore.js";
import {
  currencyFormatter,
  formatRating,
  formatReviewCount,
} from "../utils/format.js";

const getProductId = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("id") || "p-001";
};

const renderBreadcrumb = (product) => `
  <nav class="breadcrumb">
    <a href="index.html">Ana Sayfa</a>
    <span>/</span>
    <a href="products.html">${product.category}</a>
    <span>/</span>
    <span>${product.name}</span>
  </nav>
`;

const renderGallery = (product) => `
  <div class="gallery">
    <img src="${product.mainImage}" alt="${product.name}">
    <div class="gallery__thumbs">
      ${product.gallery
        .map(
          (image) => `<button><img src="${image}" alt="${product.name}"></button>`
        )
        .join("")}
    </div>
  </div>
`;

const renderHighlights = (product) => `
  <ul class="highlights">
    ${product.highlights
      .map((item) => `<li><i class="bi bi-check2-circle"></i>${item}</li>`)
      .join("")}
  </ul>
`;

const renderVariants = (product) => `
  <div class="variants">
    ${
      product.colors?.length
        ? `
      <label>Renk</label>
      <div class="variant-group" data-variant="color">
        ${product.colors
          .map(
            (color, index) => `
          <button class="${index === 0 ? "is-active" : ""}" data-value="${color}">${color}</button>
        `
          )
          .join("")}
      </div>
    `
        : ""
    }
    ${
      product.storageOptions?.length
        ? `
      <label>Depolama</label>
      <div class="variant-group" data-variant="storage">
        ${product.storageOptions
          .map(
            (storage, index) => `
          <button class="${index === 0 ? "is-active" : ""}" data-value="${storage}">${storage}</button>
        `
          )
          .join("")}
      </div>
    `
        : ""
    }
  </div>
`;

const renderSpecs = (product) => `
  <dl class="specs">
    ${Object.entries(product.specs)
      .map(
        ([key, value]) => `
        <div>
          <dt>${key}</dt>
          <dd>${value}</dd>
        </div>
      `
      )
      .join("")}
  </dl>
`;

const renderProduct = (product) => {
  document.querySelector("#product-detail").innerHTML = `
    ${renderBreadcrumb(product)}
    <section class="product-detail">
      ${renderGallery(product)}
      <div class="product-detail__info">
        <p class="eyebrow">${product.brand}</p>
        <h1>${product.name}</h1>
        <p class="rating-line">
          <i class="bi bi-star-fill"></i>
          <strong>${formatRating(product.rating)}</strong>
          <span>${formatReviewCount(product.reviewCount)} değerlendirme</span>
        </p>
        <div class="price-stack">
          <span class="current">${currencyFormatter(product.price)}</span>
          ${
            product.oldPrice
              ? `<span class="old">${currencyFormatter(product.oldPrice)}</span>`
              : ""
          }
        </div>
        <p class="description">${product.description}</p>
        ${renderHighlights(product)}
        ${renderVariants(product)}
        <div class="purchase-box">
          <div>
            <p>Teslimat: ${product.shipping.estimate}</p>
            <p>${product.shipping.free ? "Ücretsiz kargo" : "Kargo alıcı öder"}</p>
          </div>
          <button class="btn btn-primary" id="add-to-cart">Sepete Ekle</button>
        </div>
        <div class="installment">
          <i class="bi bi-credit-card"></i>
          ${product.installments} aya varan taksit
        </div>
      </div>
    </section>
    <section class="specs-panel">
      <h2>Teknik Özellikler</h2>
      ${renderSpecs(product)}
    </section>
  `;
};

const bindVariantSelection = () => {
  document.querySelectorAll(".variant-group").forEach((group) => {
    group.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      group.querySelectorAll("button").forEach((btn) => btn.classList.remove("is-active"));
      button.classList.add("is-active");
    });
  });
};

const getSelectedVariants = () => {
  const variants = {};
  document.querySelectorAll(".variant-group").forEach((group) => {
    const active = group.querySelector(".is-active");
    if (active) {
      variants[group.dataset.variant] = active.dataset.value;
    }
  });
  return variants;
};

const bindAddToCart = (product) => {
  document.querySelector("#add-to-cart").addEventListener("click", () => {
    const { color, storage } = getSelectedVariants();
    cartStore.addItem(product, { color, storage });
    const button = document.querySelector("#add-to-cart");
    button.innerHTML = '<i class="bi bi-check2"></i> Sepete Eklendi';
    button.disabled = true;
    setTimeout(() => {
      button.textContent = "Sepete Ekle";
      button.disabled = false;
    }, 1500);
  });
};

document.addEventListener("DOMContentLoaded", () => {
  const product = catalogService.find(getProductId());
  renderProduct(product);
  bindVariantSelection();
  bindAddToCart(product);
});

