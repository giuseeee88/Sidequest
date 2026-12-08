import {
  DataTypes,
  Model,
  Sequelize,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";

export class Mission extends Model<InferAttributes<Mission>, InferCreationAttributes<Mission>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare description: string;

  static createModel(database: Sequelize) {
    return Mission.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
      },
      {
        sequelize: database,
        modelName: "Mission",
      }
    );
  }
}