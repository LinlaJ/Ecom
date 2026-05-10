const products = [
  {
    id: "terra-daypack",
    name: "Terra 18L Daypack",
    category: "Bags",
    price: 86,
    rating: 4.8,
    tag: "Best seller",
    image: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "oak-desk-lamp",
    name: "Oakline Desk Lamp",
    category: "Desk",
    price: 64,
    rating: 4.6,
    tag: "Warm LED",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "linen-throw",
    name: "Linen Waffle Throw",
    category: "Home",
    price: 72,
    rating: 4.7,
    tag: "Soft touch",
    image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "carry-cubes",
    name: "Compress Packing Cubes",
    category: "Travel",
    price: 39,
    rating: 4.5,
    tag: "Set of 3",
    image: "https://images.unsplash.com/photo-1553531384-411a247ccd73?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ceramic-mug",
    name: "Studio Ceramic Mug",
    category: "Home",
    price: 28,
    rating: 4.4,
    tag: "Hand glazed",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "folio-sleeve",
    name: "Folio Laptop Sleeve",
    category: "Bags",
    price: 52,
    rating: 4.6,
    tag: "13-14 inch",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "matte-bottle",
    name: "Matte Steel Bottle",
    category: "Travel",
    price: 34,
    rating: 4.8,
    tag: "24 oz",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "desk-tray",
    name: "Walnut Desk Tray",
    category: "Desk",
    price: 44,
    rating: 4.3,
    tag: "Solid wood",
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80",
  },
];

const productGrid = document.querySelector("#product-grid");
const resultCount = document.querySelector("#result-count");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const sortFilter = document.querySelector("#sort-filter");
const cartDrawer = document.querySelector("#cart-drawer");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const checkoutModal = document.querySelector("#checkout-modal");
const toast = document.querySelector("#toast");

let cart = JSON.parse(localStorage.getItem("atlas-cart")) || [];
let toastTimer;

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function saveCart() {
  localStorage.setItem("atlas-cart", JSON.stringify(cart));
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function getFilteredProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const sort = sortFilter.value;

  const filtered = products.filter((product) => {
    const matchesQuery =
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.tag.toLowerCase().includes(query);
    const matchesCategory = category === "all" || product.category === category;
    return matchesQuery && matchesCategory;
  });

  return filtered.sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return products.findIndex((product) => product.id === a.id) - products.findIndex((product) => product.id === b.id);
  });
}

function renderProducts() {
  const visibleProducts = getFilteredProducts();

  resultCount.textContent = visibleProducts.length
    ? `Showing ${visibleProducts.length} product${visibleProducts.length === 1 ? "" : "s"}`
    : "No products found";

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" />
          <div class="product-body">
            <div class="product-meta">
              <span>${product.category}</span>
              <span>${product.rating.toFixed(1)} rating</span>
            </div>
            <h3>${product.name}</h3>
            <div class="price-row">
              <span class="price">${formatCurrency(product.price)}</span>
              <button class="add-button" type="button" data-add="${product.id}">Add</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function getCartLine(id) {
  return cart.find((item) => item.id === id);
}

function addToCart(id, quantity = 1) {
  const existing = getCartLine(id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ id, quantity });
  }

  saveCart();
  renderCart();
  showToast("Added to cart");
}

function updateQuantity(id, quantity) {
  cart = cart
    .map((item) => (item.id === id ? { ...item, quantity } : item))
    .filter((item) => item.quantity > 0);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);

  cartCount.textContent = itemCount;
  cartSubtotal.textContent = formatCurrency(subtotal);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return `
        <article class="cart-item">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <h3>${product.name}</h3>
            <p>${formatCurrency(product.price)}</p>
            <div class="quantity-row">
              <div class="quantity-controls" aria-label="Quantity controls for ${product.name}">
                <button type="button" data-decrease="${product.id}" aria-label="Decrease quantity">-</button>
                <span>${item.quantity}</span>
                <button type="button" data-increase="${product.id}" aria-label="Increase quantity">+</button>
              </div>
              <button class="remove-button" type="button" data-remove="${product.id}">Remove</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function openModal() {
  if (!cart.length) {
    showToast("Add an item before checkout");
    return;
  }

  checkoutModal.classList.add("is-open");
  checkoutModal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  checkoutModal.classList.remove("is-open");
  checkoutModal.setAttribute("aria-hidden", "true");
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(button.dataset.add);
});

cartItems.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");
  const remove = event.target.closest("[data-remove]");

  if (increase) {
    const item = getCartLine(increase.dataset.increase);
    updateQuantity(item.id, item.quantity + 1);
  }

  if (decrease) {
    const item = getCartLine(decrease.dataset.decrease);
    updateQuantity(item.id, item.quantity - 1);
  }

  if (remove) {
    removeFromCart(remove.dataset.remove);
  }
});

document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
document.querySelector("#checkout-button").addEventListener("click", openModal);
document.querySelector("#close-modal").addEventListener("click", closeModal);

document.querySelector("#finish-order").addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
  closeModal();
  closeCart();
  showToast("Demo order completed");
});

document.querySelector("[data-bundle]").addEventListener("click", () => {
  ["oak-desk-lamp", "desk-tray", "matte-bottle"].forEach((id) => addToCart(id));
  openCart();
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortFilter.addEventListener("change", renderProducts);

[cartDrawer, checkoutModal].forEach((overlay) => {
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      overlay === cartDrawer ? closeCart() : closeModal();
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeModal();
  }
});

renderProducts();
renderCart();
