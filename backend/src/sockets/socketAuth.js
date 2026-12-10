
import jwt from "jsonwebtoken";

const socketAuth = (socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
        return next(new Error("Not authenticated"));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        socket.user = decoded;
        socket.data.userId = decoded.userId;

        next();

    } catch (error) {
        next(new Error("Invalid token"));
    }
};

export default socketAuth;
