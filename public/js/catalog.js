const grid = document.querySelector('#product-grid');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const sort = document.querySelector('#sort');
const status = document.querySelector('#catalog-status');
const retry = document.querySelector('#reload-products');
const modal = document.querySelector('#product-modal');
let products = [], selectedProduct = null, ready = false;
const formatPrice = price => price.toLocaleString('ru-RU') + ' ₸';
const normalize = text => text.trim().toLowerCase().replaceAll('ё','е');

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}
function renderCards() {
  if (!ready) return;
  const query = normalize(search.value);
  const filtered = products.filter(item =>
    (category.value === 'all' || item.category === category.value) &&
    normalize(item.name + ' ' + item.category + ' ' + item.description).includes(query));
  if (sort.value === 'price-up') filtered.sort((a,b) => a.price-b.price);
  if (sort.value === 'price-down') filtered.sort((a,b) => b.price-a.price);
  if (sort.value === 'name-up') filtered.sort((a,b) => a.name.localeCompare(b.name,'ru'));
  if (sort.value === 'name-down') filtered.sort((a,b) => b.name.localeCompare(a.name,'ru'));
  grid.replaceChildren();
  status.textContent = filtered.length ? 'Найдено: ' + filtered.length + ' из ' + products.length :
    products.length ? 'Ничего не найдено. Попробуй другой запрос.' : 'Коллекция пока пуста.';
  filtered.forEach(item => {
    const card = element('article','product-card');
    const photo = element('button','product-img');
    photo.type = 'button';
    photo.setAttribute('aria-label','Подробнее: '+item.name);
    const img = element('img');
    setProductImage(img,item.image,item.name);
    img.loading = 'lazy';
    photo.append(img);
    photo.addEventListener('click', () => openProduct(item));
    const line = element('div','product-line'), info = element('div');
    info.append(element('h3','',item.name),element('p','',item.description));
    line.append(info,element('b','',formatPrice(item.price)));
    const buy = element('button','button cart-add','В корзину');
    buy.type = 'button';
    buy.addEventListener('click', () => { addToCart(item); buy.textContent = 'Добавить ещё +'; openCart(); });
    card.append(photo,line,buy);
    grid.append(card);
  });
}
search.addEventListener('input',renderCards);
category.addEventListener('change',renderCards);
sort.addEventListener('change',renderCards);
document.querySelector('#reset-filters').addEventListener('click', () => {
  search.value = ''; category.value = 'all'; sort.value = 'default'; renderCards();
});
const params = new URLSearchParams(location.search);
search.value = params.get('search') || '';
if (Array.from(category.options).some(option => option.value === params.get('category'))) category.value = params.get('category');

function openProduct(item) {
  selectedProduct = item;
  document.querySelector('#modal-add-cart').textContent = 'В корзину';
  setProductImage(document.querySelector('#modal-image'),item.image,item.name);
  document.querySelector('#modal-name').textContent = item.name;
  document.querySelector('#modal-description').textContent = item.description;
  document.querySelector('#modal-price').textContent = formatPrice(item.price);
  modal.showModal();
}
document.querySelector('#modal-add-cart').addEventListener('click', () => {
  if (selectedProduct) { addToCart(selectedProduct); modal.close(); openCart(); }
});
modal.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
async function loadProducts() {
  ready = false; retry.hidden = true; grid.replaceChildren();
  status.dataset.state = 'loading'; status.textContent = 'Загрузка коллекции…';
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('API error');
    products = await response.json();
    if (!Array.isArray(products)) throw new Error('Invalid data');
    ready = true; status.dataset.state = 'ready';
    document.querySelector('#total-count').textContent = products.length;
    renderCards();
  } catch (error) {
    status.dataset.state = 'error'; status.textContent = 'Не удалось загрузить коллекцию. Проверь сервер и повтори.';
    document.querySelector('#total-count').textContent = '—';
    retry.hidden = false;
  }
}
retry.addEventListener('click',loadProducts);
loadProducts();
