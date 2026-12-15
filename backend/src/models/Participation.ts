import {
  DataTypes,
  Model,
  Sequelize,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import type { User } from "./User.ts";
import type { Mission } from "./Mission.ts";

export class Participation extends Model<InferAttributes<Participation>,
  InferCreationAttributes<Participation>> {
  declare FkUserId: ForeignKey<User["id"]>;
  declare FkMissionId: ForeignKey<Mission["id"]>;
  declare createdAt: Date;
  declare status: "pending" | "approved" | "rejected" |"abbandoned";

  static createModel(database: Sequelize) {
    return Participation.init(
      {
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          primaryKey: true,
          references: {
            model: "Users",
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        },
        FkMissionId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          primaryKey: true,
          references: {
            model: "Missions",
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
        },
        status:{
          type: DataTypes.ENUM("pending", "approved", "rejected", "abbandoned"),
          allowNull: false,
          defaultValue: "pending",
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },

      {
        sequelize: database,
        modelName: "Participation",
        tableName: "Participations",
        timestamps: false,
      }
    );
  }
}

export default Participation;