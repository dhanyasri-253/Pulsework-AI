
import WsUserMap from "../models/wsUserMap.js";

const workspaceHandler = (io) => {

    // Join workspace room
    const joinRoom = async (userId, workspaceId) => {

        const isValid = await WsUserMap.findOne({
            userId: userId,
            workspaceId: workspaceId
        });

        if (!isValid) {
            throw new Error("User is not mapped to this workspace");
        }

        await io.in(`user${userId}`)
            .socketsJoin(`workspace${workspaceId}`);

        return true;
    };

    // Leave workspace room
    const leaveRoom = async (userId, workspaceId) => {

        const isValid = await WsUserMap.findOne({
            userId: userId,
            workspaceId: workspaceId
        });

        if (!isValid) {
            throw new Error("User is not mapped to this workspace");
        }

        await io.in(`user${userId}`)
            .socketsLeave(`workspace${workspaceId}`);

        return true;
    };

    // Broadcast message to workspace
    const broadCastEvent = (userId, workspaceId, eventType, metaData) => {

        io.to(`workspace${workspaceId}`).emit(
            eventType,
            metaData
        );
    };

    return {
        joinRoom,
        leaveRoom,
        broadCastEvent
    };
};

export default workspaceHandler;
