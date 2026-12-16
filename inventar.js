
const STORAGE_KEY = "laCaluInventar2026";

const inventoryGroups = {
    "Carne și preparate": [
        "Pui",
        "Ciolan",
        "Ceafă",
        "Pulpă",
        "Mici",
        "Cârnați",
        "Burger",
        "Șnițel",
        "Aripioare",
        "Strips",
        "Nuggets"
    ],

    "Cartofi și panificație": [
        "Cartofi",
        "Chifle pentru burger",
        "Chifle pentru sandviș",
        "Pâine feliată"
    ],

    "Ingrediente și lactate": [
        "Ulei",
        "Oțet",
        "Varză",
        "Morcovi",
        "Ouă",
        "Lapte",
        "Brânză",
        "Banane",
        "Smântână",
        "Usturoi"
    ],

    "Sosuri și dulcețuri": [
        "Dulceață de vișine",
        "Dulceață de prune",
        "Dulceață de afine",
        "Dulceață de căpșuni",
        "Ketchup",
        "Maioneză",
        "Maioneză cu usturoi",
        "Muștar",
        "Castraveți",
        "Murături",
        "Nutella"
    ],

    "Alte produse": [
        "Cafea",
        "Papanași"
    ]
};

const inventoryList = document.getElementById("inventoryList");
const filledCount = document.getElementById("filledCount");
const copyButton = document.getElementById("copyInventory");
const clearButton = document.getElementById("clearInventory");
const statusElement = document.getElementById("inventoryStatus");

let inventoryData = loadInventory();

function loadInventory() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return saved && typeof saved === "object" ? saved : {};
    } catch (error) {
        return {};
    }
}

function saveInventory() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventoryData));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function updateCounters() {
    let filled = 0;
    let total = 0;

    document.querySelectorAll(".inventory-category").forEach(category => {
        const inputs = category.querySelectorAll("input[data-product]");
        let categoryFilled = 0;

        inputs.forEach(input => {
            total++;

            if (input.value.trim() !== "") {
                filled++;
                categoryFilled++;
            }
        });

        const counter = category.querySelector(".category-counter");

        if (counter) {
            counter.textContent = `${categoryFilled}/${inputs.length}`;
        }
    });

    if (filledCount) {
        filledCount.textContent = `${filled} / ${total} produse completate`;
    }
}

function renderInventory() {
    if (!inventoryList) return;

    inventoryList.innerHTML = "";

    Object.entries(inventoryGroups).forEach(([categoryName, products]) => {
        const categoryElement = document.createElement("section");
        categoryElement.className = "inventory-category";

        const productsHTML = products.map(product => {
            const savedValue = inventoryData[product] ?? "";

            return `
                <label class="inventory-product">
                    <span>${escapeHTML(product)}</span>
                    <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="0"
                        value="${escapeHTML(savedValue)}"
                        data-product="${escapeHTML(product)}"
                    >
                </label>
            `;
        }).join("");

        categoryElement.innerHTML = `
            <h2>
                ${escapeHTML(categoryName)}
                <span class="category-counter">0/${products.length}</span>
            </h2>

            <div class="inventory-products">
                ${productsHTML}
            </div>
        `;

        inventoryList.appendChild(categoryElement);
    });

    updateCounters();
}

function handleInventoryChange(event) {
    const input = event.target.closest("input[data-product]");

    if (!input) return;

    const product = input.dataset.product;
    inventoryData[product] = input.value;

    saveInventory();
    updateCounters();

    if (statusElement) {
        statusElement.textContent = "Modificările au fost salvate automat.";
    }
}

function buildWhatsAppMessage() {
    let message = "📋 *INVENTAR LA CALU'*\n";
    message += "━━━━━━━━━━━━━━━━━━\n\n";

    Object.entries(inventoryGroups).forEach(([categoryName, products]) => {
        message += `*${categoryName.toUpperCase()}*\n`;

        products.forEach(product => {
            const value = inventoryData[product]?.trim() || "—";
            message += `• ${product}: ${value}\n`;
        });

        message += "\n";
    });

    message += "━━━━━━━━━━━━━━━━━━\n";
    message += "_Inventar RotiserieGrill La Calu'_";

    return message;
}

async function copyInventory() {
    const message = buildWhatsAppMessage();

    try {
        await navigator.clipboard.writeText(message);

        if (statusElement) {
            statusElement.textContent = "Lista a fost copiată! O poți lipi în WhatsApp.";
        }
    } catch (error) {
        const temporaryTextArea = document.createElement("textarea");

        temporaryTextArea.value = message;
        temporaryTextArea.style.position = "fixed";
        temporaryTextArea.style.opacity = "0";

        document.body.appendChild(temporaryTextArea);
        temporaryTextArea.select();

        const successful = document.execCommand("copy");
        temporaryTextArea.remove();

        if (statusElement) {
            statusElement.textContent = successful
                ? "Lista a fost copiată! O poți lipi în WhatsApp."
                : "Nu s-a putut copia lista. Încearcă din nou.";
        }
    }
}

function clearInventory() {
    const confirmed = confirm(
        "Sigur vrei să ștergi toate cantitățile introduse?"
    );

    if (!confirmed) return;

    inventoryData = {};
    saveInventory();
    renderInventory();

    if (statusElement) {
        statusElement.textContent = "Inventarul a fost golit.";
    }
}

if (inventoryList) {
    inventoryList.addEventListener("input", handleInventoryChange);
}

if (copyButton) {
    copyButton.addEventListener("click", copyInventory);
}

if (clearButton) {
    clearButton.addEventListener("click", clearInventory);
}

renderInventory();
