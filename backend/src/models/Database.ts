import { Sequelize, type Dialect } from "sequelize";
import { User } from "./User.ts";
import { Mission } from "./Mission.ts";
import { Appeal } from "./Appeal.ts";
import { Report } from "./Report.ts";
import { Participation } from "./Participation.ts";
import { Task } from "./Task.ts";
import { Evidence } from "./Evidence.ts";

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
Evidence.createModel(database);


User.hasMany(Mission, {
  foreignKey: {
    name: "FkUserId",
    allowNull: true,
  },
  as: "createdMissions",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

Mission.belongsTo(User, {
  foreignKey: {
    name: "FkUserId",
    allowNull: true,
  },
  as: "creator",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

User.belongsToMany(Mission, {
  through: { model: Participation, unique: false },
  foreignKey: "FkUserId",
  otherKey: "FkMissionId",
  as: "participatedMissions",
});

Mission.belongsToMany(User, {
  through: { model: Participation, unique: false },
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
    name: "fkUserIdReporter",
    allowNull: true,
  },
  as: "user",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
User.hasMany(Report, {
  foreignKey: {
    name: "fkUserIdReporter",
    allowNull: true,
  },
  as: "reports",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

User.hasMany(Report, {
  foreignKey: {
    name: "fkUserIdReported",
    allowNull: true,
  },
  as: "reportedReports",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});
Report.belongsTo(User, {
  foreignKey: {
    name: "fkUserIdReported",
    allowNull: true,
  },
  as: "reportedUser",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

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

Participation.hasMany(Evidence, {
  foreignKey: {
    name: "FkParticipationId",
    allowNull: false,
  },
  as: "evidences",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
Evidence.belongsTo(Participation, {
  foreignKey: {
    name: "FkParticipationId",
    allowNull: false,
  },
  as: "participation",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Mission.hasMany(Evidence, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: false,
  },
  as: "evidences",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
Evidence.belongsTo(Mission, {
  foreignKey: {
    name: "FkMissionId",
    allowNull: false,
  },
  as: "mission",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Task.hasMany(Evidence, {
  foreignKey: {
    name: "FkTaskId",
    allowNull: true,
  },
  as: "evidences",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

Evidence.belongsTo(Task, {
  foreignKey: {
    name: "FkTaskId",
    allowNull: true,
  },
  as: "task",
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});



export { User, Mission, Appeal, Participation, Task, Report, Evidence };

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
