import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, "data.json");

// Initial data if file doesn't exist
const initialData = {
  events: [
    {
      id: "1",
      title: "Tech Innovation Summit 2026",
      description: "A gathering of leading minds in AI, Robotics, and Cloud Computing.",
      date: "2026-05-15",
      department: "CSE",
      type: "Workshop",
      location: "Auditorium A",
      capacity: 100,
    },
    {
      id: "2",
      title: "Sustainable Business Seminar",
      description: "Learn how to build eco-friendly and profitable startups.",
      date: "2026-06-10",
      department: "MBA",
      type: "Seminar",
      location: "Hall B",
      capacity: 50,
    }
  ],
  registrations: []
};

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

function getData() {
  const content = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(content);
}

function saveData(data: any) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/events", (req, res) => {
    const data = getData();
    res.json(data.events);
  });

  app.post("/api/events", (req, res) => {
    const data = getData();
    const newEvent = { ...req.body, id: Date.now().toString() };
    data.events.push(newEvent);
    saveData(data);
    res.status(201).json(newEvent);
  });

  app.put("/api/events/:id", (req, res) => {
    const data = getData();
    const index = data.events.findIndex((e: any) => e.id === req.params.id);
    if (index !== -1) {
      data.events[index] = { ...data.events[index], ...req.body };
      saveData(data);
      res.json(data.events[index]);
    } else {
      res.status(404).send("Event not found");
    }
  });

  app.delete("/api/events/:id", (req, res) => {
    const data = getData();
    data.events = data.events.filter((e: any) => e.id !== req.params.id);
    data.registrations = data.registrations.filter((r: any) => r.eventId !== req.params.id);
    saveData(data);
    res.status(204).send();
  });

  app.post("/api/registrations", (req, res) => {
    const data = getData();
    const { eventId, studentName, studentEmail } = req.body;
    
    // Check if already registered
    const exists = data.registrations.find((r: any) => r.eventId === eventId && r.studentEmail === studentEmail);
    if (exists) {
      return res.status(400).json({ error: "Already registered for this event" });
    }

    const newReg = { 
      id: Date.now().toString(), 
      eventId, 
      studentName, 
      studentEmail,
      timestamp: new Date().toISOString()
    };
    data.registrations.push(newReg);
    saveData(data);
    res.status(201).json(newReg);
  });

  app.get("/api/registrations/:email", (req, res) => {
    const data = getData();
    const studentRegs = data.registrations.filter((r: any) => r.studentEmail === req.params.email);
    const enriched = studentRegs.map((r: any) => ({
      ...r,
      event: data.events.find((e: any) => e.id === r.eventId)
    }));
    res.json(enriched);
  });

  app.get("/api/stats", (req, res) => {
    const data = getData();
    const stats = data.events.map((e: any) => ({
      title: e.title,
      count: data.registrations.filter((r: any) => r.eventId === e.id).length,
      capacity: e.capacity
    }));
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
