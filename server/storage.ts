import {
  users,
  farmers,
  queries,
  queryImages,
  knowledgeBase,
  feedback,
  type User,
  type UpsertUser,
  type Farmer,
  type InsertFarmer,
  type Query,
  type InsertQuery,
  type QueryWithRelations,
  type QueryImage,
  type KnowledgeBase,
  type InsertKnowledgeBase,
  type Feedback,
  type InsertFeedback,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, sql, or } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Farmer operations
  createFarmer(farmer: InsertFarmer): Promise<Farmer>;
  getFarmer(id: string): Promise<Farmer | undefined>;
  getFarmerByPhone(phoneNumber: string): Promise<Farmer | undefined>;
  updateFarmer(id: string, farmer: Partial<InsertFarmer>): Promise<Farmer>;

  // Query operations
  createQuery(query: InsertQuery): Promise<Query>;
  getQuery(id: string): Promise<QueryWithRelations | undefined>;
  getQueriesByFarmer(farmerId: string): Promise<QueryWithRelations[]>;
  getQueriesByOfficer(officerId: string): Promise<QueryWithRelations[]>;
  getPendingQueries(limit?: number): Promise<QueryWithRelations[]>;
  getQueriesByStatus(status: string): Promise<QueryWithRelations[]>;
  updateQuery(id: string, updates: Partial<Query>): Promise<Query>;
  assignQueryToOfficer(queryId: string, officerId: string): Promise<Query>;
  
  // Query image operations
  addQueryImage(queryId: string, imageUrl: string, analysisResult?: string): Promise<QueryImage>;
  getQueryImages(queryId: string): Promise<QueryImage[]>;

  // Knowledge base operations
  createKnowledgeEntry(entry: InsertKnowledgeBase): Promise<KnowledgeBase>;
  searchKnowledgeBase(searchTerm: string, language: string): Promise<KnowledgeBase[]>;
  getKnowledgeByCategory(category: string): Promise<KnowledgeBase[]>;
  updateKnowledgeEntry(id: string, updates: Partial<KnowledgeBase>): Promise<KnowledgeBase>;

  // Feedback operations
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedbackByQuery(queryId: string): Promise<Feedback[]>;

  // Analytics
  getQueryStats(): Promise<{
    totalQueries: number;
    pendingQueries: number;
    resolvedToday: number;
    avgResponseTime: string;
  }>;
  getCommonIssues(): Promise<{ category: string; count: number; percentage: number }[]>;
  getDistrictWiseStats(): Promise<{ district: string; queryCount: number }[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Farmer operations
  async createFarmer(farmer: InsertFarmer): Promise<Farmer> {
    const [newFarmer] = await db.insert(farmers).values(farmer).returning();
    return newFarmer;
  }

  async getFarmer(id: string): Promise<Farmer | undefined> {
    const [farmer] = await db.select().from(farmers).where(eq(farmers.id, id));
    return farmer;
  }

  async getFarmerByPhone(phoneNumber: string): Promise<Farmer | undefined> {
    const [farmer] = await db.select().from(farmers).where(eq(farmers.phoneNumber, phoneNumber));
    return farmer;
  }

  async updateFarmer(id: string, farmerData: Partial<InsertFarmer>): Promise<Farmer> {
    const [farmer] = await db
      .update(farmers)
      .set(farmerData)
      .where(eq(farmers.id, id))
      .returning();
    return farmer;
  }

  // Query operations
  async createQuery(query: InsertQuery): Promise<Query> {
    const [newQuery] = await db.insert(queries).values(query).returning();
    return newQuery;
  }

  async getQuery(id: string): Promise<QueryWithRelations | undefined> {
    const [query] = await db
      .select()
      .from(queries)
      .leftJoin(farmers, eq(queries.farmerId, farmers.id))
      .leftJoin(users, eq(queries.assignedOfficerId, users.id))
      .where(eq(queries.id, id));

    if (!query) return undefined;

    const images = await this.getQueryImages(id);
    const feedbackList = await this.getFeedbackByQuery(id);

    return {
      ...query.queries,
      farmer: query.farmers || undefined,
      assignedOfficer: query.users || undefined,
      images,
      feedback: feedbackList,
    };
  }

  async getQueriesByFarmer(farmerId: string): Promise<QueryWithRelations[]> {
    const queryList = await db
      .select()
      .from(queries)
      .leftJoin(farmers, eq(queries.farmerId, farmers.id))
      .leftJoin(users, eq(queries.assignedOfficerId, users.id))
      .where(eq(queries.farmerId, farmerId))
      .orderBy(desc(queries.createdAt));

    return Promise.all(
      queryList.map(async (query) => {
        const images = await this.getQueryImages(query.queries.id);
        const feedbackList = await this.getFeedbackByQuery(query.queries.id);
        
        return {
          ...query.queries,
          farmer: query.farmers || undefined,
          assignedOfficer: query.users || undefined,
          images,
          feedback: feedbackList,
        };
      })
    );
  }

  async getQueriesByOfficer(officerId: string): Promise<QueryWithRelations[]> {
    const queryList = await db
      .select()
      .from(queries)
      .leftJoin(farmers, eq(queries.farmerId, farmers.id))
      .leftJoin(users, eq(queries.assignedOfficerId, users.id))
      .where(eq(queries.assignedOfficerId, officerId))
      .orderBy(desc(queries.createdAt));

    return Promise.all(
      queryList.map(async (query) => {
        const images = await this.getQueryImages(query.queries.id);
        const feedbackList = await this.getFeedbackByQuery(query.queries.id);
        
        return {
          ...query.queries,
          farmer: query.farmers || undefined,
          assignedOfficer: query.users || undefined,
          images,
          feedback: feedbackList,
        };
      })
    );
  }

  async getPendingQueries(limit = 50): Promise<QueryWithRelations[]> {
    const queryList = await db
      .select()
      .from(queries)
      .leftJoin(farmers, eq(queries.farmerId, farmers.id))
      .leftJoin(users, eq(queries.assignedOfficerId, users.id))
      .where(eq(queries.status, "pending"))
      .orderBy(desc(queries.createdAt))
      .limit(limit);

    return Promise.all(
      queryList.map(async (query) => {
        const images = await this.getQueryImages(query.queries.id);
        const feedbackList = await this.getFeedbackByQuery(query.queries.id);
        
        return {
          ...query.queries,
          farmer: query.farmers || undefined,
          assignedOfficer: query.users || undefined,
          images,
          feedback: feedbackList,
        };
      })
    );
  }

  async getQueriesByStatus(status: string): Promise<QueryWithRelations[]> {
    const queryList = await db
      .select()
      .from(queries)
      .leftJoin(farmers, eq(queries.farmerId, farmers.id))
      .leftJoin(users, eq(queries.assignedOfficerId, users.id))
      .where(eq(queries.status, status as any))
      .orderBy(desc(queries.createdAt));

    return Promise.all(
      queryList.map(async (query) => {
        const images = await this.getQueryImages(query.queries.id);
        const feedbackList = await this.getFeedbackByQuery(query.queries.id);
        
        return {
          ...query.queries,
          farmer: query.farmers || undefined,
          assignedOfficer: query.users || undefined,
          images,
          feedback: feedbackList,
        };
      })
    );
  }

  async updateQuery(id: string, updates: Partial<Query>): Promise<Query> {
    const [query] = await db
      .update(queries)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(queries.id, id))
      .returning();
    return query;
  }

  async assignQueryToOfficer(queryId: string, officerId: string): Promise<Query> {
    const [query] = await db
      .update(queries)
      .set({ 
        assignedOfficerId: officerId, 
        status: "in_progress",
        updatedAt: new Date() 
      })
      .where(eq(queries.id, queryId))
      .returning();
    return query;
  }

  // Query image operations
  async addQueryImage(queryId: string, imageUrl: string, analysisResult?: string): Promise<QueryImage> {
    const [image] = await db
      .insert(queryImages)
      .values({ queryId, imageUrl, analysisResult })
      .returning();
    
    // Update query to mark it has images
    await db
      .update(queries)
      .set({ hasImages: true })
      .where(eq(queries.id, queryId));
    
    return image;
  }

  async getQueryImages(queryId: string): Promise<QueryImage[]> {
    return await db
      .select()
      .from(queryImages)
      .where(eq(queryImages.queryId, queryId));
  }

  // Knowledge base operations
  async createKnowledgeEntry(entry: InsertKnowledgeBase): Promise<KnowledgeBase> {
    const [newEntry] = await db.insert(knowledgeBase).values(entry).returning();
    return newEntry;
  }

  async searchKnowledgeBase(searchTerm: string, language: string): Promise<KnowledgeBase[]> {
    const searchColumn = language === "ml" ? knowledgeBase.questionMl : knowledgeBase.questionEn;
    
    return await db
      .select()
      .from(knowledgeBase)
      .where(
        or(
          ilike(searchColumn, `%${searchTerm}%`),
          sql`${knowledgeBase.keywords} && ARRAY[${searchTerm}]`
        )
      )
      .limit(10);
  }

  async getKnowledgeByCategory(category: string): Promise<KnowledgeBase[]> {
    return await db
      .select()
      .from(knowledgeBase)
      .where(eq(knowledgeBase.category, category))
      .orderBy(knowledgeBase.updatedAt);
  }

  async updateKnowledgeEntry(id: string, updates: Partial<KnowledgeBase>): Promise<KnowledgeBase> {
    const [entry] = await db
      .update(knowledgeBase)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(knowledgeBase.id, id))
      .returning();
    return entry;
  }

  // Feedback operations
  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedback).values(feedbackData).returning();
    return newFeedback;
  }

  async getFeedbackByQuery(queryId: string): Promise<Feedback[]> {
    return await db
      .select()
      .from(feedback)
      .where(eq(feedback.queryId, queryId));
  }

  // Analytics
  async getQueryStats(): Promise<{
    totalQueries: number;
    pendingQueries: number;
    resolvedToday: number;
    avgResponseTime: string;
  }> {
    const [totalQueries] = await db
      .select({ count: sql<number>`count(*)` })
      .from(queries);

    const [pendingQueries] = await db
      .select({ count: sql<number>`count(*)` })
      .from(queries)
      .where(eq(queries.status, "pending"));

    const [resolvedToday] = await db
      .select({ count: sql<number>`count(*)` })
      .from(queries)
      .where(
        and(
          eq(queries.status, "resolved"),
          sql`DATE(${queries.updatedAt}) = CURRENT_DATE`
        )
      );

    // Calculate average response time in hours
    const [avgTime] = await db
      .select({
        avg: sql<number>`AVG(EXTRACT(EPOCH FROM (${queries.updatedAt} - ${queries.createdAt})) / 3600)`
      })
      .from(queries)
      .where(eq(queries.status, "resolved"));

    return {
      totalQueries: totalQueries.count,
      pendingQueries: pendingQueries.count,
      resolvedToday: resolvedToday.count,
      avgResponseTime: avgTime.avg ? `${avgTime.avg.toFixed(1)}h` : "N/A",
    };
  }

  async getCommonIssues(): Promise<{ category: string; count: number; percentage: number }[]> {
    const results = await db
      .select({
        category: queries.category,
        count: sql<number>`count(*)`
      })
      .from(queries)
      .where(sql`${queries.createdAt} >= NOW() - INTERVAL '7 days'`)
      .groupBy(queries.category)
      .orderBy(sql`count(*) DESC`)
      .limit(5);

    const total = results.reduce((sum, item) => sum + item.count, 0);

    return results.map(item => ({
      category: item.category || "Unknown",
      count: item.count,
      percentage: Math.round((item.count / total) * 100)
    }));
  }

  async getDistrictWiseStats(): Promise<{ district: string; queryCount: number }[]> {
    return await db
      .select({
        district: farmers.district,
        queryCount: sql<number>`count(*)`
      })
      .from(queries)
      .leftJoin(farmers, eq(queries.farmerId, farmers.id))
      .where(sql`${queries.createdAt} >= NOW() - INTERVAL '30 days'`)
      .groupBy(farmers.district)
      .orderBy(sql`count(*) DESC`)
      .limit(10);
  }
}

export const storage = new DatabaseStorage();
