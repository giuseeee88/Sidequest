process.loadEnvFile();

const app = require('./app');

const PORT = process.env.PORT;

const server = app.listen(PORT, () => {
  console.log(`Server in ascolto sulla porta ${PORT}`);
});