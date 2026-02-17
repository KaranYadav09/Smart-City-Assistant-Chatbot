import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import complaintsRouter from "./routes/complaints.js";
import adminRouter from "./routes/admin.js";

const app = express();
const server = http.createServer(app); // use http server for socket.io

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // your React app
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

app.use("/api/complaints", complaintsRouter);
app.use("/api/admin", adminRouter);

// 🔔 Socket.io setup
io.on("connection", (socket) => {
  console.log("New user connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// export io if needed in routes
export { io };

server.listen(5000, () => console.log("Server running with socket.io on port 5000"));
