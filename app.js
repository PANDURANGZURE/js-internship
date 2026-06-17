
// 1. STATE MANAGEMENT & INITIALIZATION

// Load initial state from localStorage, or default to empty array
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all'; // Track active filter state ('all', 'active', 'completed')

// DOM Element Selectors
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const itemsLeft = document.getElementById('items-left');

// Save state to localStorage and re-render the interface
function saveAndRender() {
  localStorage.setItem('todos', JSON.stringify(todos));
  render();
}

// 2. RENDERING ENGINE (READ)
function render() {
  // Clear out the old list elements
  todoList.innerHTML = '';

  // Filter todos based on current active filter
  const filteredTodos = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true; // 'all'
  });

  // Dynamically build and inject elements
  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id; // Store ID on the DOM node for event delegation

    li.innerHTML = `
      <div class="todo-content">
        <input type="checkbox" class="toggle-checkbox" ${todo.completed ? 'checked' : ''}>
        <span class="todo-text">${todo.text}</span>
      </div>
      <button class="delete-btn">Delete</button>
    `;

    todoList.appendChild(li);
  });

  // Update dynamic footer statistics
  const activeCount = todos.filter(t => !t.completed).length;
  itemsLeft.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
}

// 3. MUTATIONS / OPERATIONS (CREATE, UPDATE, DELETE)

// CREATE: Add new item
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  const newTodo = {
    id: Date.now().toString(), // Safe unique ID for client-side applications
    text: text,
    completed: false
  };

  todos.push(newTodo);
  todoInput.value = ''; // Reset input field
  saveAndRender();
});

// EVENT DELEGATION: Target Toggle, Delete, and Inline Edit via parent <ul>
todoList.addEventListener('click', (e) => {
  const target = e.target;
  const todoItem = target.closest('.todo-item');
  if (!todoItem) return;
  
  const todoId = todoItem.dataset.id;

  // UPDATE: Toggle Completed Status
  if (target.classList.contains('toggle-checkbox')) {
    todos = todos.map(todo => 
      todo.id === todoId ? { ...todo, completed: target.checked } : todo
    );
    saveAndRender();
  }

  // DELETE: Remove Item
  if (target.classList.contains('delete-btn')) {
    todos = todos.filter(todo => todo.id !== todoId);
    saveAndRender();
  }
});

// UPDATE: Inline Text Edit (Double Click)
todoList.addEventListener('dblclick', (e) => {
  if (e.target.classList.contains('todo-text')) {
    const todoItem = e.target.closest('.todo-item');
    const todoId = todoItem.dataset.id;
    const spanElement = e.target;
    
    // Replace text span with an input element
    const currentText = spanElement.textContent;
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = currentText;
    editInput.className = 'edit-input';
    
    const contentContainer = spanElement.parentElement;
    contentContainer.replaceChild(editInput, spanElement);
    editInput.focus();

    // Helper to handle saving the updated text string
    const handleRename = () => {
      const newText = editInput.value.trim();
      if (newText && newText !== currentText) {
        todos = todos.map(todo => 
          todo.id === todoId ? { ...todo, text: newText } : todo
        );
      }
      saveAndRender(); // Also reverts input back to span via a fresh render
    };

    // Save on Enter or when clicking away (blur)
    editInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') handleRename();
      if (event.key === 'Escape') saveAndRender(); // Cancel
    });
    editInput.addEventListener('blur', handleRename);
  }
});

// 4. FILTER CONTROLS
const filterContainer = document.querySelector('.filter-controls');
filterContainer.addEventListener('click', (e) => {
  if (e.target.classList.contains('filter-btn')) {
    // UI Visual Toggle
    filterButtons.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Update state and refresh UI view
    currentFilter = e.target.dataset.filter;
    render();
  }
});

// Initial boot up render
render();