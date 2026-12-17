const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
}));

const filterButtons = document.querySelectorAll(".filter-btn");
const dishCards = [...document.querySelectorAll(".dish-card")];
const menuSearch = document.getElementById("menuSearch");
const dishCount = document.getElementById("dishCount");
let activeFilter = "all";

function filterMenu() {
  const search = menuSearch.value.trim().toLowerCase();
  let visible = 0;
  dishCards.forEach(card => {
    const matchesCuisine = activeFilter === "all" || card.dataset.cuisine === activeFilter;
    const matchesSearch = card.dataset.name.includes(search) || card.textContent.toLowerCase().includes(search);
    const show = matchesCuisine && matchesSearch;
    card.classList.toggle("hidden", !show);
    if (show) visible++;
  });
  dishCount.textContent = `${visible} ${visible === 1 ? "delicious pick" : "delicious picks"}`;
}
filterButtons.forEach(button => button.addEventListener("click", () => {
  filterButtons.forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  filterMenu();
}));
menuSearch.addEventListener("input", filterMenu);

// A lightweight interactive basket for the menu demo.
const basket = new Map();
const cartButton = document.getElementById("cartButton");
const cartPanel = document.getElementById("cartPanel");
const cartBackdrop = document.getElementById("cartBackdrop");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
}
function openCart() {
  cartPanel.classList.add("open");
  cartBackdrop.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
}
function closeCart() {
  cartPanel.classList.remove("open");
  cartBackdrop.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
}
cartButton.addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

document.querySelectorAll(".add-btn").forEach(button => button.addEventListener("click", () => {
  const { name, price } = button.dataset;
  const current = basket.get(name) || { price: Number(price), quantity: 0 };
  current.quantity++;
  basket.set(name, current);
  renderBasket();
  showToast(`${name} added to your basket`);
}));
function changeQuantity(name, amount) {
  const item = basket.get(name);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) basket.delete(name);
  renderBasket();
}
function renderBasket() {
  const totalItems = [...basket.values()].reduce((sum, item) => sum + item.quantity, 0);
  const total = [...basket.values()].reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = totalItems;
  cartTotal.textContent = `₹${total.toLocaleString("en-IN")}`;
  if (basket.size === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your basket is waiting for something delicious.</p>';
    return;
  }
  cartItems.innerHTML = [...basket.entries()].map(([name, item]) => `
    <div class="cart-item">
      <div><strong>${name}</strong><small>₹${item.price.toLocaleString("en-IN")} each</small></div>
      <div class="qty-controls">
        <button type="button" data-action="minus" data-name="${name}" aria-label="Remove one ${name}">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-action="plus" data-name="${name}" aria-label="Add one ${name}">+</button>
      </div>
    </div>`).join("");
  cartItems.querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    changeQuantity(button.dataset.name, button.dataset.action === "plus" ? 1 : -1);
  }));
}
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (basket.size === 0) {
    showToast("Your basket is empty — add a dish first!");
    return;
  }
  showToast("Thanks! Online ordering can be connected here.");
});

const bookingDate = document.getElementById("bookingDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
bookingDate.min = localToday;
document.getElementById("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const guestName = formData.get("name").trim();
  document.getElementById("formMessage").textContent =
    `Thank you, ${guestName}! Your table request has been noted in this demo. Our team would contact you to confirm.`;
  form.reset();
  bookingDate.min = localToday;
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});
