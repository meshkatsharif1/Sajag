CREATE TYPE "public"."role_key" AS ENUM('super_admin', 'moderator', 'intel_reviewer', 'read_only_auditor');--> statement-breakpoint
CREATE TYPE "public"."artifact_status" AS ENUM('draft', 'shadow', 'active', 'retired');--> statement-breakpoint
CREATE TYPE "public"."consent_purpose" AS ENUM('moderation_review', 'anonymised_research');--> statement-breakpoint
CREATE TYPE "public"."decision_outcome" AS ENUM('changed', 'confirmed', 'unsure');--> statement-breakpoint
CREATE TYPE "public"."input_type" AS ENUM('message', 'url');--> statement-breakpoint
CREATE TYPE "public"."verdict_type" AS ENUM('likely_scam', 'suspicious', 'no_red_flags_found', 'cant_tell');--> statement-breakpoint
CREATE TYPE "public"."report_status" AS ENUM('user_reported', 'under_review', 'corroborated', 'verified', 'rejected', 'closed');--> statement-breakpoint
CREATE TYPE "public"."indicator_status" AS ENUM('user_reported', 'under_review', 'corroborated', 'verified', 'disputed', 'expired', 'removed');--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role_key" "role_key" NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roles_role_key_unique" UNIQUE("role_key")
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pk_user_roles" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"display_name" text NOT NULL,
	"mfa_enabled" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"offboarded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "model_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"version_tag" text NOT NULL,
	"license_type" text NOT NULL,
	"status" "artifact_status" DEFAULT 'draft' NOT NULL,
	"eval_summary" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "model_versions_version_tag_unique" UNIQUE("version_tag")
);
--> statement-breakpoint
CREATE TABLE "ruleset_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"version_tag" text NOT NULL,
	"status" "artifact_status" DEFAULT 'draft' NOT NULL,
	"eval_summary" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ruleset_versions_version_tag_unique" UNIQUE("version_tag")
);
--> statement-breakpoint
CREATE TABLE "consent_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_ref" text NOT NULL,
	"purpose" "consent_purpose" NOT NULL,
	"policy_version" text NOT NULL,
	"granted" boolean NOT NULL,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"withdrawn_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "analysis_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"input_type" "input_type" NOT NULL,
	"detected_lang" text NOT NULL,
	"verdict" "verdict_type" NOT NULL,
	"ruleset_version_id" uuid,
	"model_version_id" uuid,
	"latency_ms" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_analysis_latency_non_negative" CHECK ("analysis_records"."latency_ms" >= 0)
);
--> statement-breakpoint
CREATE TABLE "detection_signals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"analysis_id" uuid NOT NULL,
	"reason_code" text NOT NULL,
	"engine" text NOT NULL,
	"severity" text NOT NULL,
	"verification_status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_feedback" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"analysis_id" uuid NOT NULL,
	"decision_outcome" "decision_outcome" NOT NULL,
	"helpful" boolean NOT NULL,
	"category" text,
	"redacted_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_feedback_note_len" CHECK ("user_feedback"."redacted_note" IS NULL OR length("user_feedback"."redacted_note") <= 300)
);
--> statement-breakpoint
CREATE TABLE "scam_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" text NOT NULL,
	"channel" text NOT NULL,
	"redacted_content" text NOT NULL,
	"extracted_url" text,
	"already_affected" boolean DEFAULT false NOT NULL,
	"status" "report_status" DEFAULT 'user_reported' NOT NULL,
	"duplicate_of_id" uuid,
	"consent_id" uuid NOT NULL,
	"purge_after" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_report_content_len" CHECK (length("scam_reports"."redacted_content") >= 10 AND length("scam_reports"."redacted_content") <= 2000)
);
--> statement-breakpoint
CREATE TABLE "intel_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"source_type" text NOT NULL,
	"license_type" text NOT NULL,
	"commercial_allowed" boolean DEFAULT false NOT NULL,
	"reliability_tier" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "intel_sources_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "threat_indicators" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"indicator_type" text NOT NULL,
	"normalised_value" text NOT NULL,
	"status" "indicator_status" DEFAULT 'user_reported' NOT NULL,
	"source_id" uuid,
	"last_reviewed_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moderation_actions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"target_type" text NOT NULL,
	"target_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"from_state" text NOT NULL,
	"to_state" text NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "analytics_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_name" text NOT NULL,
	"properties" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"resource_type" text NOT NULL,
	"resource_id" text NOT NULL,
	"correlation_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analysis_records" ADD CONSTRAINT "analysis_records_ruleset_version_id_ruleset_versions_id_fk" FOREIGN KEY ("ruleset_version_id") REFERENCES "public"."ruleset_versions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analysis_records" ADD CONSTRAINT "analysis_records_model_version_id_model_versions_id_fk" FOREIGN KEY ("model_version_id") REFERENCES "public"."model_versions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detection_signals" ADD CONSTRAINT "detection_signals_analysis_id_analysis_records_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analysis_records"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_feedback" ADD CONSTRAINT "user_feedback_analysis_id_analysis_records_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analysis_records"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scam_reports" ADD CONSTRAINT "scam_reports_duplicate_of_id_scam_reports_id_fk" FOREIGN KEY ("duplicate_of_id") REFERENCES "public"."scam_reports"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scam_reports" ADD CONSTRAINT "scam_reports_consent_id_consent_records_id_fk" FOREIGN KEY ("consent_id") REFERENCES "public"."consent_records"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "threat_indicators" ADD CONSTRAINT "threat_indicators_source_id_intel_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."intel_sources"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moderation_actions" ADD CONSTRAINT "moderation_actions_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_user_roles_role" ON "user_roles" USING btree ("role_id");--> statement-breakpoint
CREATE INDEX "idx_consent_subject_purpose" ON "consent_records" USING btree ("subject_ref","purpose");--> statement-breakpoint
CREATE INDEX "idx_analysis_created_verdict" ON "analysis_records" USING btree ("created_at","verdict");--> statement-breakpoint
CREATE INDEX "idx_signals_analysis_id" ON "detection_signals" USING btree ("analysis_id");--> statement-breakpoint
CREATE INDEX "idx_feedback_analysis_id" ON "user_feedback" USING btree ("analysis_id");--> statement-breakpoint
CREATE INDEX "idx_reports_status_created" ON "scam_reports" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "idx_reports_duplicate_of" ON "scam_reports" USING btree ("duplicate_of_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_indicator_type_val" ON "threat_indicators" USING btree ("indicator_type","normalised_value");--> statement-breakpoint
CREATE INDEX "idx_verified_indicators" ON "threat_indicators" USING btree ("indicator_type","last_reviewed_at") WHERE status = 'verified';--> statement-breakpoint
CREATE INDEX "idx_indicators_expires_at" ON "threat_indicators" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "idx_moderation_target" ON "moderation_actions" USING btree ("target_type","target_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_moderation_actor" ON "moderation_actions" USING btree ("actor_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_analytics_event_created" ON "analytics_events" USING btree ("event_name","created_at");--> statement-breakpoint
CREATE INDEX "idx_audit_actor_created" ON "audit_logs" USING btree ("actor_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_audit_resource" ON "audit_logs" USING btree ("resource_type","resource_id");