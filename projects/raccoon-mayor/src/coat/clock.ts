// The film clock and shot info, set once per frame before the scene is drawn (T = seconds into the film, 0 for the storyboard).
// mouth = how open a speaking mouth is (0..3); who = the look that speaks now; cr = seeds of the critters that speak now
export const CLK: { T: number; mouth: number; who: unknown[]; cr: number[]; turn: number; glow: number; cloud: string; cam: [number, number]; pass?: boolean } = { T: 0, mouth: 0, who: [], cr: [], turn: 0, glow: 0, cloud: "#ffffff", cam: [0, 12] };
