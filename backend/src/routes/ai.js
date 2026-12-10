import { Router } from "express";
import { analyzeContent } from "../ai/gemini-test.js";
import Task from "../models/Task.js";
const router =  new Router();

router.post("/analyze", async (req, res) => {
   
        const content = req.body.content;

        if (!content || content.trim() === "") {
            return res.status(400).json({ message: "content is required" });
        }
        const result = await analyzeContent(content);
        res.json({message: "analysis complete",result });
    })

   
router.post("/analyze/:id", async (req, res) => {

    const userId = req.user.userId;
    const taskId = req.params.id;

    // Get user input from frontend
    const userInput = req.body.userInput;

    if (!userInput || userInput.trim() === "") {
        return res.status(400).json({
            message: "Please enter your request"
        });
    }

    // Find task using ID and user ID
    const task = await Task.findOne({
        _id: taskId,
        userId: userId
    });

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    const description = task.description;

    // Default prompt
    const prompt = `
        You are an AI task management assistant.

        Analyze the task description and answer the user's request.

        Task Description: ${description}

        User Request: ${userInput}

        Provide a clear and useful response.
    `;

    const result = await analyzeContent(prompt);

    res.json({
        message: "analysis complete",
        description: description,
        userInput: userInput,
        result: result
    });
});

export default router;