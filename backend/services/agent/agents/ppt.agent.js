import { SystemMessage, HumanMessage } from "@langchain/core/messages";

import { getModel } from "../config/models.js";
import { pptPlannerPrompt } from "../prompts/ppt.prompt.js";
import { PptPresentationSchema } from "../schemas/ppt.schema.js";
import { buildPptAssets } from "../utils/ppt/buildAssets.js";
import { generatePresentation } from "../utils/ppt/generatePresentation.js";
import { uploadFileToCloudinary } from "../utils/cloudinaryService.js";

const MAX_ATTEMPTS = 3;

const extractResponseText = (content) => {
    if (typeof content === "string") {
        return content;
    }

    if (Array.isArray(content)) {
        return content
            .filter(item => item.type === "text")
            .map(item => item.text)
            .join("\n");
    }

    throw new Error("LLM returned an unsupported response format");
};


const parseJson = (rawContent) => {
    let cleaned = extractResponseText(rawContent).trim();

    cleaned = cleaned
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1) {
        throw new Error("LLM response does not contain a JSON object");
    }

    cleaned = cleaned.slice(firstBrace, lastBrace + 1);

    return JSON.parse(cleaned);
};



export const pptAgent = async (state) => {
    try {
        const model = getModel("chat");

        const userPrompt = state.prompt;

        if (!userPrompt || typeof userPrompt !== "string") {
            throw new Error("A valid presentation prompt is required");
        }

        const outputContract = `
Return a JSON object with this exact structure:

{
  "title": "Presentation title",
  "subtitle": "Optional subtitle",
  "theme": {
    "name": "Theme name",
    "backgroundColor": "#0B1220",
    "primaryColor": "#2563EB",
    "secondaryColor": "#64748B",
    "textColor": "#FFFFFF",
    "accentColor": "#22C55E",
    "fontFace": "Aptos"
  },
  "slides": [
    {
      "id": "slide-1",
      "type": "title",
      "title": "Title",
      "subtitle": "Optional subtitle",
      "layout": "centered"
    }
  ]
}

Every slide must have:
- id
- type
- title
- layout

Optional on every slide:
- transition: "fade" | "push" | "wipe" | "split" | "cover" | "none"
- speakerNotes: concise presenter talking points

Supported layouts:
standard, centered, split, two-column, full-bleed, visual-left, visual-right.

Slide-specific fields:

1. title:
   subtitle (optional)

2. content:
   body (optional), bullets (optional).
   At least one of body or bullets is required.

3. image:
   imagePrompt, imageAlt, caption (optional).

4. chart:
   chart: {
     chartType: "bar" | "line" | "pie" | "doughnut",
     labels: ["Label 1", "Label 2"],
     series: [
       {
         name: "Series name",
         values: [10, 20]
       }
     ]
   }

5. diagram:
   diagramDescription, mermaidSource (optional).

6. comparison:
   items: [
     {
       heading: "Heading",
       points: ["Point 1", "Point 2"]
     }
   ]

7. section:
   subtitle (optional)

8. conclusion:
   takeaways, closingText (optional)

speakerNotes is optional on every slide.

Important:
- First slide must be type "title".
- Last slide must be type "conclusion".
- Exactly one title and one conclusion slide.
- Use 5 to 15 slides (or up to 30 if the user asks for an extensive deck).
- Include varied slide types (content, comparison, chart, diagram, image, section) where they genuinely add value.
- Every slide ID must be unique.
- Chart values must match the number of labels.
- Pie and doughnut charts must have exactly one series.
- Return JSON only.
`;

        const systemPrompt = `${pptPlannerPrompt}\n\n${outputContract}`;

        let lastError;

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

            const correctionPrompt = attempt === 1
                ? userPrompt
                : `
Your previous presentation response was invalid.

Validation errors:
${lastError}

Please correct the previous response and generate a complete presentation again.

Original user request:
${userPrompt}

Return only valid JSON matching the required schema.
`;

            console.log(`PPT Planner: Attempt ${attempt}/${MAX_ATTEMPTS}`);

            const response = await model.invoke([
                new SystemMessage(systemPrompt),
                new HumanMessage(correctionPrompt)
            ]);

            try {
                const parsedJson = parseJson(response.content);

                const validation = PptPresentationSchema.safeParse(parsedJson);

                if (!validation.success) {
                    lastError = validation.error.issues
                        .map(issue => {
                            const path = issue.path.join(".");
                            return `${path}: ${issue.message}`;
                        })
                        .join("\n");

                    console.error("PPT schema validation failed:", lastError);

                    if (attempt === MAX_ATTEMPTS) {
                        throw new Error(
                            `PPT generation failed after ${MAX_ATTEMPTS} attempts:\n${lastError}`
                        );
                    }

                    continue;
                }

                console.log("PPT presentation planned and validated successfully!");

                const pptPlan = validation.data;
                const assets = await buildPptAssets(pptPlan);

                const rawBuffer = await generatePresentation(pptPlan, assets);
                const pptBuffer = Buffer.isBuffer(rawBuffer)
                    ? rawBuffer
                    : Buffer.from(rawBuffer);

                console.log("PPT buffer generated:", pptBuffer.length, "bytes");

                const uploadPpt = await uploadFileToCloudinary(
                    pptBuffer,
                    {
                        resource_type: "raw",
                        folder: "contexAI/generated-ppts",
                        filename: `presentation-${Date.now()}.pptx`,
                    }
                );

                console.log("Uploaded PPT:", uploadPpt);

                return {
                    ...state,
                    aiResponse: uploadPpt.url,
                    pptPlan
                };

            } catch (error) {
                lastError = error.message;

                console.error(
                    `PPT parsing/validation failed on attempt ${attempt}:`,
                    lastError
                );

                if (attempt === MAX_ATTEMPTS) {
                    throw error;
                }
            }
        }

        throw new Error("PPT planner could not generate a valid presentation");

    } catch (error) {
        console.error("PPT Agent Error:", error);

        throw error;
    }
};