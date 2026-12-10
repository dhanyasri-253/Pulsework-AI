
import { Router } from "express";
import cloudinary from "../config/cloudinary.js";
import upload from "../middlewares/upload.js";
import logger from "../config/logger.js";
const router = Router();

// Upload attachment
router.post("/", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a file"
            });
        }

        const fileBase64 = req.file.buffer.toString("base64");

        const fileURI = `data:${req.file.mimetype};base64,${fileBase64}`;

        const result = await cloudinary.uploader.upload(fileURI, {
            resource_type: "auto",
            folder: "pulseworks-attachments"
        });

        res.status(201).json({
            message: "File uploaded successfully",
            attachment: {
                fileName: req.file.originalname,
                fileUrl: result.secure_url,
                publicId: result.public_id,
                fileType: req.file.mimetype
            }
        });

    } catch (error) {
       logger.info(error);

        res.status(500).json({
            message: "File upload failed"
        });
    }
});

export default router;
