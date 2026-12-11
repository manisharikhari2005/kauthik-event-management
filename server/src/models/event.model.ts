import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";

import { sequelize } from "../config/database";
import {
  EVENT_MODES,
  EVENT_STATUSES,
  type EventMode,
  type EventStatus,
} from "../types/event";

export class Event extends Model<
  InferAttributes<Event>,
  InferCreationAttributes<Event>
> {
  declare id: CreationOptional<string>;
  declare organizationId: string;
  declare title: string;
  declare slug: string;
  declare description: CreationOptional<string | null>;
  declare category: CreationOptional<string | null>;
  declare startAt: Date;
  declare endAt: Date;
  declare timezone: CreationOptional<string>;
  declare venue: CreationOptional<string | null>;
  declare location: CreationOptional<string | null>;
  declare eventMode: CreationOptional<EventMode>;
  declare organizerName: CreationOptional<string | null>;
  declare contactEmail: CreationOptional<string | null>;
  declare bannerUrl: CreationOptional<string | null>;
  declare status: CreationOptional<EventStatus>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Event.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    organizationId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "organization_id",
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(220),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
    category: {
      type: DataTypes.STRING(120),
      allowNull: true,
      defaultValue: null,
    },
    startAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "start_at",
    },
    endAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "end_at",
    },
    timezone: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "UTC",
    },
    venue: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
    },
    eventMode: {
      type: DataTypes.ENUM(...EVENT_MODES),
      allowNull: false,
      defaultValue: "offline",
      field: "event_mode",
    },
    organizerName: {
      type: DataTypes.STRING(160),
      allowNull: true,
      defaultValue: null,
      field: "organizer_name",
    },
    contactEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: null,
      field: "contact_email",
    },
    bannerUrl: {
      type: DataTypes.STRING(2048),
      allowNull: true,
      defaultValue: null,
      field: "banner_url",
    },
    status: {
      type: DataTypes.ENUM(...EVENT_STATUSES),
      allowNull: false,
      defaultValue: "draft",
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "events",
    timestamps: true,
    underscored: true,
  },
);
