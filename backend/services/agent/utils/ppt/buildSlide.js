
const SLIDE_WIDTH = 13.333;
const SLIDE_HEIGHT = 7.5;

const cleanColor = (color, fallback = "FFFFFF") => {
    if (typeof color !== "string") return fallback;

    const cleaned = color.replace("#", "");

    return /^[0-9A-Fa-f]{6}$/.test(cleaned)
        ? cleaned.toUpperCase()
        : fallback;
};

const addBackground = (slide, theme) => {
    slide.background = {
        color: cleanColor(theme.backgroundColor)
    };
};

const addText = (slide, text, options = {}) => {
    if (!text || typeof text !== "string") return;

    slide.addText(text, {
        fontFace: options.fontFace || "Aptos",
        color: options.color || "FFFFFF",
        fontSize: options.fontSize || 18,
        margin: 0,
        breakLine: false,
        valign: "mid",
        ...options
    });
};

const addAccent = (slide, pptx, theme, x = 0.65, y = 1.35) => {
    slide.addShape(pptx.ShapeType.rect, {
        x,
        y,
        w: 0.75,
        h: 0.06,
        line: { color: theme.accentColor, transparency: 100 },
        fill: { color: theme.accentColor }
    });
};

const addSlideTitle = (slide, pptx, data, theme) => {
    addText(slide, data.title, {
        x: 0.65,
        y: 0.45,
        w: 12,
        h: 0.65,
        fontFace: theme.headingFontFace,
        fontSize: 29,
        bold: true,
        color: theme.textColor,
        valign: "mid"
    });

    addAccent(slide, pptx, theme);
};

const addFooter = (slide, theme, meta = {}) => {
    slide.addShape("line", {
        x: 0.65,
        y: 7.02,
        w: 12.03,
        h: 0,
        line: {
            color: theme.secondaryColor,
            transparency: 70,
            width: 0.75
        }
    });

    if (meta.deckTitle) {
        addText(slide, meta.deckTitle, {
            x: 0.65,
            y: 7.08,
            w: 9.5,
            h: 0.3,
            fontFace: theme.fontFace,
            fontSize: 10,
            color: theme.secondaryColor,
            valign: "mid"
        });
    }

    if (meta.slideNumber && meta.totalSlides) {
        addText(slide, `${meta.slideNumber} / ${meta.totalSlides}`, {
            x: 11.2,
            y: 7.08,
            w: 1.48,
            h: 0.3,
            fontFace: theme.fontFace,
            fontSize: 10,
            bold: true,
            color: theme.secondaryColor,
            align: "right",
            valign: "mid"
        });
    }
};

const addCard = (slide, pptx, theme, { x, y, w, h, fillColor, transparency = 90, borderTransparency = 55 }) => {
    slide.addShape(pptx.ShapeType.roundRect, {
        x,
        y,
        w,
        h,
        rectRadius: 0.08,
        line: {
            color: theme.secondaryColor,
            transparency: borderTransparency,
            width: 1
        },
        fill: {
            color: fillColor || theme.primaryColor,
            transparency
        }
    });
};

const addBullets = (
    slide,
    bullets,
    theme,
    { x, y, w, h, fontSize = 19 } = {}
) => {
    if (!Array.isArray(bullets)) return;

    const gap = Math.min(0.85, h / Math.max(bullets.length, 1));

    bullets.forEach((bullet, index) => {
        addText(slide, bullet, {
            x,
            y: y + index * gap,
            w,
            h: Math.max(0.45, gap - 0.1),
            fontSize,
            color: theme.textColor,
            valign: "mid",
            bullet: {
                indent: fontSize * 1.1
            },
            paraSpaceAfterPt: 8
        });
    });
};

// 1. TITLE SLIDE
const buildTitleSlide = (slide, pptx, data, theme) => {
    // Subtle decorative accent shapes
    slide.addShape(pptx.ShapeType.rect, {
        x: 0,
        y: 0,
        w: 0.18,
        h: SLIDE_HEIGHT,
        line: { color: theme.primaryColor, transparency: 100 },
        fill: { color: theme.primaryColor }
    });

    slide.addShape(pptx.ShapeType.ellipse, {
        x: 10.6,
        y: -1.2,
        w: 4.0,
        h: 4.0,
        line: { color: theme.primaryColor, transparency: 100 },
        fill: { color: theme.primaryColor, transparency: 88 }
    });

    slide.addShape(pptx.ShapeType.ellipse, {
        x: 11.4,
        y: 5.4,
        w: 3.0,
        h: 3.0,
        line: { color: theme.accentColor, transparency: 100 },
        fill: { color: theme.accentColor, transparency: 88 }
    });

    const centered = data.layout === "centered";

    if (centered) {
        addText(slide, data.title, {
            x: 1.1,
            y: 2.3,
            w: 11.1,
            h: 1.25,
            fontFace: theme.headingFontFace,
            fontSize: 38,
            bold: true,
            color: theme.textColor,
            align: "center",
            valign: "mid"
        });

        addAccent(slide, pptx, theme, 6.3, 3.75);

        addText(slide, data.subtitle || "", {
            x: 2,
            y: 4.1,
            w: 9.3,
            h: 0.8,
            fontSize: 20,
            color: theme.secondaryColor,
            align: "center"
        });

    } else {
        addText(slide, data.title, {
            x: 0.8,
            y: 2,
            w: 10.5,
            h: 1.5,
            fontFace: theme.headingFontFace,
            fontSize: 38,
            bold: true,
            color: theme.textColor
        });

        addAccent(slide, pptx, theme, 0.8, 3.7);

        addText(slide, data.subtitle || "", {
            x: 0.8,
            y: 4.05,
            w: 10,
            h: 0.7,
            fontSize: 20,
            color: theme.secondaryColor
        });
    }
};

// 2. CONTENT SLIDE
const buildContentSlide = (slide, pptx, data, theme) => {
    addSlideTitle(slide, pptx, data, theme);

    const split =
        data.layout === "split" ||
        data.layout === "two-column";

    if (split && data.body && data.bullets?.length) {
        addCard(slide, pptx, theme, { x: 0.65, y: 1.65, w: 5.75, h: 4.95, transparency: 92 });
        addCard(slide, pptx, theme, { x: 6.65, y: 1.65, w: 6.03, h: 4.95, transparency: 92 });

        addText(slide, data.body, {
            x: 0.9,
            y: 1.9,
            w: 5.25,
            h: 4.45,
            fontSize: 18,
            color: theme.textColor,
            valign: "top",
            breakLine: false
        });

        addBullets(slide, data.bullets, theme, {
            x: 6.9,
            y: 1.9,
            w: 5.55,
            h: 4.45,
            fontSize: 17
        });

    } else if (data.body && data.bullets?.length) {
        addCard(slide, pptx, theme, { x: 0.65, y: 1.6, w: 12.03, h: 1.25, transparency: 91 });

        addText(slide, data.body, {
            x: 0.9,
            y: 1.72,
            w: 11.5,
            h: 1.0,
            fontSize: 17,
            color: theme.textColor,
            valign: "mid"
        });

        addBullets(slide, data.bullets, theme, {
            x: 0.9,
            y: 3.1,
            w: 11.4,
            h: 3.55,
            fontSize: 18
        });

    } else if (data.body) {
        addCard(slide, pptx, theme, { x: 0.65, y: 1.65, w: 12.03, h: 4.95, transparency: 92 });

        addText(slide, data.body, {
            x: 0.95,
            y: 1.95,
            w: 11.4,
            h: 4.35,
            fontSize: 20,
            color: theme.textColor,
            valign: "top"
        });

    } else {
        addCard(slide, pptx, theme, { x: 0.65, y: 1.65, w: 12.03, h: 5.0, transparency: 93 });

        addBullets(slide, data.bullets, theme, {
            x: 1.0,
            y: 1.9,
            w: 11.3,
            h: 4.5,
            fontSize: 19
        });
    }
};

// 3. IMAGE SLIDE
const buildImageSlide = (slide, pptx, data, theme, assets) => {
    addSlideTitle(slide, pptx, data, theme);

    const imageAsset = assets?.[data.id]?.image;

    if (imageAsset) {
        const imageOptions = {
            x: 0.8,
            y: 1.75,
            w: 11.7,
            h: 4.7,
            sizing: { type: "contain", w: 11.7, h: 4.7 }
        };

        if (typeof imageAsset === "string") {
            if (imageAsset.startsWith("data:")) {
                slide.addImage({
                    ...imageOptions,
                    data: imageAsset
                });
            } else {
                slide.addImage({
                    ...imageOptions,
                    path: imageAsset
                });
            }
        } else {
            slide.addImage({
                ...imageOptions,
                ...imageAsset
            });
        }

    } else {
        // Temporary visual placeholder until the asset engine is connected.
        slide.addShape(pptx.ShapeType.rect, {
            x: 1.2,
            y: 1.8,
            w: 10.9,
            h: 4.55,
            line: {
                color: theme.secondaryColor,
                transparency: 40,
                width: 1
            },
            fill: {
                color: theme.secondaryColor,
                transparency: 90
            }
        });

        addText(slide, "IMAGE ASSET PENDING", {
            x: 2,
            y: 3,
            w: 9.3,
            h: 0.5,
            fontSize: 18,
            bold: true,
            color: theme.secondaryColor,
            align: "center"
        });

        addText(slide, data.imageAlt, {
            x: 2,
            y: 3.65,
            w: 9.3,
            h: 0.6,
            fontSize: 14,
            color: theme.textColor,
            align: "center"
        });
    }

    if (data.caption) {
        addText(slide, data.caption, {
            x: 1,
            y: 6.55,
            w: 11.3,
            h: 0.35,
            fontSize: 12,
            color: theme.secondaryColor,
            align: "center"
        });
    }
};

// 4. CHART SLIDE
const buildChartSlide = (slide, pptx, data, theme) => {
    addSlideTitle(slide, pptx, data, theme);

    const chart = data.chart;

    const chartTypes = {
        bar: pptx.ChartType.bar,
        line: pptx.ChartType.line,
        pie: pptx.ChartType.pie,
        doughnut: pptx.ChartType.doughnut
    };

    const chartType = chartTypes[chart.chartType];

    if (!chartType) {
        throw new Error(`Unsupported chart type: ${chart.chartType}`);
    }

    const chartData = chart.series.map(series => ({
        name: series.name,
        labels: chart.labels,
        values: series.values
    }));

    const colors = [
        theme.primaryColor,
        theme.accentColor,
        theme.secondaryColor,
        "F59E0B"
    ];

    slide.addChart(chartType, chartData, {
        x: 1,
        y: 1.7,
        w: 11.3,
        h: 4.9,

        showTitle: false,
        showLegend: chart.series.length > 1,
        showValue: true,

        chartColors: colors,

        catAxisLabelColor: theme.textColor,
        valAxisLabelColor: theme.textColor,

        catAxisLabelFontFace: theme.fontFace,
        valAxisLabelFontFace: theme.fontFace,

        catAxisLabelFontSize: 12,
        valAxisLabelFontSize: 11,

        showCatName: false,
        showPercent: chart.chartType === "pie" ||
                     chart.chartType === "doughnut",

        showLeaderLines: true,
        showBorder: false,

        legendColor: theme.textColor,
        legendFontFace: theme.fontFace,
        legendFontSize: 12,

        border: {
            pt: 0,
            color: theme.backgroundColor
        },

        ...(chart.chartType === "bar"
            ? { catAxisLabelRotate: 0 }
            : {})
    });
};

// 5. DIAGRAM SLIDE
const buildDiagramSlide = (slide, pptx, data, theme, assets) => {
    addSlideTitle(slide, pptx, data, theme);

    const diagramAsset = assets?.[data.id]?.diagram;

    if (diagramAsset) {
        const imageOptions = {
            x: 0.8,
            y: 1.7,
            w: 11.7,
            h: 4.9,
            sizing: { type: "contain", w: 11.7, h: 4.9 }
        };

        if (typeof diagramAsset === "string") {
            if (diagramAsset.startsWith("data:")) {
                slide.addImage({
                    ...imageOptions,
                    data: diagramAsset
                });
            } else {
                slide.addImage({
                    ...imageOptions,
                    path: diagramAsset
                });
            }
        } else {
            slide.addImage({
                ...imageOptions,
                ...diagramAsset
            });
        }

    } else {
        // Temporary placeholder until Mermaid rendering is connected.
        slide.addShape(pptx.ShapeType.rect, {
            x: 1,
            y: 1.8,
            w: 11.3,
            h: 4.6,
            line: {
                color: theme.secondaryColor,
                transparency: 35
            },
            fill: {
                color: theme.secondaryColor,
                transparency: 90
            }
        });

        addText(slide, "DIAGRAM DESCRIPTION", {
            x: 1.5,
            y: 2.25,
            w: 10.3,
            h: 0.5,
            fontSize: 16,
            bold: true,
            color: theme.accentColor,
            align: "center"
        });

        addText(slide, data.diagramDescription, {
            x: 1.7,
            y: 3,
            w: 9.9,
            h: 2.3,
            fontSize: 19,
            color: theme.textColor,
            align: "center",
            valign: "mid",
            breakLine: false
        });
    }
};

// 6. COMPARISON SLIDE
const buildComparisonSlide = (slide, pptx, data, theme) => {
    addSlideTitle(slide, pptx, data, theme);

    const items = data.items;
    const count = items.length;

    const gap = 0.25;
    const totalWidth = 11.8;
    const cardWidth = (totalWidth - gap * (count - 1)) / count;

    items.forEach((item, index) => {
        const x = 0.75 + index * (cardWidth + gap);

        slide.addShape(pptx.ShapeType.rect, {
            x,
            y: 1.85,
            w: cardWidth,
            h: 4.65,
            line: {
                color: theme.secondaryColor,
                transparency: 45,
                width: 1
            },
            fill: {
                color: theme.primaryColor,
                transparency: 88
            }
        });

        addText(slide, item.heading, {
            x: x + 0.2,
            y: 2.15,
            w: cardWidth - 0.4,
            h: 0.75,
            fontSize: 19,
            bold: true,
            color: theme.accentColor,
            align: "center"
        });

        addBullets(slide, item.points, theme, {
            x: x + 0.25,
            y: 3.15,
            w: cardWidth - 0.5,
            h: 2.9,
            fontSize: 14
        });
    });
};

// 7. SECTION SLIDE
const buildSectionSlide = (slide, pptx, data, theme) => {
    addText(slide, data.title, {
        x: 1,
        y: 2.45,
        w: 11.3,
        h: 1.2,
        fontFace: theme.headingFontFace,
        fontSize: 35,
        bold: true,
        color: theme.textColor,
        align: "center"
    });

    addAccent(slide, pptx, theme, 6.3, 3.85);

    addText(slide, data.subtitle || "", {
        x: 1.5,
        y: 4.2,
        w: 10.3,
        h: 0.8,
        fontSize: 19,
        color: theme.secondaryColor,
        align: "center"
    });
};

// 8. CONCLUSION SLIDE
const buildConclusionSlide = (slide, pptx, data, theme) => {
    addText(slide, data.title, {
        x: 0.8,
        y: 0.45,
        w: 11.7,
        h: 0.75,
        fontFace: theme.headingFontFace,
        fontSize: 30,
        bold: true,
        color: theme.textColor
    });

    addAccent(slide, pptx, theme);

    addBullets(slide, data.takeaways, theme, {
        x: 1,
        y: 1.85,
        w: 11,
        h: 3.8,
        fontSize: 20
    });

    if (data.closingText) {
        addText(slide, data.closingText, {
            x: 1,
            y: 5.85,
            w: 11,
            h: 0.75,
            fontSize: 17,
            bold: true,
            color: theme.accentColor,
            align: "center"
        });
    }
};

// MAIN SLIDE BUILDER
export const buildSlide = (
    pptx,
    slideData,
    theme,
    assets = {},
    meta = {}
) => {
    const slide = pptx.addSlide();

    addBackground(slide, theme);

    const builders = {
        title: buildTitleSlide,
        content: buildContentSlide,
        image: buildImageSlide,
        chart: buildChartSlide,
        diagram: buildDiagramSlide,
        comparison: buildComparisonSlide,
        section: buildSectionSlide,
        conclusion: buildConclusionSlide
    };

    const builder = builders[slideData.type];

    if (!builder) {
        throw new Error(
            `Unsupported slide type: ${slideData.type}`
        );
    }

    builder(slide, pptx, slideData, theme, assets);

    if (slideData.type !== "title" && slideData.type !== "section") {
        addFooter(slide, theme, meta);
    }

    if (slideData.speakerNotes) {
        slide.addNotes(slideData.speakerNotes);
    }

    return slide;
};
