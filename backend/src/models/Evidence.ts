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

export class Evidence extends Model<InferAttributes<Evidence>, InferCreationAttributes<Evidence>> {
  declare id: CreationOptional<number>;
  declare descrizione: string;
  declare FkMissionId: ForeignKey<Mission["id"]>;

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