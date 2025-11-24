import { GoogleGenAI, Modality, Type } from "@google/genai";
import { MODEL_TEXT, MODEL_VISION, MODEL_IMAGE_GEN, MODEL_TTS } from "../constants";
import { decodeBase64, decodeAudioData } from "./audioUtils";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Chat and Text Generation
 */
export const generateText = async (prompt: string, history: { role: string; parts: { text: string }[] }[] = []) => {
  try {
    // If we had a chat session, we would use ai.chats.create, but for simple request/response in this demo
    // we will just use generateContent for simplicity or manage history manually if needed.
    // For this demo, let's treat it as single turn or manual history injection if strictly needed,
    // but the requirement implies simple interaction. Let's use standard generateContent.
    
    // Constructing simple history context if needed, but for now simple prompt.
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Text Gen Error:", error);
    throw error;
  }
};

/**
 * Vision Analysis
 */
export const analyzeImage = async (base64Image: string, mimeType: string, prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_VISION,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          { text: prompt || "Describe this image." }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Vision Error:", error);
    throw error;
  }
};

/**
 * Image Generation
 * Uses the generateContent method as specified for nano banana models (gemini-2.5-flash-image).
 */
export const generateImage = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_IMAGE_GEN,
      contents: {
        parts: [{ text: prompt }]
      },
      // Note: responseMimeType/Schema not supported for this model.
      // Aspect ratio defaults to 1:1
      config: {
        imageConfig: {
            aspectRatio: "1:1"
        }
      }
    });

    // Extract image from parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No content generated");

    for (const part of parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

/**
 * Text to Speech
 */
export const generateSpeech = async (text: string): Promise<AudioBuffer> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_TTS,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data returned");
    }

    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const audioBuffer = await decodeAudioData(
      decodeBase64(base64Audio),
      outputAudioContext,
      24000,
      1
    );
    
    // We return the buffer and let the component handle playback to keep service pure logic
    // But we need to close context here or return it? 
    // It's better to pass the context IN, but for simplicity, we return the buffer 
    // and the component will create its own context to play it. 
    // Wait, AudioBuffer is tied to the context that created it.
    // Let's return the buffer, but the component must use a compatible context or we reuse a global one.
    // To be safe, let's keep it simple: Service decodes and returns buffer. 
    // Note: The context used to decode *must* be compatible.
    
    return audioBuffer;
  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};
