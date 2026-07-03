import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const appSettingsTable = pgTable("app_settings", {
  id: serial("id").primaryKey(),
  // Admin-level global toggle for prescription QR display. Effective QR on a
  // printout is this AND the per-doctor showQr flag.
  prescriptionQrEnabled: boolean("prescription_qr_enabled").notNull().default(true),
  // Master-admin broadcast notice shown on doctor dashboards.
  noticeText: text("notice_text"),
  noticeEnabled: boolean("notice_enabled").notNull().default(false),
  // Homepage hero background (admin-managed). Object path for the image plus
  // an overlay color + opacity (0-100) to control contrast over the image.
  heroImageUrl: text("hero_image_url"),
  heroOverlayColor: text("hero_overlay_color").notNull().default("#0f172a"),
  heroOverlayOpacity: integer("hero_overlay_opacity").notNull().default(40),
  // Admin-configurable site theme colors (hex). Null/empty = use the built-in
  // default. Applied at runtime by overriding CSS variables for the active
  // light/dark mode. Separate values per mode so each can be tuned.
  themeColorsEnabled: boolean("theme_colors_enabled").notNull().default(false),
  themePrimaryLight: text("theme_primary_light"),
  themePrimaryDark: text("theme_primary_dark"),
  themeBgLight: text("theme_bg_light"),
  themeBgDark: text("theme_bg_dark"),
  doctorCardLight: text("doctor_card_light"),
  doctorCardDark: text("doctor_card_dark"),
  // SMTP email config (admin-managed; falls back to env when null).
  smtpHost: text("smtp_host"),
  smtpPort: integer("smtp_port"),
  smtpUser: text("smtp_user"),
  smtpPassword: text("smtp_password"),
  smtpFromEmail: text("smtp_from_email"),
  smtpFromName: text("smtp_from_name"),
  smtpEnabled: boolean("smtp_enabled").notNull().default(false),
  // SMS provider config (admin-managed).
  smsProvider: text("sms_provider"),
  smsApiKey: text("sms_api_key"),
  smsSenderId: text("sms_sender_id"),
  smsEnabled: boolean("sms_enabled").notNull().default(false),
  shopEnabled: boolean("shop_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAppSettingsSchema = createInsertSchema(appSettingsTable).omit({ id: true, updatedAt: true });
export type InsertAppSettings = z.infer<typeof insertAppSettingsSchema>;
export type AppSettings = typeof appSettingsTable.$inferSelect;
