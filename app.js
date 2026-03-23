// --- State ---
let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let filter = 'all';
let nextId = todos.reduce((max, t) => Math.max(max, t.id), 0) + 1;

// --- Persistence ---
function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// --- Rendering ---
function render() {
  const list = document.getElementById('todo-list');
  const filtered = todos.filter(t => {
    if (filter === 'active')    return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  list.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = filter === 'completed' ? '完了済みのタスクはありません'
                      : filter === 'active'    ? 'すべて完了しています！'
                                               : 'タスクを追加してみましょう';
    list.appendChild(empty);
  } else {
    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');
      li.dataset.id = todo.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.completed;
      checkbox.id = `todo-${todo.id}`;
      checkbox.addEventListener('change', () => toggle(todo.id));

      const label = document.createElement('label');
      label.htmlFor = `todo-${todo.id}`;
      label.textContent = todo.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = '✕';
      deleteBtn.setAttribute('aria-label', '削除');
      deleteBtn.addEventListener('click', () => remove(todo.id));

      li.appendChild(checkbox);
      li.appendChild(label);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });
  }

  // Footer
  const active = todos.filter(t => !t.completed).length;
  document.getElementById('remaining-count').textContent =
    `残り ${active} 件`;

  const hasCompleted = todos.some(t => t.completed);
  document.getElementById('clear-completed').style.visibility =
    hasCompleted ? 'visible' : 'hidden';
}

// --- Actions ---
function addTodo(text) {
  todos.unshift({ id: nextId++, text, completed: false });
  save();
  render();
}

function toggle(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    save();
    render();
  }
}

function remove(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
  render();
}

function setFilter(f) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === f);
  });
  render();
}

// --- Event Listeners ---
document.getElementById('todo-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  const text = input.value.trim();
  if (text) {
    addTodo(text);
    input.value = '';
  }
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

document.getElementById('clear-completed').addEventListener('click', clearCompleted);

// --- Init ---
render();
