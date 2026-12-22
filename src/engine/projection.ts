import { toRadians } from './matrix';
import type { Vec3 } from './vector3';

export interface Point2D {
  x: number;
  y: number;
}

export interface CameraOrientation {
  /** Rotation around the vertical axis, in radians. */
  yaw: number;
  /** Tilt towards the viewer, in radians. */
  pitch: number;
}

export const DEFAULT_CAMERA: CameraOrientation = {
  yaw: toRadians(35),
  pitch: toRadians(18),
};

/**
 * Orthographic projection of a 3D point onto the screen. The scene is turned by
 * yaw then pitch, then flattened; screen y grows downwards, so it is flipped.
 */
export function projectPoint(
  point: Vec3,
  orientation: CameraOrientation = DEFAULT_CAMERA,
): Point2D {
  const cosYaw = Math.cos(orientation.yaw);
  const sinYaw = Math.sin(orientation.yaw);
  const turnedX = point.x * cosYaw - point.z * sinYaw;
  const turnedZ = point.x * sinYaw + point.z * cosYaw;

  const cosPitch = Math.cos(orientation.pitch);
  const sinPitch = Math.sin(orientation.pitch);
  const turnedY = point.y * cosPitch - turnedZ * sinPitch;

  return { x: turnedX, y: -turnedY };
}

export function projectAll(
  points: Vec3[],
  orientation: CameraOrientation = DEFAULT_CAMERA,
): Point2D[] {
  return points.map((point) => projectPoint(point, orientation));
}

export interface FitOptions {
  width: number;
  height: number;
  padding?: number;
}

/** Scales projected points uniformly so they sit inside the given box, centred. */
export function fitPoints(
  points: Point2D[],
  { width, height, padding = 0 }: FitOptions,
): Point2D[] {
  if (points.length === 0 || width <= 0 || height <= 0) {
    return points;
  }

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const availableWidth = Math.max(width - padding * 2, 1);
  const availableHeight = Math.max(height - padding * 2, 1);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const scale = Math.min(availableWidth / spanX, availableHeight / spanY);

  const offsetX = (width - spanX * scale) / 2 - minX * scale;
  const offsetY = (height - spanY * scale) / 2 - minY * scale;

  return points.map((point) => ({
    x: point.x * scale + offsetX,
    y: point.y * scale + offsetY,
  }));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** One SVG path holding every edge, as separate move/line pairs. */
export function pathFromEdges(points: Point2D[], edges: readonly [number, number][]): string {
  return edges
    .map(([from, to]) => {
      const a = points[from];
      const b = points[to];
      return `M${round(a.x)} ${round(a.y)}L${round(b.x)} ${round(b.y)}`;
    })
    .join(' ');
}

export function pathFromPoints(points: Point2D[], close = false): string {
  if (points.length === 0) {
    return '';
  }
  const [first, ...rest] = points;
  const body = rest.map((point) => `L${round(point.x)} ${round(point.y)}`).join('');
  return `M${round(first.x)} ${round(first.y)}${body}${close ? 'Z' : ''}`;
}
