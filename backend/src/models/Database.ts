import { Sequelize, type Dialect } from "sequelize";
import { User } from "./User.ts";
import { Mission } from "./Mission.ts";
import { Appeal } from "./Appeal.ts";
import { Report } from "./Report.ts";
import Participation from "./Participation.ts";
import { Task } from "./Task.ts";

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
Appeal.createModel(database);
Participation.createModel(database);
Task.createModel(database);
Report.createModel(database);

User.hasMany(Mission, {
  foreignKey: {
    name: "FkUserId",
    allowNull: false,
  },
  as: "createdMissions",
  onDelete: "SET NULL",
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
  through: Participation,
  foreignKey: "FkUserId",
  otherKey: "FkMissionId",
  as: "participatedMissions",
});

Mission.belongsToMany(User, {
  through: Participation,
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

Mission.hasMany(Task, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: false,
  },
  as: "tasks",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Task.belongsTo(Mission, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: false,
  },
  as: "mission",
});

Report.belongsTo(User, {
  foreignKey: {
    name: "FkUserId" as "senderID",
    allowNull: true,
  },
  as: "user",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
User.hasMany(Report, {
  foreignKey: {
    name: "FkUserId" as "senderID",
    allowNull: true,
  },
  as: "reports",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

User.hasMany(Report, {
  foreignKey: {
    name: "fkUserIdReported" as "reportedID",
    allowNull: true,
  },
  as: "reportedReports",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
Report.belongsTo(User, {
  foreignKey: {
    name: "fkUserIdReported" as "reportedID",
    allowNull: true,
  },
  as: "reportedUser",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
})

Mission.hasMany(Report, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: true,
  },
  as: "reports",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
Report.belongsTo(Mission, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: true,
  },
  as: "mission",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});


export { User, Mission, Appeal, Participation, Task, Report };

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
