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
import type { Mission } from "./Mission.ts";

export class Participation extends Model<
  InferAttributes<Participation>,
  InferCreationAttributes<Participation>> {
  declare FkUserId: ForeignKey<User["id"]>;
  declare FkMissionId: ForeignKey<Mission["id"]>;
  declare createdAt: CreationOptional<Date>;
  declare status: CreationOptional<"pending" | "approved" | "rejected" | "abbandoned" | "expired">;
  declare expiresAt: CreationOptional<Date | null>;

  isExpired(): boolean {
    return this.expiresAt !== null && Date.now() > this.expiresAt.getTime();
  }

  static createModel(database: Sequelize) {
    return Participation.init(
      {
        FkUserId: {
          type: DataTypes.INTEGER,
          allowNull: false, // essendo primaryKey, in SQL non può essere null
          primaryKey: true,
          references: {
            model: "Users",
            key: "id",
          },
          onDelete: "CASCADE",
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
          onDelete: "CASCADE",
          onUpdate: "CASCADE",
        },
        status: {
          type: DataTypes.ENUM("pending", "approved", "rejected", "abbandoned", "expired"),
          allowNull: false,
          defaultValue: "pending",
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        expiresAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: null,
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