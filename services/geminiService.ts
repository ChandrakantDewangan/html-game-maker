
import { GoogleGenAI, Type } from "@google/genai";
import { UIContribution } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateIdea = async (): Promise<UIContribution> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Generate a unique, innovative, and highly creative web-based game idea. It should be suitable for a single-file HTML implementation using Canvas or DOM. Focus on addictive micro-games, experimental mechanics, or artistic interactive experiences. Include a specific game category like 'Bullet Hell', 'Minimalist Puzzle', 'Physics Sandbox', or 'Rhythmic Clicker'.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING }
        },
        required: ["title", "description", "category"]
      }
    }
  });

  if (!response.text) throw new Error("No game idea generated");
  return JSON.parse(response.text.trim());
};

export const generateCode = async (idea: UIContribution): Promise<string> => {
  const prompt = `
    Act as a senior Game Developer and Creative Technologist. 
    Create a complete, single-file "index.html" that implements the following game idea:
    
    Game Title: ${idea.title}
    Concept: ${idea.description}
    Category: ${idea.category}

    Technical Requirements:
    1. Use ONLY standard HTML5, CSS3, and Vanilla JavaScript.
    2. Use Tailwind CSS (via CDN) for UI elements around the game.
    3. The game must be fully playable within the single HTML file.
    4. Implement a robust Game Loop (requestAnimationFrame).
    5. Handle user input (Keyboard, Mouse, or Touch).
    6. Include a 'Game Over' and 'Restart' state.
    7. Use high-quality visual aesthetics (neon, minimalist, or pixel art style using Canvas).
    8. Ensure the code is production-ready, well-commented, and visually stunning.
    9. NO external libraries other than Tailwind CSS (via CDN). Use native Canvas API or DOM for graphics.
    
    Output ONLY the raw HTML code without markdown code blocks.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      temperature: 0.8,
      topP: 0.95
    }
  });

  if (!response.text) throw new Error("No game source code generated");
  
  let cleanCode = response.text.trim();
  if (cleanCode.startsWith("```html")) {
    cleanCode = cleanCode.replace(/^```html\n/, "").replace(/\n```$/, "");
  } else if (cleanCode.startsWith("```")) {
    cleanCode = cleanCode.replace(/^```\n/, "").replace(/\n```$/, "");
  }
  
  return cleanCode;
};

export const generateReadme = async (idea: UIContribution): Promise<string> => {
  const prompt = `
    Generate a professional, engaging, and well-structured README.md file for a GitHub repository.
    The project is a web-based game called "${idea.title}".
    
    Concept: ${idea.description}
    Category: ${idea.category}

    The README should include:
    1. A catchy title with an emoji.
    2. A brief overview of the game.
    3. How to play (Instructions).
    4. Key Features.
    5. Tech Stack (HTML5 Canvas, Vanilla JavaScript, Tailwind CSS).
    6. How to Run (just open index.html).
    7. A "Forged with Game Forge" badge or mention.
    
    Use beautiful Markdown formatting, badges, and clear sections.
    Output ONLY the raw Markdown content.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      temperature: 0.7
    }
  });

  if (!response.text) throw new Error("No README content generated");
  return response.text.trim();
};
