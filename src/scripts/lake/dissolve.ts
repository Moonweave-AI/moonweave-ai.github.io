import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";

// Composite two live cameras only during the shoulders of a dissolve. The
// middle of the passage (and all normal browsing) costs a single lake view.
export function dissolve(renderer: WebGLRenderer) {
  const exposure = new WebGLRenderTarget(1, 1, {});
  const opacity = { value: 0 };
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mesh = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { picture: { value: exposure.texture }, opacity },
      vertexShader: `varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 coord;
    uniform sampler2D picture;
    uniform float opacity;
    void main(){gl_FragColor=vec4(texture2D(picture,coord).rgb,opacity);}`,
    }),
  );
  scene.add(mesh);
  return {
    warmup() {
      return renderer.compileAsync(scene, camera);
    },
    buffer(w: number, h: number) {
      exposure.setSize(w, h);
      return exposure;
    },
    overlay(amount: number) {
      opacity.value = amount;
      const clear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = clear;
    },
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
      exposure.dispose();
    },
  };
}
