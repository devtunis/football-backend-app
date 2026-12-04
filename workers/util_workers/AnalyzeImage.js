
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const AnalyzeImage = async (imageBuffers) => {
  const frames = Array.isArray(imageBuffers)
    ? imageBuffers
    : [imageBuffers];


  if (frames.length === 0) {
    throw new Error("At least one image frame is required.");
  }

  const contents = [
    {
           text: `Analyze the provided image and identify exactly 5 relevant categories that describe its content.

Requirements:
- Return exactly 5 categories.
- Order categories from most relevant to least relevant.
- Use short, commonly recognized category names.
- Do not include duplicates or unrelated terms.
- Do not use spaces within category names.
- Separate categories using |.
- The 5th category must be the most popular and widely recognized description of the image.
- Append => before the final category.
- Return only one plain-text string.
- No explanations, JSON, quotation marks, or Markdown.

Example output:
landscape|nature|scenery|grassland|=>nature`.trim(),
      
    },
    ...frames.map((frame) => {
      let base64;

      if (Buffer.isBuffer(frame)) {
        base64 = frame.toString("base64");
      } else if (typeof frame === "string") {
        base64 = frame.replace(
          /^data:image\/[^;]+;base64,/,
          ""
        );
      } else {
        throw new Error(
          "Each frame must be a Buffer or Base64 string."
        );
      }

      return {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64,
        },
      };
    }),
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents,
  });

  return response.text;
};
