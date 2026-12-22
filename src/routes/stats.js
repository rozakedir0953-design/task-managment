import { Router } from 'express';
import { db } from '../db.js';
import { withComputedTask } from '../lib/tasks.js';

const router = Router();
router.get('/', (req, res) => {
  const tasks = db.tasks.map(withComputedTask);
  const byStatus = { open: 0, in_progress: 0, done: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };
  for (const task of tasks) {
    byStatus[task.status]++;
    byPriority[task.priority]++;
  }
  const done = byStatus.done;
  res.json({
    projects: db.projects.length,
    tasks: tasks.length,
    byStatus,
    byPriority,
    overdue: tasks.filter((task) => task.overdue).length,
    completionRate: tasks.length ? Number((done / tasks.length).toFixed(2)) : 0
  });
});
export default router;
