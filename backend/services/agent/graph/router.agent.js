import { getModel } from "../config/models.js"

export const router = async (state) => {

    if(state.agent && state.agent !== "auto"){
        return {
        ...state,
        agent: state.agent
    }
    }

    const llm = getModel("router");
    const prompt = `
    You are an agent router.

Available agents:

- chat
- search
- coding
- pdf
- ppt
- vision

Rules:

chat:
General conversation,
explanations,
learning,
questions.

search:
Real-time information,
latest news,
recent developments,
internet lookup.

coding:
Writing code,
debugging,
code review,
building web apps or components,
generating previews.

pdf:
Creating or generating PDF documents,
reports,
notes,
or downloadable text files.

ppt:
Creating or generating PowerPoint presentations,
slide decks,
or slideshows.

vision:
Generating or creating images,
illustrations,
artwork,
or visual assets.

Output Rules:
Return ONLY the exact agent name from the list above (one word, lowercase).
Do not include any explanation or extra text.

User Query : ${state.prompt}
    `

    const response = await llm.invoke(prompt);

    console.log(response);
    
    return {
        ...state,
        agent: response.content.trim().toLowerCase()
    }

}