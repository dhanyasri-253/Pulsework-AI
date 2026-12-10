import cors from "cors";
import express from "express"
import tasksRouter from "./routes/tasks.js"
import usersRouter from "./routes/users.js";
import mongoose from "mongoose";
import authRouter from "./routes/auth.js";
import requireAuth from "./middlewares/auth.js";
import attachmentsRouter from "./routes/attachments.js";
import aiRouter from "./routes/ai.js";
import workspacesRouter from "./routes/workspaces.js";
import {Server} from "socket.io";
import http from "http";
import socketAuth from "./sockets/socketAuth.js";
import socketHandler from "./sockets/socketHandler.js";
import workspaceHandler from "./sockets/workspaceHandler.js";
import logger from "./config/logger.js";
import morgan from "morgan";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);


const app = express()
app.use(cors());
// Parse incoming JSON data
app.use(express.json())
const server = http.createServer(app);
const io = new Server(server);
io.use(socketAuth);
socketHandler(io);
const workspaceEvents = workspaceHandler(io);
app.set("workspaceHandler", workspaceEvents);
app.use(
    morgan("combined",{
        stream:{
            write:(message)=>{
                logger.http(message.trim());
            }
        }
    })
);
//app.set("workspaceHandler", workspaceEvents);

io.on("connection",(socket)=>{
  logger.info("A user connected with id "+socket.id);

  socket.on("send_message",(data)=>{
    logger.info("Received message",(data));
    
    socket.broadcast.emit("receive_message",{
        message:data.data,
        response:"message received successfully"
    });
  });
  socket.on("disconnect",()=>{
    logger.info("A user disconnected")
  })
});
// Custom middleware
app.use((req,res,next)=>{
    if(req.path.startsWith('/api')){
        logger.info("Interval API");
    }

    logger.info("Received:",req.method , req.path);
    next();
});

app.get("/api/health",(req,res)=>{
    res.json({
        application:"PulseWorks AI",
        status:"running"
    });
});

app.get("/",(req,res)=>{
    res.json({
        hell:"sece"
    });
});

// Register tasks router only once
app.use("/api/tasks", requireAuth,tasksRouter)
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/attachments", requireAuth, attachmentsRouter);
app.use("/api/ai", requireAuth, aiRouter);
app.use("/api/workspaces", requireAuth, workspacesRouter);


mongoose.connect(process.env.MONGO_URL).then(()=>{
    logger.info("mongodb connected");
    server.listen(3000,()=>{
        logger.info("API running at http://localhost:3000");
    });
}) .catch((error) => {
    console.error("Connection error:", error.message);

    for (const [address, server] of error.reason?.servers ?? []) {
        console.log("Server:", address);
        console.log("Error:", server.error?.message);
    }

    process.exit(1);
});