CREATE TABLE "report_status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_id" uuid NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"actor_id" text,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "indicator_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"indicator_id" uuid NOT NULL,
	"version_number" integer NOT NULL,
	"status" "indicator_status" NOT NULL,
	"actor_id" text,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "partner_credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "partner_orgs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_slug" text NOT NULL,
	"name" text NOT NULL,
	"environment" text DEFAULT 'sandbox' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"scopes" jsonb NOT NULL,
	"daily_quota" integer DEFAULT 500 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "partner_usage_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"partner_id" uuid NOT NULL,
	"endpoint" text NOT NULL,
	"environment" text DEFAULT 'sandbox' NOT NULL,
	"succeeded" integer DEFAULT 0 NOT NULL,
	"failed" integer DEFAULT 0 NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "account_deletion_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"status" text DEFAULT 'scheduled' NOT NULL,
	"reason" text,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "notification_delivery_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template" text NOT NULL,
	"reference_id" text NOT NULL,
	"mode" text NOT NULL,
	"provider_message_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_analysis_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" text NOT NULL,
	"analysis_id" uuid NOT NULL,
	"input_type" text NOT NULL,
	"verdict" text NOT NULL,
	"summary_bn" text NOT NULL,
	"summary_en" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_consent_settings" (
	"user_id" text PRIMARY KEY NOT NULL,
	"essential_storage" boolean DEFAULT true NOT NULL,
	"history_persistence" boolean DEFAULT false NOT NULL,
	"anonymised_research" boolean DEFAULT false NOT NULL,
	"policy_version" text DEFAULT '1.0.0' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_notification_prefs" (
	"user_id" text PRIMARY KEY NOT NULL,
	"email_report_updates" boolean DEFAULT true NOT NULL,
	"email_security_alerts" boolean DEFAULT true NOT NULL,
	"in_app_updates" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" text NOT NULL,
	"type" text NOT NULL,
	"title_bn" text NOT NULL,
	"title_en" text NOT NULL,
	"body_bn" text NOT NULL,
	"body_en" text NOT NULL,
	"reference_id" text,
	"read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"display_name" text NOT NULL,
	"preferred_locale" text DEFAULT 'bn' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_saved_resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" text NOT NULL,
	"resource_type" text NOT NULL,
	"resource_id" text NOT NULL,
	"title_bn" text NOT NULL,
	"title_en" text NOT NULL,
	"href" text NOT NULL,
	"saved_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scam_reports" ADD COLUMN "reporter_user_id" text;--> statement-breakpoint
ALTER TABLE "report_status_history" ADD CONSTRAINT "report_status_history_report_id_scam_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."scam_reports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "indicator_versions" ADD CONSTRAINT "indicator_versions_indicator_id_threat_indicators_id_fk" FOREIGN KEY ("indicator_id") REFERENCES "public"."threat_indicators"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_credentials" ADD CONSTRAINT "partner_credentials_partner_id_partner_orgs_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partner_orgs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partner_usage_logs" ADD CONSTRAINT "partner_usage_logs_partner_id_partner_orgs_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partner_orgs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_analysis_history" ADD CONSTRAINT "user_analysis_history_analysis_id_analysis_records_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analysis_records"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_report_status_history_report" ON "report_status_history" USING btree ("report_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_indicator_versions_indicator" ON "indicator_versions" USING btree ("indicator_id","version_number");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_partner_credentials_hash" ON "partner_credentials" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "idx_partner_credentials_org" ON "partner_credentials" USING btree ("partner_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_partner_orgs_slug" ON "partner_orgs" USING btree ("partner_slug");--> statement-breakpoint
CREATE INDEX "idx_partner_usage_org_time" ON "partner_usage_logs" USING btree ("partner_id","recorded_at");--> statement-breakpoint
CREATE INDEX "idx_deletion_requests_user" ON "account_deletion_requests" USING btree ("user_id","requested_at");--> statement-breakpoint
CREATE INDEX "idx_notification_delivery_ref" ON "notification_delivery_logs" USING btree ("reference_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_user_history_owner_created" ON "user_analysis_history" USING btree ("owner_user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_user_history_owner_analysis" ON "user_analysis_history" USING btree ("owner_user_id","analysis_id");--> statement-breakpoint
CREATE INDEX "idx_user_notifications_owner" ON "user_notifications" USING btree ("owner_user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_user_saved_resource" ON "user_saved_resources" USING btree ("owner_user_id","resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "idx_user_saved_owner" ON "user_saved_resources" USING btree ("owner_user_id","saved_at");--> statement-breakpoint
CREATE INDEX "idx_reports_reporter_user" ON "scam_reports" USING btree ("reporter_user_id","created_at");