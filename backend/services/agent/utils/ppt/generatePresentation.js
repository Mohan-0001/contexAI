import pptxgen from "pptxgenjs";
import { buildTheme } from "./buildTheme.js";
import { buildSlide } from "./buildSlide.js";
import { applySlideAnimations } from "./addAnimations.js";

export const generatePresentation = async (
    pptPlan,
    assets = {}
) => {
    const pptx = new pptxgen();

    pptx.layout = "LAYOUT_WIDE";

    const theme = buildTheme(pptPlan.theme);

    pptx.author = "contexAI";
    pptx.subject = pptPlan.subtitle || pptPlan.title;
    pptx.title = pptPlan.title;
    pptx.company = "contexAI";

    pptx.theme = {
        headFontFace: theme.headingFontFace,
        bodyFontFace: theme.fontFace,
        lang: "en-US"
    };

    const totalSlides = pptPlan.slides.length;

    pptPlan.slides.forEach((slideData, index) => {
        buildSlide(pptx, slideData, theme, assets, {
            deckTitle: pptPlan.title,
            slideNumber: index + 1,
            totalSlides
        });
    });

    const rawBuffer = await pptx.write({
        outputType: "nodebuffer"
    });

    const buffer = await applySlideAnimations(
        Buffer.isBuffer(rawBuffer) ? rawBuffer : Buffer.from(rawBuffer),
        pptPlan.slides
    );

    return buffer;
};