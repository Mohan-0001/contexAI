
import { z } from "zod";

// ------------------------------------
// 1. Reusable schemas
// ------------------------------------

const colorSchema = z.string().regex(
    /^#?[0-9A-Fa-f]{6}$/,
    "Color must be a valid 6-digit HEX color"
);

const slideLayoutSchema = z.enum([
    "standard",
    "centered",
    "split",
    "two-column",
    "full-bleed",
    "visual-left",
    "visual-right"
]);

const slideTransitionSchema = z.enum([
    "fade",
    "push",
    "wipe",
    "split",
    "cover",
    "none"
]).optional();

const slideBaseSchema = z.object({
    id: z.string().min(1),
    title: z.string().min(1).max(150),
    layout: slideLayoutSchema,
    transition: slideTransitionSchema,
    speakerNotes: z.string().optional()
});

// ------------------------------------
// 2. Individual slide schemas
// ------------------------------------

// Opening slide
const titleSlideSchema = slideBaseSchema.extend({
    type: z.literal("title"),
    subtitle: z.string().optional()
});

// Text and bullet points
const contentSlideSchema = slideBaseSchema.extend({
    type: z.literal("content"),
    body: z.string().optional(),
    bullets: z.array(
        z.string().min(1)
    ).max(7).optional()
}).refine(
    data => Boolean(data.body?.trim()) ||
            Boolean(data.bullets?.length),
    {
        message: "Content slide must have a body or bullet points"
    }
);

// Image-focused slide
const imageSlideSchema = slideBaseSchema.extend({
    type: z.literal("image"),
    imagePrompt: z.string().min(5),
    imageAlt: z.string().min(1),
    caption: z.string().optional()
});

// Chart slide
const chartSlideSchema = slideBaseSchema.extend({
    type: z.literal("chart"),

    chart: z.object({
        chartType: z.enum([
            "bar",
            "line",
            "pie",
            "doughnut"
        ]),

        labels: z.array(
            z.string().min(1)
        ).min(2),

        series: z.array(
            z.object({
                name: z.string().min(1),
                values: z.array(z.number().finite()).min(2)
            })
        ).min(1)
    }).superRefine((chart, ctx) => {
        chart.series.forEach((series, index) => {
            if (series.values.length !== chart.labels.length) {
                ctx.addIssue({
                    code: "custom",
                    path: ["series", index, "values"],
                    message: "Values count must match labels count"
                });
            }
        });

        if (
            ["pie", "doughnut"].includes(chart.chartType) &&
            chart.series.length !== 1
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["series"],
                message: "Pie and doughnut charts require exactly one series"
            });
        }
    })
});

// Architecture and process diagrams
const diagramSlideSchema = slideBaseSchema.extend({
    type: z.literal("diagram"),
    diagramDescription: z.string().min(5),
    mermaidSource: z.string().optional()
});

// Side-by-side comparisons
const comparisonSlideSchema = slideBaseSchema.extend({
    type: z.literal("comparison"),

    items: z.array(
        z.object({
            heading: z.string().min(1),
            points: z.array(
                z.string().min(1)
            ).min(1).max(6)
        })
    ).min(2).max(4)
});

// Section divider
const sectionSlideSchema = slideBaseSchema.extend({
    type: z.literal("section"),
    subtitle: z.string().optional()
});

// Closing slide
const conclusionSlideSchema = slideBaseSchema.extend({
    type: z.literal("conclusion"),

    takeaways: z.array(
        z.string().min(1)
    ).min(2).max(6),

    closingText: z.string().optional()
});

// ------------------------------------
// 3. Discriminated slide union
// ------------------------------------

export const PptSlideSchema = z.discriminatedUnion("type", [
    titleSlideSchema,
    contentSlideSchema,
    imageSlideSchema,
    chartSlideSchema,
    diagramSlideSchema,
    comparisonSlideSchema,
    sectionSlideSchema,
    conclusionSlideSchema
]);

// ------------------------------------
// 4. Presentation theme
// ------------------------------------

const presentationThemeSchema = z.object({
    name: z.string().min(1),

    backgroundColor: colorSchema,
    primaryColor: colorSchema,
    secondaryColor: colorSchema,
    textColor: colorSchema,
    accentColor: colorSchema,

    fontFace: z.string().min(1)
});

// ------------------------------------
// 5. Complete presentation schema
// ------------------------------------

export const PptPresentationSchema = z.object({
    title: z.string().min(1).max(150),
    subtitle: z.string().optional(),

    theme: presentationThemeSchema,

    slides: z.array(
        PptSlideSchema
    ).min(3).max(30)
}).superRefine((presentation, ctx) => {

    const titleSlides = presentation.slides.filter(
        slide => slide.type === "title"
    );

    const conclusionSlides = presentation.slides.filter(
        slide => slide.type === "conclusion"
    );

    if (titleSlides.length !== 1) {
        ctx.addIssue({
            code: "custom",
            path: ["slides"],
            message: "Presentation must contain exactly one title slide"
        });
    }

    if (conclusionSlides.length !== 1) {
        ctx.addIssue({
            code: "custom",
            path: ["slides"],
            message: "Presentation must contain exactly one conclusion slide"
        });
    }

    if (
        presentation.slides[0]?.type !== "title"
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["slides", 0],
            message: "First slide must be a title slide"
        });
    }

    if (
        presentation.slides.at(-1)?.type !== "conclusion"
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["slides"],
            message: "Last slide must be a conclusion slide"
        });
    }

    const ids = presentation.slides.map(slide => slide.id);

    if (new Set(ids).size !== ids.length) {
        ctx.addIssue({
            code: "custom",
            path: ["slides"],
            message: "Slide IDs must be unique"
        });
    }
});
