const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoCategory = document.getElementById("todoCategory");
const categoryFilter = document.getElementById("categoryFilter");
const todoList = document.getElementById("todoList");

const categories = [
  "Lavoro / Studio",
  "Casa / Commissioni",
  "Finanze / Burocrazia",
  "Salute / Benessere",
  "Personale / Tempo libero",
  "In attesa",
];

async function fetchTodos() {
  try {
    const response = await fetch("/todos");
    if (!response.ok) {
      console.error("failed to fetch todos");
    }
    const todos = await response.json();
    todoList.innerHTML = "";
    const selectedCategory = categoryFilter.value;
    const filteredTodos =
      selectedCategory === "Tutte"
        ? todos
        : todos.filter((todo) => todo.category === selectedCategory);

    filteredTodos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = todo.completed ? "todo-item completed" : "todo-item";
      li.dataset.id = todo.id;
      const categoryOptions = categories
        .map(
          (category) =>
            `<option value="${category}" ${
              todo.category === category ? "selected" : ""
            }>${category}</option>`
        )
        .join("");
      li.innerHTML = `
            <input type="checkbox" ${
              todo.completed ? "checked" : ""
            } onchange="toggleTodo(${todo.id}, this.checked)">
            <input type="text" value="${todo.task}" disabled>
            <select class="category-select" disabled aria-label="Categoria">${categoryOptions}</select>
            <span>Creato: ${todo.created_at}</span>
            <span>Modificato: ${todo.updated_at || "mai"}</span>
            <button onclick="editTodo(${todo.id})">Edit</button>
            <button onclick="deleteTodo(${todo.id})">Delete</button>
            `;
      todoList.appendChild(li);
    });
  } catch (error) {
    console.error("error fetching todo response", error);
  }
}

async function toggleTodo(id, completed) {
  try {
    const response = await fetch(`/todos/${id}/completed`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed }),
    });
    if (!response.ok) {
      throw new Error("failed to update todo status");
    }
    fetchTodos();
  } catch (error) {
    console.error("error updating todo status", error);
    fetchTodos();
  }
}

// Add new todo
async function addTodo(task, category) {
  try {
    await fetch("/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ task, category }),
    });
    fetchTodos();
  } catch (error) {
    console.error("error edding todo", error);
  }
}

// Edit an todo
async function editTodo(id) {
  const li = document.querySelector(`[data-id='${id}']`);
  const input = li.querySelector('input[type="text"]');
  const categorySelect = li.querySelector(".category-select");
  input.disabled = false;
  categorySelect.disabled = false;
  input.focus();
  li.querySelector('button').textContent = 'Save';
  li.querySelector('button').onclick = async function() {
      const updatedTask = input.value;
      const updatedCategory = categorySelect.value;
      await fetch(`/todos/${id}`, {
          method: 'PUT',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({ task: updatedTask, category: updatedCategory }),
      });
      fetchTodos();
  };
}

// Delete a todo
async function deleteTodo(id) {
  await fetch(`/todos/${id}`, {
    method: "DELETE",
  });
  fetchTodos();
}

// Handle form submission
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const task = todoInput.value;
  addTodo(task, todoCategory.value);
  todoInput.value = "";
});

categoryFilter.addEventListener("change", fetchTodos);
fetchTodos();
