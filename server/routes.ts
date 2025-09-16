import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { translateText } from "./services/translation";
import { getAIResponse } from "./services/openai";
import { analyzeImageForDisease } from "./services/plantDisease";
import { insertQuerySchema, insertFarmerSchema, insertFeedbackSchema } from "@shared/schema";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Farmer routes
  app.post('/api/farmers', async (req, res) => {
    try {
      const farmerData = insertFarmerSchema.parse(req.body);
      
      // Check if farmer already exists by phone
      if (farmerData.phoneNumber) {
        const existingFarmer = await storage.getFarmerByPhone(farmerData.phoneNumber);
        if (existingFarmer) {
          return res.json(existingFarmer);
        }
      }
      
      const farmer = await storage.createFarmer(farmerData);
      res.json(farmer);
    } catch (error) {
      console.error("Error creating farmer:", error);
      res.status(400).json({ message: "Invalid farmer data" });
    }
  });

  app.get('/api/farmers/:id', async (req, res) => {
    try {
      const farmer = await storage.getFarmer(req.params.id);
      if (!farmer) {
        return res.status(404).json({ message: "Farmer not found" });
      }
      res.json(farmer);
    } catch (error) {
      console.error("Error fetching farmer:", error);
      res.status(500).json({ message: "Failed to fetch farmer" });
    }
  });

  // Query routes
  app.post('/api/queries', async (req, res) => {
    try {
      const queryData = insertQuerySchema.parse(req.body);
      
      // Detect language and translate if needed
      let translatedText = queryData.originalText;
      if (queryData.originalLanguage === "ml") {
        translatedText = await translateText(queryData.originalText, "ml", "en");
      }
      
      // Get AI response
      const aiResponse = await getAIResponse(translatedText, queryData.category);
      
      // Translate AI response back to original language if needed
      let finalAiResponse = aiResponse;
      if (queryData.originalLanguage === "ml") {
        finalAiResponse = await translateText(aiResponse, "en", "ml");
      }
      
      const query = await storage.createQuery({
        ...queryData,
        translatedText,
        aiResponse: finalAiResponse,
      });
      
      res.json(query);
    } catch (error) {
      console.error("Error creating query:", error);
      res.status(400).json({ message: "Invalid query data" });
    }
  });

  app.post('/api/queries/:id/images', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }
      
      const queryId = req.params.id;
      const imageUrl = `/uploads/${req.file.filename}`;
      
      // Analyze image for plant disease
      const analysisResult = await analyzeImageForDisease(req.file.path);
      
      const queryImage = await storage.addQueryImage(queryId, imageUrl, analysisResult);
      res.json(queryImage);
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ message: "Failed to process image" });
    }
  });

  app.get('/api/queries/farmer/:farmerId', async (req, res) => {
    try {
      const queries = await storage.getQueriesByFarmer(req.params.farmerId);
      res.json(queries);
    } catch (error) {
      console.error("Error fetching farmer queries:", error);
      res.status(500).json({ message: "Failed to fetch queries" });
    }
  });

  app.get('/api/queries/pending', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const queries = await storage.getPendingQueries(limit);
      res.json(queries);
    } catch (error) {
      console.error("Error fetching pending queries:", error);
      res.status(500).json({ message: "Failed to fetch pending queries" });
    }
  });

  app.get('/api/queries/:id', async (req, res) => {
    try {
      const query = await storage.getQuery(req.params.id);
      if (!query) {
        return res.status(404).json({ message: "Query not found" });
      }
      res.json(query);
    } catch (error) {
      console.error("Error fetching query:", error);
      res.status(500).json({ message: "Failed to fetch query" });
    }
  });

  // Officer routes (protected)
  app.post('/api/queries/:id/respond', isAuthenticated, async (req, res) => {
    try {
      const queryId = req.params.id;
      const { response } = req.body;
      const officerId = req.user.claims.sub;
      
      if (!response) {
        return res.status(400).json({ message: "Response text is required" });
      }
      
      // Get the original query to determine response language
      const originalQuery = await storage.getQuery(queryId);
      if (!originalQuery) {
        return res.status(404).json({ message: "Query not found" });
      }
      
      // Translate response if needed
      let finalResponse = response;
      if (originalQuery.originalLanguage === "ml") {
        finalResponse = await translateText(response, "en", "ml");
      }
      
      const updatedQuery = await storage.updateQuery(queryId, {
        officerResponse: finalResponse,
        assignedOfficerId: officerId,
        status: "resolved",
      });
      
      res.json(updatedQuery);
    } catch (error) {
      console.error("Error responding to query:", error);
      res.status(500).json({ message: "Failed to respond to query" });
    }
  });

  app.post('/api/queries/:id/assign', isAuthenticated, async (req, res) => {
    try {
      const queryId = req.params.id;
      const officerId = req.user.claims.sub;
      
      const query = await storage.assignQueryToOfficer(queryId, officerId);
      res.json(query);
    } catch (error) {
      console.error("Error assigning query:", error);
      res.status(500).json({ message: "Failed to assign query" });
    }
  });

  app.get('/api/officer/queries', isAuthenticated, async (req, res) => {
    try {
      const officerId = req.user.claims.sub;
      const queries = await storage.getQueriesByOfficer(officerId);
      res.json(queries);
    } catch (error) {
      console.error("Error fetching officer queries:", error);
      res.status(500).json({ message: "Failed to fetch officer queries" });
    }
  });

  app.get('/api/officer/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getQueryStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  app.get('/api/officer/analytics', isAuthenticated, async (req, res) => {
    try {
      const [commonIssues, districtStats] = await Promise.all([
        storage.getCommonIssues(),
        storage.getDistrictWiseStats(),
      ]);
      
      res.json({
        commonIssues,
        districtStats,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Knowledge base routes
  app.get('/api/knowledge/search', async (req, res) => {
    try {
      const { q, lang = "en" } = req.query;
      if (!q) {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      const results = await storage.searchKnowledgeBase(q as string, lang as string);
      res.json(results);
    } catch (error) {
      console.error("Error searching knowledge base:", error);
      res.status(500).json({ message: "Failed to search knowledge base" });
    }
  });

  app.get('/api/knowledge/category/:category', async (req, res) => {
    try {
      const results = await storage.getKnowledgeByCategory(req.params.category);
      res.json(results);
    } catch (error) {
      console.error("Error fetching knowledge by category:", error);
      res.status(500).json({ message: "Failed to fetch knowledge" });
    }
  });

  // Feedback routes
  app.post('/api/feedback', async (req, res) => {
    try {
      const feedbackData = insertFeedbackSchema.parse(req.body);
      const feedback = await storage.createFeedback(feedbackData);
      res.json(feedback);
    } catch (error) {
      console.error("Error creating feedback:", error);
      res.status(400).json({ message: "Invalid feedback data" });
    }
  });

  // Translation API
  app.post('/api/translate', async (req, res) => {
    try {
      const { text, from, to } = req.body;
      
      if (!text || !from || !to) {
        return res.status(400).json({ message: "Text, from, and to languages are required" });
      }
      
      const translatedText = await translateText(text, from, to);
      res.json({ translatedText });
    } catch (error) {
      console.error("Error translating text:", error);
      res.status(500).json({ message: "Failed to translate text" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', require('express').static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
