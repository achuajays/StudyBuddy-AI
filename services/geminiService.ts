import { GoogleGenAI, Type } from '@google/genai';
import { StudyAids, LearningLevel, LearningStyle } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        explanation: { type: Type.STRING },
        summary: { type: Type.STRING },
        examples: { type: Type.ARRAY, items: { type: Type.STRING } },
        flashcards: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING },
                },
                required: ['term', 'definition']
            }
        },
        quiz: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ['mcq', 'short'] },
                    options: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
                    answer: { type: Type.STRING }
                },
                required: ['question', 'type', 'answer']
            }
        }
    },
    required: ['explanation', 'summary', 'examples', 'flashcards', 'quiz']
};


const createPrompt = (content: string, level: LearningLevel, style: LearningStyle): string => {
    return `
    You are "StudyBuddy AI", an expert personalized learning tutor. Your goal is to take the following study material and generate a comprehensive learning package tailored to the user's specified level and learning style.

    **User Preferences:**
    - Learning Level: ${level}
    - Learning Style: ${style}

    **Study Material:**
    ---
    ${content}
    ---

    Based on the material and preferences, generate the following in a structured JSON format according to the provided schema. Ensure the content is high quality and directly relevant to the study material.

    1.  **explanation**: A detailed explanation of the core concepts.
        - For a '${LearningLevel.Beginner}', explain it like I'm 15 years old. Use simple language and strong analogies.
        - For an '${LearningLevel.Intermediate}', assume I have some basic knowledge and explain in more detail.
        - For an '${LearningLevel.Advanced}', provide a deep, technical explanation suitable for a college-level student, using precise terminology.

    2.  **summary**: A summary of the key takeaways.
        - For a '${LearningStyle.Visual}', create a bulleted list with strong visual keywords. Suggest simple diagrams the user could draw for each key point.
        - For a '${LearningStyle.Audio}', structure it as if it were a short podcast script or a spoken summary. Use conversational language.
        - For a '${LearningStyle.Quick}', provide a very concise, high-level summary with only the most critical points, ideal for rapid review.

    3.  **examples**: An array of two distinct, real-world, relatable examples to illustrate the main concepts. Tailor the complexity of the examples to the learning level.

    4.  **flashcards**: An array of at least 5 flashcard objects, each with a 'term' (front) and a 'definition' (back). Cover key vocabulary and core concepts from the material.

    5.  **quiz**: An array of 5 practice questions to test understanding. Include a mix of multiple-choice ('mcq') and short-answer ('short') questions. 
        - For 'mcq' questions, provide an array of 4 'options' and the correct 'answer'.
        - For 'short' questions, do not include an 'options' array, and provide a sample correct 'answer'.
    `;
};

export async function extractTranscriptFromYouTube(url: string): Promise<string> {
    try {
        const transcriptResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Provide a detailed, comprehensive summary or transcript of the educational content from the YouTube video at this URL: ${url}. Focus on the key concepts, explanations, and examples presented. Ignore intros, outros, and sponsorship messages. If a transcript is available, prefer that.`,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        
        const videoContent = transcriptResponse.text;

        if (!videoContent || videoContent.trim().length < 50) {
            throw new Error("Could not extract meaningful content from the YouTube URL. The video might not have a transcript or is not accessible.");
        }
        
        return videoContent;

    } catch (error) {
        console.error('Error extracting from YouTube:', error);
        if (error instanceof Error && error.message.includes("Could not extract")) {
            throw error;
        }
        throw new Error('Failed to process the YouTube link. Please check the URL and try again.');
    }
}


export async function generateStudyAids(content: string, level: LearningLevel, style: LearningStyle): Promise<StudyAids> {
    try {
        const prompt = createPrompt(content, level, style);
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.7
            }
        });

        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);

        // Basic validation
        if (!parsedJson.explanation || !parsedJson.flashcards || !parsedJson.quiz) {
            throw new Error("Received incomplete data from the AI. Please try again.");
        }
        
        return parsedJson as StudyAids;

    } catch (error) {
        console.error('Error calling Gemini API:', error);
        throw new Error('Failed to generate study aids. The AI may be experiencing high demand. Please try again later.');
    }
}