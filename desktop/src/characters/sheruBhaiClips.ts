import * as THREE from 'three';
import { CanonicalAnimationState } from './types';

type EulerTuple = [number, number, number];
type BonePoseMap = Record<string, EulerTuple>;

interface KeyframePose {
  time: number;
  hipsOffset?: [number, number, number];
  bones: BonePoseMap;
}

function collectBoneRestPoses(root: THREE.Object3D): Map<string, { pos: THREE.Vector3; quat: THREE.Quaternion }> {
  const map = new Map<string, { pos: THREE.Vector3; quat: THREE.Quaternion }>();
  root.traverse((obj) => {
    if ((obj as THREE.Bone).isBone || obj.type === 'Bone') {
      map.set(obj.name, {
        pos: obj.position.clone(),
        quat: obj.quaternion.clone(),
      });
    }
  });
  return map;
}

function buildClipFromPoses(
  name: string,
  duration: number,
  keyframes: KeyframePose[],
  restPoses: Map<string, { pos: THREE.Vector3; quat: THREE.Quaternion }>
): THREE.AnimationClip {
  const times = keyframes.map((k) => k.time);
  const boneNames = new Set<string>();
  let hasHipsOffset = false;

  for (const kf of keyframes) {
    if (kf.hipsOffset) hasHipsOffset = true;
    for (const b of Object.keys(kf.bones)) {
      if (restPoses.has(b)) boneNames.add(b);
    }
  }

  const tracks: THREE.KeyframeTrack[] = [];
  const tempEuler = new THREE.Euler(0, 0, 0, 'XYZ');
  const tempDeltaQuat = new THREE.Quaternion();
  const tempFinalQuat = new THREE.Quaternion();

  for (const boneName of boneNames) {
    const rest = restPoses.get(boneName)!;
    const values: number[] = [];
    for (const kf of keyframes) {
      const rot = kf.bones[boneName] || [0, 0, 0];
      tempEuler.set(rot[0], rot[1], rot[2], 'XYZ');
      tempDeltaQuat.setFromEuler(tempEuler);
      tempFinalQuat.copy(rest.quat).multiply(tempDeltaQuat);
      values.push(tempFinalQuat.x, tempFinalQuat.y, tempFinalQuat.z, tempFinalQuat.w);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values));
  }

  if (hasHipsOffset && restPoses.has('mixamorigHips')) {
    const hipsRest = restPoses.get('mixamorigHips')!.pos;
    const posValues: number[] = [];
    for (const kf of keyframes) {
      const off = kf.hipsOffset || [0, 0, 0];
      posValues.push(hipsRest.x + off[0], hipsRest.y + off[1], hipsRest.z + off[2]);
    }
    tracks.push(new THREE.VectorKeyframeTrack('mixamorigHips.position', times, posValues));
  }

  return new THREE.AnimationClip(name, duration, tracks);
}

/**
 * Generates anatomically natural, rig-compatible THREE.AnimationClips for any
 * canonical actions not embedded in Sheru Bhai's GLB files.
 */
export function buildSheruBhaiMissingClips(
  baseScene: THREE.Object3D
): Partial<Record<CanonicalAnimationState, THREE.AnimationClip>> {
  const rest = collectBoneRestPoses(baseScene);
  if (!rest.has('mixamorigHips') || !rest.has('mixamorigSpine')) {
    return {};
  }

  const clips: Partial<Record<CanonicalAnimationState, THREE.AnimationClip>> = {};

  // 1. IDLE (3.2s smooth breathing & relaxed posture loop)
  clips.IDLE = buildClipFromPoses(
    'sheru_idle_loop',
    3.2,
    [
      {
        time: 0.0,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigSpine: [0.02, 0, 0],
          mixamorigSpine2: [-0.02, 0, 0],
          mixamorigHead: [0.02, 0.02, 0],
          mixamorigLeftArm: [0.04, 0, 0.08],
          mixamorigRightArm: [0.04, 0, -0.08],
          mixamorigLeftForeArm: [-0.14, 0, 0],
          mixamorigRightForeArm: [-0.14, 0, 0],
        },
      },
      {
        time: 1.6,
        hipsOffset: [0, 0.006, 0],
        bones: {
          mixamorigSpine: [-0.02, 0.02, 0],
          mixamorigSpine2: [-0.04, 0, 0.01],
          mixamorigHead: [-0.02, -0.03, 0.01],
          mixamorigLeftArm: [0.06, 0, 0.11],
          mixamorigRightArm: [0.06, 0, -0.11],
          mixamorigLeftForeArm: [-0.18, 0, 0],
          mixamorigRightForeArm: [-0.18, 0, 0],
        },
      },
      {
        time: 3.2,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigSpine: [0.02, 0, 0],
          mixamorigSpine2: [-0.02, 0, 0],
          mixamorigHead: [0.02, 0.02, 0],
          mixamorigLeftArm: [0.04, 0, 0.08],
          mixamorigRightArm: [0.04, 0, -0.08],
          mixamorigLeftForeArm: [-0.14, 0, 0],
          mixamorigRightForeArm: [-0.14, 0, 0],
        },
      },
    ],
    rest
  );

  // 2. TALK (2.4s conversational nodding & subtle hand poise)
  clips.TALK = buildClipFromPoses(
    'sheru_talk_loop',
    2.4,
    [
      {
        time: 0.0,
        bones: {
          mixamorigSpine1: [0.02, 0.02, 0],
          mixamorigNeck: [0.02, 0.04, 0],
          mixamorigHead: [0.04, 0.04, 0.02],
          mixamorigLeftArm: [-0.18, 0, 0.14],
          mixamorigRightArm: [-0.22, 0, -0.16],
          mixamorigLeftForeArm: [-0.55, 0, 0],
          mixamorigRightForeArm: [-0.62, 0, 0],
        },
      },
      {
        time: 0.8,
        bones: {
          mixamorigSpine1: [-0.02, -0.03, 0],
          mixamorigNeck: [-0.02, -0.04, 0],
          mixamorigHead: [-0.05, -0.05, -0.02],
          mixamorigLeftArm: [-0.24, 0.05, 0.18],
          mixamorigRightArm: [-0.30, -0.06, -0.22],
          mixamorigLeftForeArm: [-0.68, 0, 0],
          mixamorigRightForeArm: [-0.78, 0, 0],
        },
      },
      {
        time: 1.6,
        bones: {
          mixamorigSpine1: [0.01, 0.03, 0],
          mixamorigNeck: [0.03, 0.03, 0],
          mixamorigHead: [0.05, 0.06, 0.03],
          mixamorigLeftArm: [-0.26, 0.04, 0.20],
          mixamorigRightArm: [-0.18, -0.02, -0.14],
          mixamorigLeftForeArm: [-0.74, 0, 0],
          mixamorigRightForeArm: [-0.52, 0, 0],
        },
      },
      {
        time: 2.4,
        bones: {
          mixamorigSpine1: [0.02, 0.02, 0],
          mixamorigNeck: [0.02, 0.04, 0],
          mixamorigHead: [0.04, 0.04, 0.02],
          mixamorigLeftArm: [-0.18, 0, 0.14],
          mixamorigRightArm: [-0.22, 0, -0.16],
          mixamorigLeftForeArm: [-0.55, 0, 0],
          mixamorigRightForeArm: [-0.62, 0, 0],
        },
      },
    ],
    rest
  );

  // 3. TALK_GESTURE (3.0s expressive speaking with alternating arm/hand gestures)
  clips.TALK_GESTURE = buildClipFromPoses(
    'sheru_talk_gesture_loop',
    3.0,
    [
      {
        time: 0.0,
        bones: {
          mixamorigSpine1: [0.03, 0.05, 0],
          mixamorigSpine2: [0.02, 0.05, 0],
          mixamorigHead: [0.04, 0.06, 0.03],
          mixamorigLeftArm: [-0.35, 0.12, 0.26],
          mixamorigRightArm: [-0.28, -0.08, -0.20],
          mixamorigLeftForeArm: [-0.95, 0, 0],
          mixamorigRightForeArm: [-0.75, 0, 0],
        },
      },
      {
        time: 0.9,
        bones: {
          mixamorigSpine1: [-0.02, -0.06, 0.02],
          mixamorigSpine2: [-0.02, -0.06, 0.02],
          mixamorigHead: [-0.04, -0.08, -0.03],
          mixamorigLeftArm: [-0.24, 0.06, 0.18],
          mixamorigRightArm: [-0.56, -0.18, -0.36],
          mixamorigLeftForeArm: [-0.70, 0, 0],
          mixamorigRightForeArm: [-1.05, 0, 0],
          mixamorigRightHand: [0, 0, -0.20],
        },
      },
      {
        time: 1.9,
        bones: {
          mixamorigSpine1: [0.02, 0.07, -0.02],
          mixamorigSpine2: [0.03, 0.07, -0.02],
          mixamorigHead: [0.06, 0.09, 0.04],
          mixamorigLeftArm: [-0.58, 0.18, 0.36],
          mixamorigRightArm: [-0.32, -0.10, -0.22],
          mixamorigLeftForeArm: [-1.08, 0, 0],
          mixamorigRightForeArm: [-0.82, 0, 0],
          mixamorigLeftHand: [0, 0, 0.20],
        },
      },
      {
        time: 3.0,
        bones: {
          mixamorigSpine1: [0.03, 0.05, 0],
          mixamorigSpine2: [0.02, 0.05, 0],
          mixamorigHead: [0.04, 0.06, 0.03],
          mixamorigLeftArm: [-0.35, 0.12, 0.26],
          mixamorigRightArm: [-0.28, -0.08, -0.20],
          mixamorigLeftForeArm: [-0.95, 0, 0],
          mixamorigRightForeArm: [-0.75, 0, 0],
        },
      },
    ],
    rest
  );

  // 4. LAUGH_HARD (2.8s hearty belly laugh & smooth return)
  clips.LAUGH_HARD = buildClipFromPoses(
    'sheru_laugh_hard',
    2.8,
    [
      {
        time: 0.0,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigSpine: [0, 0, 0],
          mixamorigHead: [0, 0, 0],
        },
      },
      {
        time: 0.45,
        hipsOffset: [0, -0.025, 0],
        bones: {
          mixamorigSpine: [-0.14, 0, 0],
          mixamorigSpine1: [-0.14, 0.05, 0],
          mixamorigSpine2: [-0.12, 0, 0],
          mixamorigHead: [-0.24, 0.08, 0.04],
          mixamorigLeftArm: [-0.45, 0.25, 0.22],
          mixamorigRightArm: [-0.45, -0.25, -0.22],
          mixamorigLeftForeArm: [-1.15, 0, 0],
          mixamorigRightForeArm: [-1.15, 0, 0],
          mixamorigLeftUpLeg: [-0.18, 0, 0],
          mixamorigRightUpLeg: [-0.18, 0, 0],
          mixamorigLeftLeg: [0.32, 0, 0],
          mixamorigRightLeg: [0.32, 0, 0],
        },
      },
      {
        time: 1.0,
        hipsOffset: [0, -0.012, 0],
        bones: {
          mixamorigSpine: [-0.08, 0, 0.03],
          mixamorigSpine1: [-0.10, -0.06, 0],
          mixamorigSpine2: [-0.10, 0, 0],
          mixamorigHead: [-0.18, -0.10, -0.05],
          mixamorigLeftArm: [-0.38, 0.20, 0.28],
          mixamorigRightArm: [-0.38, -0.20, -0.28],
          mixamorigLeftForeArm: [-0.95, 0, 0],
          mixamorigRightForeArm: [-0.95, 0, 0],
          mixamorigLeftUpLeg: [-0.12, 0, 0],
          mixamorigRightUpLeg: [-0.12, 0, 0],
          mixamorigLeftLeg: [0.22, 0, 0],
          mixamorigRightLeg: [0.22, 0, 0],
        },
      },
      {
        time: 1.65,
        hipsOffset: [0, -0.025, 0],
        bones: {
          mixamorigSpine: [-0.16, 0, -0.03],
          mixamorigSpine1: [-0.14, 0.06, 0],
          mixamorigSpine2: [-0.14, 0, 0],
          mixamorigHead: [-0.26, 0.10, 0.05],
          mixamorigLeftArm: [-0.48, 0.26, 0.24],
          mixamorigRightArm: [-0.48, -0.26, -0.24],
          mixamorigLeftForeArm: [-1.18, 0, 0],
          mixamorigRightForeArm: [-1.18, 0, 0],
          mixamorigLeftUpLeg: [-0.18, 0, 0],
          mixamorigRightUpLeg: [-0.18, 0, 0],
          mixamorigLeftLeg: [0.32, 0, 0],
          mixamorigRightLeg: [0.32, 0, 0],
        },
      },
      {
        time: 2.8,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigSpine: [0, 0, 0],
          mixamorigSpine1: [0, 0, 0],
          mixamorigSpine2: [0, 0, 0],
          mixamorigHead: [0, 0, 0],
          mixamorigLeftArm: [0, 0, 0],
          mixamorigRightArm: [0, 0, 0],
          mixamorigLeftForeArm: [0, 0, 0],
          mixamorigRightForeArm: [0, 0, 0],
          mixamorigLeftUpLeg: [0, 0, 0],
          mixamorigRightUpLeg: [0, 0, 0],
          mixamorigLeftLeg: [0, 0, 0],
          mixamorigRightLeg: [0, 0, 0],
        },
      },
    ],
    rest
  );

  // 5. PUNCH (1.3s wind-up, fast right cross & smooth recovery)
  clips.PUNCH = buildClipFromPoses(
    'sheru_punch',
    1.3,
    [
      {
        time: 0.0,
        hipsOffset: [0, 0, 0],
        bones: {},
      },
      {
        time: 0.32,
        hipsOffset: [0, -0.02, -0.02],
        bones: {
          mixamorigHips: [0, -0.22, 0],
          mixamorigSpine: [0.05, -0.18, 0],
          mixamorigSpine2: [0.05, -0.16, 0],
          mixamorigHead: [0.02, 0.35, 0],
          mixamorigRightArm: [0.42, 0, -0.35],
          mixamorigRightForeArm: [-1.25, 0, 0],
          mixamorigLeftArm: [-0.62, 0.25, 0.25],
          mixamorigLeftForeArm: [-1.10, 0, 0],
          mixamorigLeftUpLeg: [-0.22, 0, 0],
          mixamorigLeftLeg: [0.34, 0, 0],
          mixamorigRightUpLeg: [0.18, 0, 0],
          mixamorigRightLeg: [0.18, 0, 0],
        },
      },
      {
        time: 0.56,
        hipsOffset: [0, -0.025, 0.05],
        bones: {
          mixamorigHips: [0, 0.28, 0],
          mixamorigSpine: [0.14, 0.24, 0],
          mixamorigSpine2: [0.12, 0.22, 0],
          mixamorigHead: [-0.08, -0.42, 0],
          mixamorigRightShoulder: [0, 0.20, 0],
          mixamorigRightArm: [-1.48, 0, -0.08],
          mixamorigRightForeArm: [-0.05, 0, 0],
          mixamorigLeftArm: [-0.48, 0.20, 0.25],
          mixamorigLeftForeArm: [-1.18, 0, 0],
          mixamorigLeftUpLeg: [-0.30, 0, 0],
          mixamorigLeftLeg: [0.42, 0, 0],
          mixamorigRightUpLeg: [0.22, 0, 0],
          mixamorigRightLeg: [0.12, 0, 0],
        },
      },
      {
        time: 0.85,
        hipsOffset: [0, -0.015, 0.03],
        bones: {
          mixamorigHips: [0, 0.22, 0],
          mixamorigSpine: [0.10, 0.18, 0],
          mixamorigHead: [-0.05, -0.30, 0],
          mixamorigRightArm: [-1.32, 0, -0.10],
          mixamorigRightForeArm: [-0.15, 0, 0],
          mixamorigLeftArm: [-0.42, 0.15, 0.20],
          mixamorigLeftForeArm: [-0.95, 0, 0],
        },
      },
      {
        time: 1.3,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigHips: [0, 0, 0],
          mixamorigSpine: [0, 0, 0],
          mixamorigSpine2: [0, 0, 0],
          mixamorigHead: [0, 0, 0],
          mixamorigRightShoulder: [0, 0, 0],
          mixamorigRightArm: [0, 0, 0],
          mixamorigRightForeArm: [0, 0, 0],
          mixamorigLeftArm: [0, 0, 0],
          mixamorigLeftForeArm: [0, 0, 0],
          mixamorigLeftUpLeg: [0, 0, 0],
          mixamorigLeftLeg: [0, 0, 0],
          mixamorigRightUpLeg: [0, 0, 0],
          mixamorigRightLeg: [0, 0, 0],
        },
      },
    ],
    rest
  );

  // 6. PUSH (1.6s two-handed brace & forward shove)
  clips.PUSH = buildClipFromPoses(
    'sheru_push',
    1.6,
    [
      {
        time: 0.0,
        hipsOffset: [0, 0, 0],
        bones: {},
      },
      {
        time: 0.35,
        hipsOffset: [0, -0.02, -0.03],
        bones: {
          mixamorigSpine: [-0.08, 0, 0],
          mixamorigSpine2: [-0.06, 0, 0],
          mixamorigLeftArm: [-0.45, 0.12, 0.18],
          mixamorigRightArm: [-0.45, -0.12, -0.18],
          mixamorigLeftForeArm: [-1.25, 0, 0],
          mixamorigRightForeArm: [-1.25, 0, 0],
          mixamorigLeftUpLeg: [-0.22, 0, 0],
          mixamorigLeftLeg: [0.35, 0, 0],
          mixamorigRightUpLeg: [0.16, 0, 0],
          mixamorigRightLeg: [0.16, 0, 0],
        },
      },
      {
        time: 0.72,
        hipsOffset: [0, -0.03, 0.07],
        bones: {
          mixamorigSpine: [0.22, 0, 0],
          mixamorigSpine2: [0.16, 0, 0],
          mixamorigHead: [-0.18, 0, 0],
          mixamorigLeftArm: [-1.42, -0.08, 0.08],
          mixamorigRightArm: [-1.42, 0.08, -0.08],
          mixamorigLeftForeArm: [-0.08, 0, 0],
          mixamorigRightForeArm: [-0.08, 0, 0],
          mixamorigLeftHand: [-0.55, 0, 0],
          mixamorigRightHand: [-0.55, 0, 0],
          mixamorigLeftUpLeg: [-0.34, 0, 0],
          mixamorigLeftLeg: [0.46, 0, 0],
          mixamorigRightUpLeg: [0.26, 0, 0],
          mixamorigRightLeg: [0.12, 0, 0],
        },
      },
      {
        time: 1.05,
        hipsOffset: [0, -0.02, 0.04],
        bones: {
          mixamorigSpine: [0.16, 0, 0],
          mixamorigSpine2: [0.10, 0, 0],
          mixamorigHead: [-0.12, 0, 0],
          mixamorigLeftArm: [-1.20, -0.05, 0.10],
          mixamorigRightArm: [-1.20, 0.05, -0.10],
          mixamorigLeftForeArm: [-0.20, 0, 0],
          mixamorigRightForeArm: [-0.20, 0, 0],
        },
      },
      {
        time: 1.6,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigSpine: [0, 0, 0],
          mixamorigSpine2: [0, 0, 0],
          mixamorigHead: [0, 0, 0],
          mixamorigLeftArm: [0, 0, 0],
          mixamorigRightArm: [0, 0, 0],
          mixamorigLeftForeArm: [0, 0, 0],
          mixamorigRightForeArm: [0, 0, 0],
          mixamorigLeftHand: [0, 0, 0],
          mixamorigRightHand: [0, 0, 0],
          mixamorigLeftUpLeg: [0, 0, 0],
          mixamorigLeftLeg: [0, 0, 0],
          mixamorigRightUpLeg: [0, 0, 0],
          mixamorigRightLeg: [0, 0, 0],
        },
      },
    ],
    rest
  );

  // 7. KNOCKDOWN (2.8s impact recoil, fall backward & smooth push-up recovery)
  clips.KNOCKDOWN = buildClipFromPoses(
    'sheru_knockdown',
    2.8,
    [
      {
        time: 0.0,
        hipsOffset: [0, 0, 0],
        bones: {},
      },
      {
        time: 0.35,
        hipsOffset: [0, -0.03, -0.04],
        bones: {
          mixamorigHips: [-0.25, 0, 0],
          mixamorigSpine: [-0.22, 0, 0],
          mixamorigHead: [-0.30, 0.12, 0],
          mixamorigLeftArm: [-0.35, 0, 0.72],
          mixamorigRightArm: [-0.35, 0, -0.72],
        },
      },
      {
        time: 1.0,
        hipsOffset: [0, -0.22, -0.18],
        bones: {
          mixamorigHips: [-1.28, 0, 0],
          mixamorigSpine: [-0.15, 0, 0],
          mixamorigHead: [0.22, 0, 0],
          mixamorigLeftArm: [0.25, 0, 0.65],
          mixamorigRightArm: [0.25, 0, -0.65],
          mixamorigLeftForeArm: [-0.35, 0, 0],
          mixamorigRightForeArm: [-0.35, 0, 0],
          mixamorigLeftUpLeg: [0.20, 0, 0.12],
          mixamorigRightUpLeg: [0.15, 0, -0.12],
          mixamorigLeftLeg: [0.25, 0, 0],
          mixamorigRightLeg: [0.15, 0, 0],
        },
      },
      {
        time: 1.7,
        hipsOffset: [0, -0.22, -0.18],
        bones: {
          mixamorigHips: [-1.28, 0, 0],
          mixamorigSpine: [-0.15, 0, 0],
          mixamorigHead: [0.22, 0, 0],
          mixamorigLeftArm: [0.25, 0, 0.65],
          mixamorigRightArm: [0.25, 0, -0.65],
          mixamorigLeftUpLeg: [0.20, 0, 0.12],
          mixamorigRightUpLeg: [0.15, 0, -0.12],
        },
      },
      {
        time: 2.25,
        hipsOffset: [0, -0.06, -0.04],
        bones: {
          mixamorigHips: [-0.35, 0, 0],
          mixamorigSpine: [0.25, 0, 0],
          mixamorigHead: [-0.15, 0, 0],
          mixamorigLeftArm: [-0.65, 0, 0.28],
          mixamorigRightArm: [-0.65, 0, -0.28],
          mixamorigLeftUpLeg: [-0.35, 0, 0],
          mixamorigRightUpLeg: [-0.35, 0, 0],
          mixamorigLeftLeg: [0.55, 0, 0],
          mixamorigRightLeg: [0.55, 0, 0],
        },
      },
      {
        time: 2.8,
        hipsOffset: [0, 0, 0],
        bones: {
          mixamorigHips: [0, 0, 0],
          mixamorigSpine: [0, 0, 0],
          mixamorigHead: [0, 0, 0],
          mixamorigLeftArm: [0, 0, 0],
          mixamorigRightArm: [0, 0, 0],
          mixamorigLeftForeArm: [0, 0, 0],
          mixamorigRightForeArm: [0, 0, 0],
          mixamorigLeftUpLeg: [0, 0, 0],
          mixamorigRightUpLeg: [0, 0, 0],
          mixamorigLeftLeg: [0, 0, 0],
          mixamorigRightLeg: [0, 0, 0],
        },
      },
    ],
    rest
  );

  return clips;
}
