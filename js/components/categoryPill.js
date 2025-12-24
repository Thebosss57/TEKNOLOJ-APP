export const categoryPill = (category, active = false) => `
  <button class="category-pill ${active ? "is-active" : ""}" data-category="${category}">
    <span>${category}</span>
  </button>
`;

