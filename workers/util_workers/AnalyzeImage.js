
import { Ollama } from "ollama";
import "dotenv/config";

const ollama = new Ollama({
  host: "https://ollama.com",
  headers: {
    Authorization: `Bearer ${process.env.OLLAMA_API_KEY}`,
  },
});

export const AnalyzeImage = async (imageBuffers) => {
  
  const frames = Array.isArray(imageBuffers)
    ? imageBuffers
    : [imageBuffers];
  

  if (frames.length === 0) {
    throw new Error("At least one image frame is required.");
  }

  const images = frames.map((frame) => {
    if (Buffer.isBuffer(frame)) {
      return frame.toString("base64");
    }
   

    if (typeof frame === "string") {
      // Supports Base64 strings and data URLs.
      return frame.replace(/^data:image\/[^;]+;base64,/, "");
    }

    throw new Error("Each frame must be a Buffer or Base64 string.");
  });

  const response = await ollama.chat({
    model: "gemma4:31b-cloud",
    messages: [
      {
        role: "user",
        
        content: `Analyze the provided image and identify all relevant categories that describe its content.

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

        
        images,
      },
    ],
    stream: false,
    options: {
      temperature: 0,
    },
  });

  const category = response.message.content.trim();

   
  return category;
};
