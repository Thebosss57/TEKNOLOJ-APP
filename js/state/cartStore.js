const STORAGE_KEY = "pazarx_cart_v1";

const createDefaultCart = () => ({
  items: [],
  updatedAt: Date.now(),
});

const readCart = () => {
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (!cached) return createDefaultCart();
    const parsed = JSON.parse(cached);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      updatedAt: parsed.updatedAt || Date.now(),
    };
  } catch (error) {
    console.warn("Cart read failed", error);
    return createDefaultCart();
  }
};

const persistCart = (cart) => {
  const payload = { ...cart, updatedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload;
};

const findItemIndex = (cart, productId, variantKey) =>
  cart.items.findIndex(
    (item) => item.productId === productId && item.variantKey === variantKey
  );

export const cartStore = {
  getCart() {
    return readCart();
  },
  addItem(product, { quantity = 1, color, storage } = {}) {
    const cart = readCart();
    const variantKey = `${color || "std"}-${storage || "std"}`;
    const itemIndex = findItemIndex(cart, product.id, variantKey);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        mainImage: product.mainImage,
        color,
        storage,
        variantKey,
        quantity,
      });
    }

    return persistCart(cart);
  },
  updateQuantity(productId, variantKey, quantity) {
    const cart = readCart();
    const index = findItemIndex(cart, productId, variantKey);
    if (index === -1) return cart;
    cart.items[index].quantity = Math.max(1, quantity);
    return persistCart(cart);
  },
  removeItem(productId, variantKey) {
    const cart = readCart();
    cart.items = cart.items.filter(
      (item) =>
        !(item.productId === productId && item.variantKey === variantKey)
    );
    return persistCart(cart);
  },
  clear() {
    const cart = createDefaultCart();
    return persistCart(cart);
  },
  totals() {
    const cart = readCart();
    const subTotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping = subTotal > 1500 ? 0 : 49.9;
    const tax = subTotal * 0.18;
    const grandTotal = subTotal + tax + shipping;
    return {
      subTotal,
      shipping,
      tax,
      grandTotal,
    };
  },
};

