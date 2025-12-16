import { GoogleGenAI } from "@google/genai";

export const generateProductDescription = async (name: string, category: string, features: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const prompt = `Write a professional, SEO-friendly product description (max 100 words) for an e-commerce stationary site.
    Product Name: ${name}
    Category: ${category}
    Key Features: ${features}
    Tone: Professional, encouraging, and clear.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No description generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating description. Please try again.";
  }
};

export const generateProductImage = async (name: string, category: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    // Construct a specific prompt for product photography
    const prompt = `Professional studio product photography of ${name} (${category}), centered, isolated on clean white background, commercial lighting, 4k resolution, high detail, photorealistic.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Using the dedicated image generation model
      contents: {
        parts: [{ text: prompt }]
      }
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    return null; // Handle error gracefully in UI
  }
};