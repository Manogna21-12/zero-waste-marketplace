document.addEventListener("DOMContentLoaded", () => {
  const addToCartButtons = document.querySelectorAll(".add-to-cart");

  addToCartButtons.forEach(button => {
    button.addEventListener("click", () => {
      const productDiv = button.closest(".product");
      const name = productDiv.querySelector("h3").textContent;
      const price = parseFloat(productDiv.querySelector("p").textContent.replace("₹", ""));

      const email = localStorage.getItem("userEmail");

      if (!email) {
        alert("Please log in to add items to your cart.");
        return;
      }

      // ✅ Step 1: Fetch existing cart first
      fetch(`/api/cart?email=${email}`)
        .then(res => res.json())
        .then(data => {
          let items = [];

          if (data.success && Array.isArray(data.items)) {
            items = data.items;
          }

          // ✅ Step 2: Add new item to the existing items
          items.push({ name, price });

          // ✅ Step 3: Send updated cart to backend
          fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, items })
          })
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              alert("Item added to cart!");
            } else {
              alert("Failed to add item.");
            }
          })
          .catch(err => {
            console.error("Add to cart error:", err);
            alert("Server error.");
          });
        });
    });
  });
});
