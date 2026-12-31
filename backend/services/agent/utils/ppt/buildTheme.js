
import { PPT_THEMES } from "./themes.js";

const DEFAULT_THEME = "modernDark";

export const buildTheme = (generatedTheme = {}) => {
    const matchedTheme = Object.entries(PPT_THEMES).find(
        ([key, theme]) =>
            key.toLowerCase() === generatedTheme.name?.replace(/\s+/g, "").toLowerCase() ||
            theme.name.toLowerCase() === generatedTheme.name?.toLowerCase()
    );

    const baseTheme = matchedTheme
        ? matchedTheme[1]
        : PPT_THEMES[DEFAULT_THEME];

    const colorFields = [
        "backgroundColor",
        "primaryColor",
        "secondaryColor",
        "textColor",
        "accentColor"
    ];

    const resolvedTheme = { ...baseTheme };

    for (const field of colorFields) {
        const color = generatedTheme[field];

        if (
            typeof color === "string" &&
            /^#?[0-9A-Fa-f]{6}$/.test(color)
        ) {
            resolvedTheme[field] = color.replace("#", "").toUpperCase();
        }
    }

    if (typeof generatedTheme.fontFace === "string") {
        resolvedTheme.fontFace = generatedTheme.fontFace;
    }

    return resolvedTheme;
};
