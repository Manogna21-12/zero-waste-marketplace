const products = [
  { name: "Old Chair", price: 300 },
  { name: "Used Books", price: 150 },
  { name: "Steel Tiffin Box", price: 120 },
  { name: "Vintage Clock", price: 500 },
  { name: "Wooden Table", price: 400 },
];

const productContainer = document.getElementById("products");

if (productContainer) {
  products.forEach(product => {
    productContainer.innerHTML += `
      <div class="product">
        <h3>${product.name}</h3>
        <p>₹${product.price}</p>
        <button onclick="addToCart('${product.name}', ${product.price})">Add to Cart</button>
      </div>
    `;
  });
}

function addToCart(name, price) {
  const email = localStorage.getItem("userEmail"); // Get email from login
  if (!email) {
    alert("Please login to add items to cart.");
    return;
  }

  const item = { name, price };

  // 🔄 Send to backend
  fetch("/api/cart", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, item }),
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        showToast(`${name} added to cart!`);
      } else {
        alert("Failed to add to cart.");
      }
    })
    .catch(error => {
      console.error("Error adding to cart:", error);
    });
}

// ✅ Toast message
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}
