const db = require('../database/db');

// Get all todos
exports.getTodos = (req, res) => {
    db.all('SELECT * FROM todos ORDER BY id DESC', (err, rows) => {
        if (err) {
            console.error('Error fetching todos:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
};

// Add a new todo
exports.addTodo = (req, res) => {
    const { task } = req.body;

    if (typeof task !== 'string' || !task.trim()) {
        return res.status(400).json({ error: 'Task is required' });
    }

    const created_at = new Date().toLocaleTimeString();
    db.run(
        'INSERT INTO todos (task, created_at, completed) VALUES (?, ?, 0)',
        [task.trim(), created_at],
        function(err) {
            if (err) {
                console.error('Error inserting todo:', err.message);
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: this.lastID, task: task.trim(), created_at, completed: 0 });
        }
    );
};

// Update a todo's text
exports.updateTodo = (req, res) => {
    const { task } = req.body;
    const { id } = req.params;

    if (typeof task !== 'string' || !task.trim()) {
        return res.status(400).json({ error: 'Task is required' });
    }

    db.run('UPDATE todos SET task = ? WHERE id = ?', [task.trim(), id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Todo updated successfully' });
    });
};

// Update completion status
exports.updateCompleted = (req, res) => {
    const { completed } = req.body;
    const { id } = req.params;

    if (typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'completed must be true or false' });
    }

    db.run(
        'UPDATE todos SET completed = ? WHERE id = ?',
        [completed ? 1 : 0, id],
        function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'Todo status updated successfully' });
        }
    );
};

// Delete a todo
exports.deleteTodo = (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM todos WHERE id = ?', [id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Todo deleted successfully' });
    });
};
