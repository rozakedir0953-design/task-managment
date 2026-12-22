import { HttpError } from '../errors.js';

const priorities = { low: 1, medium: 2, high: 3 };
const validStatuses = ['open', 'in_progress', 'done'];
const validPriorities = ['low', 'medium', 'high'];
const validSorts = ['createdAt', 'dueDate', 'priority'];

export function withComputedTask(task) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...task,
    overdue: Boolean(task.dueDate && task.dueDate < today && task.status !== 'done')
  };
}

export function listTasks(tasks, query) {
  const problems = [];
  const { status, priority, tag, overdue, q, sort } = query;
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);

  if (status !== undefined && !validStatuses.includes(status)) problems.push({ field: 'status', message: 'status must be open, in_progress or done' });
  if (priority !== undefined && !validPriorities.includes(priority)) problems.push({ field: 'priority', message: 'priority must be low, medium or high' });
  if (overdue !== undefined && overdue !== 'true' && overdue !== 'false') problems.push({ field: 'overdue', message: 'overdue must be true or false' });
  if (sort !== undefined && !validSorts.includes(sort.replace(/^-/, ''))) problems.push({ field: 'sort', message: 'sort must be createdAt, dueDate or priority' });
  if (!Number.isInteger(page) || page < 1) problems.push({ field: 'page', message: 'page must be a whole number of 1 or more' });
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) problems.push({ field: 'limit', message: 'limit must be a whole number from 1 to 50' });
  if (problems.length) throw new HttpError(400, 'Validation failed', problems);

  let result = tasks.map(withComputedTask);
  if (status) result = result.filter((task) => task.status === status);
  if (priority) result = result.filter((task) => task.priority === priority);
  if (tag) result = result.filter((task) => task.tags.includes(tag.toLowerCase()));
  if (overdue !== undefined) result = result.filter((task) => task.overdue === (overdue === 'true'));
  if (q) result = result.filter((task) => task.title.toLowerCase().includes(q.toLowerCase()));

  if (sort) {
    const descending = sort.startsWith('-');
    const field = sort.replace(/^-/, '');
    result = [...result].sort((a, b) => {
      // Tasks without a due date stay last, even for descending due-date sort.
      if (field === 'dueDate' && Boolean(a.dueDate) !== Boolean(b.dueDate)) {
        return a.dueDate ? -1 : 1;
      }
      let comparison = 0;
      if (field === 'priority') comparison = priorities[a.priority] - priorities[b.priority];
      else if (field === 'dueDate') comparison = (a.dueDate ?? '').localeCompare(b.dueDate ?? '');
      else comparison = a.createdAt.localeCompare(b.createdAt);
      if (comparison === 0) return a.id - b.id;
      return descending ? -comparison : comparison;
    });
  }

  const total = result.length;
  const data = result.slice((page - 1) * limit, page * limit);
  return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}
