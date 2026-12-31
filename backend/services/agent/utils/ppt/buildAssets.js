import { generateImage } from "../../config/imageGeneration.js";

const DIAGRAM_RENDER_TIMEOUT_MS = 15000;

const toDataUri = (buffer, mimeType = "image/jpeg") =>
    `data:${mimeType};base64,${buffer.toString("base64")}`;

const renderMermaidToDataUri = async (mermaidSource) => {
    if (!mermaidSource || typeof mermaidSource !== "string" || !mermaidSource.trim()) {
        return null;
    }

    const encoded = Buffer.from(mermaidSource.trim(), "utf8").toString("base64url");
    const url = `https://mermaid.ink/img/${encoded}?type=png&bgColor=!0B1220`;

    const response = await fetch(url, {
        signal: AbortSignal.timeout(DIAGRAM_RENDER_TIMEOUT_MS)
    });

    if (!response.ok) {
        throw new Error(`Mermaid render failed with status ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "image/png";
    if (!contentType.startsWith("image/")) {
        throw new Error(`Unexpected Mermaid response content-type: ${contentType}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!buffer.length) {
        throw new Error("Rendered diagram image is empty");
    }

    return toDataUri(buffer, contentType);
};

export const buildPptAssets = async (pptPlan) => {
    const assets = {};
    const slides = Array.isArray(pptPlan?.slides) ? pptPlan.slides : [];

    const tasks = slides.map(async (slide) => {
        if (slide.type === "image" && slide.imagePrompt) {
            try {
                const generated = await generateImage(slide.imagePrompt);
                assets[slide.id] = {
                    image: toDataUri(generated.buffer, generated.mimeType)
                };
            } catch (error) {
                console.warn(
                    `PPT Asset Warning: Image generation failed for ${slide.id}:`,
                    error.message
                );
            }
            return;
        }

        if (slide.type === "diagram" && slide.mermaidSource) {
            try {
                const diagramDataUri = await renderMermaidToDataUri(slide.mermaidSource);
                if (diagramDataUri) {
                    assets[slide.id] = {
                        diagram: diagramDataUri
                    };
                }
            } catch (error) {
                console.warn(
                    `PPT Asset Warning: Diagram rendering failed for ${slide.id}:`,
                    error.message
                );
            }
        }
    });

    await Promise.allSettled(tasks);

    return assets;
};
