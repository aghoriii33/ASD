import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON middleware
  app.use(express.json());

  // API endpoint for generating tailored workflows using Gemini
  app.post("/api/generate-workflow", async (req, res) => {
    const { idea } = req.body;
    if (!idea || typeof idea !== "string") {
      return res.status(400).json({ error: "Please provide a valid design idea." });
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.warn("GEMINI_API_KEY is not defined. Falling back to local generation algorithm.");
        // If no API key is specified, we will return a fallback generated response that's structured well
        const fallback = generateLocalWorkflow(idea);
        return res.json(fallback);
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a spatial UI/UX engineering expert. The user wants to build an application or landing page with this description: "${idea}".
Generate a structured 4-step "Two-Brain Workflow" configuration plus 5 visual 3D layers representing this design, following the precise JSON schema below.

The steps MUST represent the process:
1. "reference" (Step 01. Visual Parsing) - using Vision Encoder MoonViT K2.6
2. "scaffolding" (Step 02. Structure & Styling) - using foundation scaffolder MoonViT K2.6
3. "refinement" (Step 03. Motion & Physics) - senior motion engineer Claude 4.7
4. "shipment" (Step 04. Production Delivery) - DevOps deployment agent

The response MUST be a valid JSON object matching this structure EXACTLY:
{
  "steps": [
    {
      "id": "reference",
      "title": "Reference Discovery",
      "subtitle": "Step 01. Visual Parsing",
      "engine": "MoonViT K2.6",
      "role": "Vision Encoder Specs",
      "timeframe": "1:12 - 1:44",
      "description": "Short description of analyzing layout ratios and spatial properties of the design: ${idea}",
      "prompt": "Detailed system prompt requesting MoonViT to analyze reference design for ${idea} and output absolute bounding boxes.",
      "outputSpec": "A code or JSON snippet representing the output layout specs."
    },
    {
      "id": "scaffolding",
      "title": "Kimi Scaffolding",
      "subtitle": "Step 02. Structure & Styling",
      "engine": "MoonViT K2.6",
      "role": "Foundation Scaffolder",
      "timeframe": "3:40 - 4:40",
      "description": "Short description of scaffolding React & Tailwind HTML grid framework for: ${idea}",
      "prompt": "Prompt asking Kimi K2.6 to create the React layout scaffold with precise classNames and absolute containers.",
      "outputSpec": "A JSX or TSX code snippet representing the core scaffold."
    },
    {
      "id": "refinement",
      "title": "Claude Refinement",
      "subtitle": "Step 03. Motion & Physics",
      "engine": "Claude 4.7",
      "role": "Senior Engineer",
      "timeframe": "5:42 - 7:00",
      "description": "Short description of injecting motion, hover effects, 3D tilt, and scroll parallax formulas into: ${idea}",
      "prompt": "Senior developer prompt to write motion/react and physics curves for animating the components.",
      "outputSpec": "A TypeScript code snippet of motion hooks or spring configurations."
    },
    {
      "id": "shipment",
      "title": "Antigravity Shipment",
      "subtitle": "Step 04. Production Delivery",
      "engine": "Antigravity Engine",
      "role": "Agentic DevOps",
      "timeframe": "4:40 - 5:00",
      "description": "Final compilation of assets, server proxy, and production container routing.",
      "prompt": "DevOps prompt to compile, run typescript lint, and containerize the service.",
      "outputSpec": "[OK] Static analysis complete\\n[OK] Port 3000 Ingress verified\\nStatus: Active."
    }
  ],
  "layers": [
    {
      "id": "layer-1",
      "name": "01. Dynamic background layer name tailored to ${idea}",
      "depth": 0.15,
      "color": "border-white/5 bg-radial-grid or relative Tailwind colors",
      "type": "background",
      "content": "Specific content or micro-text describing background grid elements."
    },
    {
      "id": "layer-2",
      "name": "02. Midground layer name tailored to ${idea}",
      "depth": 0.4,
      "color": "Tailwind bg-color and border specifications",
      "type": "midground",
      "content": "Content / UI microcopy describing midground glass assets or glow cards."
    },
    {
      "id": "layer-3",
      "name": "03. Interactive panel layer name tailored to ${idea}",
      "depth": 0.7,
      "color": "Tailwind bg/border colors, e.g., bg-white/5 border-white/10 backdrop-blur-md",
      "type": "content",
      "content": "Interactive elements, buttons, or custom panel placeholders."
    },
    {
      "id": "layer-4",
      "name": "04. Dynamic text outline layer tailored to ${idea}",
      "depth": 1.0,
      "color": "Tailwind styles, e.g., text-stroke-white text-transparent font-black font-display text-4xl",
      "type": "foreground",
      "content": "Headline word (uppercase)"
    },
    {
      "id": "layer-5",
      "name": "05. Dynamic text fill layer tailored to ${idea}",
      "depth": 1.35,
      "color": "Tailwind styles, e.g., text-white font-black font-display text-4xl",
      "type": "foreground",
      "content": "Secondary word (uppercase)"
    }
  ]
}

Ensure the layers have distinct and incremental depths (e.g. 0.15, 0.40, 0.70, 1.00, 1.35).
Use vibrant modern styles: colors like emerald, violet, cyan, fuchsia, amber, or modern glassmorphic black slate to make them look beautifully distinct.
The output MUST be raw JSON. Do not surround with markdown codeblocks like \`\`\`json. Return only the JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "{}";
      const data = JSON.parse(responseText);
      res.json(data);
    } catch (error: any) {
      console.error("Gemini API generation error, falling back to local procedural engine:", error);
      const fallback = generateLocalWorkflow(idea);
      res.json({
        ...fallback,
        isFallback: true,
        fallbackReason: error.message || "Model high demand or temporary outage."
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

// Local procedural generation fallback in case API key is missing
function generateLocalWorkflow(idea: string) {
  const cleanIdea = idea.replace(/['"]/g, "");
  const shortIdea = cleanIdea.length > 25 ? cleanIdea.substring(0, 25) + "..." : cleanIdea;

  return {
    steps: [
      {
        id: "reference",
        title: `Reference Discovery - ${shortIdea}`,
        subtitle: "Step 01. Visual Parsing",
        engine: "MoonViT K2.6",
        role: "Vision Encoder Specs",
        timeframe: "1:12 - 1:44",
        description: `Staging the visual mockups and layout ratios for: "${cleanIdea}". Analytically isolating overlap thresholds.`,
        prompt: `Analyze the visual mockups of "${cleanIdea}". Identify absolute overlapping sections, grid-bounds, and responsive constraints. Produce a spatial-relationship coordinate map.`,
        outputSpec: `{\n  "design": "${cleanIdea}",\n  "aspectRatio": "16:9",\n  "primaryColor": "emerald",\n  "viewport": "1440x900",\n  "layers": [\n    { "z": 0, "name": "Deep Space Grid" },\n    { "z": 20, "name": "Content Board" }\n  ]\n}`
      },
      {
        id: "scaffolding",
        title: `Kimi Scaffolding - ${shortIdea}`,
        subtitle: "Step 02. Structure & Styling",
        engine: "MoonViT K2.6",
        role: "Foundation Scaffolder",
        timeframe: "3:40 - 4:40",
        description: `Generating the basic CSS grid structure, layouts, and responsive panels for "${cleanIdea}".`,
        prompt: `Create a responsive single-page container with a high-end dark background matching: "${cleanIdea}". Write functional React and compile Tailwind v4 elements.`,
        outputSpec: `// Dynamic Scaffold for ${shortIdea}:\n<div className="min-h-screen bg-neutral-950 text-white flex flex-col p-8">\n  <header className="flex justify-between items-center pb-6 border-b border-white/5">\n    <h1 className="text-xl font-bold uppercase tracking-wider">${shortIdea}</h1>\n  </header>\n  <main className="grid grid-cols-12 gap-6 py-8">\n    {/* Structural columns */}\n  </main>\n</div>`
      },
      {
        id: "refinement",
        title: `Claude Refinement - ${shortIdea}`,
        subtitle: "Step 03. Motion & Physics",
        engine: "Claude 4.7",
        role: "Senior Engineer",
        timeframe: "5:42 - 7:00",
        description: `Refining the design for "${cleanIdea}" with complex fluid motion, spring dampening physics, and parallax triggers.`,
        prompt: `Using motion/react, inject complex spring physics, staggered fades, and multi-layered perspective scroll triggers for: "${cleanIdea}".`,
        outputSpec: `// Spring-loaded motion parameters:\nexport const customSpring = {\n  type: "spring",\n  stiffness: 110,\n  damping: 12,\n  mass: 1.1\n};\n\n// Interactive dynamic triggers configured for: ${shortIdea}.`
      },
      {
        id: "shipment",
        title: "Antigravity Shipment",
        subtitle: "Step 04. Production Delivery",
        engine: "Antigravity Engine",
        role: "Agentic DevOps",
        timeframe: "4:40 - 5:00",
        description: `Running linting rules, esbuild checks, and deploying the customized "${cleanIdea}" application to the Cloud Run server.`,
        prompt: `Compile, bundle, and deliver the "${cleanIdea}" workflow. Validate live port 3000 mapping and start reverse proxy routing.`,
        outputSpec: `[OK] Local static compiler validation passed.\n[OK] Port 3000 reverse proxy established.\nStatus: Custom layout for "${shortIdea}" compiled successfully.`
      }
    ],
    layers: [
      {
        id: "layer-local-1",
        name: `01. Space Matrix Background`,
        depth: 0.15,
        color: "border-white/5 bg-radial-grid text-blue-400",
        type: "background",
        content: `✦ CORE MATRIX: Customized base grid configured for "${shortIdea}".`
      },
      {
        id: "layer-local-2",
        name: `02. Cosmic Energy Portal`,
        depth: 0.4,
        color: "bg-gradient-to-tr from-violet-500/10 to-indigo-500/10 shadow-violet",
        type: "midground",
        content: "☄ AMBIENT SPATIAL GLOW: Active coordinate blur rendering deep atmospheric light."
      },
      {
        id: "layer-local-3",
        name: `03. Glassmorphic Central Console`,
        depth: 0.7,
        color: "bg-white/5 border-emerald-500/20 backdrop-blur-md shadow-emerald",
        type: "content",
        content: `❏ CENTRAL DASH: Integrated structural viewport displaying "${shortIdea}" stats.`
      },
      {
        id: "layer-local-4",
        name: `04. Typography Title Outline`,
        depth: 1.0,
        color: "text-stroke-emerald text-transparent text-5xl md:text-7xl font-black font-display",
        type: "foreground",
        content: "IMAGINE"
      },
      {
        id: "layer-local-5",
        name: `05. Typography Title Fill`,
        depth: 1.35,
        color: "text-emerald-400 text-5xl md:text-7xl font-black font-display tracking-tight",
        type: "foreground",
        content: "INVENT"
      }
    ]
  };
}

startServer();
