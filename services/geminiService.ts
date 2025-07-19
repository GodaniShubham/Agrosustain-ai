import { GoogleGenAI, GenerateContentResponse, Type, Chat } from "@google/genai";
import { Diagnosis, GovernmentScheme, SchemeSource, MarketPriceResult } from '../types';

// Utility to convert a File object to a base64 encoded string
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // The result includes the data URI prefix (e.g., "data:image/jpeg;base64,"), 
        // which we remove to get only the base64 string.
        resolve(reader.result.split(',')[1]);
      } else {
        reject(new Error("Failed to read file as base64 string."));
      }
    };
    reader.onerror = (error) => {
        reject(error);
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const diagnosisSchema = {
  type: Type.OBJECT,
  properties: {
    diseaseName: {
      type: Type.STRING,
      description: "Name of the plant disease. If no disease is detected, state 'Healthy'."
    },
    confidenceScore: {
      type: Type.NUMBER,
      description: "A score from 0.0 to 1.0 indicating the model's confidence in the diagnosis. 1.0 means highest confidence. If healthy, this should be 1.0."
    },
    description: {
      type: Type.STRING,
      description: "A brief, easy-to-understand description of the disease and its symptoms. If healthy, describe a healthy plant of this type."
    },
    possibleCauses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of common causes for the disease (e.g., fungal infection, overwatering, nutrient deficiency). If healthy, provide tips for maintaining health."
    },
    organicTreatments: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of suggested organic or non-chemical treatments. If healthy, list organic practices to keep the plant healthy."
    },
    chemicalTreatments: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of suggested chemical treatments (e.g., fungicides, pesticides). If healthy, this can be an empty array or state 'Not applicable'."
    },
  },
  required: ['diseaseName', 'confidenceScore', 'description', 'possibleCauses', 'organicTreatments', 'chemicalTreatments']
};

const getLanguageName = (languageCode: string): string => {
  const languageMap: { [key: string]: string } = {
    en: 'English',
    hi: 'Hindi',
    gu: 'Gujarati',
  };
  return languageMap[languageCode] || 'English';
};

export const analyzeCropDisease = async (imageFile: File, language: string): Promise<Diagnosis> => {
  if (!process.env.API_KEY) {
    throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }
  
  const imagePart = await fileToGenerativePart(imageFile);
  const textPart = {
    text: `You are an expert agricultural botanist. Analyze this image of a plant leaf and identify any diseases. Provide a detailed diagnosis in JSON format based on the provided schema. If the plant appears healthy, indicate that and provide tips for maintaining its health. IMPORTANT: The textual values in the JSON (like diseaseName, description, causes, and treatments) MUST be in the ${getLanguageName(language)} language. The JSON keys themselves must remain in English as defined in the schema.`
  };

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: diagnosisSchema,
        temperature: 0.2,
      }
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        throw new Error("Received an empty response from the AI.");
    }
    const diagnosisResult = JSON.parse(jsonText);
    
    if (!diagnosisResult.diseaseName || !diagnosisResult.description) {
      throw new Error("Invalid response format from AI. Missing required fields.");
    }

    return diagnosisResult as Diagnosis;

  } catch (error) {
    console.error("Error calling Gemini API for disease analysis:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze image: ${error.message}`);
    }
    throw new Error("An unknown error occurred during AI analysis.");
  }
};


export const fetchGovernmentSchemes = async (language: string): Promise<GovernmentScheme[]> => {
  if (!process.env.API_KEY) throw new Error("API key is not configured.");

  const prompt = `
    Based on the latest information from Google Search, identify 3-5 of the most relevant and current government schemes, subsidies, or financial aid programs available to farmers in India.
    For each scheme, provide: "schemeName" (official name) and "summary" (brief purpose and benefits).
    IMPORTANT: The final output MUST be a valid JSON array string only. All textual values MUST be in ${getLanguageName(language)}. Do not make up information.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
      },
    });
    
    const rawText = response.text.trim();
    const jsonText = rawText.replace(/^```json\s*/, '').replace(/```$/, '');

    if (!jsonText) throw new Error("Received an empty response from the AI for schemes.");
    
    let parsedSchemes: Omit<GovernmentScheme, 'sources'>[] = [];
    try {
        parsedSchemes = JSON.parse(jsonText);
    } catch (parseError) {
        console.error("Failed to parse JSON response for schemes:", jsonText);
        throw new Error("AI returned a response in an invalid format.");
    }

    const sources: SchemeSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.map((chunk: any) => chunk.web)
        .filter((web: any) => web?.uri && web?.title)
        .reduce((acc: SchemeSource[], current: SchemeSource) => {
            if (!acc.find(item => item.uri === current.uri)) acc.push(current);
            return acc;
        }, []) || [];

    const schemesWithSources: GovernmentScheme[] = parsedSchemes.map(scheme => ({
      ...scheme,
      sources: sources,
    }));
    
    if (schemesWithSources.length === 0) throw new Error("No relevant schemes were found at this time.");

    return schemesWithSources;

  } catch (error) {
    console.error("Error fetching government schemes:", error);
    if (error instanceof Error) throw new Error(`Failed to fetch schemes: ${error.message}`);
    throw new Error("An unknown error occurred while fetching government schemes.");
  }
};

export const predictCropYield = async (cropType: string, area: string, soilType: string, location: string, language: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API key is not configured.");

  const prompt = `
    As an expert agronomist, provide a crop yield prediction for a farmer.
    Details:
    - Crop: ${cropType}
    - Land Area: ${area} acres
    - Soil Type: ${soilType}
    - Location: ${location}, India

    Task:
    1.  Provide an estimated yield prediction range (e.g., in quintals or tonnes per acre).
    2.  Briefly explain the key factors influencing this prediction (e.g., soil, typical climate in the location).
    3.  Offer 3-4 concise, actionable tips for maximizing the yield for this specific crop.
    
    IMPORTANT: Respond entirely in the ${getLanguageName(language)} language. Format the response in Markdown for readability.
  `;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { temperature: 0.4 }
    });
    return response.text;
  } catch (error) {
    console.error("Error predicting crop yield:", error);
    if (error instanceof Error) throw new Error(`Failed to predict yield: ${error.message}`);
    throw new Error("An unknown error occurred during yield prediction.");
  }
};

export const fetchMarketPrices = async (cropName: string, language: string): Promise<MarketPriceResult> => {
    if (!process.env.API_KEY) throw new Error("API key is not configured.");

    const prompt = `
    Using Google Search, find the latest market prices (Mandi rates) for "${cropName}" in major agricultural markets across India.
    
    Task:
    1.  Summarize the current price range (minimum and maximum) you can find.
    2.  Mention any recent price trends if the data is available (e.g., stable, increasing, decreasing).
    3.  List the key markets where these prices are prevalent.
    
    IMPORTANT: Provide the summary in a readable, paragraph format in the ${getLanguageName(language)} language. Do not output JSON.
  `;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.1,
      },
    });

    const sources: SchemeSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.map((chunk: any) => chunk.web)
        .filter((web: any) => web?.uri && web?.title)
        .reduce((acc: SchemeSource[], current: SchemeSource) => {
            if (!acc.find(item => item.uri === current.uri)) acc.push(current);
            return acc;
        }, []) || [];
    
    return { summary: response.text, sources };
  } catch(error) {
    console.error("Error fetching market prices:", error);
    if (error instanceof Error) throw new Error(`Failed to fetch market prices: ${error.message}`);
    throw new Error("An unknown error occurred while fetching market prices.");
  }
};

export const generateDietPlan = async (age: string, gender: string, activityLevel: string, language: string): Promise<string> => {
    if (!process.env.API_KEY) throw new Error("API key is not configured.");

    const prompt = `
    As a nutritionist, create a simple, one-day sample diet plan for an Indian farmer with the following profile:
    - Age: ${age}
    - Gender: ${gender}
    - Activity Level: ${activityLevel} (farmer's work)

    Task:
    1.  Design a diet plan with Breakfast, Lunch, an Evening Snack, and Dinner.
    2.  Focus on affordable, easily available, and highly nutritious food items common in rural India.
    3.  Provide portion size estimates (e.g., 1 bowl, 2 rotis).
    4.  Add a short concluding note about the importance of hydration.

    IMPORTANT: Respond entirely in the ${getLanguageName(language)} language. Format the response in Markdown with clear headings for each meal.
    `;
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { temperature: 0.5 }
        });
        return response.text;
    } catch(error) {
        console.error("Error generating diet plan:", error);
        if (error instanceof Error) throw new Error(`Failed to generate diet plan: ${error.message}`);
        throw new Error("An unknown error occurred during diet plan generation.");
    }
};


export const startChat = (language: string): Chat => {
  if (!process.env.API_KEY) {
    throw new Error("API key is not configured.");
  }

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are "AgroSustain AI", a friendly and knowledgeable assistant for farmers. Your goal is to provide concise, helpful, and actionable advice. You can answer questions about crop diseases, fertilizer recommendations, current market prices for crops (Mandi rates), weather forecasts, and government schemes. Always respond in the ${getLanguageName(language)} language. Be supportive and encouraging. If you don't know an answer, say that you are unable to find information on that topic right now.`,
    },
  });

  return chat;
};