import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import type { RegistrationFormField } from "../types/registration";
import { sequelize } from "../config/database";

export class RegistrationForm extends Model<
  InferAttributes<RegistrationForm>,
  InferCreationAttributes<RegistrationForm>
> {
  declare id: CreationOptional<string>;
  declare eventId: string;
  declare fields: CreationOptional<RegistrationFormField[]>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

RegistrationForm.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    eventId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: "event_id",
    },
    fields: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "registration_forms",
    timestamps: true,
    underscored: true,
  },
);
