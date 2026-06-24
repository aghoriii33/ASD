import { WorkflowStep, Layer } from './types';

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'reference',
    title: 'Reference Discovery',
    subtitle: 'Step 01. Visual Parsing',
    engine: 'MoonViT K2.6',
    role: 'Vision Encoder Specs',
    timeframe: '1:12 - 1:44',
    description: 'Finding an AI-parseable design that incorporates layered elements, complex overlapping content, and specific typographic hierarchy.',
    prompt: 'Analyze this Pinterest landing page reference. Focus on: Z-index ordering, the precise overlay of the text across the image containers, and the specific negative spacing ratios. Generate a Tailwind layout boundary JSON map.',
    outputSpec: `{
  "viewport": "1024x768",
  "grid": "12-column-asymmetric",
  "layers": [
    { "z": 0, "id": "glow_back", "blur": "120px", "opacity": 0.2 },
    { "z": 10, "id": "sidebar_vertical_rail", "width": "48px" },
    { "z": 20, "id": "hero_text_outline", "stroke": "1px", "size": "110px" },
    { "z": 30, "id": "glass_card_right", "bg": "white/5", "blur": "24px" }
  ]
}`
  },
  {
    id: 'scaffolding',
    title: 'Kimi Scaffolding',
    subtitle: 'Step 02. Structure & Styling',
    engine: 'MoonViT K2.6',
    role: 'Foundation Scaffolder',
    timeframe: '3:40 - 4:40',
    description: 'Using a master prompt to generate the layout foundation, complete with Tailwind styling, custom fonts, borders, and Lenis smooth scroll.',
    prompt: 'Act as a principal UI architect. Take the MoonViT spatial JSON coordinate map and scaffold a React + Tailwind component layout. Add absolute positioning tags, custom fonts, border-white/10 rules, and integrate Lenis for seamless container scroll hooks.',
    outputSpec: `// Kimi Layout Scaffold Output:
<div className="relative w-full h-full bg-[#050505] text-[#F5F5F5] font-sans flex flex-col overflow-hidden">
  <div className="absolute inset-0 opacity-20 pointer-events-none">
    <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600 rounded-full blur-[120px]" />
    <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[150px]" />
  </div>
  <nav className="h-16 flex items-center justify-between px-10 border-b border-white/10 bg-black/20 backdrop-blur-md">
    {/* Navigation Links */}
  </nav>
  {/* Primary 12-column grid containers */}
</div>`
  },
  {
    id: 'refinement',
    title: 'Claude Refinement',
    subtitle: 'Step 03. Motion & Physics',
    engine: 'Claude 4.7',
    role: 'Senior Engineer',
    timeframe: '5:42 - 7:00',
    description: 'Injecting physics-based scroll triggers, fluid parallax formulas, spring dampening curves, and stagger entry animations in a single, high-priority pass.',
    prompt: 'Implement scroll-linked parallax animations for the layered card layout. Introduce a lerp-based physics interpolation for smooth scroll delta tracking. Create a stagger entrance reveal for the headline elements with precise index-based delay offsets using motion/react.',
    outputSpec: `// Claude 4.7 Motion Engine:
const lerp = (start: number, end: number, amt: number) => (1 - amt) * start + amt * end;

export function useParallaxPhysics(targetScrollY: number, parameters: SimParameters) {
  const [scrollY, setScrollY] = useState(0);
  
  useEffect(() => {
    let rId: number;
    const update = () => {
      setScrollY(prev => {
        const delta = targetScrollY - prev;
        if (Math.abs(delta) < 0.01) return targetScrollY;
        return prev + delta * parameters.lerpFactor;
      });
      rId = requestAnimationFrame(update);
    };
    rId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rId);
  }, [targetScrollY, parameters.lerpFactor]);

  return scrollY;
}`
  },
  {
    id: 'shipment',
    title: 'Antigravity Shipment',
    subtitle: 'Step 04. Production Delivery',
    engine: 'Antigravity Engine',
    role: 'Agentic DevOps',
    timeframe: '4:40 - 5:00',
    description: 'Refining and packaging the complete UI layout, assets, and components into a production-grade, highly optimized deployable environment.',
    prompt: 'Compile and bundle the compiled Vite application. Verify all Tailwind directives, check typescript definitions, and configure the optimal server.ts reverse proxy. Deploy to the server container and boot with production-grade compression.',
    outputSpec: `[OK] Linting check: 0 warnings, 0 errors
[OK] Bundling client assets...
[OK] Bundling server.ts using esbuild...
[OK] Writing output to /dist/server.cjs
[OK] Starting server on port 3000...
[OK] Connected to Antigravity Ingress Routing.
Status: Deployment optimal. Live Preview Active.`
  }
];

export const INITIAL_LAYERS: Layer[] = [
  {
    id: 'layer-bg-grid',
    name: '01. Structural Grid & Stars',
    depth: 0.15,
    color: 'border-white/5 bg-radial-grid',
    type: 'background',
    content: '✦ BACKGROUND SPACE: Coordinates grid mapping the 12-column layout boundaries.'
  },
  {
    id: 'layer-glow-orbs',
    name: '02. Ambient Energy Orbs',
    depth: 0.35,
    color: 'bg-emerald-500/10 shadow-emerald',
    type: 'midground',
    content: '☀ AMBIENT BLUR: Glow points providing depth and glassmorphism backlighting.'
  },
  {
    id: 'layer-glass-cards',
    name: '03. Glassmorphic Deck Panels',
    depth: 0.65,
    color: 'bg-white/5 border-white/10 backdrop-blur-md',
    type: 'content',
    content: '❏ CARDS DECK: Mid-depth layout panels containing information and parameters.'
  },
  {
    id: 'layer-headline-outline',
    name: '04. Display Typography Outline',
    depth: 0.95,
    color: 'text-stroke-white text-transparent text-6xl md:text-8xl font-black font-display',
    type: 'foreground',
    content: 'REASONING'
  },
  {
    id: 'layer-headline-fill',
    name: '05. Display Typography Foreground',
    depth: 1.3,
    color: 'text-white text-6xl md:text-8xl font-black font-display tracking-tight',
    type: 'foreground',
    content: 'SPATIAL'
  }
];
