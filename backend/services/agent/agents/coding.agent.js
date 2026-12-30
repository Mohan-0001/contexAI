import { getModel } from "../config/models.js"

const parseProjectFiles = (content) => {
    const text = typeof content === "string"
        ? content
        : Array.isArray(content)
            ? content.map((c) => (typeof c === "string" ? c : c?.text || "")).join("\n")
            : String(content || "");

    const files = [];
    const headerRegex = /<<<\s*FILE:\s*([^>\r\n]+?)\s*>>>[ \t]*\r?\n?/gi;
    const matches = [...text.matchAll(headerRegex)];

    for (let i = 0; i < matches.length; i++) {
        const name = matches[i][1].trim();
        const start = matches[i].index + matches[i][0].length;
        const end = i + 1 < matches.length ? matches[i + 1].index : text.length;

        let fileContent = text
            .slice(start, end)
            .replace(/<<<\s*END_FILE\s*>>>[\s\S]*$/i, "")
            .replace(/\r\n/g, "\n")
            .trim();

        // Strip accidental markdown fences wrapping the file body
        fileContent = fileContent
            .replace(/^```[\w-]*\n/, "")
            .replace(/\n```$/, "")
            .trim();

        if (name && fileContent) {
            files.push({ name, content: fileContent + "\n" });
        }
    }

    return files;
};

export const codingAgent = async (state) => {
    const intentLlm = await getModel("intent")
    const llm = await getModel("coding")
    const intentRes = await intentLlm.invoke(`
        You are an intent classifier.

        Return ONLY one of these values.

        CODE_GENERATION
        CODE_REVIEW
        CODE_EXPLANATION
        DEBUGGING
        OPTIMIZATION
        CONVERSION
        DOCUMENTATION

        User Request:
        ${state.prompt}
            `)

    const intent = intentRes.content
    console.log(intent)

    if (intent == "CODE_GENERATION") {
        const prompt = `
        You are CortexAI Coding Agent.

        Generate the requested project.

        Default stack:
        - HTML
        - CSS
        - JavaScript

        Use React / Next.js / Vue ONLY if explicitly requested.

        Rules:

        - Responsive
        - Modern UI
        - CSS Variables
        - Flexbox/Grid
        - Smooth Scroll
        - Hover Effects
        - Beautiful spacing
        - Single page unless user asks otherwise.
        - Include relevant, real images where needed using direct Unsplash URLs (https://images.unsplash.com/photo-<id>?auto=format&fit=crop&w=1200&q=80) with descriptive alt attributes and object-fit: cover styling (avoid broken relative paths or deprecated source.unsplash.com URLs).
        - Code formatting (IMPORTANT): Format ALL 3 files (index.html, style.css, script.js) cleanly and human-readably — NEVER minify or collapse code onto a single line. Use proper newlines, consistent 2-space indentation, spaces after colons and around braces/operators, blank lines between logical sections and CSS rule blocks, and one property/statement per line.

        Generate complete, working code for all 3 files:
        - index.html
        - style.css
        - script.js

        Output format (EXACT — no JSON, no markdown code fences, no extra explanation):

        <<<FILE:index.html>>>
        (full HTML code here)
        <<<END_FILE>>>

        <<<FILE:style.css>>>
        (full CSS code here)
        <<<END_FILE>>>

        <<<FILE:script.js>>>
        (full JavaScript code here)
        <<<END_FILE>>>

        Important:
        - Include the FULL implementation in each file (never use placeholders like "..." or skip sections).
        - Keep each file clean and reasonably concise (no bloated repetitive markup, huge inline comments, or unnecessary boilerplate) so all 3 files finish completely in one response.
        - Make sure index.html properly links style.css and script.js (no inline <style> or <script> blocks).
        - Never mention intent.

        User Request:
        ${state.prompt}
        `

        const res = await llm.invoke(prompt);
        const files = parseProjectFiles(res.content);
        console.log(
            "CODING AGENT: Parsed files:",
            files.map((f) => f.name),
            "finishReason:",
            res.response_metadata?.finishReason || res.response_metadata?.finish_reason || "unknown"
        );

        if (files.length === 0) {
            console.error("CODING AGENT: Failed to parse files from response. Length:", String(res.content).length);
            throw new Error("Could not parse generated project files from model response");
        }

        return {
            ...state,
            aiResponse: 'Code Generated Successfully',
            artifacts: [
                {
                    id: Date.now(),
                    type: "Project",
                    files,
                    title: state.prompt
                }
            ]
        }
    }

    const res = await llm.invoke(`
        The user's request is:

        ${intent}

        Return Markdown only.

        Never generate project files.

        Use headings like:

        # Overview

        ## Explanation

        ## Problems

        ## Improvements

        ## Best Practices

        ## Optimized Code (if needed)

        User Request:

        ${state.prompt}
    `)

    return {
        ...state,
        aiResponse: res.content,
        artifacts: [],
    }
}
