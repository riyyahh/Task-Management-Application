(() => {
  const STORAGE_KEY = "todos.v1";

  /** @type {{id:string,text:string,completed:boolean,createdAt:number}[]} */
  let todos = [];

  const $input = document.getElementById("todo-input");
  const $addBtn = document.getElementById("add-btn");
  const $clearCompleted = document.getElementById("clear-completed");
  const $remaining = document.getElementById("remaining");
  const $completedCount = document.getElementById("completed");
  const $taskCount = document.getElementById("task-count");
  const $list = document.getElementById("todo-list");

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) todos = parsed;
    } catch {
      // If storage is corrupted, start fresh.
      todos = [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function uid() {
    // Good enough for a small local app.
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function formatTodoText(text) {
    // Prevent accidental HTML injection by assigning via textContent elsewhere.
    return text.trim();
  }

  function render() {
    const completedCount = todos.filter((t) => t.completed).length;
    const remainingCount = todos.length - completedCount;

    if ($remaining) $remaining.textContent = `${remainingCount} remaining`;
    if ($completedCount) $completedCount.textContent = `${completedCount} completed`;
    if ($taskCount) $taskCount.textContent = `${todos.length} items`;

    if ($clearCompleted) {
      $clearCompleted.disabled = completedCount === 0;
      $clearCompleted.setAttribute("aria-disabled", completedCount === 0 ? "true" : "false");
    }

    $list.innerHTML = "";

    if (todos.length === 0) {
      const empty = document.createElement("li");
      empty.className = "todo-empty";
      empty.textContent = "No tasks yet. Add one above!";
      $list.appendChild(empty);
      return;
    }

    // Create DOM for each todo.
    for (const todo of todos) {
      const li = document.createElement("li");
      li.className = `todo-item ${todo.completed ? "completed" : ""}`;

      const left = document.createElement("div");
      left.className = "todo-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = !!todo.completed;
      checkbox.setAttribute("aria-label", "Mark task as completed");
      checkbox.addEventListener("change", () => {
        todo.completed = checkbox.checked;
        saveTodos();
        render();
      });

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;

      left.appendChild(checkbox);
      left.appendChild(text);

      const right = document.createElement("div");
      right.className = "todo-right";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "todo-delete";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        todos = todos.filter((t) => t.id !== todo.id);
        saveTodos();
        render();
      });

      right.appendChild(delBtn);

      li.appendChild(left);
      li.appendChild(right);

      $list.appendChild(li);
    }
  }

  function addTodo() {
    if (!$input) return;
    const value = formatTodoText($input.value || "");
    if (!value) return;

    todos.unshift({
      id: uid(),
      text: value,
      completed: false,
      createdAt: Date.now(),
    });

    $input.value = "";
    $input.focus();
    saveTodos();
    render();
  }

  function wireUp() {
    if ($addBtn) $addBtn.addEventListener("click", addTodo);
    if ($clearCompleted) {
      $clearCompleted.addEventListener("click", () => {
        todos = todos.filter((t) => !t.completed);
        saveTodos();
        render();
      });
    }
    if ($input) {
      $input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addTodo();
      });
    }
  }

  // Boot
  loadTodos();
  wireUp();
  render();
})();

