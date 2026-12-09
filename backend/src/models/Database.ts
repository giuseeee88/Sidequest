import { Sequelize, type Dialect } from "sequelize";
import { User } from "./User.ts";
import { Mission } from "./Mission.ts";


try {
  process.loadEnvFile();
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
}


const connectionUri = process.env.DB_CONNECTION_URI;
if (!connectionUri) {
  throw new Error("Variabile d'ambiente DB_CONNECTION_URI non definita.");
}

const dialect = (process.env.DIALECT as Dialect) || "postgres";

export const database = new Sequelize(connectionUri, {
  dialect,
  logging: process.env.NODE_ENV === "development" ? console.log : false,
});

User.createModel(database);
Mission.createModel(database);

User.hasMany(Mission);
Mission.belongsTo(User);

export { User, Mission };

export async function initDatabase(): Promise<void> {
  try {
    await database.authenticate();
    await database.sync();
    console.log("Database sincronizzato correttamente.");
  } catch (err) {
    console.error("Errore durante la sincronizzazione del database:", err);
    throw err;
  }
}
