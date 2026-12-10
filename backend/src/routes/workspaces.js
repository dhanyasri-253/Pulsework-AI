import { Router } from "express";
import Workspace from "../models/Workspace.js";
import WsUserMap from "../models/wsUserMap.js";
import User from "../models/User.js";
import logger from "../config/logger.js";
const router = Router();

// Create a workspace. Its creator becomes the workspace admin.
router.post("/add", async (req, res) => {
  try {
    const name = req.body?.content?.name?.trim();
    const userId = req.user.userId;
    if (!name) return res.status(400).json({ message: "Workspace name is required" });

    const workspace = await Workspace.create({ name, userId, role: "admin" });
    await WsUserMap.create({ userId, workspaceId: workspace._id, role: "admin" });
    return res.status(201).json({ message: "Workspace created successfully", workspace });
  } catch (error) {
    return res.status(500).json({ message: "Workspace creation failed", error: error.message });
  }
});

// List workspaces the signed-in user belongs to, including their role in each.
router.get("/", async (req, res) => {
  try {
    const mappings = await WsUserMap.find({ userId: req.user.userId });
    const ids = mappings.map((item) => item.workspaceId);
    const workspaces = await Workspace.find({ _id: { $in: ids } });
    const roleByWorkspace = new Map(mappings.map((item) => [String(item.workspaceId), item.role]));
    return res.json(workspaces.map((workspace) => ({
      ...workspace.toObject(),
      currentUserRole: roleByWorkspace.get(String(workspace._id)) || "member"
    })));
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch workspaces", error: error.message });
  }
});

// Add an already registered user. Only an admin of this workspace can do this.
router.post("/adduser/:workspaceId", async (req, res) => {
  try {
    const email = req.body?.content?.email?.trim().toLowerCase();
    const { workspaceId } = req.params;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const adminMembership = await WsUserMap.findOne({ userId: req.user.userId, workspaceId, role: "admin" });
    if (!adminMembership) return res.status(403).json({ message: "Only this workspace admin can add members" });

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return res.status(404).json({ message: "Workspace not found" });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No registered user found with this email" });

    const existing = await WsUserMap.findOne({ userId: user._id, workspaceId });
    if (existing) return res.status(409).json({ message: "User already exists in this workspace" });

    const membership = await WsUserMap.create({ userId: user._id, workspaceId, role: "member" });
    return res.status(201).json({ message: "User added to workspace successfully", membership });
  } catch (error) {
    return res.status(500).json({ message: "Failed to add user", error: error.message });
  }
});

// List members for a workspace admin.
router.get("/:workspaceId/members", async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const adminMembership = await WsUserMap.findOne({ userId: req.user.userId, workspaceId, role: "admin" });
    if (!adminMembership) return res.status(403).json({ message: "Only the workspace admin can view member management" });
    const members = await WsUserMap.find({ workspaceId }).populate("userId", "name email");
    return res.json(members.map((membership) => ({
      _id: membership._id,
      role: membership.role,
      user: membership.userId
    })));
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch workspace members", error: error.message });
  }
});

export default router;
