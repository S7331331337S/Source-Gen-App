import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Text & SEO Generation ---

export const generateProductCopy = async (
  baseImage: string,
  keywords: string,
  vibe: string
): Promise<string> => {
  const model = "gemini-3-flash-preview";
  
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
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { 
              inlineData: {
                mimeType: "image/jpeg",
                data: baseImage.replace(/^data:image\/\w+;base64,/, "")
              }
            }
          ]
        }
      ],
      config: {
        tools: [{ googleSearch: {} }] // Check for trend relevance
      }
    });

    return response.text || "<p>Could not generate description.</p>";
  } catch (error) {
    console.error("Copy Gen Error:", error);
    throw error;
  }
};

export const generateSEOData = async (title: string, description: string) => {
  const model = "gemini-3-flash-preview";

  const response = await ai.models.generateContent({
    model: model,
    contents: `Generate Shopify SEO data for a product titled "${title}" with description "${description}".
    Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          seoTitle: { type: Type.STRING },
          seoDescription: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

// --- Image Editing (Nano Banana) ---

export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  // Using gemini-2.5-flash-image for "Nano Banana" editing capabilities
  const model = "gemini-2.5-flash-image";

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png", // Assuming PNG for canvas exports
              data: base64Image.replace(/^data:image\/\w+;base64,/, "")
            }
          },
          { text: `Edit this image: ${prompt}. Maintain the high-end studio lighting.` }
        ]
      }
    });

    // Extract image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image returned from Gemini");
  } catch (error) {
    console.error("Image Edit Error:", error);
    throw error;
  }
};

// --- Utils for Live API ---

export const getLiveClient = () => {
  return ai;
};
