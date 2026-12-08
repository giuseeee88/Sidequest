import {
  DataTypes,
  Model,
  Sequelize,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import { createHash } from "crypto";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare email: string;
  declare password: string;

  static hashPassword(password: string): string {
    return createHash("sha256").update(password).digest("hex");
  }

  static createModel(database: Sequelize) {
    return User.init(
      {
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          primaryKey: true,
          validate: {
            isEmail: true,
          },
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false,
          set(value: string) {
            this.setDataValue("password", User.hashPassword(value));
          },
        },
      },
      {
        sequelize: database,
        modelName: "User",
      }
    );
  }
}