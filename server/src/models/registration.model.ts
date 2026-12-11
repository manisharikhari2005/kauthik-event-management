import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import type { RegistrationAnswer } from "../types/registration";
import { sequelize } from "../config/database";

export class Registration extends Model<
  InferAttributes<Registration>,
  InferCreationAttributes<Registration>
> {
  declare id: CreationOptional<string>;
  declare eventId: string;
  declare ticketCategoryId: string;
  declare attendeeName: string;
  declare attendeeEmail: string;
  declare attendeePhone: CreationOptional<string | null>;
  declare answers: CreationOptional<RegistrationAnswer[]>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Registration.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    eventId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "event_id",
    },
    ticketCategoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "ticket_category_id",
    },
    attendeeName: {
      type: DataTypes.STRING(160),
      allowNull: false,
      field: "attendee_name",
    },
    attendeeEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "attendee_email",
    },
    attendeePhone: {
      type: DataTypes.STRING(40),
      allowNull: true,
      defaultValue: null,
      field: "attendee_phone",
    },
    answers: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "registrations",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["event_id", "attendee_email"],
        name: "registrations_event_email_uq",
      },
      {
        fields: ["event_id", "created_at"],
        name: "registrations_event_created_at_idx",
      },
      {
        fields: ["ticket_category_id"],
        name: "registrations_ticket_category_id_idx",
      },
    ],
  },
);
