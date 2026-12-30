import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/models.js"
import { PDF_SYSTEM_PROMPT } from "../prompts/pdf.prompt.js";
import { PdfDocumentSchema } from "../schemas/pdf.schema.js";
import { buildDocument } from "../utils/pdf/buildDocument.js";
import { uploadFileToCloudinary } from "../utils/cloudinaryService.js";
import { generatePdfBuffer } from "../utils/pdf/generatePdf.js";

export const pdfAgent = async (state) => {
    try {
        const userPrompt =
            state.prompt ?? state.messages?.at(-1)?.content;

        if (typeof userPrompt !== "string" || !userPrompt.trim()) {
            throw new Error("Valid PDF generation prompt is required");
        }

        const model = getModel("pdf");

        const response = await model.invoke([
            new SystemMessage(PDF_SYSTEM_PROMPT),
            new HumanMessage(userPrompt)
        ]);

        if (typeof response.content !== "string") {
            throw new Error("Groq returned an unexpected response format");
        }

        const rawDocument = JSON.parse(response.content);
        console.log("raw output")

        const document = PdfDocumentSchema.parse(rawDocument);
        console.log("structure output")

        const documentDefinition = buildDocument(document);
        console.log("pdf generated  not buffer")

        const pdfBuffer = await generatePdfBuffer(documentDefinition);
        console.log("pdf buffer generated")

        const uploadPdf = await uploadFileToCloudinary(
            pdfBuffer,
            {
                resource_type: "raw",
                folder: "contexAI/generated-pdfs",
                filename: `document-${Date.now()}.pdf`,
            }
        )

        console.log(uploadPdf);

        return {
            ...state,
            aiResponse: uploadPdf.url
        }
    } catch (error) {
        console.log(error)
    }
}