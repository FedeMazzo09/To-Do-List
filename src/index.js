import { Hono } from "hono";

const app = new Hono();

// READ: legge tutti i task
app.get("/todos", async (c) => {
  const { results } = await c.env.DB
    .prepare("SELECT * FROM todos ORDER BY id DESC")
    .all();
  return c.json(results);
});

// CREATE: aggiunge un nuovo task
app.post("/todos", async (c) => {
  const body = await c.req.json();
  if (!body.task || !body.task.trim()) {
    return c.json({ error: "Il testo del task è obbligatorio" }, 400);
  }

  await c.env.DB
    .prepare("INSERT INTO todos (task, completed) VALUES (?, 0)")
    .bind(body.task.trim())
    .run();

  return c.json({ message: "Task aggiunto" }, 201);
});

// UPDATE: modifica il testo di un task
app.put("/todos/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  if (typeof body.task !== "string" || !body.task.trim()) {
    return c.json({ error: "Il testo del task è obbligatorio" }, 400);
  }

  await c.env.DB
    .prepare("UPDATE todos SET task = ? WHERE id = ?")
    .bind(body.task.trim(), id)
    .run();

  return c.json({ message: "Task aggiornato" });
});

// PATCH: cambia lo stato di completamento
app.patch("/todos/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  if (typeof body.completed !== "boolean") {
    return c.json({ error: "completed deve essere true o false" }, 400);
  }

  await c.env.DB
    .prepare("UPDATE todos SET completed = ? WHERE id = ?")
    .bind(body.completed ? 1 : 0, id)
    .run();

  return c.json({ message: "Stato del task aggiornato" });
});

// DELETE: elimina un task
app.delete("/todos/:id", async (c) => {
  const id = c.req.param("id");

  await c.env.DB
    .prepare("DELETE FROM todos WHERE id = ?")
    .bind(id)
    .run();

  return c.json({ message: "Task eliminato" });
});

export default app;
