import {
  DataTypes,
  Model,
  Sequelize,
  Op,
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
  declare status: CreationOptional<"pending" | "approved" | "rejected">;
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
        status: {
          type: DataTypes.ENUM("pending", "approved", "rejected"),
          allowNull: false,
          defaultValue: "pending",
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
        FkMissionId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          defaultValue: null,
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
     indexes: [
       {
         name: "unique_user_mission_appeal",
         unique: true,
         fields: ["FkUserId", "FkMissionId"],
         where: {
           FkMissionId: {
             [Op.ne]: null,
           },
         },
       },
       {
         name: "unique_user_ban_appeal",
         unique: true,
         fields: ["FkUserId"],
         where: {
           FkMissionId: {
             [Op.is]: null,
           },
         },
       },
     ],
   }
    );
  }
}