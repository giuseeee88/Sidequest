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
import type { Mission } from "./Mission.ts";

export class Appeal extends Model<InferAttributes<Appeal>, InferCreationAttributes<Appeal>> {
  declare id: CreationOptional<number>;
  declare description: string;
  declare isApproved: CreationOptional<boolean>;
  declare FkUserId: ForeignKey<User["id"]>;
  declare FkMissionId: CreationOptional<ForeignKey<Mission["id"]> | null>;

  static createModel(database: Sequelize) {
    return Appeal.init(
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
        isApproved: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          unique: "unique_user_mission_appeal",
          references: {
            model: "Users",
            key: "id",
          },
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        FkMissionId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: null,
          unique: "unique_user_mission_appeal",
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
        modelName: "Appeal",
      }
    );
  }
}