export const Store = {
  getCart() {
    return JSON.parse(localStorage.getItem('adart_cart') || '[]');
  },
  saveCart(cart) {
    localStorage.setItem('adart_cart', JSON.stringify(cart));
  },
  addToCart(item) {
    const cart = this.getCart();
    const existing = cart.find(c => c.id === item.id);
    if (existing) existing.qty += 1;
    else cart.push({ ...item, qty: 1 });
    this.saveCart(cart);
  },
  removeFromCart(id) {
    const cart = this.getCart().filter(c => c.id !== id);
    this.saveCart(cart);
  },
  updateQty(id, qty) {
    const cart = this.getCart().map(c => c.id === id ? { ...c, qty } : c);
    this.saveCart(cart);
  },
  clearCart() {
    this.saveCart([]);
  },
  totalPaise() {
    const cart = this.getCart();
    return Math.round(cart.reduce((sum, c) => sum + (c.price * 100) * c.qty, 0));
  }
};
