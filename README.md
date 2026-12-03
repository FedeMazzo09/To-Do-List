# To-Do List Application

A simple to-do list built with JavaScript, Express.js, SQLite and a Cloudflare Workers/D1 version.

## Features
- Add new tasks
- View all tasks
- Edit existing tasks
- Mark tasks as completed or reopen them
- Delete tasks

## Database migration (Cloudflare D1)

After deploying the updated code, apply the new migration to the remote D1 database:

```bash
npx wrangler d1 migrations apply todo-db --remote
```

The migration adds the `completed` column with a default value of `0`, so existing tasks remain not completed.

## Local development
- Install Node.js
- Install the project dependencies
- Start the Express application with your preferred Node command
