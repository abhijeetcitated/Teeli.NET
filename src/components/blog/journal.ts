import type { BlogPost } from '@/lib/blog';

export const topics = {
  film: 'Film & animation',
  ai: 'AI workflows',
  models: '3D design',
  printing: '3D printing',
  architecture: 'Architecture',
} as const;
export type Topic = keyof typeof topics;
export type Format = 'Guide' | 'Breakdown' | 'Fix' | 'Comparison' | 'Explainer';

// Presentation only. Titles, destinations and article media stay in the blog source.
const cards: Record<string, [Topic, Format, string, boolean]> = {
  'claude-blender-animation': ['film', 'Breakdown', '23.webp', true],
  'blender-animation-sound-sync': ['film', 'Guide', '5.webp', true],
  'story-research-to-blender-storyboard': ['film', 'Guide', '12.webp', true],
  'youtube-multi-language-audio-timing': ['film', 'Guide', '13.webp', true],
  'blender-camera-skill-preset': ['film', 'Guide', '7.webp', true],
  'blender-free-camera-navigation': ['film', 'Guide', '18.webp', true],
  'blender-camera-movement-product': ['film', 'Comparison', '27.webp', true],
  'ai-product-animation-blender': ['film', 'Guide', '33.webp', true],
  'blender-to-ai-video-seedance': ['film', 'Guide', '37.webp', true],
  'claude-vs-gpt-astra-blender': ['ai', 'Comparison', '3.webp', true],
  'ai-product-video-vs-blender': ['ai', 'Comparison', '15.webp', true],
  'ai-for-blender': ['ai', 'Guide', '6.webp', true],
  'blender-ai-addons-agents-python': ['ai', 'Guide', '2.webp', true],
  'blender-mcp-codex-camera': ['ai', 'Guide', '19.webp', true],
  'blender-mcp-connection-errors': ['ai', 'Fix', '20.webp', true],
  'blender-mcp-gemini-other-clients': ['ai', 'Guide', '21.webp', true],
  'blender-mcp-setup': ['ai', 'Guide', '8.webp', true],
  'chatgpt-blender-workflow': ['ai', 'Guide', '22.webp', true],
  'claude-code-blender-mcp': ['ai', 'Guide', '24.webp', true],
  'gpt-6-3-astra-blender': ['ai', 'Guide', '28.webp', true],
  'gpt-ada-blender': ['ai', 'Breakdown', '29.webp', true],
  'blender-ki-claude-verbinden': ['ai', 'Guide', '11.webp', true],
  'blender-comfyui-product-background': ['ai', 'Guide', '36.webp', true],
  'claude-3d-modeling-blender': ['ai', 'Breakdown', '38.webp', true],
  'connect-claude-to-blender': ['ai', 'Fix', '39.webp', true],
  'higgsfield-blender-plugin': ['ai', 'Fix', '40.webp', true],
  'agentic-ai-architecture-use-cases-risks-2025': ['ai', 'Explainer', '50.webp', false],
  '3d-product-rendering-process-tools-visualization': ['models', 'Guide', '10.webp', true],
  'ai-3d-modeling-blender': ['models', 'Guide', '14.webp', true],
  'ai-textures-blender': ['models', 'Fix', '16.webp', true],
  'blender-ai-lighting-render': ['models', 'Guide', '17.webp', true],
  'blender-product-animation-rodin': ['models', 'Breakdown', '25.webp', true],
  'fix-non-manifold-edges-blender': ['models', 'Fix', '26.webp', true],
  'blender-ai-game-prop-roblox-unity': ['models', 'Guide', '34.webp', true],
  'blender-alt-r-alt-s-not-working': ['models', 'Fix', '35.webp', true],
  'neural-rendering-workflow-2026': ['models', 'Explainer', '44.webp', false],
  '3d-visualizer-role-workflow-tools-career-2025': ['models', 'Explainer', '47.webp', false],
  'how-much-does-it-cost-to-3d-print-something': ['printing', 'Breakdown', '41.webp', false],
  'how-to-price-3d-prints': ['printing', 'Guide', '42.webp', false],
  'bambu-studio-non-manifold-edges-troubleshooting-2026': ['printing', 'Fix', '43.webp', false],
  'mesh-repair': ['printing', 'Fix', '9.webp', false],
  'architect-sketch-why-matters-key-types-improve-skill-2025': ['architecture', 'Guide', '51.webp', false],
  'room-3d-model-step-by-step-workflow-formats-tools-2025': ['architecture', 'Guide', '30.webp', false],
  'interior-rendering-complete-guide': ['architecture', 'Guide', '31.webp', false],
  'rendered-floor-plan-definition-benefits-workflow-2027': ['architecture', 'Explainer', '32.webp', false],
  'realistic-rooms-techniques-lighting-composition-photoreal-renders-2025': [
    'architecture',
    'Guide',
    '45.webp',
    false,
  ],
  '3d-rendering-house-complete-guide': ['architecture', 'Explainer', '46.webp', false],
  'rendering-drawing-definition-purpose-workflow-architectural-visualisation-2025': [
    'architecture',
    'Guide',
    '48.webp',
    false,
  ],
  '3d-building-designer-skills-tools-workflow-career-growth-2025': ['architecture', 'Explainer', '49.webp', false],
};
export function presentation({ slug, image, thumbnail }: Pick<BlogPost, 'slug' | 'image' | 'thumbnail'>) {
  const data = Object.hasOwn(cards, slug) ? cards[slug] : undefined;
  if (!data)
    return {
      topic: 'models' as Topic,
      format: 'Guide' as Format,
      picture: image || thumbnail || '/blog/100-points/ring-poster.webp',
      guides: false,
    };
  const [topic, format, file, guides] = data;
  return { topic, format, picture: '/teeli/blog/thumbs/' + file, guides };
}
