import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  date,
  numeric,
} from "drizzle-orm/pg-core"

// ---- Better Auth tables (do not rename columns) ----
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// ---- App tables ----
export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  destination: text("destination"),
  startDate: date("startDate").notNull(),
  endDate: date("endDate").notNull(),
  color: text("color").notNull().default("sky"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const reservations = pgTable("reservations", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  tripId: integer("tripId").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull().default("other"),
  notes: text("notes"),
  url: text("url"),
  docUrl: text("docUrl"),
  startDate: date("startDate"),
  endDate: date("endDate"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  tripId: integer("tripId").notNull(),
  title: text("title").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  currency: text("currency").notNull().default("ILS"),
  reservationId: integer("reservationId"),
  externalUrl: text("externalUrl"),
  spentDate: date("spentDate"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const programItems = pgTable("program_items", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  tripId: integer("tripId").notNull(),
  title: text("title").notNull(),
  notes: text("notes"),
  day: date("day").notNull(),
  time: text("time"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})
