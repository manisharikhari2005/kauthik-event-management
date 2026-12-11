import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import type { LandingPageConfig } from "../types/registration";
import { sequelize } from "../config/database";

export class EventLandingPage extends Model<
  InferAttributes<EventLandingPage>,
  InferCreationAttributes<EventLandingPage>
> {
  declare id: CreationOptional<string>;
  declare eventId: string;
  declare config: LandingPageConfig;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

EventLandingPage.init(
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
    config: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "event_landing_pages",
    timestamps: true,
    underscored: true,
  },
);
