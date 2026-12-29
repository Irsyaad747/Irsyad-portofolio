import type { PerspectiveCamera } from "three";

export const cameraRef: { current: PerspectiveCamera | null } = { current: null };
