
const OLLAMA_URL = "http://127.0.0.1:11434";
const MODEL = "qwen3-vl:4b";

const FALLBACK ="anoymous";

const TIMEOUT = 180000;
const MAX_ATTEMPTS = 3;

// ==========================================
// IMAGE PREPARATION
// ==========================================

function prepareImages(imageBuffers) {
  const frames = Array.isArray(imageBuffers)
    ? imageBuffers
    : [imageBuffers];
 
  if (!frames.length || !frames[0]) {
    throw new Error("No image provided");
  }

  return frames.map((frame, index) => {
    let base64;

    if (Buffer.isBuffer(frame)) {
      base64 = frame.toString("base64");
    } else if (typeof frame === "string") {
      base64 = frame.replace(
        /^data:image\/[^;]+;base64,/i,
        ""
      );
    } else {
      throw new Error(`Invalid image at index ${index}`);
    }

    if (!base64) {
      throw new Error(`Empty image at index ${index}`);
    }

    return base64;
  });
}

// ==========================================
// PROMPTS
// ==========================================

const PROMPTS = [
  `
Analyze the image and identify its actual visible content.

Return exactly 10 SEO keywords.

Identify:
- Main subject
- Secondary subjects
- Activities
- Objects
- Clothing
- Environment
- Surroundings

Rules:
- Analyze all supplied frames together.
- Never invent details.
- Avoid duplicate keywords.
- Use lowercase English.
- One word per keyword.
- No spaces.
- No explanations.
- No reasoning.
- No Markdown.

Return exactly 10 categories separated by |.
Put => immediately before category 10.

Example:
dancers|man|woman|dancing|choreography|clothing|fashion|rooftop|performance|=>entertainment

Return ONLY the result.
`.trim(),

  `
Identify the people, objects and actions visible in the supplied image.

Generate 10 unique lowercase keywords.
Use one word per keyword.
Describe only visible content.

Output exactly:
keyword1|keyword2|keyword3|keyword4|keyword5|keyword6|keyword7|keyword8|keyword9|=>keyword10

No explanations. Return immediately.
`.trim(),

  `
What is visibly present in this image?

Return 10 descriptive SEO keywords.
Use the actual visible subjects and activities.
Do not guess.
One word per keyword.
Lowercase only.
Separate with |.
Add => before the tenth keyword.

Example:
dancers|man|woman|dancing|choreography|clothing|fashion|rooftop|performance|=>entertainment

Output the keywords only.
`.trim()
];

// ==========================================
// OUTPUT VALIDATION
// ==========================================

function validateOutput(content) {
  if (!content || typeof content !== "string") {
    return null;
  }

  let output = content
    .replace(/```[a-z]*|```/gi, "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();

  // Find the line containing the categories.
  const line = output
    .split(/\r?\n/)
    .find((item) => item.includes("|"));

  if (!line) return null;

  const parts = line.split("|");

  if (parts.length !== 10) {
    console.log(
      "INVALID CATEGORY COUNT:",
      parts.length
    );
    return null;
  }

  const categories = parts.map((item) =>
    item
      .trim()
      .replace(/^=>/, "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase()
  );

  if (categories.some((item) => !item)) {
    return null;
  }

  if (new Set(categories).size !== 10) {
    console.log("DUPLICATE KEYWORDS");
    return null;
  }

  const forbidden = [
    "image",
    "photo",
    "picture",
    "photography",
    "visual",
    "media",
    "content"
  ];

  if (categories.some((item) => forbidden.includes(item))) {
    return null;
  }

  return [
    ...categories.slice(0, 9),
    `=>${categories[9]}`
  ].join("|");
}

// ==========================================
// OLLAMA REQUEST
// ==========================================

async function analyzeWithOllama(images, attempt) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    TIMEOUT
  );

  try {
    const requestBody = {
      model: MODEL,
      stream: false,
      think: false,
      keep_alive: "10m",

      messages: [
        {
          role: "user",
          content: PROMPTS[attempt - 1] + "\n/no_think",
          images
        }
      ],

      options: {
        temperature: 0,
        top_p: 0.8,
        top_k: 20,
        num_predict: 2048
      }
    };

    console.log("\n================================");
    console.log(`OLLAMA ATTEMPT ${attempt}`);
    console.log("MODEL:", MODEL);
    console.log("IMAGE COUNT:", images.length);
    console.log("THINK:", requestBody.think);
    console.log("================================");

    const response = await fetch(
      `${OLLAMA_URL}/api/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify(requestBody)
      }
    );

    const rawResponse = await response.text();

    console.log("HTTP STATUS:", response.status);

    if (!response.ok) {
      console.error("OLLAMA HTTP ERROR:", rawResponse);
      throw new Error(`Ollama HTTP ${response.status}`);
    }

    let result;

    try {
      result = JSON.parse(rawResponse);
    } catch {
      console.error("INVALID JSON:", rawResponse);
      return null;
    }

    // ======================================
    // COMPLETE DIAGNOSTICS
    // ======================================

    console.log("\n========== OLLAMA DIAGNOSTICS ==========");

    console.log("MODEL:", result.model);
    console.log("DONE:", result.done);
    console.log("DONE REASON:", result.done_reason);

    console.log("PROMPT TOKENS:", result.prompt_eval_count);
    console.log("OUTPUT TOKENS:", result.eval_count);

    console.log("CONTENT LENGTH:",
      result.message?.content?.length || 0
    );

    console.log("THINKING LENGTH:",
      result.message?.thinking?.length || 0
    );

    console.log("CONTENT:", result.message?.content);

    console.log("THINKING:",
      result.message?.thinking
    );

    console.log("ERROR:", result.error);

    console.log("========================================\n");

    if (result.error) {
      throw new Error(result.error);
    }

    const content =
      result.message?.content?.trim() || "";

    if (!content) {
      console.error(
        "EMPTY FINAL CONTENT - MODEL DID NOT RETURN KEYWORDS"
      );

      return null;
    }

    return content;

  } finally {
    clearTimeout(timeout);
  }
}

// ==========================================
// MAIN FUNCTION
// ==========================================

export const AnalyzeImage = async (imageBuffers) => {
  try {
    console.log("\nSTARTING IMAGE ANALYSIS");

    const images = prepareImages(imageBuffers);

    console.log("PREPARED IMAGES:", images.length);

    for (
      let attempt = 1;
      attempt <= MAX_ATTEMPTS;
      attempt++
    ) {
      try {
        const output = await analyzeWithOllama(
          images,
          attempt
        );

        if (!output) {
          console.warn(
            `ATTEMPT ${attempt} RETURNED EMPTY OUTPUT`
          );
          continue;
        }

        console.log("RAW MODEL OUTPUT:", output);

        const finalResult = validateOutput(output);

        if (finalResult) {
          console.log("\n<==========================>");
          console.log("SUCCESS:", finalResult);
          console.log("CATEGORIES: 10");
          console.log("<==========================>\n");

          return finalResult;
        }

        console.warn(
          `ATTEMPT ${attempt}: INVALID KEYWORDS`
        );

      } catch (error) {
        console.error(
          `ATTEMPT ${attempt} ERROR:`,
          error.message
        );
      }
    }

    // ======================================
    // ALL ATTEMPTS FAILED
    // ======================================

    console.error("\n================================");
    console.error("ALL OLLAMA ATTEMPTS FAILED");
    console.error("MODEL:", MODEL);
    console.error("ATTEMPTS:", MAX_ATTEMPTS);
    console.error("================================\n");

    return FALLBACK;

  } catch (error) {
    console.error(
      "IMAGE ANALYSIS FATAL ERROR:",
      error.stack || error.message
    );

    return FALLBACK;
  }
};
