const storageKey = 'pynexia-week-1-tasks';
const addForm = document.querySelector('#add-form');
const input = document.querySelector('#new-task');
const list = document.querySelector('#tasks');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const status = document.querySelector('#status');
const heading = document.querySelector('#tasks-title');

document.querySelector('#date').textContent = new Intl.DateTimeFormat(
  undefined, { weekday: 'long', month: 'long', day: 'numeric' }
).format(new Date());

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(saved)) throw new Error('Invalid task list');
    return saved.filter((task) => task && typeof task.id === 'string'
      && typeof task.title === 'string' && typeof task.done === 'boolean');
  } catch {
    status.textContent = 'Saved tasks could not be loaded.';
    return [];
  }
}

let tasks = loadTasks();

function saveTasks(next, feedback) {
  tasks = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    status.textContent = feedback;
  } catch {
    status.textContent = feedback + ' Browser storage is unavailable, so this change may be lost on reload.';
  }
}

function renderSummary() {
  const done = tasks.filter((task) => task.done).length;
  count.textContent = done + ' of ' + tasks.length + ' completed';
  empty.hidden = tasks.length > 0;
}

function makeButton(text, action, title, className = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.setAttribute('aria-label', text + ' task: ' + title);
  button.className = className;
  button.addEventListener('click', action);
  return button;
}

function validate(field) {
  const value = field.value.trim();
  field.setCustomValidity(value ? '' : 'Enter a task name.');
  return field.reportValidity() ? value : '';
}

function showEditor(row, task) {
  const editor = document.createElement('form');
  const label = document.createElement('label');
  const field = document.createElement('input');
  const controls = document.createElement('div');
  const save = document.createElement('button');
  const cancel = makeButton('Cancel', () => restore(task), task.title);

  field.id = 'edit-' + task.id;
  field.value = task.title;
  field.required = true;
  field.maxLength = input.maxLength;
  field.addEventListener('input', () => field.setCustomValidity(''));
  label.htmlFor = field.id;
  label.textContent = 'Edit task';
  controls.className = 'form-row';
  save.type = 'submit';
  save.textContent = 'Save';
  save.className = 'primary';
  controls.append(field, save, cancel);
  editor.append(label, controls);

  function restore(updated) {
    const replacement = makeTask(updated);
    row.replaceWith(replacement);
    replacement.querySelector('button').focus();
  }

  editor.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = validate(field);
    if (!title) return;
    const updated = { ...task, title };
    saveTasks(tasks.map((item) => item.id === task.id ? updated : item), 'Task updated.');
    restore(updated);
  });
  editor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') restore(task);
  });
  row.replaceChildren(editor);
  field.focus();
  field.select();
}

function makeTask(task) {
  const row = document.createElement('li');
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  const title = document.createElement('span');
  const actions = document.createElement('div');
  row.className = 'task';
  actions.className = 'task-actions';
  checkbox.type = 'checkbox';
  checkbox.checked = task.done;
  title.textContent = task.title;
  label.append(checkbox, title);

  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveTasks(tasks, task.done ? 'Task completed.' : 'Task reopened.');
    renderSummary();
  });
  const edit = makeButton('Edit', () => showEditor(row, task), task.title);
  const remove = makeButton('Delete', () => {
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    saveTasks(tasks.filter((item) => item.id !== task.id), 'Task deleted.');
    row.remove();
    renderSummary();
    (neighbor?.querySelector('input') ?? heading).focus();
  }, task.title, 'delete');
  actions.append(edit, remove);
  row.append(label, actions);
  return row;
}

input.addEventListener('input', () => input.setCustomValidity(''));
addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = validate(input);
  if (!title) return;
  const task = { id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2), title, done: false };
  saveTasks([...tasks, task], 'Task added.');
  list.append(makeTask(task));
  renderSummary();
  addForm.reset();
  input.focus();
});

list.append(...tasks.map(makeTask));
renderSummary();
