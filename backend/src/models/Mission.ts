import {
  DataTypes,
  Model,
  Sequelize,
  type CreationOptional,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import type { User } from "./User.ts";

export class Mission extends Model<InferAttributes<Mission>, InferCreationAttributes<Mission>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare description: string;
  declare preconditions: CreationOptional<string | null>;
  declare luogo: CreationOptional<string | null>;
  declare isVisible: CreationOptional<boolean>;
  declare status: CreationOptional<"active" | "suspended" | "removed" | "deleted_by_author">;
  declare FkUserId: CreationOptional<ForeignKey<User["id"]>>;
  declare expiresAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  
  static createModel(database: Sequelize) {
    return Mission.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        preconditions: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
        },
        luogo: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
        },
        isVisible: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        status: {
          type: DataTypes.ENUM("active", "suspended", "removed", "deleted_by_author"),
          allowNull: false,
          defaultValue: "active",
        },
       expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
          validate: {
            isDate: true,
            isWithinRange(value: Date | string | null) {
              if (value === null || value === undefined) return;

              const expiresTime = new Date(value).getTime();
              const now = Date.now();
              const minTime = now + 60 * 1000;                  // 60 secondi
              const maxTime = now + 30 * 24 * 60 * 60 * 1000;   // 30 giorni

              if (expiresTime < minTime) {
                throw new Error("La data di scadenza deve essere almeno 60 secondi nel futuro.");
              }
              if (expiresTime > maxTime) {
                throw new Error("La data di scadenza non può superare i 30 giorni da ora.");
              }
            },
          },
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Users",
            key: "id",
          },
        },
      },
      {
        sequelize: database,
        modelName: "Mission",
      }
    );
  }
}

/*
{
  "name": "Esplora la foresta",
  "description": "Completa tutte le tappe nel parco.",
  "tasks": [
    { "description": "Raggiungi l'ingresso nord del parco" },
    { "description": "Scatta una foto alla fontana centrale" },
    { "description": "Trova la panchina panoramica" }
  ]
}
*/