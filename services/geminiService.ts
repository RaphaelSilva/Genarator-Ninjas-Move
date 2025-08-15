
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToDataUrl = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Failed to convert blob to data URL'));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};


export const generateCartoonVideo = async (imageBase64: string): Promise<string> => {
    console.log("Starting video generation process...");

    let operation = await ai.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: `
Create a vibrant, high-energy cartoon animation inspired by this image. 
The animation should be playful, dynamic, and have a classic cartoon aesthetic.`,
        image: {
            imageBytes: imageBase64,
            mimeType: 'image/jpeg',
        },
        config: {
            numberOfVideos: 1,
        }
    });

    console.log("Operation started. Polling for completion...");
    
    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Wait for 10 seconds
        console.log("Polling operation status...");
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    console.log("Operation complete. Fetching video...");

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Video generation succeeded, but no download link was found.");
    }

    const videoUrl = `${downloadLink}&key=${API_KEY}`;
    const response = await fetch(videoUrl);

    if (!response.ok) {
        throw new Error(`Failed to download video. Status: ${response.statusText}`);
    }

    const videoBlob = await response.blob();
    console.log("Video downloaded. Converting to data URL.");

    return fileToDataUrl(videoBlob);
};
