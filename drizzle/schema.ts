import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const manufacturers = mysqlTable("manufacturers", {
  id: int("id").autoincrement().primaryKey(),
  brandName: varchar("brandName", { length: 160 }).notNull(),
  legalName: varchar("legalName", { length: 220 }),
  country: varchar("country", { length: 80 }),
  website: varchar("website", { length: 500 }),
  contact: varchar("contact", { length: 320 }),
  verificationStatus: mysqlEnum("verificationStatus", ["pendiente", "en_revision", "verificado", "rechazado"]).default("pendiente").notNull(),
  notes: text("notes"),
  isDemo: int("isDemo").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const systemFamilies = mysqlTable("systemFamilies", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 180 }).notNull(),
  description: text("description").notNull(),
  loadMethod: text("loadMethod").notNull(),
  calculationAdapter: varchar("calculationAdapter", { length: 80 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const storageSystems = mysqlTable("storageSystems", {
  id: int("id").autoincrement().primaryKey(),
  manufacturerId: int("manufacturerId").notNull(),
  familyId: int("familyId").notNull(),
  commercialName: varchar("commercialName", { length: 180 }).notNull(),
  modelSeries: varchar("modelSeries", { length: 160 }),
  status: mysqlEnum("status", ["pendiente", "en_revision", "verificado", "descatalogado"]).default("pendiente").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const components = mysqlTable("components", {
  id: int("id").autoincrement().primaryKey(),
  manufacturerId: int("manufacturerId").notNull(),
  systemId: int("systemId"),
  componentType: mysqlEnum("componentType", ["larguero", "montante", "conector", "placa_base", "anclaje", "arriostramiento", "otro"]).notNull(),
  reference: varchar("reference", { length: 160 }).notNull(),
  revision: varchar("revision", { length: 80 }).notNull(),
  geometry: text("geometry").notNull(),
  material: varchar("material", { length: 160 }),
  mechanicalProperties: text("mechanicalProperties").notNull(),
  sourceReference: varchar("sourceReference", { length: 220 }),
  sourceRevision: varchar("sourceRevision", { length: 80 }),
  sourcePage: varchar("sourcePage", { length: 40 }),
  verificationStatus: mysqlEnum("verificationStatus", ["pendiente", "en_revision", "verificado", "rechazado"]).default("pendiente").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Manufacturer = typeof manufacturers.$inferSelect;
export type InsertManufacturer = typeof manufacturers.$inferInsert;
export type Component = typeof components.$inferSelect;
export type InsertComponent = typeof components.$inferInsert;
