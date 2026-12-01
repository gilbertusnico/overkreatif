/*
 * Vanta.js NET background, bundled with only the parts of three.js it needs.
 * Loaded on demand (after the page has finished loading) by fx.js → heroNet().
 * Built to js/vanta-net.min.js.
 */
import {
  Scene,
  WebGLRenderer,
  PerspectiveCamera,
  Group,
  Object3D,
  Color,
  Vector2,
  Vector3,
  Raycaster,
  BufferGeometry,
  BufferAttribute,
  DynamicDrawUsage,
  LineBasicMaterial,
  LineSegments,
  AdditiveBlending,
  SphereGeometry,
  MeshLambertMaterial,
  Mesh,
  AmbientLight,
  SpotLight,
} from "three";
import NET from "vanta/src/vanta.net.js";

// Vanta 0.5 was written against an older three.js that still had THREE.VertexColors;
// in r134 vertexColors is a boolean, so pass `true` or every line renders plain white.
const THREE = {
  Scene,
  WebGLRenderer,
  PerspectiveCamera,
  Group,
  Object3D,
  Color,
  Vector2,
  Vector3,
  Raycaster,
  BufferGeometry,
  BufferAttribute,
  DynamicDrawUsage,
  LineBasicMaterial,
  LineSegments,
  AdditiveBlending,
  SphereGeometry,
  MeshLambertMaterial,
  Mesh,
  AmbientLight,
  SpotLight,
  VertexColors: true,
};

export function mount(el, options) {
  return NET({ el, THREE, ...options });
}
