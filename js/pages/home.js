import { siteConfig } from "../config.js";
import { catalogService } from "../services/catalogService.js";
import { productCard } from "../components/productCard.js";
import { categoryPill } from "../components/categoryPill.js";
import { cartStore } from "../state/cartStore.js";

const heroSection = () => {
  const badges = siteConfig.badges
    .map(
      (badge) => `
        <li>
          <i class="bi ${badge.icon}"></i>
          <span>${badge.label}</span>
        </li>
      `
    )
    .join("");

  return `
    <section class="hero">
      <div class="hero__content">
        <p class="eyebrow">${siteConfig.brandName} | ${siteConfig.heroSlogan}</p>
        <h1>${siteConfig.heroTagline}</h1>
        <div class="hero__cta">
          <a class="btn btn-primary" href="products.html">Kampanyaları İncele</a>
          <a class="btn btn-ghost" href="#smart-finder">Akıllı Ürün Bul</a>
        </div>
        <ul class="hero__badges">
          ${badges}
        </ul>
      </div>
      <div class="hero__media">
        <div class="hero__stat">
          <strong>450K+</strong>
          <span>Güvenli Sipariş</span>
        </div>
        <div class="hero__card">
          <p>30 Dakika içinde kargoya hazırlanan siparişler</p>
          <strong>%92</strong>
        </div>
      </div>
    </section>
  `;
};

const renderCategories = () => {
  const categoriesContainer = document.querySelector("#categories");
  const categories = catalogService.categories();
  categoriesContainer.innerHTML = categories
    .map((category, index) => categoryPill(category, index === 0))
    .join("");
};

const bindCategoryFilter = () => {
  const container = document.querySelector("#categories");
  container.addEventListener("click", (event) => {
    const target = event.target.closest(".category-pill");
    if (!target) return;
    container.querySelectorAll(".category-pill").forEach((pill) => {
      pill.classList.remove("is-active");
    });
    target.classList.add("is-active");
    const category = target.dataset.category;
    renderProducts(category);
  });
};

const renderProducts = (category) => {
  const list = document.querySelector("#product-list");
  const data = category
    ? catalogService.byCategory(category)
    : catalogService.featured(6);
  list.innerHTML = data.map((product) => productCard(product)).join("");
};

const bindCartButtons = () => {
  const list = document.querySelector("#product-list");
  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action='add-to-cart']");
    if (!button) return;
    const productId = button.dataset.product;
    const product = catalogService.find(productId);
    cartStore.addItem(product);
    button.innerHTML = '<i class="bi bi-check2"></i> Eklendi';
    setTimeout(() => {
      button.textContent = "Sepete Ekle";
    }, 1500);
  });
};

const renderHero = () => {
  document.querySelector("#hero").innerHTML = heroSection();
};

const initSmartFinder = () => {
  const form = document.querySelector("#smart-finder-form");
  const result = document.querySelector("#smart-finder-result");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const category = formData.get("category");
    const budget = Number(formData.get("budget"));
    const matches = catalogService
      .search("", { category, maxPrice: budget })
      .slice(0, 3);
    if (!matches.length) {
      result.innerHTML =
        '<p class="empty-state">Aradığınız kriterlerde ürün bulunamadı.</p>';
      return;
    }
    result.innerHTML = matches.map((product) => productCard(product)).join("");
  });
};

document.addEventListener("DOMContentLoaded", () => {
  renderHero();
  renderCategories();
  renderProducts();
  bindCategoryFilter();
  bindCartButtons();
  initSmartFinder();
});

