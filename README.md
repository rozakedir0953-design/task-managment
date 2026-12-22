# Task Manager API

A Task Manager REST API built with Node.js 20.6+, Express 5 and ES modules. It stores projects and tasks in a JSON file and implements the ten milestones in the project brief.

## Requirements
- Node.js 20.6 or newer
- npm

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The API runs at `http://localhost:3000` by default. The `.env` file is local configuration and must not be committed.

## Main endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health and uptime |
| GET, POST | `/projects` | List/create projects |
| GET, PATCH, DELETE | `/projects/:projectId` | Read, rename or delete a project |
| GET, POST | `/projects/:projectId/tasks` | List/create tasks in a project |
| GET | `/tasks` | Filter, search, sort and paginate tasks |
| GET, PATCH, DELETE | `/tasks/:taskId` | Read, update or delete a task |
| GET | `/stats` | Dashboard totals |

DELETE routes require the `x-api-key` header. The example key is `s3cret`; change it in `.env` for your own use.

## Example requests

```bash
curl http://localhost:3000/health
curl -X POST http://localhost:3000/projects -H 'Content-Type: application/json' -d '{"name":"Website"}'
curl -X POST http://localhost:3000/projects/1/tasks -H 'Content-Type: application/json' -d '{"title":"Design the home page","priority":"high","tags":["Design","UI","design"]}'
curl 'http://localhost:3000/tasks?status=open&sort=-priority&page=1&limit=10'
curl -X DELETE http://localhost:3000/tasks/1 -H 'x-api-key: s3cret'
```

Data is saved to `data/db.json`. That folder is ignored by Git because it contains local runtime data.
