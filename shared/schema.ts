import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for officers (Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  district: varchar("district"),
  specialization: varchar("specialization"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Farmers table
export const farmers = pgTable("farmers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: varchar("phone_number"),
  district: varchar("district"),
  cropType: varchar("crop_type"),
  farmSize: varchar("farm_size"),
  preferredLanguage: varchar("preferred_language").default("ml"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Query status enum
export const queryStatusEnum = pgEnum("query_status", ["pending", "in_progress", "resolved", "escalated"]);

// Priority enum
export const priorityEnum = pgEnum("priority", ["low", "normal", "high", "urgent"]);

// Queries table
export const queries = pgTable("queries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  farmerId: varchar("farmer_id").references(() => farmers.id),
  originalText: text("original_text").notNull(),
  translatedText: text("translated_text"),
  originalLanguage: varchar("original_language").notNull(),
  category: varchar("category"), // crop_disease, weather, fertilizer, etc.
  priority: priorityEnum("priority").default("normal"),
  status: queryStatusEnum("status").default("pending"),
  aiResponse: text("ai_response"),
  officerResponse: text("officer_response"),
  assignedOfficerId: varchar("assigned_officer_id").references(() => users.id),
  hasImages: boolean("has_images").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Query images table
export const queryImages = pgTable("query_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  queryId: varchar("query_id").references(() => queries.id, { onDelete: "cascade" }),
  imageUrl: varchar("image_url").notNull(),
  analysisResult: text("analysis_result"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Knowledge base table
export const knowledgeBase = pgTable("knowledge_base", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: varchar("category").notNull(),
  subcategory: varchar("subcategory"),
  questionEn: text("question_en").notNull(),
  questionMl: text("question_ml").notNull(),
  answerEn: text("answer_en").notNull(),
  answerMl: text("answer_ml").notNull(),
  keywords: text("keywords").array(),
  district: varchar("district"), // location-specific advice
  season: varchar("season"), // season-specific advice
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Response feedback table
export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  queryId: varchar("query_id").references(() => queries.id),
  rating: integer("rating"), // 1-5
  comments: text("comments"),
  helpful: boolean("helpful"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define relations
export const farmersRelations = relations(farmers, ({ many }) => ({
  queries: many(queries),
}));

export const queriesRelations = relations(queries, ({ one, many }) => ({
  farmer: one(farmers, {
    fields: [queries.farmerId],
    references: [farmers.id],
  }),
  assignedOfficer: one(users, {
    fields: [queries.assignedOfficerId],
    references: [users.id],
  }),
  images: many(queryImages),
  feedback: many(feedback),
}));

export const queryImagesRelations = relations(queryImages, ({ one }) => ({
  query: one(queries, {
    fields: [queryImages.queryId],
    references: [queries.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  assignedQueries: many(queries),
}));

export const feedbackRelations = relations(feedback, ({ one }) => ({
  query: one(queries, {
    fields: [feedback.queryId],
    references: [queries.id],
  }),
}));

// Zod schemas
export const insertFarmerSchema = createInsertSchema(farmers).omit({
  id: true,
  createdAt: true,
});

export const insertQuerySchema = createInsertSchema(queries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertKnowledgeBaseSchema = createInsertSchema(knowledgeBase).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Farmer = typeof farmers.$inferSelect;
export type InsertFarmer = z.infer<typeof insertFarmerSchema>;
export type Query = typeof queries.$inferSelect;
export type InsertQuery = z.infer<typeof insertQuerySchema>;
export type QueryImage = typeof queryImages.$inferSelect;
export type KnowledgeBase = typeof knowledgeBase.$inferSelect;
export type InsertKnowledgeBase = z.infer<typeof insertKnowledgeBaseSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

// Query with relations type
export type QueryWithRelations = Query & {
  farmer?: Farmer;
  assignedOfficer?: User;
  images?: QueryImage[];
  feedback?: Feedback[];
};
