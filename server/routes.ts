import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  // Existing route
  app.get("/api/cryptos", async (_req, res) => {
    try {
      const { getCryptoData } = await import("./crypto-service");
      const data = await getCryptoData();
      res.json(data);
    } catch (error) {
      console.error("Error connecting to crypto service:", error);
      res.status(500).json({ message: "Failed to fetch crypto data" });
    }
  });

  app.get("/api/cryptos/:id/history", async (req, res) => {
    try {
      const { getHistoricalData } = await import("./crypto-service");
      const { AnalysisEngine } = await import("./analysis-engine");

      const id = req.params.id;
      const interval = req.query.interval as string || 'd1';

      const history = await getHistoricalData(id, interval);
      const indicators = AnalysisEngine.calculateIndicators(history);
      const signal = AnalysisEngine.runStrategy(history, 'default');

      res.json({ history, indicators, signal });
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ message: "Failed to fetch historical data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
