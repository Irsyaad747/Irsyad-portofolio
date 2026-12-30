export type WorldId = "medieval" | "cyber" | "ruins" | "dream" | "prehistoric";
export type ViewId = "exterior" | "hall" | WorldId;

export const WORLD_IDS: WorldId[] = ["medieval", "cyber", "ruins", "dream", "prehistoric"];

export const WORLD_INFO: Record<WorldId, { name: string; board: string; ambience: string }> = {
  medieval: { name: "Medieval", board: "MEDIEVAL", ambience: "medieval" },
  cyber: { name: "Cyber", board: "CYBER", ambience: "cyber" },
  ruins: { name: "Ancient Ruins", board: "ANCIENT RUINS", ambience: "ruins" },
  dream: { name: "Dream", board: "DREAM WORLD", ambience: "dream" },
  prehistoric: { name: "Prehistoric", board: "PREHISTORIC", ambience: "prehistoric" },
};

/**
 * Curtain placement in the Grand Hall. Angle 0 = straight ahead (-Z), positive = clockwise.
 */
export const HALL_CURTAIN_RADIUS = 8.2;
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
  exterior: { position: [0, 1.4, 12.6], yaw: 0, pitch: 0.15, fov: 58 },
  hall: { position: [0, 1.65, 0], yaw: 0, pitch: 0.03, fov: 68 },
  medieval: { position: [0, 1.55, 2.25], yaw: -0.12, pitch: 0, fov: 76 },
  cyber: { position: [0, 1.65, 2.6], yaw: 0, pitch: -0.1, fov: 72 },
  ruins: { position: [0, 1.65, 5.0], yaw: 0, pitch: 0, fov: 64 },
  dream: { position: [0, 1.65, 4.2], yaw: 0, pitch: 0.02, fov: 62 },
  prehistoric: { position: [0, 1.65, 3.4], yaw: 0, pitch: 0, fov: 72 },
};

/** Base position of the Greek portal in the Ancient Ruins temple. */
export const RUINS_PORTAL_POS: [number, number, number] = [3.5, 0, -7.3];

export function isWorld(v: ViewId): v is WorldId {
  return (WORLD_IDS as string[]).includes(v);
}
