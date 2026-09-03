import {
  getRandomTruth,
  getRandomDare,
} from "../utils/questions.js";

const getFallback = (type) => {
  return type === "truth"
    ? getRandomTruth()
    : getRandomDare();
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const generateChallenge = async (
  type,
  playerName
) => {
  const fallback = getFallback(type);

  const apiKey = process.env.GEMINI_API_KEY;

  const model =
    process.env.GEMINI_MODEL || "gemini-3.6-flash";

  if (!apiKey) {
    console.log(
      "GEMINI_API_KEY not configured. Using fallback."
    );

    return fallback;
  }

  const prompt = `
Create exactly ONE safe and appropriate party-game ${type}
for a player named ${playerName}.

Requirements:
- Make it fun and suitable for friends.
- Keep it simple enough for a party game.
- Do not include dangerous activities.
- Do not include illegal activities.
- Do not include sexual content.
- Do not include hateful or discriminatory content.
- Do not include self-harm.
- Return ONLY the question or challenge.
- Do not add quotes.
- Do not add explanations.
`;

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const MAX_RETRIES = 2;

  for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
    try {
      console.log(
        `Gemini request ${attempt}/${MAX_RETRIES + 1} for ${playerName}`
      );

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 80,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();

        const shouldRetry =
          response.status === 429 ||
          response.status === 500 ||
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504;

        if (shouldRetry && attempt <= MAX_RETRIES) {
          console.log(
            `⚠️ Gemini returned ${response.status}. Retrying...`
          );

          await sleep(1000 * attempt);

          continue;
        }

        throw new Error(
          `Gemini provider returned ${response.status}: ${errorText}`
        );
      }

      const data = await response.json();

      const generatedText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (!generatedText) {
        if (attempt <= MAX_RETRIES) {
          console.log(
            "Gemini returned empty response. Retrying..."
          );

          await sleep(1000 * attempt);

          continue;
        }

        throw new Error(
          "Gemini returned an empty response"
        );
      }

      console.log(
        `Gemini generated ${type} for ${playerName}`
      );

      return generatedText;
    } catch (error) {
      console.error(
        `Gemini attempt ${attempt} failed:`,
        error.message
      );

      if (attempt <= MAX_RETRIES) {
        console.log(
          "Retrying Gemini request..."
        );

        await sleep(1000 * attempt);

        continue;
      }

      break;
    }
  }

  console.log(
    `Using fallback ${type} for ${playerName}`
  );

  return fallback;
};