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
type missionStatus = "pending" | "accepted" | "rejected";
class Participation extends Model<InferAttributes<Participation>, InferCreationAttributes<Participation>> {
  declare id: CreationOptional<number>;
  declare FkUserId: CreationOptional<ForeignKey<User["id"]>>;
  declare missionId: CreationOptional<ForeignKey<number>>;
  declare linkSource: CreationOptional<string>;
  declare status: CreationOptional<missionStatus>;
  declare checklist: CreationOptional<Record<string, boolean>>;
  static createModel(database: Sequelize) {
    return Participation.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        missionId: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        linkSource:{
          type: DataTypes.STRING,
          allowNull: true,
        },
        status: {
          type: DataTypes.ENUM("pending", "accepted", "rejected"),
          allowNull: false,
          defaultValue: "pending",  
        },
        checklist:{
          type: DataTypes.JSON,
          allowNull: false,
        }
      },
      {
        tableName: "Participations",
        sequelize: database,
      }
    );
  }
}

export default Participation;