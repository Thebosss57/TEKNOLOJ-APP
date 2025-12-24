import { currencyFormatter, formatRating } from "../utils/format.js";

const badgeTemplate = (badges) =>
  badges
    .map(
      (badge) =>
        `<span class="product-card__badge">${badge}</span>`
    )
    .join("");

export const productCard = (product) => `
  <article class="product-card" data-id="${product.id}">
    <div class="product-card__media">
      <a href="product.html?id=${product.id}">
        <img src="${product.mainImage}" alt="${product.name}" loading="lazy" />
      </a>
      <div class="product-card__badges">
        ${badgeTemplate(product.badges || [])}
      </div>
      <button class="btn btn-icon btn-favorite" data-favorite="${product.id}">
        <i class="bi bi-heart"></i>
      </button>
    </div>
    <div class="product-card__body">
      <p class="product-card__brand">${product.brand}</p>
      <h3><a href="product.html?id=${product.id}">${product.name}</a></h3>
      <p class="product-card__rating">
        <i class="bi bi-star-fill"></i>
        <span>${formatRating(product.rating)}</span>
        <span class="muted">(${product.reviewCount})</span>
      </p>
      <div class="product-card__price">
        <span class="current">${currencyFormatter(product.price)}</span>
        ${
          product.oldPrice
            ? `<span class="old">${currencyFormatter(product.oldPrice)}</span>`
            : ""
        }
      </div>
      <button class="btn btn-primary btn-block" data-action="add-to-cart" data-product="${product.id}">
        Sepete Ekle
      </button>
    </div>
  </article>
`;

