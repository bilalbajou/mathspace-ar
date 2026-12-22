export type ARSupportStatus =
  | 'checking'
  | 'supported'
  | 'unsupported-device'
  | 'android-only'
  /** The build has no native ViroReact module, so AR cannot start at all. */
  | 'unavailable';

export interface ARSupport {
  status: ARSupportStatus;
  /** One sentence a student can read, not an error code. */
  detail: string;
  /** Why AR is unavailable: the message the loader caught, without a stack. */
  reason?: string;
}

export type ARSceneId = 'polyhedron';

export interface ARStageProps {
  sceneId: ARSceneId;
  onExit: () => void;
}
