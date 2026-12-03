// R4: validate the contact form without sending or reloading the page.
const form = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
function showError(field, message) {
  document.querySelector('#' + field.id + '-error').textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}
function validateForm() {
  const name = form.elements.name;
  const email = form.elements.email;
  const topic = form.elements.topic;
  const message = form.elements.message;
  const checks = [
    showError(name, name.value.trim().length >= 2 ? '' : 'Введи имя (минимум 2 символа).'),
    showError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Введи email в формате name@mail.kz.'),
    showError(topic, topic.value ? '' : 'Выбери тему обращения о магазине.'),
    showError(message, message.value.trim().length >= 10 ? '' : 'Опиши вопрос о заказе или товаре (минимум 10 символов).')
  ];
  return checks.every(Boolean);
}
form.addEventListener('submit', event => {
  event.preventDefault();
  formStatus.textContent = '';
  if (!validateForm()) { form.querySelector('[aria-invalid="true"]').focus(); return; }
  formStatus.textContent = 'Готово! Форма успешно проверена. Это демонстрация, сообщение не отправлено.';
  form.reset();
});
// Clear a field's error as soon as the visitor edits it, and hide the old success message.
form.addEventListener('input', event => {
  const field = event.target;
  if (field.getAttribute('aria-invalid') === 'true') showError(field, '');
  formStatus.textContent = '';
});
// Character counter: shows "35 / 500" under the message field and limits the length.
const messageField = form.elements.message;
const messageCounter = document.createElement('small');
messageField.maxLength = 500;
messageField.insertAdjacentElement('afterend', messageCounter);
function updateCounter() {
  messageCounter.textContent = messageField.value.length + ' / ' + messageField.maxLength;
}
messageField.addEventListener('input', updateCounter);
form.addEventListener('reset', () => setTimeout(updateCounter, 0));
updateCounter();
