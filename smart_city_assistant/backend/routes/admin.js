import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

// ES Module replacement for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "..", "data_store.json");

// Helper: Read DB safely
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const defaultData = { complaints: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const content = fs.readFileSync(DB_PATH, "utf-8");
    return content ? JSON.parse(content) : { complaints: [] };
  } catch (err) {
    console.error("Error reading DB:", err);
    return { complaints: [] };
  }
}

// Helper: Write DB safely
function writeDB(obj) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(obj, null, 2));
  } catch (err) {
    console.error("Error writing DB:", err);
    throw err;
  }
}

// Admin: list all complaints
router.get("/reports", (req, res) => {
  try {
    const db = readDB();
    res.json(db.complaints || []);
  } catch (err) {
    console.error("GET /reports error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Admin: update complaint status
router.post("/update-status", (req, res) => {
  try {
    const { ticketId, status } = req.body;
    const db = readDB();
    const idx = db.complaints.findIndex(
      (c) => String(c.ticketId) === String(ticketId)
    );

    if (idx === -1) return res.status(404).json({ error: "Ticket not found" });

    db.complaints[idx].history = db.complaints[idx].history || [];
    db.complaints[idx].status = status;
    db.complaints[idx].history.push({ status, ts: new Date().toISOString() });

    writeDB(db);

    // 🔵 Added for real-time notification
    try {
      const io = req.app.get("io"); // get socket.io instance
      const users = req.app.get("users"); // connected users map
      const complaint = db.complaints[idx];
      const userId = complaint.userId; // assuming each complaint has userId

      if (userId && users[userId]) {
        io.to(users[userId]).emit("statusUpdate", {
          ticketId,
          status,
          message: `Your report #${ticketId} is now marked as ${status}.`,
        });
        console.log(`📢 Notification sent to user ${userId}: ${status}`);
      } else {
        console.log("⚠️ No connected socket for user:", userId);
      }
    } catch (socketErr) {
      console.error("Socket emit error:", socketErr);
    }

    res.json({
      message: "Updated successfully",
      complaint: db.complaints[idx],
    });
  } catch (err) {
    console.error("POST /update-status error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
