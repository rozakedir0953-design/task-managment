import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const configuredFile = process.env.DATA_FILE || 'data/db.json';
const file = path.resolve(here, '..', configuredFile);

export const db = {
  nextProjectId: 1,
  nextTaskId: 1,
  projects: [],
  tasks: []
};

export async function load() {
  try {
    const saved = JSON.parse(await readFile(file, 'utf8'));
    db.nextProjectId = saved.nextProjectId ?? 1;
    db.nextTaskId = saved.nextTaskId ?? 1;
    db.projects = Array.isArray(saved.projects) ? saved.projects : [];
    db.tasks = Array.isArray(saved.tasks) ? saved.tasks : [];
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    // A missing file means this is the first run; start with an empty database.
  }
}

export async function save() {
  await mkdir(path.dirname(file), { recursive: true });
  const temporaryFile = `${file}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(db, null, 2));
  await rename(temporaryFile, file);
}
