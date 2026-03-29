import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  integer,
  jsonb,
  pgEnum,
  primaryKey,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

// --- Enums ---

export const nodeTypeEnum = pgEnum("node_type", [
  "kategori",
  "entitet",
  "kroppsdel",
  "rolle",
  "person",
  "institusjon",
  "prosedyre",
  "steg",
  "stadium",
  "ekstern_ressurs",
]);

export const visibilityEnum = pgEnum("visibility", [
  "offentlig",
  "privat",
]);

export const relationshipTypeEnum = pgEnum("relationship_type", [
  "har_underkategori",
  "inneholder",
  "har_steg",
  "påvirker",
  "behandler",
  "har_virkning",
  "har_bivirkning",
  "diagnostiseres_med",
  "relevant_i",
  "utføres_av",
  "utføres_ved",
  "fyller_rolle",
  "tilknyttet",
  "referanseperson",
  "ekstern_lenke",
  "relatert_til",
]);

export const suggestionTypeEnum = pgEnum("suggestion_type", [
  "opprett_node",
  "endre_node",
  "slett_node",
  "opprett_relasjon",
  "endre_relasjon",
  "slett_relasjon",
]);

export const suggestionStatusEnum = pgEnum("suggestion_status", [
  "foreslått",
  "godkjent",
  "avvist",
]);

export const userRoleEnum = pgEnum("user_role", [
  "bruker",
  "admin",
]);

export const auditEventEnum = pgEnum("audit_event", [
  "opprettet",
  "endret",
  "slettet",
  "forslag_godkjent",
  "forslag_avvist",
]);

// --- NextAuth tables ---

export const users = pgTable("user", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  password: text("password"),
  role: userRoleEnum("role").default("bruker").notNull(),
});

export const accounts = pgTable(
  "account",
  {
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (verificationToken) => [
    primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  ]
);

// --- Application tables ---

export const nodes = pgTable("nodes", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: nodeTypeEnum("type").notNull(),
  navn: text("navn").notNull(),
  info: text("info"),
  illustrasjon: text("illustrasjon"),
  synlighet: visibilityEnum("synlighet").default("offentlig").notNull(),
  extra: jsonb("extra"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const edges = pgTable("edges", {
  id: uuid("id").defaultRandom().primaryKey(),
  fromNodeId: uuid("from_node_id")
    .references(() => nodes.id, { onDelete: "cascade" })
    .notNull(),
  toNodeId: uuid("to_node_id")
    .references(() => nodes.id, { onDelete: "cascade" })
    .notNull(),
  relationshipType: relationshipTypeEnum("relationship_type").notNull(),
  label: text("label"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userNodeState = pgTable("user_node_state", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  nodeId: uuid("node_id")
    .references(() => nodes.id, { onDelete: "cascade" })
    .notNull(),
  jaNei: boolean("ja_nei").default(false).notNull(),
  kommentar: text("kommentar"),
});

export const suggestions = pgTable("suggestions", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: suggestionTypeEnum("type").notNull(),
  målId: uuid("mål_id"),
  dataFør: jsonb("data_før"),
  dataEtter: jsonb("data_etter").notNull(),
  status: suggestionStatusEnum("status").default("foreslått").notNull(),
  forslagsstillerId: uuid("forslagsstiller_id")
    .references(() => users.id)
    .notNull(),
  adminId: uuid("admin_id").references(() => users.id),
  begrunnelse: text("begrunnelse").notNull(),
  adminKommentar: text("admin_kommentar"),
  opprettet: timestamp("opprettet").defaultNow().notNull(),
  behandlet: timestamp("behandlet"),
});

export const auditLog = pgTable("audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  nodeId: uuid("node_id"),
  brukerId: uuid("bruker_id")
    .references(() => users.id)
    .notNull(),
  hendelse: auditEventEnum("hendelse").notNull(),
  dataFør: jsonb("data_før"),
  dataEtter: jsonb("data_etter"),
  tidspunkt: timestamp("tidspunkt").defaultNow().notNull(),
});
