# to-do-list

A simple to-do app I made for the FocusLab-Tech intern take-home exam. Laravel on the backend, React on the front, MySQL for storage.

![screenshot](docs/screenshot.png)

Before starting I watched a Laravel crash course to get up to speed, then built this one piece at a time. Coming from Flask and SQLAlchemy, a lot of it clicked once I saw the parallels (migrations are basically Alembic, Eloquent is basically SQLAlchemy models). Took some effort, but I'm happy with how it turned out.

Ticking a task off doesn't hide it. It drops down to a "Completed" section and gets crossed out, kind of like Google Keep.

Once the basics worked I kept going a bit: priorities, due dates (overdue ones turn red), search, undo after deleting, a dark mode, and two shortcuts (`n` for a new task, `/` to search).

## Running it

You'll need PHP 8.2+, Composer, MySQL and Node.

```bash
git clone https://github.com/itszoriel/to-do-list.git
cd to-do-list
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Make a database called `todo_app` in MySQL, put your MySQL username and password in `.env`, then:

```bash
php artisan migrate --seed
npm run build
php artisan serve
```

Go to http://localhost:8000.

## API

The React side only talks to the backend through these:

```
GET     /api/tasks              list (?status=active|completed, ?search=)
POST    /api/tasks              create
GET     /api/tasks/{id}         show
PATCH   /api/tasks/{id}         update title / mark done
DELETE  /api/tasks/{id}         delete
DELETE  /api/tasks/completed    clear all done tasks
```

## Tests

```bash
php artisan test
```

They cover the endpoints, validation and the done/undone behavior. They use an in-memory SQLite DB so they won't mess with your real data.
