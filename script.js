// NOMOR WHATSAPP NESAS
const whatsappNumber = "6289676622624";

// DATA MENU
const products = [
    {
        id: 1,
        name: "Sosis Lovers",
        category: "pizza",
        description: "Pizza dengan topping sosis dan keju mozzarella.",
        price: 24900,
        image: "assets/sosis-lovers.jpeg",
        tag: "Best Seller"
    },
    {
        id: 2,
        name: "Cheese Lovers",
        category: "pizza",
        description: "Pizza dengan topping keju yang melimpah.",
        price: 24900,
        image: "assets/cheese-lovers.jpeg",
        tag: "Favorite"
    },
    {
        id: 3,
        name: "Coffee Latte",
        category: "coffee",
        description: "Kopi susu dengan rasa creamy.",
        price: 15000,
        image: "assets/coffee-latte.jpg",
        tag: "Coffee"
    },
    {
        id: 4,
        name: "Coffee Americano",
        category: "coffee",
        description: "Kopi dengan cita rasa khas dan aroma kuat.",
        price: 10000,
        image: "assets/coffee-americano.jpg",
        tag: "Coffee"
    },
    {
        id: 5,
        name: "Coffee Gula Aren",
        category: "coffee",
        description: "Kopi susu dengan perpaduan gula aren.",
        price: 17000,
        image: "assets/coffee-gula aren.jpg",
        tag: "Favorite"
    }
];

// ELEMEN HTML
const productGrid = document.getElementById("productGrid");
const filters = document.getElementById("filters");
const searchInput = document.getElementById("searchInput");

const openCart = document.getElementById("openCart");
const closeCart = document.getElementById("closeCart");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const checkoutBtn = document.getElementById("checkoutBtn");

const customModal = document.getElementById("customModal");
const closeModal = document.getElementById("closeModal");
const customPhoto = document.getElementById("customPhoto");
const customName = document.getElementById("customName");
const customDescription = document.getElementById("customDescription");
const sizeSelect = document.getElementById("sizeSelect");
const extraSelect = document.getElementById("extraSelect");
const customPrice = document.getElementById("customPrice");
const addCustom = document.getElementById("addCustom");

const toast = document.getElementById("toast");

// SIMPAN PILIHAN ASLI DARI HTML UNTUK PIZZA
const originalSizeOptions = sizeSelect ? sizeSelect.innerHTML : "";
const originalExtraOptions = extraSelect ? extraSelect.innerHTML : "";

// CARI PEMBUNGKUS PILIHAN
function getFieldWrapper(selectElement) {
    if (!selectElement) return null;

    return (
        selectElement.closest(".form-group, .form-field, .custom-field") ||
        selectElement.parentElement
    );
}

const sizeWrapper = getFieldWrapper(sizeSelect);
const extraWrapper = getFieldWrapper(extraSelect);

// FORMAT RUPIAH
function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number);
}

// KERANJANG
let cart = [];
let selectedProduct = null;

// TAMPILKAN MENU
function renderProducts(category = "all", keyword = "") {
    if (!productGrid) return;

    const searchKeyword = keyword.trim().toLowerCase();

    const filteredProducts = products.filter(product => {
        const matchCategory =
            category === "all" || product.category === category;

        const matchKeyword =
            product.name.toLowerCase().includes(searchKeyword);

        return matchCategory && matchKeyword;
    });

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <p class="no-results">Menu tidak ditemukan.</p>
        `;
        return;
    }

    productGrid.innerHTML = filteredProducts.map(product => `
        <article class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
                <span class="product-tag">${product.tag}</span>
            </div>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>

                <div class="product-bottom">
                    <span class="price">${formatRupiah(product.price)}</span>

                    <button
                        class="add-button"
                        onclick="openCustomize(${product.id})"
                        aria-label="Pilih ${product.name}">
                        +
                    </button>
                </div>
            </div>
        </article>
    `).join("");
}

// FILTER MENU
if (filters) {
    filters.addEventListener("click", function(event) {
        const button = event.target.closest(".filter");
        if (!button) return;

        document.querySelectorAll(".filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderProducts(
            button.dataset.category || "all",
            searchInput ? searchInput.value : ""
        );
    });
}

// PENCARIAN MENU
if (searchInput) {
    searchInput.addEventListener("input", function() {
        const activeFilter = document.querySelector(".filter.active");

        const category = activeFilter
            ? activeFilter.dataset.category
            : "all";

        renderProducts(category, searchInput.value);
    });
}

// UBAH TEKS LABEL
function setFieldLabel(wrapper, selectElement, newText) {
    if (!wrapper || !selectElement) return;

    const label = wrapper.querySelector("label");

    if (label && !label.contains(selectElement)) {
        label.textContent = newText;
    }
}

// BUKA MODAL CUSTOM
function openCustomize(id) {
    selectedProduct = products.find(
        product => product.id === Number(id)
    );

    if (!selectedProduct) return;

    customName.textContent = selectedProduct.name;
    customDescription.textContent = selectedProduct.description;

    // TAMPILKAN FOTO PRODUK
    if (customPhoto) {
        customPhoto.style.backgroundImage =
            `url("${selectedProduct.image}")`;
    }

    if (selectedProduct.category === "pizza") {

        // PILIHAN PIZZA
        if (sizeWrapper) sizeWrapper.style.display = "";

        if (sizeSelect) {
            sizeSelect.innerHTML = originalSizeOptions;
        }

        if (extraSelect) {
            extraSelect.innerHTML = originalExtraOptions;
        }

        setFieldLabel(sizeWrapper, sizeSelect, "Ukuran Pizza");
        setFieldLabel(extraWrapper, extraSelect, "Extra Topping");

        if (sizeSelect) sizeSelect.value = "0";
        if (extraSelect) extraSelect.selectedIndex = 0;

    } else {

        // PILIHAN COFFEE
        if (sizeWrapper) sizeWrapper.style.display = "none";

        if (extraSelect) {
            extraSelect.innerHTML = `
                <option value="0">Tanpa Cup</option>
                <option value="2000">Dengan Cup (+Rp2.000)</option>
            `;

            extraSelect.value = "0";
        }

        setFieldLabel(extraWrapper, extraSelect, "Pilihan Cup");
    }

    updateCustomPrice();

    if (customModal) {
        customModal.classList.add("show");
    }
}

// TUTUP MODAL
if (closeModal) {
    closeModal.addEventListener("click", function() {
        customModal.classList.remove("show");
    });
}

if (customModal) {
    customModal.addEventListener("click", function(event) {
        if (event.target === customModal) {
            customModal.classList.remove("show");
        }
    });
}

// HITUNG HARGA CUSTOM
function updateCustomPrice() {
    if (!selectedProduct || !customPrice) return;

    const sizePrice =
        selectedProduct.category === "pizza" && sizeSelect
            ? Number(sizeSelect.value)
            : 0;

    const extraPrice = extraSelect
        ? Number(extraSelect.value)
        : 0;

    const total =
        selectedProduct.price + sizePrice + extraPrice;

    customPrice.textContent = formatRupiah(total);
}

// EVENT PERUBAHAN PILIHAN
if (sizeSelect) {
    sizeSelect.addEventListener("change", updateCustomPrice);
}

if (extraSelect) {
    extraSelect.addEventListener("change", updateCustomPrice);
}

// TAMBAHKAN CUSTOM KE KERANJANG
if (addCustom) {
    addCustom.addEventListener("click", function() {
        if (!selectedProduct) return;

        let totalPrice = selectedProduct.price;
        let itemName = selectedProduct.name;

        if (selectedProduct.category === "pizza") {

            const sizePrice = sizeSelect
                ? Number(sizeSelect.value)
                : 0;

            const extraPrice = extraSelect
                ? Number(extraSelect.value)
                : 0;

            const sizeName = sizeSelect
                ? sizeSelect.options[sizeSelect.selectedIndex].text
                : "";

            const extraName = extraSelect
                ? extraSelect.options[extraSelect.selectedIndex].text
                : "";

            totalPrice += sizePrice + extraPrice;

            itemName += ` (${sizeName}, ${extraName})`;

        } else {

            const cupPrice = extraSelect
                ? Number(extraSelect.value)
                : 0;

            const cupName = extraSelect
                ? extraSelect.options[extraSelect.selectedIndex].text
                : "Tanpa Cup";

            totalPrice += cupPrice;

            itemName += ` (${cupName})`;
        }

        addToCart(itemName, totalPrice);

        customModal.classList.remove("show");

        showToast("Berhasil ditambahkan ke keranjang!");
    });
}

// TAMBAHKAN KE KERANJANG
function addToCart(name, price) {
    const existingItem = cart.find(item =>
        item.name === name && item.price === price
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    renderCart();
}

// TAMPILKAN KERANJANG
function renderCart() {
    if (!cartItems || !cartTotal || !cartCount) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p class="empty-cart">Keranjangmu masih kosong 🍕</p>
        `;
    } else {
        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-line">
                <div>
                    <strong>${item.name}</strong>
                    <small>${formatRupiah(item.price)}</small>
                </div>

                <div class="quantity">
                    <button onclick="changeQuantity(${index}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                </div>
            </div>
        `).join("");
    }

    const total = cart.reduce((sum, item) =>
        sum + item.price * item.quantity, 0
    );

    const count = cart.reduce((sum, item) =>
        sum + item.quantity, 0
    );

    cartTotal.textContent = formatRupiah(total);
    cartCount.textContent = count;
}

// UBAH JUMLAH PESANAN
function changeQuantity(index, amount) {
    if (!cart[index]) return;

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    renderCart();
}

// BUKA KERANJANG
function showCart() {
    if (cartDrawer) {
        cartDrawer.classList.add("open");
    }

    if (cartOverlay) {
        cartOverlay.classList.add("show");
    }
}

// TUTUP KERANJANG
function hideCart() {
    if (cartDrawer) {
        cartDrawer.classList.remove("open");
    }

    if (cartOverlay) {
        cartOverlay.classList.remove("show");
    }
}

if (openCart) openCart.addEventListener("click", showCart);
if (closeCart) closeCart.addEventListener("click", hideCart);
if (cartOverlay) cartOverlay.addEventListener("click", hideCart);

// CHECKOUT WHATSAPP
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function() {

        if (cart.length === 0) {
            showToast("Keranjang masih kosong!");
            return;
        }

        const total = cart.reduce((sum, item) =>
            sum + item.price * item.quantity, 0
        );

        let message =
            "Halo NESAS Pizza & Coffee! Saya ingin memesan:\n\n";

        cart.forEach((item, index) => {
            message +=
                `${index + 1}. ${item.name}\n` +
                `   Jumlah: ${item.quantity}\n` +
                `   Harga: ${formatRupiah(item.price * item.quantity)}\n\n`;
        });

        message += `Total: ${formatRupiah(total)}\n\n`;
        message += "Mohon konfirmasi pesanan saya. Terima kasih!";

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank");
    });
}

// TOAST NOTIFICATION
function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// NAVBAR MOBILE
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", function() {
        mainNav.classList.toggle("show");
    });

    mainNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", function() {
            mainNav.classList.remove("show");
        });
    });
}

// TAHUN FOOTER
const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// TAMPILKAN MENU SAAT WEBSITE DIBUKA
renderProducts();
renderCart();
