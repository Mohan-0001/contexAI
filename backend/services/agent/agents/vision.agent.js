import { generateImage } from "../config/imageGeneration.js";
import { uploadFileToCloudinary } from "../utils/cloudinaryService.js";

export const visionAgent = async (state) => {
    try {
        console.log("vision agent responding");
        const rawprompt = state.prompt;

        if (!rawprompt || typeof rawprompt !== "string") {
            throw new Error("Valid image prompt is required");
        }

        const prompt = rawprompt.trim();

        const generatedImage = await generateImage(prompt);

        console.log("image is generated")
        console.log(generatedImage);

        const uploadedImage = await uploadFileToCloudinary(
            generatedImage.buffer,
            {
                resource_type: "image",
                folder: "contexAI/generated-images",
                filename: `generated-image-${Date.now()}`,
            }
        );

        console.log("Uploaded image:", uploadedImage);

        return {
            ...state,
            aiResponse: "Image generated successfully.",
            images: [uploadedImage.url],
        };
    } catch (error) {
        console.error("VISION AGENT ERROR:", error);
        throw error;
    }
};

