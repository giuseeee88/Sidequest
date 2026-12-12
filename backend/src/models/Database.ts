import { Sequelize, type Dialect } from "sequelize";
import { User } from "./User.ts";
import { Mission } from "./Mission.ts";
import { UserMissions } from "./UserMissions.ts";
import { Appeal } from "./Appeal.ts";
import Participation from "./Participation.ts";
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
UserMissions.createModel(database);
Appeal.createModel(database);
Participation.createModel(database);

User.hasMany(Mission, {
  foreignKey: {
    name: "FkUserId",
    allowNull: false,
  },
  as: "createdMissions",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Mission.belongsTo(User, {
  foreignKey: {
    name: "FkUserId",
    allowNull: false,
  },
  as: "creator",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

User.belongsToMany(Mission, {
  through: UserMissions,
  foreignKey: "FkUserId",
  otherKey: "FkMissionId",
  as: "participatedMissions",
});

Mission.belongsToMany(User, {
  through: UserMissions,
  foreignKey: "FkMissionId",
  otherKey: "FkUserId",
  as: "participants",
});

User.hasMany(Appeal, {
  foreignKey: {
    name: "FkUserId",
    allowNull: false,
  },
  as: "appeals",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Appeal.belongsTo(User, {
  foreignKey: {
    name: "FkUserId",
    allowNull: false,
  },
  as: "user",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Mission.hasMany(Appeal, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: true,
  },
  as: "appeals",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Appeal.belongsTo(Mission, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: true,
  },
  as: "mission",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

export { User, Mission, UserMissions, Appeal, Participation };

export async function initDatabase(): Promise<void> {
  try {
    await database.authenticate();
    await database.sync({alter: true});
    console.log("Database sincronizzato correttamente.");
  } catch (err) {
    console.error("Errore durante la sincronizzazione del database:", err);
    throw err;
  }
}
