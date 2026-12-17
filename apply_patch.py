#!/usr/bin/env python3
"""Apply this update to the inspected SaikoSwag main branch; abort on mismatches."""
from pathlib import Path
import sys
import shutil

if len(sys.argv) != 2:
    raise SystemExit('Usage: python3 apply_patch.py /path/to/SaikoSwag')
root = Path(sys.argv[1]).expanduser().resolve()
patch = Path(__file__).resolve().parent
if root == patch:
    raise SystemExit('Specify the original SaikoSwag repository, not this patch folder.')


def replace_once(text, old, new, file):
    if text.count(old) != 1:
        raise SystemExit(f'{file}: expected exactly one matching snippet. No files changed.')
    return text.replace(old, new, 1)


def block(text, start, end, replacement, file):
    if text.count(start) != 1 or text.count(end) != 1:
        raise SystemExit(f'{file}: expected code markers not found. No files changed.')
    a = text.index(start)
    b = text.index(end, a) + len(end)
    return text[:a] + replacement + text[b:]


changes = {}
for filename in ['js/catalog.js', 'js/contacts.js', 'catalog.html', 'contacts.html', '.gitignore', 'README.md']:
    if not (root / filename).is_file():
        raise SystemExit(f'Missing {filename}; select the original repo root.')

f = 'js/catalog.js'
s = (root / f).read_text(encoding='utf-8')
s = replace_once(s, "let products = typeof items !== 'undefined' ? items : [];", 'let products = [];', f)
s = block(s, '// Bonus: fetch JSON on a web server', 'loadProducts();', '''// Final project: load products exclusively from the PostgreSQL API.
async function loadProducts() {
  const controls = [search, category, sort];
  controls.forEach(control => { control.disabled = true; });
  const reset = document.querySelector('#reset-filters');
  if (reset) reset.disabled = true;
  status.textContent = 'Загрузка коллекции…';
  try {
    const response = await fetch('/api/items');
    if (!response.ok) throw new Error('Cannot load products');
    const result = await response.json();
    if (!Array.isArray(result)) throw new Error('Invalid product data');
    products = result;
    document.querySelector('#total-count').textContent = products.length;
    renderCards();
    controls.forEach(control => { control.disabled = false; });
    if (reset) reset.disabled = false;
  } catch (error) {
    products = [];
    grid.replaceChildren();
    document.querySelector('#total-count').textContent = '0';
    status.textContent = 'Не удалось загрузить коллекцию. Запусти сервер и PostgreSQL, затем обнови страницу.';
  }
}
// Reset the existing catalogue controls.
const resetFiltersButton = document.querySelector('#reset-filters');
if (resetFiltersButton) resetFiltersButton.addEventListener('click', () => {
  search.value = '';
  category.value = 'all';
  sort.value = 'default';
  renderCards();
});
loadProducts();''', f)
changes[f] = s

f = 'js/contacts.js'
s = (root / f).read_text(encoding='utf-8')
s = replace_once(s, '// R4: validate the contact form without sending or reloading the page.', '// R4: validate and submit the form to the server without reloading.', f)
s = replace_once(s, 'name.value.trim().length >= 2', 'name.value.trim().length >= 2 && name.value.trim().length <= 100', f)
s = replace_once(s, 'Введи имя (минимум 2 символа).', 'Введи имя (от 2 до 100 символов).', f)
s = replace_once(s, 'message.value.trim().length >= 10', 'message.value.trim().length >= 10 && message.value.trim().length <= 500', f)
s = replace_once(s, 'form.addEventListener(\'submit\', event => {', 'form.addEventListener(\'submit\', async event => {', f)
s = replace_once(s, "  formStatus.textContent = 'Готово! Форма успешно проверена. Это демонстрация, сообщение не отправлено.';\n  form.reset();", '''  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton.disabled) return;
  const data = {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    topic: form.elements.topic.value,
    message: form.elements.message.value.trim()
  };
  const fields = [form.elements.name, form.elements.email, form.elements.topic, form.elements.message];
  submitButton.disabled = true;
  fields.forEach(field => { field.disabled = true; });
  formStatus.textContent = 'Отправка…';
  try {
    const response = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      if (result.errors) {
        fields.forEach(field => {
          if (result.errors[field.name]) showError(field, result.errors[field.name]);
        });
        formStatus.textContent = 'Проверь поля формы.';
      } else {
        formStatus.textContent = 'Не удалось сохранить сообщение. Попробуй ещё раз.';
      }
      return;
    }
    form.reset();
    formStatus.textContent = 'Готово! Обращение сохранено. Номер: ' + result.id;
  } catch (error) {
    formStatus.textContent = 'Нет связи с сервером. Сообщение не сохранено.';
  } finally {
    fields.forEach(field => { field.disabled = false; });
    submitButton.disabled = false;
  }''', f)
changes[f] = s

f = 'catalog.html'
s = (root / f).read_text(encoding='utf-8')
s = replace_once(s, '<script defer="" src="./js/data.js?v=3"></script>', '', f)
s = replace_once(s, './js/catalog.js?v=3', './js/catalog.js?v=4', f)
s = replace_once(s, '<span id="total-count">8</span>', '<span id="total-count">—</span>', f)
changes[f] = s

f = 'contacts.html'
s = (root / f).read_text(encoding='utf-8')
s = replace_once(s, './js/contacts.js?v=3', './js/contacts.js?v=4', f)
s = replace_once(s, 'Это демонстрационная форма: сообщения не отправляются на сервер.', 'Обращение будет сохранено в базе данных магазина.', f)
s = replace_once(s, 'maxlength="300"', 'maxlength="500"', f)
changes[f] = s

f = 'README.md'
s = (root / f).read_text(encoding='utf-8')
if '## Final project — PostgreSQL' in s:
    raise SystemExit('Final project section already exists; no files changed.')
changes[f] = s.rstrip() + '''

## Final project — PostgreSQL

1. Create a database named `saiko_swag` in pgAdmin.
2. Run `sql/schema.sql`, then `sql/seed.sql` in that database.
3. Run `npm install`, copy `.env.example` to `.env`, and set your PostgreSQL password.
4. Run `npm start`, then open http://localhost:3000.
5. Test the catalogue and contact form; inspect the `requests` table in pgAdmin.

The catalogue uses `GET /api/items`; `GET /api/items/:id` reads a single item.
The contact form uses `POST /api/requests`. The server validates the input and uses
parameterized SQL queries. `.env` is ignored by Git. GitHub Pages alone cannot run Node.js/PostgreSQL.

`sql/check.sql` contains inspection and CRUD practice queries. The cart and theme
remain in localStorage; there is no payment or checkout processing in this update.
'''

f = '.gitignore'
s = (root / f).read_text(encoding='utf-8')
for rule in ['node_modules/', '.env', '.env.*', '!.env.example']:
    if rule not in s.splitlines():
        s = s.rstrip() + '\n' + rule + '\n'
changes[f] = s

# Do not silently overwrite uninspected backend files or local credentials.
new_files = ['server.js', 'db.js', 'package.json', 'sql/schema.sql', 'sql/seed.sql', 'sql/check.sql']
for filename in new_files:
    if (root / filename).exists():
        raise SystemExit(f'{filename} already exists. Review/merge it manually; no files changed.')
if not (root / '.env.example').exists():
    new_files.append('.env.example')
else:
    keys = {line.split('=', 1)[0] for line in (root / '.env.example').read_text().splitlines() if '=' in line}
    if not {'PORT', 'PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD'} <= keys:
        raise SystemExit('Unexpected .env.example settings; no files changed.')

for filename, content in changes.items():
    (root / filename).write_text(content, encoding='utf-8')
for filename in new_files:
    target = root / filename
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(patch / filename, target)
print('Patch applied. Review git diff and git status. Follow SETUP_RU.md.')
