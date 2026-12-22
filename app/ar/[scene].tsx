import { useLocalSearchParams, useRouter } from 'expo-router';
import { ARStage } from '../../src/ar/ARStage';
import type { ARSceneId } from '../../src/ar/types';

const SCENES: ARSceneId[] = ['polyhedron'];

export default function ARScreen() {
  const router = useRouter();
  const { scene } = useLocalSearchParams<{ scene: string }>();
  const sceneId: ARSceneId = SCENES.includes(scene as ARSceneId) ? (scene as ARSceneId) : 'polyhedron';

  return <ARStage sceneId={sceneId} onExit={() => router.back()} />;
}
