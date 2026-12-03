const productCards = Array.from(document.querySelectorAll(".product-card"));
const cartItemsElement = document.querySelector("#cart-items");
const cartTotalElement = document.querySelector("#cart-total");
const cartCountElements = document.querySelectorAll(".cart-count");
const clearCartButton = document.querySelector("#clear-cart");
const cart = new Map();
const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

document.querySelectorAll(".filter-chip").forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
        const selectedFilter = filterButton.dataset.filter;

        document.querySelectorAll(".filter-chip").forEach((button) => {
            const isSelected = button === filterButton;
            button.classList.toggle("selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });

        productCards.forEach((card) => {
            card.hidden = selectedFilter !== "todos" && card.dataset.category !== selectedFilter;
        });
    });
});

document.querySelectorAll("[data-add]").forEach((addButton) => {
    addButton.addEventListener("click", () => {
        const card = addButton.closest(".product-card");
        const id = addButton.dataset.add;
        const name = card.querySelector("h2").textContent;
        const price = Number(card.querySelector(".product-price").textContent.replace(/[^\d.]/g, ""));
        const existingItem = cart.get(id);

        cart.set(id, {
            name,
            price,
            quantity: existingItem ? existingItem.quantity + 1 : 1
        });

        renderCart();
    });
});

cartItemsElement.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-cart-action]");
    if (!actionButton) return;

    const { cartAction, productId } = actionButton.dataset;
    const item = cart.get(productId);
    if (!item) return;

    if (cartAction === "increase") {
        item.quantity += 1;
    } else if (cartAction === "decrease") {
        item.quantity -= 1;
        if (item.quantity === 0) cart.delete(productId);
    } else if (cartAction === "remove") {
        cart.delete(productId);
    }

    renderCart();
});

clearCartButton.addEventListener("click", () => {
    cart.clear();
    renderCart();
});

function renderCart() {
    const itemCount = Array.from(cart.values())
        .reduce((total, item) => total + item.quantity, 0);
    const subtotal = Array.from(cart.values())
        .reduce((total, item) => total + item.price * item.quantity, 0);

    cartCountElements.forEach((countElement) => {
        countElement.textContent = itemCount;
    });

    cartTotalElement.textContent = currency.format(subtotal);
    clearCartButton.disabled = itemCount === 0;
    cartItemsElement.replaceChildren();

    if (cart.size === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "cart-empty";

        const icon = document.createElement("span");
        icon.className = "empty-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "+";

        const message = document.createElement("p");
        message.textContent = "Tu pedido está esperando algo rico.";

        const hint = document.createElement("span");
        hint.textContent = "Agrega un producto para empezar.";

        emptyState.append(icon, message, hint);
        cartItemsElement.append(emptyState);
        return;
    }

    cart.forEach((item, id) => {
        const row = document.createElement("div");
        row.className = "cart-line";

        const name = document.createElement("span");
        name.className = "cart-line-name";
        name.textContent = item.name;

        const linePrice = document.createElement("span");
        linePrice.className = "cart-line-price";
        linePrice.textContent = currency.format(item.price * item.quantity);

        const controls = document.createElement("div");
        controls.className = "cart-line-controls";

        controls.append(
            createCartButton("decrease", id, "−", `Quitar una unidad de ${item.name}`),
            createQuantity(item.quantity),
            createCartButton("increase", id, "+", `Agregar una unidad de ${item.name}`),
            createCartButton("remove", id, "Quitar", `Quitar ${item.name} del pedido`)
        );

        row.append(name, linePrice, controls);
        cartItemsElement.append(row);
    });
}

function createCartButton(action, productId, label, accessibleName) {
    const button = document.createElement("button");
    button.className = action === "remove" ? "remove-item" : "quantity-button";
    button.type = "button";
    button.dataset.cartAction = action;
    button.dataset.productId = productId;
    button.setAttribute("aria-label", accessibleName);
    button.textContent = label;
    return button;
}

function createQuantity(quantity) {
    const element = document.createElement("span");
    element.className = "cart-quantity";
    element.textContent = quantity;
    return element;
}
