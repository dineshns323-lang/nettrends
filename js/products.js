// NetTrends — product catalog + cart data layer (localStorage based, no backend)
// Product photos are sourced live per-product via loremflickr (tag + lock id = stable image per product).
function img(tags, lock) {
  return `https://loremflickr.com/500/500/${tags}?lock=${lock}`;
}

const PRODUCTS = [
  { id: 1,  name: "Classic Denim Jacket",       category: "Clothes",     price: 49.99, oldPrice: 59.99, rating: 4.5, reviews: 128, image: img("denim,jacket", 1),      badge: "Sale" },
  { id: 2,  name: "Urban Running Sneakers",     category: "Footwear",    price: 79.99, oldPrice: null,  rating: 4.7, reviews: 256, image: img("running,sneakers", 2),  badge: "Bestseller" },
  { id: 3,  name: "Wireless Headphones",        category: "Electronics", price: 89.99, oldPrice: null,  rating: 4.6, reviews: 342, image: img("headphones,wireless", 3), badge: "New" },
  { id: 4,  name: "Leather Handbag",            category: "Accessories", price: 65.00, oldPrice: null,  rating: 4.3, reviews: 94,  image: img("leather,handbag", 4),   badge: null },
  { id: 5,  name: "Smart Fitness Watch",        category: "Electronics", price: 129.99,oldPrice: 149.99,rating: 4.8, reviews: 410, image: img("smartwatch", 5),        badge: "Sale" },
  { id: 6,  name: "Summer Floral Dress",        category: "Clothes",     price: 45.00, oldPrice: null,  rating: 4.4, reviews: 187, image: img("floral,dress", 6),      badge: "New" },
  { id: 7,  name: "Aviator Sunglasses",         category: "Accessories", price: 24.99, oldPrice: null,  rating: 4.2, reviews: 76,  image: img("sunglasses", 7),        badge: null },
  { id: 8,  name: "Cotton Pullover Hoodie",     category: "Clothes",     price: 39.99, oldPrice: null,  rating: 4.5, reviews: 152, image: img("hoodie", 8),            badge: null },
  { id: 9,  name: "Ceramic Vase Set",           category: "Home & Living",price: 34.99, oldPrice: null, rating: 4.1, reviews: 58,  image: img("ceramic,vase", 9),      badge: null },
  { id: 10, name: "Portable Bluetooth Speaker", category: "Electronics", price: 49.99, oldPrice: 59.99, rating: 4.6, reviews: 289, image: img("bluetooth,speaker", 10),    badge: "Sale" },
  { id: 11, name: "Premium Yoga Mat",           category: "Home & Living",price: 29.99, oldPrice: null, rating: 4.7, reviews: 133, image: img("yoga,mat", 11),         badge: null },
  { id: 12, name: "Chelsea Leather Boots",      category: "Footwear",    price: 94.99, oldPrice: null,  rating: 4.5, reviews: 112, image: img("boots,leather", 12),    badge: "Bestseller" },
  { id: 13, name: "Silk Print Scarf",           category: "Accessories", price: 19.99, oldPrice: null,  rating: 4.0, reviews: 41,  image: img("silk,scarf", 13),       badge: null },
  { id: 14, name: "Slim Fit Denim Jeans",       category: "Clothes",     price: 54.99, oldPrice: null,  rating: 4.4, reviews: 201, image: img("denim,jeans", 14),      badge: null },
  { id: 15, name: "Quilted Crossbody Bag",      category: "Clothes",     price: 42.00, oldPrice: 49.99, rating: 4.3, reviews: 88,  image: img("purse", 15),    badge: "Sale" },
  { id: 16, name: "Minimalist Table Lamp",      category: "Home & Living",price: 29.99, oldPrice: null, rating: 4.2, reviews: 64,  image: img("table,lamp", 16),       badge: "New" },
  { id: 17, name: "Wooden Building Blocks Set", category: "Kids Toys",   price: 24.99, oldPrice: null,  rating: 4.8, reviews: 97,  image: img("blocks", 666),  badge: "Bestseller" },
  { id: 18, name: "Plush Teddy Bear",           category: "Kids Toys",   price: 18.99, oldPrice: 22.99, rating: 4.9, reviews: 214, image: img("teddy,bear", 18),       badge: "Sale" },
  { id: 19, name: "Remote Control Toy Car",     category: "Kids Toys",   price: 32.99, oldPrice: null,  rating: 4.6, reviews: 143, image: img("toy,car", 19),          badge: "New" },
  { id: 20, name: "Kids Jigsaw Puzzle Set",     category: "Kids Toys",   price: 14.99, oldPrice: null,  rating: 4.5, reviews: 72,  image: img("puzzle", 99999),      badge: null },
  { id: 21, name: "Hotstyle Grey Sneakers",     category: "Footwear",    price: 400,   oldPrice: null,  rating: 4.5, reviews: 12,  image: "images/grey-sneaker.webp",  badge: "New" },
];

const CART_KEY = "nettrends_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id, qty });
  }
  saveCart(cart);
}

function removeFromCart(id) {
  saveCart(getCart().filter(item => item.id !== id));
}

function updateQty(id, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  if (qty <= 0) {
    saveCart(cart.filter(i => i.id !== id));
  } else {
    item.qty = qty;
    saveCart(cart);
  }
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function getCartDetails() {
  return getCart().map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    return product ? { ...product, qty: item.qty } : null;
  }).filter(Boolean);
}

function getCartTotal() {
  return getCartDetails().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartBadge() {
  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = getCartCount();
  });
}

function starString(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  let s = "★".repeat(full);
  if (half) s += "☆";
  s += "✩".repeat(5 - full - (half ? 1 : 0));
  return s;
}
