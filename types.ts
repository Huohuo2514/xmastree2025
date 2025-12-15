import { Vector3 } from 'three';

export enum AppState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED',
}

export enum HandGesture {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  UNKNOWN = 'UNKNOWN',
}

export interface VisionData {
  gesture: HandGesture;
  handPosition: { x: number; y: number }; // Normalized 0-1
}

export interface ParticleData {
  id: number;
  chaosPos: Vector3;
  targetPos: Vector3;
  speed: number;
  color: string;
  size: number;
}
