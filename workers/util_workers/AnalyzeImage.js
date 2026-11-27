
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
           text: `Analyze the provided image and identify all relevant categories that describe its content.

First, generate a comprehensive list of relevant categories, including the main subject, subcategories, broader concepts, and related visual elements.

Then, review the entire list and choose ONE final category that is the most popular, widely recognized, and commonly used by people to describe or search for this type of image.

Requirements:

Include all relevant categories without duplicates or unrelated terms.
Order the categories by relevance, with the most important categories first.
Choose the final category based on the overall image content, common terminology, and likely popularity in image searches.
The final category must be one of the categories already included in your list.
Append the final category at the end using the format => final_category.
Do not claim actual search popularity without search data.
Return only one plain-text string, with categories separated by |.
Do not return JSON, quotation marks, explanations, or Markdown.

Example output: landscape|nature|scenery|grassland|meadow|outdoors|rural|countryside|hills|greenery|trees|mountains => nature

Analyze the image and return the categories followed by the single final category.`.trim(),
      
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
