export type Vec3 = [number, number, number];

export interface SpawnDef {
  position: Vec3;
  headingDeg: number;
}

export interface RampDef {
  /** Center of the ramp footprint on the ground. */
  position: Vec3;
  width: number;
  length: number;
  /** Height of the high edge above the ground. */
  height: number;
  headingDeg: number;
  color: number;
}

export interface BoxDef {
  position: Vec3;
  size: Vec3;
  headingDeg: number;
  color: number;
}

export interface TreeDef {
  position: Vec3;
  scale: number;
}

export interface CheckpointDef {
  position: Vec3;
  radius: number;
}

export interface RouteDef {
  id: string;
  name: string;
  color: number;
  checkpoints: CheckpointDef[];
}

export interface MapData {
  spawn: SpawnDef;
  groundSize: number;
  groundColor: number;
  ramps: RampDef[];
  boxes: BoxDef[];
  trees: TreeDef[];
  routes: RouteDef[];
}

/**
 * The whole map lives in this data file so layout changes never touch
 * system code.
 */
export const mapData: MapData = {
  spawn: { position: [0, 1.5, -10], headingDeg: 0 },
  groundSize: 400,
  groundColor: 0x6fbf63,

  ramps: [
    { position: [0, 0, 40], width: 10, length: 18, height: 4, headingDeg: 0, color: 0xf2a541 },
    { position: [40, 0, 80], width: 9, length: 16, height: 5, headingDeg: 45, color: 0xef6351 },
    { position: [-50, 0, 60], width: 12, length: 22, height: 6, headingDeg: -30, color: 0x4d9de0 },
    { position: [70, 0, -20], width: 8, length: 14, height: 3.5, headingDeg: 180, color: 0xf2a541 },
    { position: [-70, 0, -40], width: 10, length: 18, height: 4.5, headingDeg: 135, color: 0x9b5de5 },
    { position: [20, 0, -80], width: 14, length: 26, height: 7, headingDeg: 90, color: 0xef6351 },
  ],

  boxes: [
    { position: [25, 0, 15], size: [2, 2, 2], headingDeg: 15, color: 0xc08552 },
    { position: [28, 0, 15], size: [2, 2, 2], headingDeg: -10, color: 0xc08552 },
    { position: [26.5, 2, 15], size: [2, 2, 2], headingDeg: 5, color: 0xa56336 },
    { position: [-30, 0, -20], size: [3, 1.5, 3], headingDeg: 0, color: 0xc08552 },
    { position: [55, 0, 50], size: [2.5, 2.5, 2.5], headingDeg: 30, color: 0xa56336 },
  ],

  trees: [
    { position: [15, 0, 25], scale: 1 },
    { position: [-20, 0, 35], scale: 1.4 },
    { position: [-35, 0, 10], scale: 0.9 },
    { position: [60, 0, 10], scale: 1.2 },
    { position: [80, 0, 60], scale: 1 },
    { position: [-80, 0, 20], scale: 1.3 },
    { position: [-15, 0, -50], scale: 1.1 },
    { position: [45, 0, -55], scale: 0.8 },
    { position: [90, 0, -60], scale: 1.2 },
    { position: [-60, 0, 90], scale: 1 },
    { position: [10, 0, 95], scale: 1.5 },
    { position: [-90, 0, -80], scale: 1.1 },
  ],

  routes: [
    {
      id: 'ramp-run',
      name: 'Ruta de las rampas',
      color: 0xffd166,
      checkpoints: [
        { position: [0, 2, 20], radius: 7 },
        { position: [0, 6, 55], radius: 8 },
        { position: [20, 2, 70], radius: 7 },
        { position: [40, 7, 95], radius: 8 },
        { position: [10, 2, 110], radius: 7 },
        { position: [-30, 2, 90], radius: 7 },
        { position: [-50, 8, 75], radius: 8 },
        { position: [-30, 2, 30], radius: 7 },
      ],
    },
    {
      id: 'perimeter',
      name: 'Circuito perimetral',
      color: 0x06d6a0,
      checkpoints: [
        { position: [30, 2, -10], radius: 8 },
        { position: [90, 2, 10], radius: 8 },
        { position: [110, 2, 60], radius: 8 },
        { position: [60, 2, 110], radius: 8 },
        { position: [-10, 2, 130], radius: 8 },
        { position: [-80, 2, 100], radius: 8 },
        { position: [-110, 2, 30], radius: 8 },
        { position: [-90, 2, -50], radius: 8 },
        { position: [-20, 2, -90], radius: 8 },
        { position: [30, 2, -50], radius: 8 },
      ],
    },
  ],
};
