"use strict";

const STORAGE_KEYS = {
    cart: "biteboxCart",
    menu: "biteboxMenu",
    theme: "biteboxTheme",
    users: "biteboxUsers"
};

const defaultMenu = [
    { id: "classic-burger", name: "Classic Veg Burger", category: "Burger", price: 149, rating: 4.8, reviews: 124, image: "images/favicon/burger.png" },
    { id: "margherita-pizza", name: "Margherita Pizza", category: "Pizza", price: 249, rating: 4.9, reviews: 98, image: "images/favicon/pizza.png" },
    { id: "alfredo-pasta", name: "Creamy Alfredo Pasta", category: "Pasta", price: 229, rating: 4.7, reviews: 76, image: "images/favicon/pasta.png" },
    { id: "peri-peri-fries", name: "Peri Peri Fries", category: "Fries", price: 129, rating: 4.6, reviews: 65, image: "images/favicon/fries.png" },
    { id: "steamed-momos", name: "Steamed Veg Momos", category: "Momos", price: 179, rating: 4.8, reviews: 83, image: "images/favicon/momos.jpg" },
    { id: "cold-coffee", name: "Iced Coffee", category: "Coffee", price: 119, rating: 4.5, reviews: 42, image: "images/favicon/coffee.png" },
    { id: "family-meal", name: "Family Meal", category: "Meals", price: 499, rating: 4.9, reviews: 51, image: "images/favicon/meal.png" },
    { id: "cheese-burger", name: "Cheese Burger", category: "Burger", price: 199, rating: 4.7, reviews: 91, image: "images/favicon/burgerandfries.png" }
];

function readStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch (error) {
        console.error("Could not read saved BiteBox data:", error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error("Could not save BiteBox data:", error);
        showToast("Your browser could not save this change.", "error");
        return false;
    }
}

let cart = readStorage(STORAGE_KEYS.cart, []);
if (!Array.isArray(cart)) cart = [];
let menuItems = readStorage(STORAGE_KEYS.menu, null);
if (!Array.isArray(menuItems)) menuItems = defaultMenu.map(function (item) { return Object.assign({}, item); });

function formatPrice(amount) {
    return "₹" + Number(amount).toFixed(2);
}

function showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = "toast " + (type || "success");
    toast.setAttribute("role", "status");
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add("show"); });
    window.setTimeout(function () {
        toast.classList.remove("show");
        window.setTimeout(function () { toast.remove(); }, 300);
    }, 2600);
}

function saveCart() {
    saveStorage(STORAGE_KEYS.cart, cart);
    updateCartCount();
}

function updateCartCount() {
    const count = cart.reduce(function (total, item) {
        return total + (Number(item.quantity) || 0);
    }, 0);
    document.querySelectorAll("#cart-count").forEach(function (badge) {
        badge.textContent = String(count);
        badge.setAttribute("aria-label", count + " items in cart");
    });
}

function addItemToCart(product, quantity) {
    const existing = cart.find(function (item) { return item.id === product.id; });
    if (existing) {
        existing.quantity += quantity || 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            quantity: quantity || 1
        });
    }
    saveCart();
    renderCart();
    showToast(product.name + " added to your cart.", "success");
}

function createMenuCard(item) {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.dataset.id = item.id;
    card.dataset.category = item.category.toLowerCase();

    const image = document.createElement("img");
    image.className = "menu-card-image";
    image.src = item.image;
    image.alt = item.name;
    image.loading = "lazy";

    const content = document.createElement("div");
    content.className = "menu-card-content";
    const category = document.createElement("p");
    category.className = "menu-category";
    category.textContent = item.category;
    const heading = document.createElement("h3");
    heading.textContent = item.name;
    const rating = document.createElement("p");
    rating.className = "rating";
    rating.textContent = "★ " + Number(item.rating).toFixed(1) + " ";
    const reviews = document.createElement("span");
    reviews.textContent = "(" + item.reviews + " reviews)";
    rating.appendChild(reviews);
    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatPrice(item.price);

    const actions = document.createElement("div");
    actions.className = "menu-card-actions";
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.dataset.action = "add";
    addButton.className = "button button-primary";
    addButton.textContent = "Add to cart";
    actions.appendChild(addButton);

    const manage = document.createElement("div");
    manage.className = "manage-actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.setAttribute("aria-label", "Edit " + item.name);
    editButton.textContent = "Edit";
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.setAttribute("aria-label", "Delete " + item.name);
    deleteButton.textContent = "Delete";
    manage.append(editButton, deleteButton);

    content.append(category, heading, rating, price, actions, manage);
    card.append(image, content);
    return card;
}

const menuContainer = document.getElementById("menu-items");
let activeCategory = "all";

function renderMenu() {
    if (!menuContainer) return;
    const search = document.getElementById("menu-search");
    const query = search ? search.value.trim().toLowerCase() : "";
    menuContainer.replaceChildren();
    const visibleItems = menuItems.filter(function (item) {
        const matchesCategory = activeCategory === "all" || item.category.toLowerCase() === activeCategory;
        const matchesQuery = item.name.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });
    visibleItems.forEach(function (item) {
        menuContainer.appendChild(createMenuCard(item));
    });
    const emptyState = document.getElementById("menu-empty");
    if (emptyState) emptyState.hidden = visibleItems.length > 0;
}

function openMenuModal(item) {
    const modal = document.getElementById("menu-modal");
    const form = document.getElementById("menu-form");
    if (!modal || !form) return;
    form.reset();
    document.getElementById("menu-item-id").value = item ? item.id : "";
    document.getElementById("menu-name").value = item ? item.name : "";
    document.getElementById("menu-price").value = item ? item.price : "";
    document.getElementById("menu-category").value = item ? item.category : "Burger";
    document.getElementById("menu-rating").value = item ? item.rating : "4.5";
    document.getElementById("menu-reviews").value = item ? item.reviews : "0";
    document.getElementById("menu-image").value = item ? item.image : "images/favicon/burger.png";
    document.getElementById("menu-modal-title").textContent = item ? "Edit menu item" : "Add a menu item";
    document.getElementById("menu-submit").textContent = item ? "Save changes" : "Add item";
    modal.hidden = false;
    modal.classList.add("show");
    document.getElementById("menu-name").focus();
}

function closeMenuModal() {
    const modal = document.getElementById("menu-modal");
    if (modal) {
        modal.classList.remove("show");
        modal.hidden = true;
    }
}

if (menuContainer) {
    renderMenu();
    menuContainer.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const card = button.closest(".menu-card");
        const item = menuItems.find(function (candidate) { return candidate.id === card.dataset.id; });
        if (!item) return;
        if (button.dataset.action === "add") addItemToCart(item, 1);
        if (button.dataset.action === "edit") openMenuModal(item);
        if (button.dataset.action === "delete") {
            menuItems = menuItems.filter(function (candidate) { return candidate.id !== item.id; });
            saveStorage(STORAGE_KEYS.menu, menuItems);
            renderMenu();
            showToast(item.name + " removed from the menu.", "success");
        }
    });
}

const addMenuButton = document.getElementById("add-menu-btn");
if (addMenuButton) addMenuButton.addEventListener("click", function () { openMenuModal(null); });

const menuForm = document.getElementById("menu-form");
if (menuForm) {
    menuForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!menuForm.reportValidity()) return;
        const id = document.getElementById("menu-item-id").value;
        const item = {
            id: id || "item-" + Date.now(),
            name: document.getElementById("menu-name").value.trim(),
            price: Number(document.getElementById("menu-price").value),
            category: document.getElementById("menu-category").value,
            rating: Number(document.getElementById("menu-rating").value),
            reviews: Number(document.getElementById("menu-reviews").value),
            image: document.getElementById("menu-image").value.trim()
        };
        if (id) {
            menuItems = menuItems.map(function (existing) { return existing.id === id ? item : existing; });
        } else {
            menuItems.push(item);
        }
        if (saveStorage(STORAGE_KEYS.menu, menuItems)) {
            closeMenuModal();
            renderMenu();
            showToast(id ? "Menu item updated." : "Menu item added.", "success");
        }
    });
}

const cancelMenuButton = document.getElementById("cancel-menu-form");
if (cancelMenuButton) cancelMenuButton.addEventListener("click", closeMenuModal);
const secondaryCancelButton = document.getElementById("cancel-menu-form-secondary");
if (secondaryCancelButton) secondaryCancelButton.addEventListener("click", closeMenuModal);

const menuModal = document.getElementById("menu-modal");
if (menuModal) {
    menuModal.addEventListener("click", function (event) {
        if (event.target === menuModal) closeMenuModal();
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !menuModal.hidden) closeMenuModal();
    });
}

const menuSearch = document.getElementById("menu-search");
if (menuSearch) menuSearch.addEventListener("input", renderMenu);

document.querySelectorAll("[data-category-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
        activeCategory = button.dataset.categoryFilter.toLowerCase();
        document.querySelectorAll("[data-category-filter]").forEach(function (categoryButton) {
            categoryButton.classList.toggle("active", categoryButton === button);
        });
        renderMenu();
    });
});

function renderCart() {
    const body = document.querySelector("#shopping-cart tbody");
    if (!body) return;
    body.replaceChildren();
    cart.forEach(function (item, index) {
        const row = document.createElement("tr");
        const itemCell = document.createElement("td");
        const wrapper = document.createElement("div");
        wrapper.className = "cart-item";
        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        const name = document.createElement("strong");
        name.textContent = item.name;
        wrapper.append(image, name);
        itemCell.appendChild(wrapper);
        const priceCell = document.createElement("td");
        priceCell.textContent = formatPrice(item.price);
        const quantityCell = document.createElement("td");
        const quantity = document.createElement("div");
        quantity.className = "quantity-box";
        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.dataset.action = "decrease";
        decrease.dataset.index = String(index);
        decrease.setAttribute("aria-label", "Decrease " + item.name + " quantity");
        decrease.textContent = "−";
        const count = document.createElement("span");
        count.textContent = String(item.quantity);
        const increase = document.createElement("button");
        increase.type = "button";
        increase.dataset.action = "increase";
        increase.dataset.index = String(index);
        increase.setAttribute("aria-label", "Increase " + item.name + " quantity");
        increase.textContent = "+";
        quantity.append(decrease, count, increase);
        quantityCell.appendChild(quantity);
        const totalCell = document.createElement("td");
        totalCell.textContent = formatPrice(item.price * item.quantity);
        const removeCell = document.createElement("td");
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "button button-quiet";
        removeButton.dataset.action = "remove";
        removeButton.dataset.index = String(index);
        removeButton.textContent = "Remove";
        removeCell.appendChild(removeButton);
        row.append(itemCell, priceCell, quantityCell, totalCell, removeCell);
        body.appendChild(row);
    });

    const emptyMessage = document.getElementById("empty-cart");
    const table = document.getElementById("shopping-cart");
    if (emptyMessage) emptyMessage.hidden = cart.length > 0;
    if (table) table.hidden = cart.length === 0;
    updateOrderSummary();
}

function updateOrderSummary() {
    const subtotal = cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
    const delivery = subtotal ? 40 : 0;
    const packaging = subtotal ? 20 : 0;
    const discount = subtotal > 500 ? subtotal * 0.1 : 0;
    const values = {
        "subtotal-amount": subtotal,
        "delivery-amount": delivery,
        "packaging-amount": packaging,
        "discount-amount": discount,
        "total-amount": subtotal + delivery + packaging - discount
    };
    Object.keys(values).forEach(function (id) {
        const element = document.getElementById(id);
        if (element) element.textContent = id === "discount-amount" ? "−" + formatPrice(values[id]) : formatPrice(values[id]);
    });
}

const cartBody = document.querySelector("#shopping-cart tbody");
if (cartBody) {
    cartBody.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        const item = cart[index];
        if (!item) return;
        if (button.dataset.action === "increase") item.quantity += 1;
        if (button.dataset.action === "decrease") item.quantity = Math.max(1, item.quantity - 1);
        if (button.dataset.action === "remove") cart.splice(index, 1);
        saveCart();
        renderCart();
    });
}

const clearCartButton = document.getElementById("clear-cart");
if (clearCartButton) {
    clearCartButton.addEventListener("click", function () {
        cart = [];
        saveCart();
        renderCart();
        showToast("Your cart has been cleared.", "success");
    });
}

const checkoutButton = document.getElementById("checkout-button");
if (checkoutButton) {
    checkoutButton.addEventListener("click", function () {
        if (cart.length === 0) {
            showToast("Add something to your cart before checking out.", "error");
            return;
        }
        showToast("Online checkout is not connected yet. Your cart is saved.", "error");
    });
}

renderCart();
updateCartCount();

const themeButton = document.getElementById("theme-toggle");
function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");
    if (themeButton) {
        themeButton.setAttribute("aria-pressed", String(theme === "dark"));
        themeButton.textContent = theme === "dark" ? "☾ Dark" : "☀ Light";
    }
}
applyTheme(readStorage(STORAGE_KEYS.theme, "light"));
if (themeButton) {
    themeButton.addEventListener("click", function () {
        const theme = document.body.classList.contains("dark-theme") ? "light" : "dark";
        applyTheme(theme);
        try {
            localStorage.setItem(STORAGE_KEYS.theme, theme);
        } catch (error) {
            console.error("Could not save the selected theme:", error);
        }
    });
}

document.querySelectorAll("[data-add-combo]").forEach(function (button) {
    button.addEventListener("click", function () {
        const combo = button.dataset.addCombo;
        const comboItems = {
            "burger-fries": ["classic-burger", "peri-peri-fries"],
            "pizza-coffee": ["margherita-pizza", "cold-coffee"],
            "pasta-meal": ["alfredo-pasta", "family-meal"]
        }[combo] || [];
        comboItems.forEach(function (id) {
            const item = menuItems.find(function (candidate) { return candidate.id === id; });
            if (item) addItemToCart(item, 1);
        });
    });
});

document.querySelectorAll("[data-toggle-password]").forEach(function (button) {
    button.addEventListener("click", function () {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
        button.setAttribute("aria-label", input.type === "password" ? "Show password" : "Hide password");
    });
});

function createPasswordSalt() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), function (byte) {
        return byte.toString(16).padStart(2, "0");
    }).join("");
}

async function hashPassword(password, salt) {
    const data = new TextEncoder().encode(salt + password);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), function (byte) {
        return byte.toString(16).padStart(2, "0");
    }).join("");
}

const signupForm = document.getElementById("signup-form");
if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const password = document.getElementById("signup-password").value;
        const confirmation = document.getElementById("signup-confirm-password").value;
        const message = document.getElementById("auth-message");
        if (password !== confirmation) {
            message.textContent = "Your passwords do not match.";
            return;
        }
        const storedUsers = readStorage(STORAGE_KEYS.users, []);
        const users = Array.isArray(storedUsers) ? storedUsers : [];
        const email = document.getElementById("signup-email").value.trim().toLowerCase();
        if (users.some(function (user) { return user.email === email; })) {
            message.textContent = "An account with this email already exists.";
            return;
        }
        try {
            const salt = createPasswordSalt();
            users.push({
                name: document.getElementById("signup-name").value.trim(),
                email: email,
                salt: salt,
                passwordHash: await hashPassword(password, salt)
            });
            if (saveStorage(STORAGE_KEYS.users, users)) window.location.href = "login.html";
        } catch (error) {
            console.error("Could not create the local demo account:", error);
            message.textContent = "This browser could not create an account. Please try a supported browser.";
        }
    });
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const storedUsers = readStorage(STORAGE_KEYS.users, []);
        const users = Array.isArray(storedUsers) ? storedUsers : [];
        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;
        const user = users.find(function (candidate) { return candidate.email === email && candidate.salt && candidate.passwordHash; });
        const message = document.getElementById("auth-message");
        if (!user) {
            message.textContent = "Email or password is incorrect. Please try again.";
            return;
        }
        try {
            const passwordHash = await hashPassword(password, user.salt);
            if (passwordHash !== user.passwordHash) {
                message.textContent = "Email or password is incorrect. Please try again.";
                return;
            }
            message.textContent = "Welcome back, " + user.name + "!";
        } catch (error) {
            console.error("Could not verify the local demo account:", error);
            message.textContent = "This browser could not verify the account. Please try a supported browser.";
        }
    });
}
