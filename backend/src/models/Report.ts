import {
  DataTypes,
  Model,
  Sequelize,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";

export class Report extends Model<InferAttributes<Report>, InferCreationAttributes<Report>> {
  declare id: CreationOptional<number>;
  declare FkMissionId: CreationOptional<number | null>;
  declare fkUserIdReporter: CreationOptional<number | null>;
  declare fkUserIdReported: CreationOptional<number | null>;
  declare reason: string;

  static createModel(database: Sequelize) {
    return Report.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        FkMissionId: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        fkUserIdReporter: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        fkUserIdReported: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        reason: {
          type: DataTypes.STRING,
          allowNull: false,
        },
      },
      {
        tableName: "Reports",
        sequelize: database,
      }
    );
  }
}