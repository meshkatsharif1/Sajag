import {
  boolean,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const roleKeyEnum = pgEnum("role_key", [
  "super_admin",
  "moderator",
  "intel_reviewer",
  "read_only_auditor",
]);

/**
 * Staff / administrative identity table (separated from Better Auth session internals).
 * Public checking and reporting remain anonymous and do not require user rows.
 */
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  displayName: text("display_name").notNull(),
  mfaEnabled: boolean("mfa_enabled").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  offboardedAt: timestamp("offboarded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const roles = pgTable("roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  roleKey: roleKeyEnum("role_key").notNull().unique(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "restrict" }),
    assignedAt: timestamp("assigned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    primaryKey({ name: "pk_user_roles", columns: [t.userId, t.roleId] }),
    index("idx_user_roles_role").on(t.roleId),
  ],
);
