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
  declare nickname: string;
  declare password: string;
  declare isAdmin: CreationOptional<boolean>;
  declare dataSuspended: CreationOptional<string | null>;
  declare isBanned: CreationOptional<boolean>;
  declare lastAccess: CreationOptional<Date | null>;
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
        nickname: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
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
        lastAccess: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: null,
        },
        dataSuspended: {
          type: DataTypes.DATEONLY,
          allowNull: true,
          defaultValue: null,
        },
        isBanned: {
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

/*
{
  "email": "ciao1@sidequest.it",
  "nickname": "ciao1",
  "password": "ciao1",
  "isAdmin": false,
  "lastAccess": null,
  "dataSuspended": null,
  "isBanned": false
}
*/