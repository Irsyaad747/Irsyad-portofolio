export type WorldId = "medieval" | "cyber" | "ruins" | "dream" | "prehistoric";
export type ViewId = "exterior" | "hall" | WorldId;

export const WORLD_IDS: WorldId[] = ["medieval", "cyber", "ruins", "dream", "prehistoric"];

export const WORLD_INFO: Record<WorldId, { name: string; board: string; ambience: string }> = {
  medieval: { name: "Medieval", board: "MEDI_V_L", ambience: "medieval" },
  cyber: { name: "Cyber", board: "CY_ER", ambience: "cyber" },
  ruins: { name: "Ancient Ruins", board: "ANCI_NT RU_NS", ambience: "ruins" },
  dream: { name: "Dream", board: "DREA_ WOR_D", ambience: "dream" },
  prehistoric: { name: "Prehistoric", board: "PRE_ISTOR_C", ambience: "prehistoric" },
};

/**
 * Curtain placement in the Grand Hall. Angle 0 = straight ahead (-Z), positive = clockwise.
 */
export const HALL_CURTAIN_RADIUS = 5.6;
export const HALL_CURTAIN_ANGLE: Record<WorldId, number> = {
  medieval: 0,
  cyber: 72,
  ruins: 144,
  dream: -144,
  prehistoric: -72,
};

export function curtainPosition(world: WorldId): [number, number, number] {
  const a = (HALL_CURTAIN_ANGLE[world] * Math.PI) / 180;
  return [Math.sin(a) * HALL_CURTAIN_RADIUS, 0, -Math.cos(a) * HALL_CURTAIN_RADIUS];
}

export type CameraPose = {
  position: [number, number, number];
  yaw: number;
  pitch: number;
  fov: number;
};

/** Stationary first-person camera poses. */
export const VIEW_CAMERA: Record<ViewId, CameraPose> = {
  exterior: { position: [0, 1.35, 11.5], yaw: 0, pitch: 0.17, fov: 55 },
  hall: { position: [0, 1.65, 0], yaw: 0, pitch: 0.02, fov: 65 },
  medieval: { position: [0, 1.6, 2.7], yaw: 0, pitch: 0, fov: 62 },
  cyber: { position: [0, 1.65, 3.6], yaw: 0, pitch: 0.06, fov: 65 },
  ruins: { position: [0, 1.65, 5.2], yaw: 0, pitch: 0, fov: 62 },
  dream: { position: [0, 1.65, 4.2], yaw: 0, pitch: 0.02, fov: 62 },
  prehistoric: { position: [0, 1.6, 2.4], yaw: 0, pitch: 0, fov: 68 },
};

export function isWorld(v: ViewId): v is WorldId {
  return (WORLD_IDS as string[]).includes(v);
}
