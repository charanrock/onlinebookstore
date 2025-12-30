/* ================= ADD TO CART ================= */

async function addToCart(title, price) {
    try {
        const res = await fetch("http://localhost:3000/cart");
        const cart = await res.json();

        const existing = cart.find(item => item.title === title);

        if (existing) {
            await fetch(`http://localhost:3000/cart/${existing.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    quantity: existing.quantity + 1
                })
            });
        } else {
            await fetch("http://localhost:3000/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    price: Number(price),
                    quantity: 1
                })
            });
        }

        updateCartCount();
    } catch (err) {
        console.error("Add to cart failed:", err);
    }
}

/* ================= CART COUNT ================= */

async function updateCartCount() {
    const res = await fetch("http://localhost:3000/cart");
    const cart = await res.json();

    let count = 0;
    cart.forEach(item => count += item.quantity);

    const el = document.getElementById("cart-count");
    if (el) el.textContent = count;
}
updateCartCount();

/* ================= CART PAGE ================= */

async function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const totalEl = document.getElementById("total");
    if (!cartItems) return;

    const res = await fetch("http://localhost:3000/cart");
    const cart = await res.json();

    cartItems.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<li>Your cart is empty 🛒</li>";
        totalEl.textContent = "0.00";
        updateCartCount();
        return;
    }

    cart.forEach(item => {
        total += item.price * item.quantity;

        const li = document.createElement("li");
        li.innerHTML = `
            <strong>${item.title}</strong> - ₹${item.price}<br>
            Qty: ${item.quantity}
            <button onclick="removeItem(${item.id})">Remove</button>
        `;
        cartItems.appendChild(li);
    });
    console.log("Cart data:", cart);


    totalEl.textContent = total.toFixed(2);
    updateCartCount();
}

/* ================= BUY ================= */

async function buy() {
    const res = await fetch("http://localhost:3000/cart");
    const cart = await res.json();

    for (let item of cart) {
        await fetch(`http://localhost:3000/cart/${item.id}`, {
            method: "DELETE"
        });
    }

    renderCart();
    updateCartCount();
    alert("Order placed successfully!");
}


/* ================= SEARCH ================= */

const searchInput = document.getElementById("search");
if (searchInput) {
    searchInput.addEventListener("keyup", () => {
        const value = searchInput.value.toLowerCase();
        document.querySelectorAll(".book").forEach(book => {
            book.style.display = book.textContent.toLowerCase().includes(value)
                ? "block"
                : "none";
        });
    });
}

async function removeItem(id) {
    if (!id) return;

    // try {
        await fetch(`http://localhost:3000/cart/${id}`, {
            method: "DELETE"
        });

        renderCart();
        updateCartCount();
    // } catch (err) {
    //     console.error("Remove failed:", err);
    // }
}


async function buy() {
    try {
        const res = await fetch("http://localhost:3000/cart");
        const cart = await res.json();

        for (let item of cart) {
            await fetch(`http://localhost:3000/cart/${item.id}`, {
                method: "DELETE"
            });
        }

        renderCart();
        updateCartCount();
        alert("Order placed successfully!");
    } catch (error) {
        console.log(error);
    }
}

cart.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `
        <strong>${item.title}</strong> - $${item.price}<br>
        Qty: ${item.quantity}
        <button onclick="removeItem(${item.id})">Remove</button>
    `;
    cartItems.appendChild(li);
});


/* ================= AUTH CHECK ================= */

if (
    location.pathname.includes("index.html") ||
    location.pathname.includes("cart.html")
) {
    if (!localStorage.getItem("loggedInUser")) {
        location.href = "login.html";
    }
    if(!localStorage.getItem("registerInuser")){
        location.href="register.html";
    }
}
/* ================= REGISTER ================= */

function register() {
    const username = document.getElementById("reg-username").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value.trim();

    if (!username || !email || !password) {
        alert("All fields are required!");
        return;
    }

    fetch("http://localhost:3000/users")
        .then(res => res.json())
        .then(users => {
            if (users.some(u => u.email === email)) {
                alert("Email already registered!");
                return;
            }

            return fetch("http://localhost:3000/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password })
            });
        })
        .then(res => {
            if (res) {
                alert("Registration successful!");
                location.href = "login.html";
            }
        })
        .catch(err => console.error(err));
}
/* ================= LOGIN ================= */

function login() {
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value.trim();

    if (!email || !password) {
        alert("All fields are required!");
        return;
    }

    fetch("http://localhost:3000/users")
        .then(res => res.json())
        .then(users => {
            const user = users.find(
                u => u.email === email && u.password === password
            );

            if (!user) {
                alert("Invalid credentials!");
                return;
            }

            localStorage.setItem("loggedInUser", user.email);
            window.location.href = "index.html";
        })
        .catch(err => console.error(err));
}

/* ================= LOGOUT ================= */

function logout() {
    localStorage.removeItem("loggedInUser");
    location.href = "login.html";
}
