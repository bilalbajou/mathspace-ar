import {
  ViroARScene,
  ViroAmbientLight,
  ViroDirectionalLight,
  ViroMaterials,
  ViroNode,
  ViroPolyline,
  ViroSphere,
} from '@reactvision/react-viro';
import { getPolyhedron } from '../../engine';

const TETRAHEDRON = getPolyhedron('tetrahedron');
const SCALE = 0.22;

ViroMaterials.createMaterials({
  edge: { lightingModel: 'Constant', diffuseColor: '#303B42' },
  vertex: { lightingModel: 'Constant', diffuseColor: '#8DAA9B' },
});

/**
 * The first AR scene: the tetrahedron comes straight from the math engine, so
 * the shape in the room and the shape in the app can never disagree.
 */
export function PolyhedronScene() {
  return (
    <ViroARScene>
      <ViroAmbientLight color="#FFFFFF" intensity={380} />
      <ViroDirectionalLight color="#FFFFFF" direction={[0, -1, -0.4]} intensity={600} />
      <ViroNode position={[0, -0.25, -1]}>
        {TETRAHEDRON.edges.map(([from, to], index) => (
          <ViroPolyline
            key={`edge-${index}`}
            points={[
              [
                TETRAHEDRON.vertices[from].x * SCALE,
                TETRAHEDRON.vertices[from].y * SCALE,
                TETRAHEDRON.vertices[from].z * SCALE,
              ],
              [
                TETRAHEDRON.vertices[to].x * SCALE,
                TETRAHEDRON.vertices[to].y * SCALE,
                TETRAHEDRON.vertices[to].z * SCALE,
              ],
            ]}
            thickness={0.005}
            materials={['edge']}
          />
        ))}
        {TETRAHEDRON.vertices.map((vertex, index) => (
          <ViroSphere
            key={`vertex-${index}`}
            position={[vertex.x * SCALE, vertex.y * SCALE, vertex.z * SCALE]}
            radius={0.01}
            materials={['vertex']}
          />
        ))}
      </ViroNode>
    </ViroARScene>
  );
}
