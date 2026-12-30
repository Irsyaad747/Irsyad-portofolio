/** Scripted camera moves shared between scene objects and the camera rig. */

export type CamPose = {
  position: [number, number, number];
  yaw: number;
  pitch: number;
  fov?: number;
};

export type CamStep = CamPose & { duration?: number };

export type CameraController = {
  focus: (
    steps: CamStep[],
    opts?: { lock?: boolean; duration?: number; onComplete?: () => void },
  ) => void;
  release: (opts?: { duration?: number }) => void;
  lock: (locked: boolean) => void;
};

export const cameraCtl: { current: CameraController | null } = { current: null };

/** Pose looking from `position` at `target`; `side` shifts the target right so the subject sits left of centre. */
export function lookPose(
  position: [number, number, number],
  target: [number, number, number],
  fov = 60,
  side = 0,
): CamPose {
  let dx = target[0] - position[0];
  const dy = target[1] - position[1];
  let dz = target[2] - position[2];
  const hlen = Math.hypot(dx, dz) || 1;
  const rx = -dz / hlen;
  const rz = dx / hlen;
  dx += rx * side;
  dz += rz * side;
  const yaw = Math.atan2(-dx, -dz);
  const pitch = Math.atan2(dy, Math.hypot(dx, dz));
  return { position, yaw, pitch, fov };
}
