# TSL + React Three Fiber Template

A comprehensive template for building WebGPU-powered 3D applications using **Three.js Shading Language (TSL)** and **React Three Fiber (R3F)**.

## 🌟 Overview

This template provides a production-ready starting point for creating interactive 3D experiences with:
- **WebGPU Renderer** - Modern GPU API for maximum performance
- **TSL (Three.js Shading Language)** - Node-based shader system for Three.js
- **React Three Fiber** - Declarative React renderer for Three.js
- **Post-processing** - Built-in effects like Bloom and Depth of Field

## ✨ Features

### TSL Materials
- ✅ Basic animated materials with color waves
- ✅ Standard materials with metalness/roughness patterns
- ✅ Physical materials with iridescence and fresnel effects
- ✅ Vertex displacement using noise functions
- ✅ Custom TSL functions with `Fn()`
- ✅ Per-instance coloring for instanced meshes
- ✅ Animated UV coordinates for textures

### R3F Integration
- ✅ Declarative mesh creation
- ✅ Automatic resource cleanup
- ✅ GLTF model loading with TSL materials
- ✅ Texture loading and animation
- ✅ Instanced rendering
- ✅ Custom hooks for time and mouse input

### Scene Features
- ✅ Orbit controls with damping
- ✅ Multiple light types (Ambient, Directional, Point)
- ✅ Environment mapping
- ✅ Post-processing effects
- ✅ Performance monitoring (Stats)
- ✅ Responsive canvas sizing

## 📦 Installation

```bash
# Clone or download the template
git clone https://github.com/yourusername/tsl-r3f-template.git
cd tsl-r3f-template

# Install dependencies
npm install

# Start development server
npm run dev
```

### Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "three": "^0.170.0",
    "@react-three/fiber": "^8.15.0",
    "@react-three/drei": "^9.95.0",
    "@react-three/postprocessing": "^2.16.0"
  }
}
```

## 🚀 Quick Start

### Basic Setup

```jsx
import TSLTemplate from './TSLTemplate';

function App() {
  return <TSLTemplate />;
}
```

### Creating Your First TSL Material

```jsx
import { useMemo } from 'react';
import * as THREE from 'three/webgpu';
import { time, positionLocal, sin, mix, color } from 'three/tsl';

function MyComponent() {
  const material = useMemo(() => {
    const mat = new THREE.MeshBasicNodeMaterial();
    
    // Animate color based on position and time
    const variation = sin(positionLocal.x.mul(4).add(time));
    const colorA = color(0xff0066);
    const colorB = color(0x0066ff);
    
    mat.colorNode = mix(colorA, colorB, variation.add(1).mul(0.5));
    
    return mat;
  }, []);

  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
```

## 📚 Documentation

### TSL Node Categories

#### Core Types
```javascript
float, int, uint, bool, string, array
vec2, vec3, vec4, mat3, mat4, color
```

#### Shader Nodes
```javascript
// Position
positionLocal, positionWorld, positionView, positionGeometry

// Normal
normalLocal, normalWorld, normalView, normalGeometry

// UV & Texture
uv, texture, cubeTexture

// Geometry
tangentLocal, bitangentLocal
```

#### Time & Animation
```javascript
time           // Global time
deltaTime      // Frame delta time
frameId        // Frame counter
```

#### Math Operations
```javascript
// Arithmetic
add, sub, mul, div, mod, remainder

// Common
abs, sign, floor, ceil, round, fract, min, max, clamp, saturate

// Interpolation
mix, step, smoothstep

// Trigonometry
sin, cos, tan, asin, acos, atan, atan2, radians, degrees

// Exponential
pow, exp, exp2, log, log2, sqrt, inversesqrt
```

#### Vector Operations
```javascript
length, distance, dot, cross, normalize
reflect, refract, faceforward
```

#### Noise Functions
```javascript
mx_noise_float   // MaterialX float noise
mx_noise_vec3    // MaterialX vector noise
```

#### Camera & View
```javascript
cameraPosition, cameraProjectionMatrix
viewMatrix, projectionMatrix
screenUV, viewportCoordinate
```

### Material Types

#### 1. MeshBasicNodeMaterial
Simple unlit material with color nodes.

```javascript
const material = new THREE.MeshBasicNodeMaterial();
material.colorNode = color(0xff0066);
```

#### 2. MeshStandardNodeMaterial
PBR material with metalness and roughness.

```javascript
const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = color(0x4a90e2);
material.metalnessNode = float(0.8);
material.roughnessNode = float(0.2);
```

#### 3. MeshPhysicalNodeMaterial
Advanced PBR with clearcoat, transmission, etc.

```javascript
const material = new THREE.MeshPhysicalNodeMaterial();
material.colorNode = color(0x4a90e2);
material.clearcoatNode = float(1.0);
material.transmissionNode = float(0.9);
```

### Custom Functions

Create reusable TSL functions with `Fn()`:

```javascript
const customPattern = Fn(() => {
  const pos = positionLocal;
  const t = time;
  
  const wave1 = sin(pos.x.mul(5).add(t));
  const wave2 = cos(pos.y.mul(5).sub(t));
  
  Return(wave1.add(wave2).div(2));
});

// Use the function
const pattern = customPattern();
material.colorNode = vec3(pattern);
```

### Vertex Displacement

Modify vertex positions in the vertex shader:

```javascript
const material = new THREE.MeshStandardNodeMaterial();

const pos = positionLocal;
const norm = normalLocal;

// Create displacement
const noise = mx_noise_float(pos.mul(3).add(time.mul(0.5)));
const displacement = norm.mul(noise.mul(0.3));

// Apply to position
material.positionNode = pos.add(displacement);
```

### Instancing

Per-instance attributes using `instanceIndex`:

```javascript
const material = new THREE.MeshBasicNodeMaterial();

const index = instanceIndex;
const hue = index.div(100); // Assuming 100 instances

const red = sin(hue.mul(Math.PI * 2));
const green = sin(hue.mul(Math.PI * 2).add(2.094));
const blue = sin(hue.mul(Math.PI * 2).add(4.189));

material.colorNode = vec3(red, green, blue);
```

## 🎨 Examples

### Example 1: Animated Wave Material

```jsx
function WaveSphere() {
  const material = useMemo(() => {
    const mat = new THREE.MeshStandardNodeMaterial();
    
    const pos = positionWorld;
    const t = time;
    
    // Create wave pattern
    const wave = sin(pos.y.mul(10).add(t.mul(2)));
    
    // Animate color
    mat.colorNode = mix(
      color(0x00ff88),
      color(0xff8800),
      wave.add(1).mul(0.5)
    );
    
    // Animate metalness
    mat.metalnessNode = wave.add(1).mul(0.5);
    mat.roughnessNode = float(0.2);
    
    return mat;
  }, []);

  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
```

### Example 2: Fresnel Effect

```jsx
function FresnelMaterial() {
  const material = useMemo(() => {
    const mat = new THREE.MeshPhysicalNodeMaterial();
    
    const pos = positionWorld;
    const norm = normalWorld;
    const viewDir = normalize(cameraPosition.sub(pos));
    
    // Fresnel calculation
    const fresnel = pow(
      saturate(dot(norm, viewDir).oneMinus()),
      3
    );
    
    // Apply to color and clearcoat
    mat.colorNode = mix(
      color(0x4a90e2),
      color(0xe24a90),
      fresnel
    );
    mat.clearcoatNode = fresnel;
    
    return mat;
  }, []);

  return (
    <mesh>
      <torusKnotGeometry args={[1, 0.3, 128, 32]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
```

### Example 3: Noise-based Terrain

```jsx
function NoiseDisplacedPlane() {
  const material = useMemo(() => {
    const mat = new THREE.MeshStandardNodeMaterial();
    
    const pos = positionLocal;
    const norm = normalLocal;
    
    // Multiple octaves of noise
    const noise1 = mx_noise_float(pos.mul(2));
    const noise2 = mx_noise_float(pos.mul(4));
    const noise3 = mx_noise_float(pos.mul(8));
    
    const combined = noise1.add(noise2.mul(0.5)).add(noise3.mul(0.25));
    
    // Displace vertices
    const displacement = norm.mul(combined.mul(0.5));
    mat.positionNode = pos.add(displacement);
    
    // Color based on height
    mat.colorNode = mix(
      color(0x228B22), // Forest green
      color(0xFFFFFF), // White
      combined.mul(0.5).add(0.5)
    );
    
    return mat;
  }, []);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[10, 10, 256, 256]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
```

### Example 4: Interactive Mouse Material

```jsx
function useMouseUniform() {
  const mouse = useRef(uniform(vec2(0, 0)));
  
  useFrame((state) => {
    mouse.current.value.set(state.pointer.x, state.pointer.y);
  });
  
  return mouse.current;
}

function InteractiveMesh() {
  const mousePos = useMouseUniform();
  
  const material = useMemo(() => {
    const mat = new THREE.MeshBasicNodeMaterial();
    
    const uv = uv();
    const dist = distance(uv, mousePos.add(0.5));
    
    // Create ripple effect around mouse
    const ripple = sin(dist.mul(20).sub(time.mul(5)));
    
    mat.colorNode = mix(
      color(0x000000),
      color(0xffffff),
      ripple.add(1).mul(0.5)
    );
    
    return mat;
  }, [mousePos]);

  return (
    <mesh>
      <planeGeometry args={[5, 5, 1, 1]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
```

## 🎯 Common Patterns

### Pattern 1: Time-based Animation

```javascript
const t = time.mul(0.5); // Slow down time
const oscillation = sin(t).mul(0.5).add(0.5); // 0 to 1 range
```

### Pattern 2: Position-based Effects

```javascript
const pos = positionWorld;
const distanceFromCenter = length(pos.xz); // Distance in XZ plane
const pattern = sin(distanceFromCenter.mul(10));
```

### Pattern 3: Normal-based Shading

```javascript
const norm = normalWorld;
const facingCamera = dot(norm, normalize(cameraPosition.sub(positionWorld)));
```

### Pattern 4: UV Animation

```javascript
const uvCoord = uv();
const animatedUV = uvCoord.add(vec2(time.mul(0.1), 0));
const tex = texture(myTexture, animatedUV);
```

### Pattern 5: Remapping Values

```javascript
// Remap from [-1, 1] to [0, 1]
const normalized = value.add(1).mul(0.5);

// Remap using built-in
const remapped = remap(value, -1, 1, 0, 1);
```

## 🛠️ Troubleshooting

### Issue: Black Screen

**Solution:** Check browser WebGPU support
```javascript
if (!navigator.gpu) {
  console.error('WebGPU not supported');
}
```

### Issue: Material Not Updating

**Solution:** Wrap material creation in `useMemo`
```javascript
const material = useMemo(() => {
  // Material creation here
}, []); // Empty deps = create once
```

### Issue: Performance Drops

**Solutions:**
1. Reduce geometry complexity
2. Use instancing for repeated objects
3. Lower device pixel ratio
4. Disable unnecessary post-processing

### Issue: TSL Import Errors

**Solution:** Ensure you're importing from `three/tsl`:
```javascript
import { time, positionLocal } from 'three/tsl';
// NOT from 'three' or 'three/nodes'
```

### Issue: WebGPU Renderer Not Active

**Solution:** Pass custom renderer to Canvas:
```jsx
<Canvas
  gl={(canvas) => new THREE.WebGPURenderer({ canvas, antialias: true })}
>
```

## 📖 Resources

### Official Documentation
- [Three.js Documentation](https://threejs.org/docs/)
- [React Three Fiber Docs](https://docs.pmnd.rs/react-three-fiber)
- [Three.js TSL Guide](https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language)

### Community
- [Three.js Discourse](https://discourse.threejs.org/)
- [Poimandres Discord](https://discord.gg/poimandres)
- [Three.js Examples](https://threejs.org/examples/)

### Learning
- [Three.js Journey](https://threejs-journey.com/)
- [Discover Three.js](https://discoverthreejs.com/)
- [R3F Examples](https://docs.pmnd.rs/react-three-fiber/getting-started/examples)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

MIT License - feel free to use this template for personal and commercial projects.

## 🙏 Acknowledgments

- **Three.js Team** - For the amazing 3D library and TSL system
- **Poimandres** - For React Three Fiber and the ecosystem
- **WebGPU Working Group** - For pushing web graphics forward

## 📧 Contact

Questions or suggestions? Open an issue or reach out!

---

**Happy Coding!** 🚀✨

Built with ❤️ using Three.js TSL + React Three Fiber
