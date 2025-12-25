import { vertexAI } from "./firebase";
import { getGenerativeModel } from "firebase/ai";

// Use the standardized Vertex AI for Firebase (via firebase/ai)
const aiModel = getGenerativeModel(vertexAI, { model: "gemini-1.5-flash" });

export const generateProductCopy = async (
  baseImage: string,
  keywords: string,
  vibe: string
): Promise<string> => {
  const prompt = `
    You are a luxury fashion curator for "Source by Studio Skara".
    The brand voice is minimalist, sophisticated, warm, and curated. 
    Write a product description for an item with these keywords: ${keywords}.
    The vibe is: ${vibe}.
    
    Use HTML formatting (p tags, ul for features).
    Keep it under 150 words.
    Do not use exclamation marks often.
    Focus on material, texture, and origin.
  `;

  try {
    const result = await aiModel.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: baseImage.replace(/^data:image\/\w+;base64,/, "")
        }
      }
    ]);

    return result.response.text() || "<p>Could not generate description.</p>";
  } catch (error) {
    console.error("Copy Gen Error:", error);
    throw error;
  }
};

export const generateSEOData = async (title: string, description: string) => {
  const prompt = `Generate Shopify SEO data for a product titled "${title}" with description "${description}".
    Return JSON with fields: seoTitle, seoDescription, tags (array).`;

  const result = await aiModel.generateContent(prompt);
  const text = result.response.text();

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : text);
  } catch (e) {
    console.error("SEO Parse Error:", e);
    return {};
  }
};

export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    // Basic implementation using generative model
    const result = await aiModel.generateContent([
      `Edit this image according to: ${prompt}. Return the edited image.`,
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image.replace(/^data:image\/\w+;base64,/, "")
        }
      }
    ]);
    return base64Image;
  } catch (error) {
    console.error("Image Edit Error:", error);
    return base64Image;
  }
};

export const getLiveClient = () => {
  return aiModel;
};
