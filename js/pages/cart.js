import { cartStore } from "../state/cartStore.js";
import { catalogService } from "../services/catalogService.js";
import { currencyFormatter } from "../utils/format.js";

const renderCart = () => {
  const cart = cartStore.getCart();
  const list = document.querySelector("#cart-items");
  if (!cart.items.length) {
    list.innerHTML = '<p class="empty-state">Sepetiniz boş.</p>';
    document.querySelector("#cart-summary").classList.add("is-hidden");
    return;
  }
  document.querySelector("#cart-summary").classList.remove("is-hidden");
  list.innerHTML = cart.items
    .map((item) => {
      const product = catalogService.find(item.productId);
      return `
        <article class="cart-item" data-id="${item.productId}" data-variant="${item.variantKey}">
          <img src="${product.mainImage}" alt="${product.name}">
          <div class="cart-item__info">
            <h3>${product.name}</h3>
            <p class="muted">${item.color || ""} ${item.storage || ""}</p>
            <strong>${currencyFormatter(product.price)}</strong>
          </div>
          <div class="cart-item__actions">
            <button data-qty="dec">-</button>
            <span>${item.quantity}</span>
            <button data-qty="inc">+</button>
          </div>
          <button class="btn-link" data-action="remove">Kaldır</button>
        </article>
      `;
    })
    .join("");
  renderSummary();
};

const renderSummary = () => {
  const totals = cartStore.totals();
  document.querySelector("#summary-subtotal").textContent =
    currencyFormatter(totals.subTotal);
  document.querySelector("#summary-tax").textContent =
    currencyFormatter(totals.tax);
  document.querySelector("#summary-shipping").textContent =
    totals.shipping === 0 ? "Ücretsiz" : currencyFormatter(totals.shipping);
  document.querySelector("#summary-total").textContent =
    currencyFormatter(totals.grandTotal);
};

const bindCartActions = () => {
  const list = document.querySelector("#cart-items");
  list.addEventListener("click", (event) => {
    const container = event.target.closest(".cart-item");
    if (!container) return;
    const productId = container.dataset.id;
    const variantKey = container.dataset.variant;
    if (event.target.matches("[data-qty='inc']")) {
      const cart = cartStore.getCart();
      const item = cart.items.find(
        (entry) =>
          entry.productId === productId && entry.variantKey === variantKey
      );
      cartStore.updateQuantity(productId, variantKey, item.quantity + 1);
      renderCart();
    }
    if (event.target.matches("[data-qty='dec']")) {
      const cart = cartStore.getCart();
      const item = cart.items.find(
        (entry) =>
          entry.productId === productId && entry.variantKey === variantKey
      );
      cartStore.updateQuantity(productId, variantKey, item.quantity - 1);
      renderCart();
    }
    if (event.target.dataset.action === "remove") {
      cartStore.removeItem(productId, variantKey);
      renderCart();
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  bindCartActions();
});

