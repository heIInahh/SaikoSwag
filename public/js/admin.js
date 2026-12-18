const form = document.querySelector('#admin-form');
const submit = form.querySelector('button[type="submit"]');
const refresh = document.querySelector('#admin-refresh');
const productList = document.querySelector('#admin-products');
const messageList = document.querySelector('#admin-messages');
const productStatus = document.querySelector('#products-status');
const messageStatus = document.querySelector('#messages-status');
const addStatus = document.querySelector('#add-status');

function node(tag,text,className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function showStatus(el,text,state='ready') { el.textContent = text; el.dataset.state = state; }
async function api(url,options) {
  const response = await fetch(url,options);
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Ошибка сервера.');
  return data;
}
async function loadProducts() {
  showStatus(productStatus,'Загрузка…','loading');
  try {
    const products = await api('/api/products');
    document.querySelector('#product-count').textContent = products.length;
    productList.replaceChildren();
    for (const item of products) {
      const row = node('article',undefined,'admin-product');
      const img = node('img'); img.alt = item.name;
      img.onerror = () => {img.onerror = null; img.src = 'products/unavailable.png';};
      img.src = item.image;
      const details = node('div');
      details.append(node('h3',item.name),node('p',item.category + ' · ' + item.price.toLocaleString('ru-RU') + ' ₸'));
      const button = node('button','Удалить','delete-product');
      button.type = 'button'; button.setAttribute('aria-label','Удалить: '+item.name);
      button.addEventListener('click',async () => {
        if (!confirm('Удалить ' + item.name + '?')) return;
        button.disabled = true;
        try { await api('/api/products/'+item.id,{method:'DELETE'}); await loadProducts(); }
        catch (error) { showStatus(productStatus,error.message,'error'); button.disabled = false; }
      });
      row.append(img,details,button); productList.append(row);
    }
    showStatus(productStatus,products.length ? 'Товаров: '+products.length : 'В коллекции пока нет товаров.');
  } catch (error) { showStatus(productStatus,'Не удалось загрузить товары: '+error.message,'error'); }
}
async function loadMessages() {
  showStatus(messageStatus,'Загрузка…','loading');
  try {
    const messages = await api('/api/messages');
    document.querySelector('#message-count').textContent = messages.length;
    messageList.replaceChildren();
    for (const item of messages) {
      const card = node('article',undefined,'message-card');
      card.append(node('small','#'+item.id+' · '+new Date(item.created_at).toLocaleString('ru-RU')),
        node('b',item.topic),node('h3',item.name),node('small',item.email),node('p',item.message));
      messageList.append(card);
    }
    showStatus(messageStatus,messages.length ? 'Обращений: '+messages.length : 'Обращений пока нет.');
  } catch (error) { showStatus(messageStatus,'Не удалось загрузить обращения: '+error.message,'error'); }
}
form.addEventListener('submit',async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.price = Number(data.price);
  submit.disabled = true; showStatus(addStatus,'Сохраняем…','loading');
  try {
    const product = await api('/api/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    form.reset(); showStatus(addStatus,product.name+' — добавлен!','success'); await loadProducts();
  } catch (error) { showStatus(addStatus,error.message,'error'); }
  finally { submit.disabled = false; }
});
refresh.addEventListener('click',() => {loadProducts();loadMessages();});
loadProducts(); loadMessages();
