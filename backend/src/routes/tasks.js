
import { Router } from "express";
import Task from "../models/Task.js";
import WsUserMap from "../models/wsUserMap.js";
import logger from "../config/logger.js";

const router = Router();

// GET all tasks
router.get("/", async (req, res) => {
  try {
    const memberships = await WsUserMap.find({ userId: req.user.userId });
    const workspaceIds = memberships.map((item) => item.workspaceId);
    const tasks = await Task.find({
      $or: [
        { userId: req.user.userId },
        { workspaceId: { $in: workspaceIds }, taskvisibility: "public" }
      ]
    }).sort({ _id: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// GET one task
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// POST create task in a workspace
router.post("/wsTask", async (req, res) => {
  try {
    const { title, description = "", status = "todo", owner, workSpaceId, priority = "medium", dueDate = null, attachment = null } = req.body;
    if (!title?.trim() || !workSpaceId) {
      return res.status(400).json({ message: "Task title and workspace are required" });
    }
    const membership = await WsUserMap.findOne({ userId: req.user.userId, workspaceId: workSpaceId });
    if (!membership) return res.status(403).json({ message: "You are not a member of this workspace" });

    const result = await Task.create({
      title: title.trim(), description, status, owner: owner || "", priority, dueDate,
      attachment, userId: req.user.userId, workspaceId: workSpaceId, taskvisibility: "public"
    });
    return res.status(201).json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// PUT update task
router.put("/:id", async (req, res) => {
  try {
    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.userId
      },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json({
      message: "Updated successfully",
      task: updatedTask
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// DELETE task
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.json({
      message: "Deleted successfully"
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
