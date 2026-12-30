const MODEL_ID = "@cf/black-forest-labs/flux-1-schnell";

export const generateImage = async(prompt) => {
    try {
        if(!prompt || typeof prompt !== "string" ){
            throw new Error("Valid image prompt is required");
        }

        if(prompt.length  > 2048 ){
            throw new Error("Prompt cannot exceed 2048 characters");
        }

        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;

        if (!accountId || !apiToken) {
            throw new Error("Cloudflare credentials are missing");
        }

        const endpoint =
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${MODEL_ID}`;

        const response = await fetch( endpoint , {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                prompt: prompt,
                steps: 4
            }),
            signal: AbortSignal.timeout(120000),
        })

        const data = await response.json();

        if (!response.ok || !data.success || !data.result?.image) {
            throw new Error(
                data.errors?.[0]?.message ||
                `Cloudflare request failed: ${response.status}`
            );
        }

        const buffer = Buffer.from(
            data.result.image,
            "base64"
        );

        if (!buffer.length) {
            throw new Error("Generated image buffer is empty");
        }

        return {
            buffer,
            mimeType: "image/jpeg",
            model: MODEL_ID,
        };

    } catch (error) {
        console.error("Image Generation Error:", error.message);
        throw error;
    }
}