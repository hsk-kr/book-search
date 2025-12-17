import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import bookRoutes from "./routes/bookRoutes";
import bookmarkRoutes from "./routes/bookmarkRoutes";
import { HttpError } from "./utils/errors";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: "https://frontend:5173",
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/books", bookRoutes);
  app.use("/api/bookmarks", bookmarkRoutes);

  // Not found handler
  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api/")) {
      next(new HttpError(404, "Resource not found"));
    } else {
      next();
    }
  });

  // Global error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use(
    (err: HttpError, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status ?? 500;
      const message = err.message ?? "Internal server error";
      res.status(status).json({ message });
    }
  );

  return app;
};

export default createApp;
