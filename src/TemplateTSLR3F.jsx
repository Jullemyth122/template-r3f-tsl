import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  PerspectiveCamera,
  useGLTF,
  useTexture,
  Html,
  Sky,
  Stats
} from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing';
import * as THREE from 'three/webgpu';
import {
  // ============ Core Types ============
  float, int, uint, bool, string, array,
  vec2, vec3, vec4, mat3, mat4, color,

  // ============ Shader Nodes ============
  uniform, attribute, varying,
  positionLocal, positionWorld, positionView, positionGeometry,
  normalLocal, normalWorld, normalView, normalGeometry,
  uv, texture, cubeTexture,

  // ============ Time & Frame ============
  time, deltaTime, frameId,

  // ============ Math & Arithmetic ============
  add, sub, mul, div, mod, remainder,
  abs, sign, floor, ceil, round, fract, trunc,
  min, max, clamp, saturate, mix, step, smoothstep,

  // ============ Trigonometry ============
  sin, cos, tan, asin, acos, atan, atan2,
  radians, degrees,

  // ============ Exponential & Power ============
  pow, exp, exp2, log, log2, sqrt, inversesqrt,

  // ============ Vector Operations ============
  length, distance, dot, cross, normalize,
  reflect, refract, faceforward,

  // ============ Matrix Operations ============
  modelMatrix, modelViewMatrix, modelWorldMatrix,
  viewMatrix, projectionMatrix,
  cameraPosition, cameraProjectionMatrix,

  // ============ Control Flow ============
  If, Loop, Continue, Break, Return, Discard,

  // ============ Functions ============
  Fn, call,

  // ============ Noise ============
  mx_noise_float, mx_noise_vec3,

  // ============ Utils ============
  range, remap, screenUV, viewportCoordinate,
  timerLocal, timerGlobal,

  // ============ Color ============
  colorToDirection, directionToColor,

  // ============ Geometry ============
  tangentLocal, tangentWorld, tangentView,
  bitangentLocal, bitangentWorld, bitangentView,

  // ============ Lighting ============
  lightingContext, lights,

  // ============ Material Nodes ============
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  MeshPhysicalNodeMaterial,

  // ============ Operations ============
  instanceIndex,

} from 'three/tsl';

// ============================================
// 1. TSL Material Examples
// ============================================

// Basic animated material
function useTSLBasicMaterial() {
  return useMemo(() => {
    const material = new THREE.MeshBasicNodeMaterial();

    const tl = time;
    const pos = positionLocal;

    // Animated color wave
    const variation = sin(pos.x.mul(4).add(tl.mul(1.5)));
    const colorA = color(0xff0066);
    const colorB = color(0x0066ff);
    const mixFactor = variation.add(1).mul(0.5);

    material.colorNode = mix(colorA, colorB, mixFactor);

    return material;
  }, []);
}

// Standard material with TSL
function useTSLStandardMaterial() {
  return useMemo(() => {
    const material = new THREE.MeshStandardNodeMaterial();

    const pos = positionLocal;
    const norm = normalLocal;
    const uvCoord = uv();

    // Metalness variation
    const metalness = sin(pos.y.mul(10).add(time)).add(1).mul(0.5);
    material.metalnessNode = metalness;

    // Roughness pattern
    const roughness = abs(sin(uvCoord.x.mul(20)));
    material.roughnessNode = roughness;

    // Color based on normal
    const normalColor = norm.mul(0.5).add(0.5);
    material.colorNode = vec3(normalColor);

    return material;
  }, []);
}

// Physical material with advanced TSL
function useTSLPhysicalMaterial() {
  return useMemo(() => {
    const material = new THREE.MeshPhysicalNodeMaterial();

    const pos = positionWorld;
    const norm = normalWorld;

    // Noise-based displacement
    const noiseValue = mx_noise_float(pos.mul(2).add(time.mul(0.1)));

    // Iridescence effect
    const viewDir = normalize(cameraPosition.sub(pos));
    const fresnel = pow(saturate(dot(norm, viewDir).oneMinus()), 3);

    material.colorNode = mix(
      color(0x4a90e2),
      color(0xe24a90),
      fresnel
    );

    material.roughnessNode = float(0.2);
    material.metalnessNode = float(0.8);
    material.clearcoatNode = fresnel;

    return material;
  }, []);
}

// Custom vertex displacement
function useTSLDisplacementMaterial() {
  return useMemo(() => {
    const material = new THREE.MeshStandardNodeMaterial();

    const pos = positionLocal;
    const norm = normalLocal;

    // Vertex displacement using noise
    const noiseDisplacement = mx_noise_float(
      pos.mul(3).add(time.mul(0.5))
    );

    const displacement = norm.mul(noiseDisplacement.mul(0.3));
    material.positionNode = pos.add(displacement);

    // Color based on displacement
    const displacementColor = noiseDisplacement.mul(0.5).add(0.5);
    material.colorNode = mix(
      color(0x00ff88),
      color(0xff8800),
      displacementColor
    );

    return material;
  }, []);
}

// Custom function example
function useTSLCustomFunction() {
  return useMemo(() => {
    const material = new THREE.MeshBasicNodeMaterial();

    // Define custom TSL function
    const customPattern = Fn(() => {
      const pos = positionLocal;
      const t = time;

      const wave1 = sin(pos.x.mul(5).add(t));
      const wave2 = cos(pos.y.mul(5).sub(t));
      const wave3 = sin(pos.z.mul(5).add(t.mul(0.5)));

      const combined = wave1.add(wave2).add(wave3).div(3);

      Return(combined.add(1).mul(0.5));
    });

    const pattern = customPattern();

    material.colorNode = mix(
      color(0xff00ff),
      color(0x00ffff),
      pattern
    );

    return material;
  }, []);
}

// ============================================
// 2. Mesh Components
// ============================================

function AnimatedSphere({ position = [0, 0, 0] }) {
  const meshRef = useRef();
  const material = useTSLBasicMaterial();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[1, 64, 64]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function StandardBox({ position = [0, 0, 0] }) {
  const material = useTSLStandardMaterial();

  return (
    <mesh position={position}>
      <boxGeometry args={[1.5, 1.5, 1.5]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function PhysicalTorus({ position = [0, 0, 0] }) {
  const material = useTSLPhysicalMaterial();

  return (
    <mesh position={position}>
      <torusGeometry args={[1, 0.4, 32, 64]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function DisplacedPlane({ position = [0, 0, 0] }) {
  const material = useTSLDisplacementMaterial();

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[5, 5, 128, 128]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function CustomPatternCylinder({ position = [0, 0, 0] }) {
  const material = useTSLCustomFunction();

  return (
    <mesh position={position}>
      <cylinderGeometry args={[0.5, 0.5, 2, 32]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

// ============================================
// 3. GLTF Model with TSL Material
// ============================================

function GLTFModel({ url, position = [0, 0, 0] }) {
  const { scene } = useGLTF(url);
  const material = useTSLStandardMaterial();

  // Apply TSL material to loaded model
  useMemo(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.material = material;
      }
    });
  }, [scene, material]);

  return <primitive object={scene} position={position} />;
}

// ============================================
// 4. Texture with TSL
// ============================================

function TexturedMesh({ textureUrl, position = [0, 0, 0] }) {
  const map = useTexture(textureUrl);

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardNodeMaterial();

    const uvCoord = uv();
    const textureNode = texture(map, uvCoord);

    // Animate UV coordinates
    const animatedUV = uvCoord.add(vec2(time.mul(0.1), 0));
    const animatedTexture = texture(map, animatedUV);

    // Mix original and animated
    mat.colorNode = mix(textureNode, animatedTexture, 0.5);

    return mat;
  }, [map]);

  return (
    <mesh position={position}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

// ============================================
// 5. Instance Mesh with TSL
// ============================================

function InstancedBoxes() {
  const meshRef = useRef();
  const count = 100;

  const material = useMemo(() => {
    const mat = new THREE.MeshBasicNodeMaterial();

    // Use instanceIndex for per-instance coloring
    const index = instanceIndex;
    const hue = index.div(count);

    // Create rainbow effect
    const red = sin(hue.mul(Math.PI * 2)).add(1).mul(0.5);
    const green = sin(hue.mul(Math.PI * 2).add(2.094)).add(1).mul(0.5);
    const blue = sin(hue.mul(Math.PI * 2).add(4.189)).add(1).mul(0.5);

    mat.colorNode = vec3(red, green, blue);

    return mat;
  }, []);

  // Setup instance matrices
  useMemo(() => {
    if (!meshRef.current) return;

    const temp = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const x = (i % 10 - 4.5) * 2;
      const y = Math.floor(i / 10) * 2 - 9;
      temp.position.set(x, y, 0);
      temp.updateMatrix();
      meshRef.current.setMatrixAt(i, temp.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const temp = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const x = (i % 10 - 4.5) * 2;
      const y = Math.floor(i / 10) * 2 - 9;
      const z = Math.sin(state.clock.elapsedTime + i * 0.1) * 2;

      temp.position.set(x, y, z);
      temp.rotation.x = state.clock.elapsedTime + i;
      temp.updateMatrix();
      meshRef.current.setMatrixAt(i, temp.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <primitive object={material} attach="material" />
    </instancedMesh>
  );
}

// ============================================
// 6. Scene Setup
// ============================================

function Scene() {
  const { gl, scene, camera } = useThree();

  // Access renderer for WebGPU-specific settings
  useMemo(() => {
    if (gl.isWebGPURenderer) {
      console.log('WebGPU Renderer active');
      // Additional WebGPU setup if needed
    }
  }, [gl]);

  return (
    <>
      {/* Background */}
      <color attach="background" args={['#1a1a1a']} />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#ff00ff" />

      {/* Environment */}
      <Environment preset="sunset" />

      {/* Example Meshes */}
      <AnimatedSphere position={[-4, 2, 0]} />
      <StandardBox position={[-2, 2, 0]} />
      <PhysicalTorus position={[0, 2, 0]} />
      <CustomPatternCylinder position={[2, 2, 0]} />

      <DisplacedPlane position={[0, -2, 0]} />

      {/* Instanced meshes */}
      <InstancedBoxes />

      {/* Uncomment to load GLTF */}
      {/* <GLTFModel url="/path/to/model.gltf" position={[4, 2, 0]} /> */}

      {/* Uncomment for textured mesh */}
      {/* <TexturedMesh textureUrl="/path/to/texture.jpg" position={[0, 0, 2]} /> */}

      {/* Grid Helper */}
      <gridHelper args={[20, 20]} />

      {/* Controls */}
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        maxPolarAngle={Math.PI / 2}
      />

      {/* Camera (optional custom camera) */}
      {/* <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={45} /> */}
    </>
  );
}

// ============================================
// 7. Post Processing (Optional)
// ============================================

function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom
        intensity={0.5}
        luminanceThreshold={0.9}
        luminanceSmoothing={0.9}
      />
      {/* <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={2} /> */}
    </EffectComposer>
  );
}

// ============================================
// 8. Main Template Component
// ============================================

export default function TSLTemplate() {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <Canvas
        camera={{ position: [0, 5, 15], fov: 45, near: 0.1, far: 1000 }}
        gl={(canvas) => {
          return new THREE.WebGPURenderer({
            canvas,
            antialias: true,
            alpha: true
          });
        }}
        dpr={[1, 2]} // Device pixel ratio
      >
        <Suspense fallback={<Html center>Loading...</Html>}>
          <Scene />

          {/* Uncomment for post-processing */}
          {/* <PostProcessing /> */}
        </Suspense>

        {/* Performance monitor */}
        <Stats />
      </Canvas>
    </div>
  );
}

// ============================================
// 9. Custom Hooks (Utilities)
// ============================================

// Hook to access time in components
export function useTime() {

  const timeRef = useRef(0);
  useFrame((state, delta) => {
    timeRef.current = state.clock.elapsedTime;
  });

  return timeRef.current;

}

// Hook for mouse position as uniform
export function useMouseUniform() {
  const mouse = useRef(uniform(vec2(0, 0)));

  useFrame((state) => {
    mouse.current.value.set(
      state.pointer.x,
      state.pointer.y
    );
  });

  return mouse.current;
}