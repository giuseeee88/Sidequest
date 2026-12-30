import { app } from './app.ts';
import { initDatabase } from './models/Database.ts';

try {
  process.loadEnvFile();
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
}

const PORT = process.env.PORT || 3000;

await initDatabase();

app.listen(PORT, () => {
  console.log(`Server in ascolto sulla porta ${PORT}`);
});
