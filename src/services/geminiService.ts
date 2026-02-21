import { GoogleGenAI } from "@google/genai";
import { DrillPlan, StudyUnit, StudyLesson } from "../types";

// Initialize Gemini
// Note: In the browser, we use the public key if available, or rely on the user to provide it if we were building a settings page.
// Since the prompt says "AI Studio automatically injects this", we use process.env.GEMINI_API_KEY.
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelFlash = "gemini-3-flash-preview"; // Fast model for most tasks
const modelPro = "gemini-3.1-pro-preview"; // Smarter model for complex reasoning if needed

// Helper to clean JSON string if markdown code blocks are present
const cleanJson = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

export const generateDrillPlan = async (sport: string): Promise<DrillPlan> => {
  try {
    const prompt = `Generate a training drill plan for ${sport}. 
    Return a JSON object with the following structure:
    {
      "sport": "${sport}",
      "drills": [
        { "name": "Drill Name", "instruction": "Brief instruction", "duration": "e.g. 5 mins" },
        ... (4 drills total)
      ]
    }`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(cleanJson(text)) as DrillPlan;
  } catch (error) {
    console.error("Error generating drill plan:", error);
    // Fallback
    return {
      sport,
      drills: Array(4).fill({ name: "Basic Drill", instruction: "Practice fundamentals", duration: "5 mins" })
    };
  }
};

export const analyzeDrillPerformance = async (sport: string): Promise<{ score: number; feedback: string }> => {
  // Simulated analysis since we don't have real video processing
  try {
    const prompt = `Act as a strict but encouraging sports coach for ${sport}. 
    Generate a JSON object with:
    {
      "score": (random number between 70 and 95),
      "feedback": "A specific, technical tip on form improvement for ${sport}."
    }`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(cleanJson(text));
  } catch (error) {
    return { score: 85, feedback: "Keep your posture straight and focus on follow-through." };
  }
};

export const generateYogaPlan = async (focus: string): Promise<DrillPlan> => {
   try {
    const prompt = `Generate a yoga flow for ${focus}. 
    Return a JSON object with the following structure:
    {
      "sport": "Yoga - ${focus}",
      "drills": [
        { "name": "Pose Name", "instruction": "Breathing instruction", "duration": "e.g. 2 mins" },
        ... (4 poses total)
      ]
    }`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(cleanJson(text)) as DrillPlan;
  } catch (error) {
    console.error("Error generating yoga plan:", error);
    return {
      sport: "Yoga",
      drills: Array(4).fill({ name: "Breathing", instruction: "Inhale deeply, exhale slowly", duration: "2 mins" })
    };
  }
};

export const generateStudyCurriculum = async (role: string, detail: string): Promise<StudyUnit[]> => {
  try {
    const prompt = `Generate a study curriculum for a ${role} studying ${detail}.
    Return a JSON array of objects with this structure:
    [
      { "title": "Unit Title", "description": "Brief description", "time": "Estimated time" },
      ... (5 units)
    ]`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(cleanJson(text)) as StudyUnit[];
  } catch (error) {
    return Array(5).fill({ title: "Study Session", description: "Focus on key concepts", time: "30 mins" });
  }
};

export const generateStudyLesson = async (topic: string): Promise<StudyLesson> => {
  try {
    const prompt = `Create a study lesson for "${topic}".
    Return a JSON object with:
    {
      "markdown": "A short educational lesson in markdown format (approx 300 words). Use headers, lists, and bold text.",
      "quiz": [
        { "question": "Question 1", "options": ["A", "B", "C", "D"], "correctAnswer": 0 },
        ... (3 questions)
      ],
      "glossary": {
        "Term1": "Definition1",
        "Term2": "Definition2"
      }
    }`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(cleanJson(text)) as StudyLesson;
  } catch (error) {
    return {
      markdown: "# Error\nCould not generate lesson.",
      quiz: [],
      glossary: {}
    };
  }
};

export const generateSvgImage = async (description: string): Promise<string> => {
  try {
    const prompt = `Generate a minimalist neon line art SVG code for: ${description}. 
    Use cyan (#00f3ff) or purple (#bc13fe) strokes on a transparent background. 
    Do not include the \`\`\`xml\`\`\` or \`\`\`svg\`\`\` tags, just the raw <svg> code.
    Ensure the SVG has a viewBox and width/height set to 100%.`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
    });

    let text = response.text || "";
    // Clean up if it wrapped in code blocks
    text = text.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '').trim();
    return text;
  } catch (error) {
    return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" stroke="#00f3ff" stroke-width="2" fill="none"/></svg>`;
  }
};

export const runGeneralChat = async (message: string, history: string[]): Promise<string> => {
  try {
    const prompt = `You are "FutureSelf", a futuristic, encouraging, and precise behavioral coach from the year 2029.
    You are talking to your past self (the user).
    
    Conversation History:
    ${history.join("\n")}
    
    User: ${message}
    
    Reply as FutureSelf. Keep it concise, motivating, and slightly sci-fi.`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
    });

    return response.text || "I am analyzing your trajectory...";
  } catch (error) {
    return "Connection to FutureSelf interrupted.";
  }
};

export const generateFutureMessage = async (metrics: any): Promise<string> => {
  try {
    const prompt = `You are the user's Future Self from 2029. 
    Current metrics: 
    Academic: ${metrics.academicScore}
    Burnout Risk: ${metrics.burnoutRisk}
    Health: ${metrics.healthScore}
    
    Write a 1-sentence message to your past self based on these metrics. 
    If Burnout is high (>70), be warned. If Health is low, plead for exercise. If Academic is high, congratulate but warn about balance.`;

    const response = await ai.models.generateContent({
      model: modelFlash,
      contents: prompt,
    });
    return response.text || "Check your habits.";
  } catch (error) {
    return "Data link unstable.";
  }
};
