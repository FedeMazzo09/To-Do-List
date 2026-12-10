import { Hono } from "hono";

const app = new Hono();

const categories = [
  "Lavoro / Studio",
  "Casa / Commissioni",
  "Finanze / Burocrazia",
  "Salute / Benessere",
  "Personale / Tempo libero",
  "In attesa",
];

// 1. READ: legge tutti i task
app.get("/todos", async (c) => {
  const { results } = await c.env.DB
    .prepare("SELECT * FROM todos")
    .all();
  return c.json(results);
});

// 2. CREATE: aggiunge un nuovo task
app.post("/todos", async (c) => {
  const body = await c.req.json();
  if (!body.task) {
    return c.json({ error: "Il testo del task è obbligatorio" }, 400);
  }
  const category = categories.includes(body.category) ? body.category : "In attesa";
  await c.env.DB
    .prepare("INSERT INTO todos (task, category) VALUES (?, ?)")
    .bind(body.task, category)
    .run();
  return c.json({ message: "Task aggiunto" }, 201);
});

// 3. UPDATE: modifica un task esistente
app.put("/todos/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  if (!body.task) {
    return c.json({ error: "Il testo del task è obbligatorio" }, 400);
  }
  const category = categories.includes(body.category) ? body.category : "In attesa";
  await c.env.DB
    .prepare("UPDATE todos SET task = ?, category = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(body.task, category, id)
    .run();
  return c.json({ message: "Task aggiornato" });
});

app.patch("/todos/:id/completed", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  if (typeof body.completed !== "boolean") {
    return c.json({ error: "Lo stato del task non è valido" }, 400);
  }

  await c.env.DB
    .prepare("UPDATE todos SET completed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(body.completed ? 1 : 0, id)
    .run();
  return c.json({ message: "Stato del task aggiornato" });
});

// 4. DELETE: elimina un task
app.delete("/todos/:id", async (c) => {
  const id = c.req.param("id");
  await c.env.DB
    .prepare("DELETE FROM todos WHERE id = ?")
    .bind(id)
    .run();
  return c.json({ message: "Task eliminato" });
});

export default app;
