
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
    id: {
        type: Number
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    owner: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["todo", "in process", "done"],
        default: "todo"
    },
    description: {
        type: String,
        required: false
    },
    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium"
    },
    dueDate: {
        type: Date,
        default: null
    },
    attachment: {
    fileName: String,
    fileUrl: String,
    publicId: String,
    fileType: String
    },
    
   taskvisibility: {
    type: String,
    enum: ["private", "public"],
    default: "private"
},

workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workspace",
    required: false
},
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
});

const Task = mongoose.model("Task", taskSchema, "tasks");

export default Task;
