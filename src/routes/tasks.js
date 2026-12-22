import { Router } from 'express';
import { db, save } from '../db.js';
import { HttpError } from '../errors.js';
import { requireKey } from '../middleware/requireKey.js';
import { validate } from '../middleware/validate.js';
import { checkTask } from '../validators/task.js';
import { listTasks, withComputedTask } from '../lib/tasks.js';

const router = Router();
const allowedMoves = {
  open: ['in_progress'],
  in_progress: ['open', 'done'],
  done: ['in_progress']
};

router.param('taskId', (req, res, next, id) => {
  req.task = db.tasks.find((task) => task.id === Number(id));
  if (!req.task) throw new HttpError(404, 'Task not found');
  next();
});

router.get('/', (req, res) => res.json(listTasks(db.tasks, req.query)));
router.get('/:taskId', (req, res) => res.json(withComputedTask(req.task)));

router.patch('/:taskId', validate((body) => checkTask(body, { partial: true })), async (req, res) => {
  const changes = req.body;
  if (changes.status && changes.status !== req.task.status && !allowedMoves[req.task.status].includes(changes.status)) {
    throw new HttpError(409, `Cannot move a task from ${req.task.status} to ${changes.status}`);
  }

  if (Object.hasOwn(changes, 'title')) req.task.title = changes.title.trim();
  if (Object.hasOwn(changes, 'priority')) req.task.priority = changes.priority;
  if (Object.hasOwn(changes, 'dueDate')) req.task.dueDate = changes.dueDate;
  if (Object.hasOwn(changes, 'tags')) req.task.tags = [...new Set(changes.tags.map((tag) => tag.trim().toLowerCase()))];
  if (changes.status) {
    req.task.status = changes.status;
    if (changes.status === 'done') req.task.completedAt = new Date().toISOString();
    else if (req.task.completedAt) req.task.completedAt = null;
  }
  req.task.updatedAt = new Date().toISOString();
  await save();
  res.json(withComputedTask(req.task));
});

router.delete('/:taskId', requireKey, async (req, res) => {
  db.tasks = db.tasks.filter((task) => task.id !== req.task.id);
  await save();
  res.status(204).end();
});

export default router;
