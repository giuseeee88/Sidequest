import {
  DataTypes,
  Model,
  Sequelize,
  type CreationOptional,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import type { Mission } from "./Mission.ts";
import type { Participation } from "./Participation.ts";
import type { Task } from "./Task.ts";
import { evidenceMediaSourceEnum, type EvidenceMediaSource } from "../schemas/evidenceSchema.ts";

export class Evidence extends Model<InferAttributes<Evidence>, InferCreationAttributes<Evidence>> {
  declare id: CreationOptional<number>;
  declare descrizione: string;
  declare mediaUrl: CreationOptional<string | null>;
  declare mediaSource: CreationOptional<EvidenceMediaSource | null>;
  declare FkParticipationId: ForeignKey<Participation["idParticipation"]>;
  declare FkMissionId: ForeignKey<Mission["id"]>;
  declare FkTaskId: CreationOptional<ForeignKey<Task["id"]> | null>;

  static createModel(database: Sequelize) {
    return Evidence.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        descrizione: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        mediaUrl: {
          type: DataTypes.TEXT,
          allowNull: true,
          defaultValue: null,
        },
        mediaSource: {
          type: DataTypes.ENUM(...evidenceMediaSourceEnum.options),
          allowNull: true,
          defaultValue: null,
        },
        FkParticipationId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Participations",
            key: "idParticipation",
          },
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        FkMissionId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Missions",
            key: "id",
          },
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        FkTaskId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: null,
          references: {
            model: "Tasks",
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        },
      },
      {
        sequelize: database,
        modelName: "Evidence",
        tableName: "Evidences",
      }
    );
  }
}

export default Evidence;
