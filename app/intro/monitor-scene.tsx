import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  AgXToneMapping, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry,
  PMREMGenerator, PerspectiveCamera, Quaternion, Vector3,
  type Vector3Tuple,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ease, entry, type MonitorFlight } from "./monitor-entry";

// Distances are metres. The model pivot sits halfway up the tube housing.
const studio = {
  model: "/models/raster-15.glb",
  pivotOffset: [0, -0.169, -0.019] as Vector3Tuple,
  camera: { position: [0.55, 0.15, 1.02] as Vector3Tuple, fov: 22, near: 0.02, far: 6 },
  target: [-0.024, -0.021, 0.033] as Vector3Tuple,
  environment: { intensity: 0.36, blur: 0.045, rotation: 0.55, exposure: 1.05 },
  strip: { position: [-1.86, -0.31, 0.23] as Vector3Tuple, width: 0.48, height: 1.6, intensity: 6 },
  key: { position: [-1.7, 2.5, 2.2] as Vector3Tuple, color: "#fff0db", intensity: 2.15 },
  fill: { position: [1.8, 0.75, 1.1] as Vector3Tuple, color: "#dae8fa", intensity: 0.36 },
  rim: { position: [0.6, 2, -1.5] as Vector3Tuple, color: "#ffefd7", intensity: 1.15 },
  shadow: { left: -0.32, right: 0.32, top: 0.32, bottom: -0.32, near: 2.4, far: 4.8 },
  float: { lift: 0.0055, yaw: 0.042, roll: 0.009, speed: 0.68 },
  glass: { color: "#151e20", roughness: 0.26 },
};

function Reflections() {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const room = new RoomEnvironment();
    // This narrow softbox is visible only in reflections along the curved glass.
    const strip = new Mesh(new PlaneGeometry(studio.strip.width, studio.strip.height), new MeshBasicMaterial());
    strip.position.set(...studio.strip.position);
    strip.lookAt(0, 0, 0);
    strip.material.color.multiplyScalar(studio.strip.intensity);
    room.attach(strip);
    const generator = new PMREMGenerator(gl);
    const reflection = generator.fromScene(room, studio.environment.blur);
    scene.environment = reflection.texture;
    scene.environmentIntensity = studio.environment.intensity;
    scene.environmentRotation.y = studio.environment.rotation;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = null;
      reflection.dispose();
    };
  }, [gl, scene]);
  return null;
}

type SceneProps = {
  flight: MonitorFlight | null;
  active: boolean;
  onReady: () => void;
  onArrival: () => void;
};

function Monitor({ flight, onReady, onArrival }: SceneProps) {
  const gltf = useLoader(GLTFLoader, studio.model);
  const model = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((part) => {
      if (part instanceof Mesh) part.castShadow = part.receiveShadow = true;
    });
    return clone;
  }, [gltf]);
  const screen = model.getObjectByName("ScreenDisplay");
  if (!(screen instanceof Mesh) || !(screen.material instanceof MeshPhysicalMaterial)) {
    throw new Error("The CRT model requires its ScreenDisplay glass material.");
  }
  const anchor = model.getObjectByName("ScreenAnchor");
  if (!anchor?.userData.displaySizeMeters) throw new Error("Missing CRT screen anchor or dimensions.");

  const pivot = useRef<Group>(null);
  const elapsed = useRef(0);
  const arrived = useRef(false);
  const startCamera = useRef<{ distance: number; rotation: Quaternion } | null>(null);
  const target = useMemo(() => ({
    initialAim: new Vector3(...studio.target), aim: new Vector3(), rotation: new Quaternion(),
  }), []);

  useLayoutEffect(() => {
    const original = screen.material;
    const off = original.clone();
    off.map = off.emissiveMap = null;
    off.emissive.set(0);
    off.color.set(studio.glass.color);
    off.roughness = studio.glass.roughness;
    screen.material = off;
    return () => {
      screen.material = original;
      off.dispose();
    };
  }, [screen]);
  useEffect(() => { onReady(); }, [onReady]);

  useFrame(({ camera, size, setSize }, delta) => {
    if (!pivot.current || !(camera instanceof PerspectiveCamera)) return;
    const travelMs = flight ? Math.max(0, performance.now() - flight.started) : 0;
    elapsed.current += Math.min(delta, 0.08) * (1 - ease(travelMs / entry.settleMs));
    const phase = elapsed.current * studio.float.speed;
    pivot.current.position.y = Math.sin(phase) * studio.float.lift;
    pivot.current.rotation.y = Math.sin(phase * 0.72) * studio.float.yaw;
    pivot.current.rotation.z = Math.sin(phase * 0.61) * studio.float.roll;
    if (!flight || arrived.current) return;

    startCamera.current ??= {
      distance: camera.position.distanceTo(target.initialAim), rotation: camera.quaternion.clone(),
    };
    const t = Math.min(1, travelMs / entry.flightMs);
    const progress = ease(t);
    anchor.getWorldQuaternion(target.rotation);
    const { canvas, frame } = flight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (size.width !== vw || size.height !== vh) {
      canvas.style.inset = "0 auto auto 0";
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      setSize(vw, vh, 0, 0);
    }
    // Expand the frustum, not the rendered image. At t=0 the old shot lands
    // on precisely the same pixels; the housing can now cross the old frame.
    const virtualWidth = frame.width + (vw - frame.width) * progress;
    const virtualHeight = frame.height + (vh - frame.height) * progress;
    camera.setViewOffset(virtualWidth, virtualHeight, -frame.left * (1 - progress),
      -frame.top * (1 - progress), vw, vh);

    const [width, height] = anchor.userData.displaySizeMeters;
    const halfFov = Math.tan(camera.fov * Math.PI / 360);
    const distance = Math.min(height, width * vh / vw) * entry.glassOverscan / (2 * halfFov);
    // Camera looks down -Z. The anchor's +Z points out of the curved glass.
    // Orbit about the moving aim point so the glass stays centered as the camera squares up.
    anchor.getWorldPosition(target.aim).lerp(target.initialAim, 1 - progress);
    camera.quaternion.slerpQuaternions(startCamera.current.rotation, target.rotation, progress);
    const radius = startCamera.current.distance + (distance - startCamera.current.distance) * progress;
    camera.position.set(0, 0, radius).applyQuaternion(camera.quaternion).add(target.aim);

    canvas.style.setProperty("--glass-blank", String(ease((t - 0.79) / 0.21)));
    if (t === 1) {
      arrived.current = true;
      onArrival();
    }
  });
  return (
    <group ref={pivot}>
      <primitive object={model} position={studio.pivotOffset} dispose={null} />
    </group>
  );
}

export default function MonitorScene(props: SceneProps) {
  return (
    <Canvas camera={studio.camera} dpr={[1, 1.75]} frameloop={props.active ? "always" : "never"}
      resize={{ offsetSize: true }} shadows="percentage" gl={{ alpha: true, antialias: true }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(...studio.target);
        gl.toneMapping = AgXToneMapping;
        gl.toneMappingExposure = studio.environment.exposure;
      }}>
      <directionalLight {...studio.key} castShadow shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.00015} shadow-normalBias={0.0003}>
        <orthographicCamera attach="shadow-camera" args={[
          studio.shadow.left, studio.shadow.right, studio.shadow.top, studio.shadow.bottom,
          studio.shadow.near, studio.shadow.far,
        ]} />
      </directionalLight>
      <directionalLight {...studio.fill} />
      <directionalLight {...studio.rim} />
      <Suspense fallback={null}>
        <Reflections />
        <Monitor {...props} />
      </Suspense>
    </Canvas>
  );
}
