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
import {
  MAX_MISSION_TIMER_SECONDS,
  MIN_MISSION_TIMER_SECONDS,
} from "../utils/parseTimer.ts";
import { missionCategoryEnum, missionStatusEnum, type MissionCategory, type MissionStatus } from "../schemas/missionSchema.ts";
export class Mission extends Model<InferAttributes<Mission>, InferCreationAttributes<Mission>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare description: string;
  declare preconditions: CreationOptional<string | null>;
  declare location: CreationOptional<string | null>;
  declare lat: CreationOptional<number | null>;
  declare lng: CreationOptional<number | null>;
  declare isVisible: CreationOptional<boolean>;
  declare status: CreationOptional<MissionStatus>;
  declare moderationReason: CreationOptional<string | null>;
  declare FkUserId: CreationOptional<ForeignKey<User["id"]> | null>;
  declare timer: CreationOptional<number | null>;
  declare createdAt: CreationOptional<Date>;
  declare category: CreationOptional<MissionCategory>;
  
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
        location: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
        },
        lat: {
          type: DataTypes.DOUBLE,
          allowNull: true,
          defaultValue: null,
        },
        lng: {
          type: DataTypes.DOUBLE,
          allowNull: true,
          defaultValue: null,
        },
        isVisible: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        status: {
          type: DataTypes.ENUM(...missionStatusEnum.options),
          allowNull: false,
          defaultValue: "active",
        },
        moderationReason: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
        },
        timer: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: null,
          validate: {
            isInt: {
              msg: "Il timer deve essere un numero intero di secondi.",
            },
            min: {
              args: [MIN_MISSION_TIMER_SECONDS],
              msg: "Il timer deve essere di almeno 60 secondi.",
            },
            max: {
              args: [MAX_MISSION_TIMER_SECONDS],
              msg: "Il timer non può superare i 30 giorni (2592000 secondi).",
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
          allowNull: true,
          defaultValue: null,
          references: {
            model: "Users",
            key: "id",
          },
        },
        category: {
          type: DataTypes.ENUM(...missionCategoryEnum.options),
          allowNull: false,
          defaultValue: "other",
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