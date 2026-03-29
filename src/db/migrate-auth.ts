import { neon } from "@neondatabase/serverless";
import "dotenv/config";

const sql = neon(process.env.DATABASE_URL!);

async function migrate() {
  console.log("Running auth migration...");

  // Drop old profiles table and related FKs
  await sql`ALTER TABLE IF EXISTS user_node_state DROP CONSTRAINT IF EXISTS user_node_state_user_id_profiles_id_fk`;
  await sql`ALTER TABLE IF EXISTS suggestions DROP CONSTRAINT IF EXISTS suggestions_forslagsstiller_id_profiles_id_fk`;
  await sql`ALTER TABLE IF EXISTS suggestions DROP CONSTRAINT IF EXISTS suggestions_admin_id_profiles_id_fk`;
  await sql`ALTER TABLE IF EXISTS audit_log DROP CONSTRAINT IF EXISTS audit_log_bruker_id_profiles_id_fk`;
  await sql`DROP TABLE IF EXISTS profiles`;

  // Create NextAuth user table
  await sql`
    CREATE TABLE IF NOT EXISTS "user" (
      id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
      name text,
      email text UNIQUE,
      "emailVerified" timestamp,
      image text,
      password text,
      role user_role DEFAULT 'bruker' NOT NULL
    )
  `;

  // Create NextAuth account table
  await sql`
    CREATE TABLE IF NOT EXISTS account (
      "userId" uuid NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
      type text NOT NULL,
      provider text NOT NULL,
      "providerAccountId" text NOT NULL,
      refresh_token text,
      access_token text,
      expires_at integer,
      token_type text,
      scope text,
      id_token text,
      session_state text,
      PRIMARY KEY (provider, "providerAccountId")
    )
  `;

  // Create NextAuth session table
  await sql`
    CREATE TABLE IF NOT EXISTS session (
      "sessionToken" text PRIMARY KEY,
      "userId" uuid NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
      expires timestamp NOT NULL
    )
  `;

  // Create NextAuth verification token table
  await sql`
    CREATE TABLE IF NOT EXISTS "verificationToken" (
      identifier text NOT NULL,
      token text NOT NULL,
      expires timestamp NOT NULL,
      PRIMARY KEY (identifier, token)
    )
  `;

  // Update FKs on existing tables to point to "user" instead of "profiles"
  await sql`ALTER TABLE user_node_state ADD CONSTRAINT user_node_state_user_id_user_id_fk FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE`;
  await sql`ALTER TABLE suggestions ADD CONSTRAINT suggestions_forslagsstiller_id_user_id_fk FOREIGN KEY (forslagsstiller_id) REFERENCES "user"(id)`;
  await sql`ALTER TABLE suggestions ADD CONSTRAINT suggestions_admin_id_user_id_fk FOREIGN KEY (admin_id) REFERENCES "user"(id)`;
  await sql`ALTER TABLE audit_log ADD CONSTRAINT audit_log_bruker_id_user_id_fk FOREIGN KEY (bruker_id) REFERENCES "user"(id)`;

  console.log("Auth migration complete!");
}

migrate().catch(console.error);
