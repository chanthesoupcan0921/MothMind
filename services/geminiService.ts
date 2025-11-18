import { GoogleGenAI, Modality } from "@google/genai";
import { Message, MessageRole } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is missing. Please provide a valid API key.");
  }
  return new GoogleGenAI({ apiKey });
};

export const sendMessageToMoth = async (
  history: Message[],
  currentMessage: string,
  isLampOn: boolean
): Promise<string> => {
  const ai = getAiClient();
  
  // We reconstruct the history for the chat
  // We filter out empty messages or messages with only images to keep context clean for the text model
  const chatHistory = history.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  const systemInstruction = isLampOn 
    ? "YOU ARE A MANIC MOTH OBSESSED WITH THE LAMP. " + (await import('../constants')).MOTH_SYSTEM_INSTRUCTION_MANIC
    : (await import('../constants')).MOTH_SYSTEM_INSTRUCTION_CALM;

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
      temperature: isLampOn ? 1.4 : 0.8, // Higher temperature when lamp is on for chaos
    },
    history: chatHistory,
  });

  const response = await chat.sendMessage({ message: currentMessage });
  return response.text || "*Angry fluttering noises* (No text generated)";
};

export const generateMothImage = async (prompt: string): Promise<string> => {
  const ai = getAiClient();
  
  // We use the dedicated image generation model
  // We wrap the user prompt in a moth-centric style guide
  const mothPrompt = `A gritty, slightly surreal, highly textured, macro photography or illustration style image. Subject: ${prompt}. The perspective should be from a moth's point of view or featuring moth aesthetics (dusty wings, compound eyes, fabric textures, old lightbulbs). High quality, atmospheric.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: mothPrompt }
        ]
      },
      config: {
        responseModalities: [Modality.IMAGE]
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (parts && parts[0]?.inlineData) {
      const base64ImageBytes = parts[0].inlineData.data;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("No image data returned");
  } catch (e) {
    console.error("Failed to generate moth art:", e);
    return ""; 
  }
};
