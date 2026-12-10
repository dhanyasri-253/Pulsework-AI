import http from "http"
import {Server} from "socket.io";
import logger from "../config/logger.js";
const server=http.createServer()
const io = new Server(server);

io.on("connection",(socket)=>{ 
 logger.info("A user connected with id "+socket.id);

  socket.on("send_message",(data)=>{
    logger.info("Received message",(data));
    
    socket.broadcast.emit("receive_message",{
        message:data.data,
        response:"message received successfully"
    });
  });
  socket.on("join_room",(roomId)=>{
    if(roomId){
        socket.join(roomId);
        logger.info("Added to a room",socket.rooms);
    }
  })
  socket.on("disconnect",()=>{
    logger.info("A user disconnected");
  })

});
server.listen(3000,()=>{
    logger.info("socket.IO server is running on port 3000");
});