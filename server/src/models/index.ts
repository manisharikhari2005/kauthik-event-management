
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "sequelize";

import { sequelize } from "../config/database";
import { Event } from "./event.model";
import { TicketCategory } from "./ticket-category.model";
import { Registration } from "./registration.model";
import { RegistrationForm } from "./registration-form.model";
import { EventLandingPage } from "./event-landing-page.model";

export class Organization extends Model<
  InferAttributes<Organization>,
  InferCreationAttributes<Organization>
> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare email: string;
  declare passwordHash: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Organization.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "password_hash",
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "organizations",
    timestamps: true,
  },
);

Organization.hasMany(Event, {
  as: "events",
  foreignKey: "organizationId",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Event.belongsTo(Organization, {
  as: "organization",
  foreignKey: "organizationId",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Event.hasMany(TicketCategory, {
  as: "ticketCategories",
  foreignKey: "eventId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
TicketCategory.belongsTo(Event, {
  as: "event",
  foreignKey: "eventId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

Event.hasMany(Registration, {
  as: "registrations",
  foreignKey: "eventId",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});
Registration.belongsTo(Event, {
  as: "event",
  foreignKey: "eventId",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});
TicketCategory.hasMany(Registration, {
  as: "registrations",
  foreignKey: "ticketCategoryId",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});
Registration.belongsTo(TicketCategory, {
  as: "ticketCategory",
  foreignKey: "ticketCategoryId",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Event.hasOne(RegistrationForm, {
  as: "registrationForm",
  foreignKey: "eventId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
RegistrationForm.belongsTo(Event, {
  as: "event",
  foreignKey: "eventId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
Event.hasOne(EventLandingPage, {
  as: "landingPage",
  foreignKey: "eventId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
EventLandingPage.belongsTo(Event, {
  as: "event",
  foreignKey: "eventId",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

export const models = {
  Organization,
  Event,
  TicketCategory,
  Registration,
  RegistrationForm,
  EventLandingPage,
};

export { Event };
export { TicketCategory, Registration, RegistrationForm, EventLandingPage };
export { sequelize };
