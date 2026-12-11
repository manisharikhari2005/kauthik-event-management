import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";
import { sequelize } from "../config/database";

export class TicketCategory extends Model<
  InferAttributes<TicketCategory>,
  InferCreationAttributes<TicketCategory>
> {
  declare id: CreationOptional<string>;
  declare eventId: string;
  declare name: string;
  declare description: CreationOptional<string | null>;
  declare quantity: number;
  declare saleStartsAt: CreationOptional<Date | null>;
  declare saleEndsAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

TicketCategory.init(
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
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: null,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    saleStartsAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
      field: "sale_starts_at",
    },
    saleEndsAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
      field: "sale_ends_at",
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "ticket_categories",
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ["event_id", "name"],
        name: "ticket_categories_event_name_uq",
      },
      { fields: ["event_id"], name: "ticket_categories_event_id_idx" },
    ],
  },
);
