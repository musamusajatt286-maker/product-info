
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ProductDetails } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async extractProductDetails(imageBuffer: string): Promise<ProductDetails> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { inlineData: { data: imageBuffer, mimeType: 'image/jpeg' } },
            { text: 'Extract detailed e-commerce product information from this image. If information is missing, use intelligent suggestions based on the brand and product type. Prices should be estimated in AED.' }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            productName: { type: Type.STRING },
            brand: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            shortDescription: { type: Type.STRING },
            longDescription: { type: Type.STRING },
            sku: { type: Type.STRING },
            category: { type: Type.STRING },
            subCategory: { type: Type.STRING },
            priceAED: { type: Type.STRING },
            materials: { type: Type.STRING },
            specifications: { type: Type.STRING },
          },
          required: ['productName', 'brand', 'priceAED']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  }

  async generateProductImage(
    originalImageBase64: string,
    prompt: string,
    includePrice: boolean,
    price?: string
  ): Promise<string> {
    const fullPrompt = `${prompt} ${includePrice ? `The text "Estimated Price: AED ${price}" must be elegantly placed at the bottom right corner.` : ''} Maintain absolute brand consistency, colors, and logos from the original reference image provided. High-end e-commerce quality, 300 DPI style.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: originalImageBase64, mimeType: 'image/jpeg' } },
          { text: fullPrompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error('No image generated');
  }
}
