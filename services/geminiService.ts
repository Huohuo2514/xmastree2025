import { GoogleGenAI, Type } from "@google/genai";
import { HandGesture, VisionData } from "../types";

// Initialize Gemini Client
// Assumption: process.env.API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash"; // Fast model for near real-time vision

export const analyzeFrame = async (base64Image: string): Promise<VisionData> => {
  try {
    const prompt = `
      Analyze the image. Look for a human hand.
      1. Detect if the hand is clearly "OPEN" (fingers spread/palm visible) or "CLOSED" (fist/fingers together). 
      2. If no hand is confident, return "UNKNOWN".
      3. Determine the center position of the hand in the image coordinates (0 to 1).
      
      Return JSON only.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            gesture: { 
              type: Type.STRING, 
              enum: [HandGesture.OPEN, HandGesture.CLOSED, HandGesture.UNKNOWN] 
            },
            handPosition: {
              type: Type.OBJECT,
              properties: {
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER }
              },
              required: ["x", "y"]
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      gesture: result.gesture || HandGesture.UNKNOWN,
      handPosition: result.handPosition || { x: 0.5, y: 0.5 }
    };

  } catch (error) {
    console.warn("Gemini Vision Error (silently handled):", error);
    return { gesture: HandGesture.UNKNOWN, handPosition: { x: 0.5, y: 0.5 } };
  }
};
