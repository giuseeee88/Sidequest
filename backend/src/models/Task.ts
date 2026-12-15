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

export class Task extends Model<InferAttributes<Task>, InferCreationAttributes<Task>> {
  declare id: CreationOptional<number>;
  declare description: string;
  declare FkMissionId: ForeignKey<Mission["id"]>;

  static createModel(database: Sequelize) {
    return Task.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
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
        }
      },
      {
          sequelize: database,
          modelName: "Task",
      }
    );
  }
}