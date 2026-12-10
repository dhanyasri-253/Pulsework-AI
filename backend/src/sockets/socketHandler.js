import logger from "../config/logger.js";
const socketHandler = (io) => {

    io.on("connection", (socket) => {

        console.log("A user connected with id " + socket.id);

        // Add connected user to their personal room
        socket.join(`user${socket.data.userId}`);

        socket.on("send_message", (data) => {

            console.log("Received message", data);

            socket.broadcast.emit("receive_message", {
                message: data.data,
                response: "message received successfully"
            });

        });

        socket.on("disconnect", () => {
            console.log("A user disconnected");
        });

    });

};

export default socketHandler;
