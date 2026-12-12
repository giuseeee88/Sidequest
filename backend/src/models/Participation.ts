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

  static createModel(database: Sequelize) {
    return Participation.init(
      {
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false,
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
          allowNull: false,
          primaryKey: true,
          references: {
            model: "Missions",
            key: "id",
          },
          onDelete: "SET NULL",
          onUpdate: "CASCADE",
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