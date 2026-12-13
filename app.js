const API_BASE = "https://www.thecocktaildb.com/api/json/v1/1";
const MAX_CART_SIZE = 7;

const drinkContainer = document.getElementById("drink-container");
const cartList = document.getElementById("cart-list");
const cartCountEl = document.getElementById("cart-count");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const detailsModal = document.getElementById("details-modal");
const modalBody = document.getElementById("modal-body");
const modalCloseBtn = document.getElementById("modal-close");

let cartDrinks = [];

const fetchDrinks = async (url) => {
    drinkContainer.innerHTML = `<p class="status-msg">Loading drinks...</p>`;
    try {
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`HTTP error: ${res.status}`);
        }
        const data = await res.json();
        displayDrinks(data.drinks);
    } catch (error) {
        console.error("Failed to fetch drinks:", error);
        drinkContainer.innerHTML = `<p class="status-msg">Failed to load drinks. Please try again.</p>`;
    }
};

const loadDefaultDrinks = () => {
    fetchDrinks(`${API_BASE}/search.php?f=a`);
};

const handleSearch = (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();

    if (!query) {
        loadDefaultDrinks();
        return;
    }

    const endpoint =
        query.length === 1
            ? `${API_BASE}/search.php?f=${encodeURIComponent(query)}`
            : `${API_BASE}/search.php?s=${encodeURIComponent(query)}`;

    fetchDrinks(endpoint);
};

const formatInstructions = (text) => {
    if (!text) return "No instructions";
    return text.length > 15 ? `${text.slice(0, 15)}...` : text;
};

const displayDrinks = (drinks) => {
    drinkContainer.innerHTML = "";

    if (!drinks || drinks.length === 0) {
        drinkContainer.innerHTML = `<p class="status-msg">Your searched drink is not found!</p>`;
        return;
    }

    drinks.forEach((drink) => {
        const card = document.createElement("article");
        card.className = "card";

        const img = document.createElement("img");
        img.className = "card-img";
        img.src = drink.strDrinkThumb;
        img.alt = drink.strDrink;

        const body = document.createElement("div");
        body.className = "card-body";

        const title = document.createElement("h3");
        title.className = "card-title";
        title.textContent = `Name: ${drink.strDrink}`;

        const category = document.createElement("p");
        category.className = "card-category";
        category.textContent = `Category: ${drink.strCategory || "N/A"}`;

        const instructions = document.createElement("p");
        instructions.className = "card-instructions";
        instructions.textContent = `Instructions: ${formatInstructions(drink.strInstructions)}`;

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const isAdded = cartDrinks.some((item) => item.idDrink === drink.idDrink);

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "btn-cart";
        addBtn.textContent = isAdded ? "Added" : "Add to Cart";
        addBtn.disabled = isAdded;
        addBtn.addEventListener("click", () => handleAddToCart(drink, addBtn));

        const detailsBtn = document.createElement("button");
        detailsBtn.type = "button";
        detailsBtn.className = "btn-details";
        detailsBtn.textContent = "Details";
        detailsBtn.addEventListener("click", () => showDrinkDetails(drink.idDrink));

        actions.append(addBtn, detailsBtn);
        body.append(title, category, instructions, actions);
        card.append(img, body);
        drinkContainer.appendChild(card);
    });
};

const handleAddToCart = (drink, buttonEl) => {
    if (cartDrinks.some((item) => item.idDrink === drink.idDrink)) {
        alert("This drink is already in your cart!");
        return;
    }

    if (cartDrinks.length >= MAX_CART_SIZE) {
        alert("You cannot add more than 7 drinks to the cart!");
        return;
    }

    cartDrinks.push(drink);
    renderCartList();

    buttonEl.textContent = "Added";
    buttonEl.disabled = true;
};

const renderCartList = () => {
    cartCountEl.textContent = cartDrinks.length;
    cartList.innerHTML = "";

    cartDrinks.forEach((drink, index) => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const sl = document.createElement("span");
        sl.textContent = index + 1;

        const img = document.createElement("img");
        img.className = "cart-item-img";
        img.src = drink.strDrinkThumb;
        img.alt = drink.strDrink;

        const name = document.createElement("span");
        name.className = "cart-item-name";
        name.textContent = drink.strDrink;

        row.append(sl, img, name);
        cartList.appendChild(row);
    });
};

const getIngredientsList = (drink) => {
    const items = [];
    for (let i = 1; i <= 15; i++) {
        const ingredient = drink[`strIngredient${i}`];
        const measure = drink[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
            const text = measure && measure.trim()
                ? `${measure.trim()} ${ingredient.trim()}`
                : ingredient.trim();
            items.push(text);
        }
    }
    return items.length > 0 ? items.join(", ") : "N/A";
};

const showDrinkDetails = async (id) => {
    modalBody.innerHTML = `<p>Loading drink details...</p>`;
    detailsModal.classList.remove("hidden");

    try {
        const res = await fetch(`${API_BASE}/lookup.php?i=${encodeURIComponent(id)}`);
        if (!res.ok) {
            throw new Error(`HTTP error: ${res.status}`);
        }
        const data = await res.json();
        const drink = data.drinks && data.drinks[0];

        if (!drink) {
            modalBody.innerHTML = `<p>Drink details not found.</p>`;
            return;
        }

        modalBody.innerHTML = "";

        const img = document.createElement("img");
        img.className = "modal-img";
        img.src = drink.strDrinkThumb;
        img.alt = drink.strDrink;

        const title = document.createElement("h2");
        title.id = "modal-title";
        title.className = "modal-title";
        title.textContent = drink.strDrink;

        const infoList = document.createElement("ul");
        infoList.className = "modal-info-list";

        const details = [
            { label: "Category", value: drink.strCategory || "N/A" },
            { label: "Alcoholic", value: drink.strAlcoholic || "N/A" },
            { label: "Glass", value: drink.strGlass || "N/A" },
            { label: "Ingredients", value: getIngredientsList(drink) },
            { label: "Instructions", value: drink.strInstructions || "N/A" },
        ];

        details.forEach(({ label, value }) => {
            const li = document.createElement("li");
            const strong = document.createElement("strong");
            strong.textContent = `${label}: `;
            li.append(strong, document.createTextNode(value));
            infoList.appendChild(li);
        });

        modalBody.append(img, title, infoList);
    } catch (error) {
        console.error("Failed to load drink details:", error);
        modalBody.innerHTML = `<p>Failed to load drink details.</p>`;
    }
};

const closeModal = () => {
    detailsModal.classList.add("hidden");
};

searchForm.addEventListener("submit", handleSearch);
modalCloseBtn.addEventListener("click", closeModal);
detailsModal.addEventListener("click", (event) => {
    if (event.target === detailsModal) {
        closeModal();
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !detailsModal.classList.contains("hidden")) {
        closeModal();
    }
});

loadDefaultDrinks();
