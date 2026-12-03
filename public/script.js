const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

// Recupera le attività dal server e le mostra nella pagina
async function fetchTodos() {
  try {
    const response = await fetch("/todos");

    if (!response.ok) {
      throw new Error("Impossibile recuperare le attività");
    }

    const todos = await response.json();
    todoList.innerHTML = "";

    todos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = "todo-item";
      li.dataset.id = todo.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(todo.completed);
      checkbox.className = "todo-checkbox";
      checkbox.addEventListener("change", () => toggleTodo(todo.id, checkbox.checked));

      const taskInput = document.createElement("input");
      taskInput.type = "text";
      taskInput.value = todo.task;
      taskInput.disabled = true;
      taskInput.className = "todo-text";
      if (checkbox.checked) {
        taskInput.classList.add("completed");
      }

      const date = document.createElement("span");
      date.textContent = todo.created_at || "";

      const editButton = document.createElement("button");
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => editTodo(todo.id, taskInput, editButton));

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteTodo(todo.id));

      li.append(checkbox, taskInput, date, editButton, deleteButton);
      todoList.appendChild(li);
    });
  } catch (error) {
    console.error("Errore nel recupero delle attività:", error);
  }
}

// Aggiunge una nuova attività
async function addTodo(task) {
  try {
    const response = await fetch("/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task }),
    });

    if (!response.ok) {
      throw new Error("Impossibile aggiungere l'attività");
    }

    await fetchTodos();
  } catch (error) {
    console.error("Errore durante l'aggiunta:", error);
  }
}

// Modifica il testo di un'attività
async function editTodo(id, input, button) {
  if (input.disabled) {
    input.disabled = false;
    input.focus();
    button.textContent = "Save";
    return;
  }

  try {
    const response = await fetch(`/todos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: input.value }),
    });

    if (!response.ok) {
      throw new Error("Impossibile modificare l'attività");
    }

    await fetchTodos();
  } catch (error) {
    console.error("Errore durante la modifica:", error);
  }
}

// Cambia lo stato completato/non completato
async function toggleTodo(id, completed) {
  try {
    const response = await fetch(`/todos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });

    if (!response.ok) {
      throw new Error("Impossibile aggiornare lo stato");
    }

    await fetchTodos();
  } catch (error) {
    console.error("Errore durante l'aggiornamento dello stato:", error);
    await fetchTodos();
  }
}

// Elimina un'attività
async function deleteTodo(id) {
  try {
    const response = await fetch(`/todos/${id}`, { method: "DELETE" });

    if (!response.ok) {
      throw new Error("Impossibile eliminare l'attività");
    }

    await fetchTodos();
  } catch (error) {
    console.error("Errore durante l'eliminazione:", error);
  }
}

// Gestisce l'invio del modulo
todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = todoInput.value.trim();
  if (task) {
    addTodo(task);
    todoInput.value = "";
  }
});

fetchTodos();
