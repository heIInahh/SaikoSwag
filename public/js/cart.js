// Shopping cart: save products and quantities in localStorage on every page.
const cartKey = 'saiko-cart';
const cartButton = document.querySelector('.cart-toggle');
const cartDialog = document.querySelector('#cart-dialog');
const cartList = document.querySelector('#cart-list');
const cartCount = document.querySelector('#cart-count');
const cartTotal = document.querySelector('#cart-total');
const cartMessage = document.querySelector('#cart-message');
const cartClear = document.querySelector('#cart-clear');
const cartContact = document.querySelector('#cart-contact');
let cart = readCart();

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => item && Number.isInteger(item.id) &&
      typeof item.name === 'string' && typeof item.image === 'string' &&
      Number.isFinite(item.price) && item.price >= 0 &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99);
  } catch (error) {
    return [];
  }
}

function setProductImage(img, src, name) {
  img.onerror = () => { img.onerror = null; img.src = 'products/unavailable.png'; img.alt = 'Фото недоступно: ' + name; };
  img.alt = name;
  img.src = src;
}
function cartPrice(price) {
  return price.toLocaleString('ru-RU') + ' ₸';
}

function cartElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch (error) {
    cartMessage.textContent = 'Корзина работает, но браузер не сохраняет данные.';
  }
  renderCart();
}

// Add one unit; repeated clicks increase quantity instead of duplicating rows.
function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    if (existing.quantity >= 99) {
      cartMessage.textContent = 'Максимум 99 единиц одного товара.';
      return;
    }
    existing.quantity += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price,
      image: product.image, quantity: 1 });
  }
  cartMessage.textContent = product.name + ' — добавлено в корзину.';
  saveCart();
}

function changeQuantity(id, change) {
  const item = cart.find(product => product.id === id);
  if (!item) return;
  item.quantity = Math.min(99, item.quantity + change);
  if (item.quantity <= 0) cart = cart.filter(product => product.id !== id);
  saveCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

// Render the cart and calculate totals from the saved quantities.
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = count;
  cartButton.setAttribute('aria-label', 'Корзина: ' + count + ' шт.');
  cartTotal.textContent = cartPrice(total);
  cartList.replaceChildren();
  cartClear.disabled = cart.length === 0;
  cartContact.classList.toggle('cart-hidden', cart.length === 0);
  if (!cart.length) {
    const empty = cartElement('div', 'cart-empty');
    empty.append(cartElement('h3', '', 'Корзина пока пуста'),
      cartElement('p', '', 'Добавь вещи из коллекции.'));
    const link = cartElement('a', 'button', 'Перейти в каталог');
    link.href = 'catalog.html';
    empty.append(link);
    cartList.append(empty);
    return;
  }
  cart.forEach(item => {
    const row = cartElement('article', 'cart-item');
    const image = cartElement('img', 'cart-image');
    setProductImage(image, item.image, item.name);
    const info = cartElement('div', 'cart-info');
    info.append(cartElement('h3', '', item.name), cartElement('p', '', cartPrice(item.price) + ' / шт.'));
    const controls = cartElement('div', 'cart-controls');
    const minus = cartElement('button', 'cart-step', '−');
    const plus = cartElement('button', 'cart-step', '+');
    const remove = cartElement('button', 'cart-remove', 'Удалить');
    [minus, plus, remove].forEach(button => { button.type = 'button'; });
    minus.setAttribute('aria-label', 'Уменьшить количество: ' + item.name);
    plus.setAttribute('aria-label', 'Увеличить количество: ' + item.name);
    plus.disabled = item.quantity >= 99;
    minus.addEventListener('click', () => changeQuantity(item.id, -1));
    plus.addEventListener('click', () => changeQuantity(item.id, 1));
    remove.addEventListener('click', () => removeFromCart(item.id));
    controls.append(minus, cartElement('span', 'cart-quantity', item.quantity), plus, remove);
    info.append(controls);
    row.append(image, info, cartElement('strong', 'cart-subtotal', cartPrice(item.price * item.quantity)));
    cartList.append(row);
  });
}

function openCart() {
  closeMenu(); renderCart();
  if (!cartDialog.open) cartDialog.showModal();
}
cartButton.addEventListener('click', openCart);
cartDialog.querySelector('.cart-close').addEventListener('click', () => cartDialog.close());
cartDialog.addEventListener('click', event => {
  if (event.target === cartDialog) {
    const bounds = cartDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) cartDialog.close();
  }
});
cartClear.addEventListener('click', () => {
  cart = [];
  saveCart();
});
window.addEventListener('storage', event => {
  if (event.key === cartKey || event.key === null) {
    cart = readCart();
    renderCart();
  }
});
renderCart();
