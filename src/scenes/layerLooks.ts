/** The colours the Mining Scene paints one depth layer in. */
export interface LayerLook {
  /** The cave behind the miner, and the darker patches on it. */
  readonly wall: string;
  readonly wallPatches: string;
  /** Glowing shards on the cave wall, if the layer has any. */
  readonly shards: string | null;
  /** The rock face the miner Digs at: its fill, its edge and the darker seam in it. */
  readonly rock: string;
  readonly rockEdge: string;
  readonly rockSeam: string;
  /** The floor: its fill, its top edge and its darker bands. */
  readonly floor: string;
  readonly floorEdge: string;
  readonly floorBands: string;
  /** The timber frame holding up the tunnel, and its shadow. */
  readonly timber: string;
  readonly timberShadow: string;
}

/** One look per depth layer, from the first one down. */
const LAYER_LOOKS: readonly LayerLook[] = [
  {
    wall: "#241c16",
    wallPatches: "#2c221b",
    shards: null,
    rock: "#5d4b3c",
    rockEdge: "#76604c",
    rockSeam: "#4e3e31",
    floor: "#4a3a2d",
    floorEdge: "#5c4938",
    floorBands: "#3e3026",
    timber: "#6b4a2b",
    timberShadow: "#4a321d",
  },
  {
    wall: "#1b1d22",
    wallPatches: "#252830",
    shards: null,
    rock: "#62666f",
    rockEdge: "#8a8f99",
    rockSeam: "#4b4f57",
    floor: "#3b3e45",
    floorEdge: "#52565e",
    floorBands: "#30333a",
    timber: "#5a4632",
    timberShadow: "#3d2f22",
  },
  {
    wall: "#161329",
    wallPatches: "#211c3d",
    shards: "#8fe3ff",
    rock: "#4a4374",
    rockEdge: "#7d73c4",
    rockSeam: "#38325e",
    floor: "#2c2849",
    floorEdge: "#433c6e",
    floorBands: "#221f3a",
    timber: "#5a4466",
    timberShadow: "#3a2b44",
  },
];

/** The look of a layer. A layer deeper than every look keeps the deepest one. */
export function layerLook(depth: number): LayerLook {
  return LAYER_LOOKS[Math.min(depth, LAYER_LOOKS.length - 1)]!;
}
