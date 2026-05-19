// =============================================
// CART MODULE
// =============================================

const Cart = {
  items: [], // [{ productId, name, price, image, quantity, size, bolt }]

  async load(userId) {
    const cartData = await FirestoreAPI.getCart(userId);
    this.items = cartData.items || [];
    this.render();
  },

  async save(userId) {
    await FirestoreAPI.updateCart(userId, this.items);
  },

  async addItem(userId, product, quantity = 1) {
    const existing = this.items.find(i => i.productId === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: product.size || "",
        bolt: product.boltPattern || "",
        quantity
      });
    }
    await this.save(userId);
    this.render();
    showToast("Added to cart!");
  },

  async updateQuantity(userId, productId, quantity) {
    const item = this.items.find(i => i.productId === productId);
    if (item) {
      item.quantity = Math.max(0, quantity);
      if (item.quantity === 0) this.items = this.items.filter(i => i.productId !== productId);
    }
    await this.save(userId);
    this.render();
  },

  async removeItem(userId, productId) {
    this.items = this.items.filter(i => i.productId !== productId);
    await this.save(userId);
    this.render();
  },

  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  },

  getCount() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  },

  render() {
    const countEl = document.getElementById("cart-count");
    if (countEl) countEl.textContent = this.getCount();

    const cartItemsEl = document.getElementById("cart-items");
    if (!cartItemsEl) return;

    if (this.items.length === 0) {
      cartItemsEl.innerHTML = `<div class="empty-state"><p>Your cart is empty</p></div>`;
      document.getElementById("cart-total-amount").textContent = "₹0";
      return;
    }

    cartItemsEl.innerHTML = this.items.map(item => `
      <div class="cart-item" data-id="${item.productId}">
        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://placehold.co/80x80?text=Wheel'">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">${item.size} · ${item.bolt}</div>
          <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString()}</div>
        </div>
        <div class="cart-item-qty">
          <button onclick="Cart.updateQuantity(Auth.currentUser.uid, '${item.productId}', ${item.quantity - 1})">−</button>
          <span>${item.quantity}</span>
          <button onclick="Cart.updateQuantity(Auth.currentUser.uid, '${item.productId}', ${item.quantity + 1})">+</button>
        </div>
        <button class="remove-btn" onclick="Cart.removeItem(Auth.currentUser.uid, '${item.productId}')">✕</button>
      </div>
    `).join("");

    document.getElementById("cart-total-amount").textContent = `₹${this.getTotal().toLocaleString()}`;
  },

  clear() {
    this.items = [];
    this.render();
  }
};
