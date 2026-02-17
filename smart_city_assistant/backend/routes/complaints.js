import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const router = express.Router();

// ES Module replacement for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, "..", "data_store.json");

// Multer setup for file uploads
const upload = multer({ dest: "uploads/" });

// Helpers to read/write JSON DB
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify({ complaints: [] }, null, 2));
    }
    const content = fs.readFileSync(DB_PATH, "utf-8");
    return content ? JSON.parse(content) : { complaints: [] };
  } catch (err) {
    console.error("Error reading DB:", err);
    return { complaints: [] };
  }
}

function writeDB(obj) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(obj, null, 2));
  } catch (err) {
    console.error("Error writing DB:", err);
    throw err;
  }
}

// ✅ POST /api/complaints → create a new complaint
router.post("/", upload.single("photo"), (req, res) => {
  try {
    const { category, title, description, location, severity, userEmail } = req.body;
    const photo = req.file ? req.file.filename : null;

    if (!category || !title) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const db = readDB();

    const newComplaint = {
      ticketId: Date.now().toString(), // unique ID
      title,
      category,
      description: description || "",
      location: location || "",
      severity: severity || "Low",
      userEmail: userEmail || "anonymous", // ✅ track who submitted
      photo,
      status: "Pending",
      createdAt: new Date().toISOString(),
      history: [{ status: "Pending", ts: new Date().toISOString() }]
    };

    db.complaints.push(newComplaint);
    writeDB(db);

    console.log("Complaint created:", newComplaint);
    res.status(201).json({ success: true, complaint: newComplaint });
  } catch (err) {
    console.error("Error creating complaint:", err);
    res.status(500).json({ message: "Failed to create complaint" });
  }
});

// ✅ GET /api/complaints → list all complaints
router.get("/", (req, res) => {
  try {
    const db = readDB();
    res.json(db.complaints || []);
  } catch (err) {
    console.error("Error fetching complaints:", err);
    res.status(500).json({ message: "Failed to fetch complaints" });
  }
});

// ✅ GET /api/complaints/user/:email → fetch all complaints submitted by a user
router.get("/user/:email", (req, res) => {
  try {
    const db = readDB();
    const { email } = req.params;
    const userComplaints = db.complaints.filter(
      (c) => c.userEmail && c.userEmail.toLowerCase() === email.toLowerCase()
    );
    res.json(userComplaints);
  } catch (err) {
    console.error("Error fetching user complaints:", err);
    res.status(500).json({ message: "Failed to fetch user complaints" });
  }
});

// ✅ PATCH /api/complaints/:ticketId → update complaint status
router.patch("/:ticketId", (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status } = req.body;

    const db = readDB();
    const complaint = db.complaints.find((c) => c.ticketId === ticketId);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.status = status || complaint.status;
    complaint.history = complaint.history || [];
    complaint.history.push({ status: complaint.status, ts: new Date().toISOString() });

    writeDB(db);

    res.json({ success: true, complaint });
  } catch (err) {
    console.error("Error updating complaint:", err);
    res.status(500).json({ message: "Failed to update complaint" });
  }
});

export default router;
