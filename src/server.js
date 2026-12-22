import app from './app.js';
import { load } from './db.js';

const port = Number(process.env.PORT) || 3000;
await load();
app.listen(port, () => {
  console.log(`Task Manager API listening at http://localhost:${port}`);
});
