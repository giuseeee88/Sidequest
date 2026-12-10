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

export class UserMissions extends Model<
InferAttributes<UserMissions>,InferCreationAttributes<UserMissions>>{
  declare id: CreationOptional<number>;
  declare FkUserId: ForeignKey<User["id"]>;
  declare FkMissionId: ForeignKey<Mission["id"]>;

  static createModel(database: Sequelize) {
    return UserMissions.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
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
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Users",
            key: "id",
          },
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
      },
      {
        sequelize: database,
        modelName: "UserMission",
        indexes: [
          {
            unique: true,
            fields: ["FkUserId", "FkMissionId"],
          },
        ],
      }
    );
  }
}