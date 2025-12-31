
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Language } from "../types";

export const analyzeInput = async (input: string, language: Language, categoryHint?: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // 1. Generate Structured Intelligence
  const textResponse = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze the following input in ${language}. 
    
    Category Hint (Suggested): ${categoryHint || 'None'}
    User Input: ${input}

    IMPORTANT: 
    1. Identify the true domain/category (Personal, Career, Business, or General) based on the content and intent of the User Input. 
    2. If the User Input belongs to a different domain than the "Category Hint", prioritize the detected domain.
    3. Follow the "Understand, Grow, Act" framework strictly. 
    4. Tone: Professional, empathetic, direct, authoritative.`,
    config: {
      systemInstruction: `You are InsightAI, a world-class professional consultant. 
      Transform raw input into high-impact intelligence.
      You must automatically identify the most relevant domain: [Personal], [Career], [Business], or [General].
      Respond in the specified language: ${language}.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING, description: "The automatically detected domain: Personal, Career, Business, or General" },
          understand: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              criticalPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              risks: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["summary", "criticalPoints", "risks"]
          },
          grow: {
            type: Type.OBJECT,
            properties: {
              opportunity: { type: Type.STRING },
              growthFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
              strategicInsight: { type: Type.STRING }
            },
            required: ["opportunity", "growthFactors", "strategicInsight"]
          },
          act: {
            type: Type.OBJECT,
            properties: {
              prioritySteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    action: { type: Type.STRING },
                    priority: { type: Type.NUMBER },
                    details: { type: Type.STRING }
                  },
                  required: ["action", "priority", "details"]
                }
              }
            },
            required: ["prioritySteps"]
          }
        },
        required: ["category", "understand", "grow", "act"]
      }
    }
  });

  const text = textResponse.text;
  if (!text) throw new Error("No response from InsightAI Intelligence engine.");
  
  const result = JSON.parse(text) as AnalysisResult;

  // 2. Generate Strategic Visualization using gemini-2.5-flash-image
  try {
    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Create a professional, high-end conceptual 3D abstract visualization of the following strategic situation. 
            Style: Corporate minimalist, sleek glass textures, sophisticated lighting, wide aspect ratio. 
            Theme: ${result.category} - ${result.understand.summary}. 
            Avoid text in image. Focus on metaphors like bridges, light, data flows, or architectural structures.`
          }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of imageResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        result.visualData = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }
  } catch (imgError) {
    console.warn("Visual generation skipped:", imgError);
    // Continue without image if it fails
  }
  
  return result;
};
