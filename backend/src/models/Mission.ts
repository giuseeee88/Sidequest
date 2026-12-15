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

export class Mission extends Model<InferAttributes<Mission>, InferCreationAttributes<Mission>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare description: string;
  declare isVisible: CreationOptional<boolean>;
  declare FkUserId: CreationOptional<ForeignKey<User["id"]>>;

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
        isVisible: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "Users",
            key: "id",
          },
        },
      },
      {
        sequelize: database,
        modelName: "Mission",
      }
    );
  }
}

/*
{
  "name": "Esplora la foresta",
  "description": "Trova il tempio nascosto nella foresta e scatta una foto all'altare.",
  "FkUserId": 1
}
*/