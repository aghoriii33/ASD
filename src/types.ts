export interface Layer {
  id: string;
  name: string;
  depth: number;
  color: string;
  type: 'background' | 'midground' | 'content' | 'foreground';
  content: string;
}

export type StepId = 'reference' | 'scaffolding' | 'refinement' | 'shipment';

export interface WorkflowStep {
  id: StepId;
  title: string;
  subtitle: string;
  engine: string;
  role: string;
  timeframe: string;
  description: string;
  prompt: string;
  outputSpec: string;
}

export interface SimParameters {
  lerpFactor: number;
  springTension: number;
  springDamping: number;
  staggerDelay: number;
  layerDepthMultiplier: number;
  ambientOpacity: number;
  enableMouseParallax: boolean;
}

export interface LogMessage {
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
}
