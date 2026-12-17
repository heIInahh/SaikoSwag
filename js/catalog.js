const grid = document.querySelector('#product-grid');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const sort = document.querySelector('#sort');
const status = document.querySelector('#catalog-status');
const modal = document.querySelector('#product-modal');
let selectedProduct = null;
let products = typeof items !== 'undefined' ? items : [];
const formatPrice = price => price.toLocaleString('ru-RU') + ' ₸';
function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}
// R3: create product cards from data and filter by text/category.
function renderCards() {
  const query = search.value.trim().toLowerCase();
  const filtered = products.filter(item => (category.value === 'all' || item.category === category.value) && (item.name + ' ' + item.description).toLowerCase().includes(query));
  // Extra: sort the filtered products in either direction.
  if (sort.value === 'price-up') filtered.sort((a, b) => a.price - b.price);
  if (sort.value === 'price-down') filtered.sort((a, b) => b.price - a.price);
  if (sort.value === 'name-up') filtered.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  if (sort.value === 'name-down') filtered.sort((a, b) => b.name.localeCompare(a.name, 'ru'));
  grid.replaceChildren();
  status.textContent = filtered.length ? `Найдено: ${filtered.length} из ${products.length}` : 'Ничего не найдено. Попробуй другой запрос.';
  filtered.forEach(item => {
    const card = element('article', 'product-card');
    const photo = element('button', 'product-img');
    photo.type = 'button';
    photo.setAttribute('aria-label', 'Подробнее: ' + item.name);
    const img = element('img');
    img.src = item.image; img.alt = item.name; img.loading = 'lazy';
    img.addEventListener('error', () => { img.alt = 'Фото недоступно: ' + item.name; });
    photo.append(img);
    photo.addEventListener('click', () => openProduct(item, img.getAttribute('src')));
    const line = element('div', 'product-line');
    const info = element('div'); info.append(element('h3', '', item.name), element('p', '', item.description));
    line.append(info, element('b', '', formatPrice(item.price)));
    const buy = element('button', 'button cart-add', 'В корзину');
    buy.type = 'button';
    buy.addEventListener('click', () => {
      addToCart(item);
      buy.textContent = 'Добавить ещё +';
    });
    card.append(photo, line, buy); grid.append(card);
  });
}
search.addEventListener('input', renderCards);
category.addEventListener('change', renderCards);
sort.addEventListener('change', renderCards);
// Extra: product details modal, close by button, backdrop or Escape.
function openProduct(item, image) {
  selectedProduct = item;
  document.querySelector('#modal-add-cart').textContent = 'В корзину';
  const photo = document.querySelector('#modal-image'); photo.src = image; photo.alt = item.name;
  document.querySelector('#modal-name').textContent = item.name;
  document.querySelector('#modal-description').textContent = item.description;
  document.querySelector('#modal-price').textContent = formatPrice(item.price);
  modal.showModal();
}
document.querySelector('#modal-add-cart').addEventListener('click', () => {
  if (selectedProduct) {
    addToCart(selectedProduct);
    document.querySelector('#modal-add-cart').textContent = 'Добавить ещё +';
  }
});
modal.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) { const r = modal.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close(); } });
// Bonus: fetch JSON on a web server, with a local fallback for file://.
async function loadProducts() {
  if (products.length) renderCards();
  if (location.protocol !== 'file:') {
    try {
      const response = await fetch(new URL('./data/items.json', document.baseURI));
      if (!response.ok) throw new Error('Cannot load products');
      const result = await response.json();
      if (!Array.isArray(result) || !result.length) throw new Error('Invalid product data');
      products = result;
    } catch (error) {
      document.querySelector('#total-count').textContent = products.length;
      renderCards();
      status.textContent = products.length ? 'Показана локальная коллекция.' : 'Не удалось загрузить коллекцию.';
      return;
    }
  }
  document.querySelector('#total-count').textContent = products.length;
  renderCards();
}
loadProducts();
document.querySelector('#reset-filters').addEventListener('click', () => {
  search.value = '';
  category.value = 'all';
  sort.value = 'default';
  renderCards();
});
