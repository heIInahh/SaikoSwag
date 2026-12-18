// Client checks improve UX; the server also validates all fields.
const form = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const submit = form.querySelector('button[type="submit"]');
function showError(field, message) {
  document.querySelector('#' + field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
function validateForm() {
  const {name,email,topic,message} = form.elements;
  return [
    showError(name,name.value.trim().length >= 2 && name.value.trim().length <= 100 ? '' : 'Имя: от 2 до 100 символов.'),
    showError(email,email.value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Введи корректный email.'),
    showError(topic,topic.value ? '' : 'Выбери тему обращения.'),
    showError(message,message.value.trim().length >= 10 && message.value.trim().length <= 500 ? '' : 'Сообщение: от 10 до 500 символов.')
  ].every(Boolean);
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  formStatus.textContent = '';
  if (!validateForm()) { form.querySelector('[aria-invalid="true"]').focus(); return; }
  submit.disabled = true; formStatus.dataset.state = 'loading'; formStatus.textContent = 'Отправляем…';
  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) {
      for (const [field,message] of Object.entries(result.errors || {})) {
        if (['name','email','topic','message'].includes(field)) showError(form.elements[field],message);
      }
      throw new Error(result.error || 'Не удалось отправить.');
    }
    form.reset();
    formStatus.dataset.state = 'success'; formStatus.textContent = 'Сообщение сохранено! Номер обращения: ' + result.id;
  } catch (error) {
    formStatus.dataset.state = 'error'; formStatus.textContent = error.message === 'Failed to fetch' ? 'Нет связи с сервером. Попробуй ещё раз.' : error.message;
  } finally { submit.disabled = false; }
});
form.addEventListener('input', event => {
  if (event.target.getAttribute('aria-invalid') === 'true') showError(event.target,'');
  formStatus.textContent = '';
});
const messageField = form.elements.message;
const counter = document.createElement('small');
messageField.insertAdjacentElement('afterend',counter);
function updateCounter() { counter.textContent = messageField.value.length + ' / 500'; }
messageField.addEventListener('input',updateCounter);
form.addEventListener('reset', () => setTimeout(updateCounter,0));
updateCounter();
