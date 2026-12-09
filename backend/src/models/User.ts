import {
  type CreationOptional,
  DataTypes,
  Model,
  Sequelize,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import { createHash } from "crypto";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare email: string;
  declare password: string;
  declare isAdmin: CreationOptional<boolean>;

  static hashPassword(password: string): string {
    return createHash("sha256").update(password).digest("hex");
  }

  static createModel(database: Sequelize) {
    return User.init(
      {
        id:{
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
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
        isAdmin: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
      {
        sequelize: database,
        modelName: "User",
      }
    );
  }
}