// Shared helpers for episode shot scripts.
import { THREE, clamp, lerp, sstep, ease, easeOut, easeOutBack } from './core.js';
import { POSES, blendPose } from './chars.js';
export { clamp, lerp, sstep, ease, easeOut, easeOutBack, POSES, blendPose, THREE };
export const PI = Math.PI;
export const faceTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
export function handPos(ch, side = 'r') { ch.root.updateMatrixWorld(true); return ch.j[side + 'Hand'].getWorldPosition(new THREE.Vector3()); }
export function headPos(ch) { ch.root.updateMatrixWorld(true); return ch.j.head.getWorldPosition(new THREE.Vector3()); }
export const P = (a, b, k) => { const A = typeof a === 'string' ? POSES[a] : a, B = typeof b === 'string' ? POSES[b] : b; if (!B || (typeof b !== 'string' && Object.keys(B).length === 0)) return blendPose(A, A, 0); return blendPose(A, B, clamp(k)); };
export const mixV = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k)));
// project a world point to overlay pixel coords
export function toScreen(cam, v) { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * 1080, y: (-p.y * 0.5 + 0.5) * 1920 }; }
