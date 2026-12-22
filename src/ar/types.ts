export type ARSupportStatus = 'checking' | 'supported' | 'unsupported-device' | 'android-only';

export interface ARSupport {
  status: ARSupportStatus;
  /** One sentence a student can read, not an error code. */
  detail: string;
}

export type ARSceneId = 'polyhedron';

export interface ARStageProps {
  sceneId: ARSceneId;
  onExit: () => void;
}
