/* ================= SELECTORS ================= */
const input = document.querySelector(".search_input");
const searchbtn = document.querySelector(".search_icon");
const boxes = document.querySelectorAll(".box");
const suggestionBox = document.getElementById("searchSuggestions");

/* ================= CATEGORY MAP ================= */
const CategoryPages = {
    "Clothes": "clothes.html",
    "Kids Study": "kids.html",
    "Ladies Style": "ladies.html",
    "Makeup Kits": "makeup.html",
    "Mobile Phones": "mobiles.html",
    "Oral Care": "oral-care.html",
    "Pets": "pets.html",
    "Study Materials": "study.html"
};

/* ================= SAFE PRODUCTS ================= */
const SAFE_PRODUCTS = typeof PRODUCTS !== "undefined" ? PRODUCTS : {};

/* ================= SEARCH FUNCTION ================= */
function search() {
    const value = input.value.trim().toLowerCase();
    if (!value) return;

    for (let key in CategoryPages) {
        if (key.toLowerCase().includes(value)) {
            window.location.href = CategoryPages[key];
            return;
        }
    }

    for (let key in SAFE_PRODUCTS) {
        if (key.toLowerCase().includes(value)) {
            const p = SAFE_PRODUCTS[key];
            window.location.href =
                `product.html?name=${encodeURIComponent(key)}&price=${p.price}&img=${p.img}&desc=${encodeURIComponent(p.desc)}`;
            return;
        }
    }

    alert("No result found");
}

/* ================= EVENTS ================= */
if (searchbtn && input) {
    searchbtn.addEventListener("click", search);

    input.addEventListener("keyup", e => {
        if (e.key === "Enter") {
            search();
            if (suggestionBox) suggestionBox.style.display = "none";
        }
    });

    input.addEventListener("input", () => {
        showSuggestions(input.value);
    });
}

/* ================= SEARCH SUGGESTIONS ================= */
function showSuggestions(value) {
    if (!suggestionBox) return;

    suggestionBox.innerHTML = "";
    if (value.length < 1) {
        suggestionBox.style.display = "none";
        return;
    }

    const val = value.toLowerCase();
    const results = new Set();

    for (let key in CategoryPages) {
        if (key.toLowerCase().includes(val)) {
            results.add(JSON.stringify({ type: "category", name: key }));
        }
    }

    for (let key in SAFE_PRODUCTS) {
        if (key.toLowerCase().includes(val)) {
            results.add(JSON.stringify({ type: "product", name: key }));
        }
    }

    if (results.size === 0) {
        suggestionBox.style.display = "none";
        return;
    }

    [...results].forEach(item => {
        const data = JSON.parse(item);
        const div = document.createElement("div");
        div.innerText = data.name;

        div.addEventListener("click", () => {
            suggestionBox.style.display = "none";

            if (data.type === "category") {
                window.location.href = CategoryPages[data.name];
            } else {
                const p = SAFE_PRODUCTS[data.name];
                window.location.href =
                    `product.html?name=${encodeURIComponent(data.name)}&price=${p.price}&img=${p.img}&desc=${encodeURIComponent(p.desc)}`;
            }
        });

        suggestionBox.appendChild(div);
    });

    suggestionBox.style.display = "block";
}

/* ================= PRODUCT PAGE ================= */
if (location.pathname.includes("product.html")) {

    const params = new URLSearchParams(location.search);

    const product = {
        name: params.get("name"),
        price: Number(params.get("price")),
        img: params.get("img"),
        desc: params.get("desc"),
        qty: 1
    };

    const pName = document.getElementById("productName");
    const pPrice = document.getElementById("productPrice");
    const pImg = document.getElementById("productImg");
    const addBtn = document.getElementById("addToCart");
    const buyNowBtn = document.getElementById("buyNow");
    const msg = document.getElementById("msg");

    if (pName && pPrice && pImg) {
        pName.innerText = product.name;
        pPrice.innerText = "₹" + product.price;
        pImg.src = product.img;
    }

    if (addBtn) {
        addBtn.addEventListener("click", () => {
            let cart = JSON.parse(localStorage.getItem("cart")) || [];
            const found = cart.find(item => item.name === product.name);

            if (found) found.qty += 1;
            else cart.push(product);

            localStorage.setItem("cart", JSON.stringify(cart));
            if (msg) msg.innerText = "✔ Added to cart";
        });
    }

    if (buyNowBtn) {
        buyNowBtn.addEventListener("click", () => {
            window.location.href =
                `checkout.html?name=${encodeURIComponent(product.name)}&price=${product.price}&img=${encodeURIComponent(product.img)}`;
        });
    }
}

/* ================= CART PAGE ================= */
if (location.pathname.includes("cart.html")) {

    const cartItems = document.querySelector(".cart-items");
    const subtotalText = document.querySelector(".summary-text");

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    function renderCart() {
        cartItems.innerHTML = "";
        let total = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = `<div class="empty-cart">Your Amazon Cart is empty.</div>`;
            subtotalText.innerText = "Subtotal (0 items): ₹0";
            return;
        }

        cart.forEach((item, index) => {
            total += item.price * item.qty;

            cartItems.innerHTML += `
                <div class="cart-item">
                    <div class="product-img" style="background-image:url('${item.img}')"></div>

                    <div class="product-details">
                        <h3>${item.name}</h3>
                        <p class="stock">In stock</p>
                        <p class="delivery">Eligible for FREE Delivery</p>

                        <div class="actions">
                            <select data-index="${index}">
                                ${Array.from({ length: 10 }, (_, i) =>
                `<option ${item.qty === i + 1 ? "selected" : ""}>${i + 1}</option>`
            ).join("")}
                            </select>
                            <span class="delete" data-index="${index}">Delete</span>
                        </div>
                    </div>

                    <div class="product-price">₹${item.price * item.qty}</div>
                </div>
            `;
        });

        subtotalText.innerText = `Subtotal (${cart.length} items): ₹${total}`;
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    cartItems.addEventListener("change", e => {
        if (e.target.tagName === "SELECT") {
            cart[e.target.dataset.index].qty = Number(e.target.value);
            renderCart();
        }
    });

    cartItems.addEventListener("click", e => {
        if (e.target.classList.contains("delete")) {
            cart.splice(e.target.dataset.index, 1);
            renderCart();
        }
    });

    renderCart();
}

/* ================= CHECKOUT PAGE ================= */
if (location.pathname.includes("checkout.html")) {

    const productImg = document.getElementById("productImg");
    const productName = document.getElementById("productName");
    const productPrice = document.getElementById("productPrice");
    const totalPrice = document.getElementById("totalPrice");
    const placeOrderBtn = document.querySelector(".place-order-btn");

    const params = new URLSearchParams(location.search);
    const name = params.get("name");
    const price = params.get("price");
    const img = params.get("img");

    if (productImg && productName && productPrice && totalPrice) {
        if (name && price && img) {
            productImg.src = img;
            productName.innerText = name;
            productPrice.innerText = "₹" + price;
            totalPrice.innerText = "₹" + price;
        } else {
            productName.innerText = "No product found";
            productPrice.innerText = "₹0";
            totalPrice.innerText = "₹0";
        }
    }

    if (placeOrderBtn) {
        placeOrderBtn.addEventListener("click", () => {
            const inputs = document.querySelectorAll(".checkout-box input");
            let filled = true;

            inputs.forEach(input => {
                if (input.value.trim() === "") filled = false;
            });

            if (!filled) {
                alert("Please fill all delivery details");
                return;
            }

            alert("Order placed successfully!");
            window.location.href = "index.html";
        });
    }
}
const categorySelect = document.getElementById("categorySelect");

if (categorySelect) {
    categorySelect.addEventListener("change", () => {
        if (categorySelect.value) {
            window.location.href = categorySelect.value;
        }
    });
}

