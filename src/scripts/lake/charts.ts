import {
  CanvasTexture,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Sphere,
  Vector3,
  type Group,
} from "three";
import { random, type State } from "./world";
import { tau } from "./foundry";

// Print the sky chart and field notes once. Bend the paper vertices around
// the binding, so the back of a turning leaf catches the reading light too.
function print(small: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = small ? 512 : 1536;
  const c = canvas.getContext("2d")!;
  c.scale(canvas.width / 1024, canvas.height / 1024);
  const rand = random(219);
  const ink = "#363442",
    red = "#a35430",
    gold = "#ebc993";
  function line(x: number, y: number, u: number, v: number) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  function disc(x: number, y: number, r: number, fill = false) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    if (fill) c.fill();
    else c.stroke();
  }
  c.fillStyle = "#202c40";
  c.fillRect(0, 0, 1024, 512);
  c.strokeStyle = gold;
  c.fillStyle = gold;
  c.strokeRect(12, 12, 1000, 488);
  c.strokeRect(17, 17, 990, 478);
  c.textAlign = "center";
  for (const x of [279, 745]) {
    c.save();
    c.translate(x, 256);
    for (let i = 1; i <= 6; i++) {
      c.lineWidth = i === 6 ? 1.4 : 0.44;
      disc(0, 0, i * 35);
    }
    disc(0, 0, 218);
    for (let i = 0; i < 180; i++) {
      c.rotate(tau / 180);
      line(i % 15 ? 210 : 0, 0, i % 5 ? 214 : 218, 0);
    }
    c.lineWidth = 0.86;
    for (let i = 0; i < 1140; i++) {
      const a = rand() * tau,
        r = Math.sqrt(rand()) * 208;
      disc(r * Math.cos(a), r * Math.sin(a), 0.23 + 1.22 * rand() ** 3, true);
    }
    for (let j = 0; j < 14; j++) {
      let u = rand() * 249 - 120,
        v = rand() * 244 - 122;
      for (let i = 0; i < 6; i++) {
        const a = u + 52 * rand() - 26,
          b = v + 54 * rand() - 27;
        if (Math.hypot(a, b) > 208) continue;
        line(u, v, a, b);
        disc(a, b, 2.12, true);
        u = a;
        v = b;
      }
    }
    c.restore();
  }
  c.font = "italic 18px Georgia";
  c.fillText("Atlas   ·   Moonweave", 512, 49);
  c.font = "13px Georgia";
  c.fillText("L U N A", 512, 470);
  let last = 0;
  for (let j = 0; j < 4; j++) {
    c.save();
    c.translate(j * 256, 512);
    c.fillStyle = "#ebcf9f";
    c.fillRect(0, 0, 256, 512);
    c.strokeStyle = red;
    c.strokeRect(18, 18, 220, 476);
    c.strokeRect(21, 21, 214, 470);
    c.fillStyle = ink;
    c.font = "italic 24px Georgia";
    c.fillText(["Moon Bay", "Sky Bridge", "Lantern", "First Light"][j], 128, 67);
    c.font = "11px Georgia";
    c.fillText("M O O N W E A V E     /     0" + (j + 1), 128, 472);
    c.strokeStyle = ink;
    c.lineWidth = 1;
    c.save();
    c.translate(128, 187);
    if (j % 2 === 0) {
      disc(0, 0, 83);
      disc(0, 0, 87);
      disc(0, 0, 27);
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8);
        line(0, -72, -9, -12);
        line(0, -72, 9, -12);
        c.beginPath();
        c.moveTo(0, -72);
        c.lineTo(9, -12);
        c.lineTo(0, -21);
        c.fill();
      }
      c.fillStyle = red;
      disc(0, 0, 6, true);
      for (let i = 0; i < 80; i++) {
        c.rotate(tau / 80);
        line(0, 82, 0, i % 4 ? 78 : 73);
      }
    } else {
      for (let k = 0; k < 4; k++) {
        for (let x = -90; x <= 90; x += 3) {
          const y =
            26 * k + Math.sin(x * 0.084 + k) * 11 - Math.abs(44 * Math.sin(x * 0.035 - 2 * k)) - 31 * rand();
          if (x > -90) line(x - 3, last, x, y);
          last = y;
        }
      }
      c.strokeStyle = red;
      disc(j === 1 ? 41 : -42, -68, 16);
    }
    c.restore();
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      for (let x = 37; x < 212 - (i === 9 ? 75 : 0); x += 2) {
        const y = 311 + i * 13 + Math.sin(x * 0.6) * 1.34 - 7 * rand() ** 3;
        if (x === 37 || rand() < 0.09) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();
  }
  return new CanvasTexture(canvas);
}

export function bindCharts(house: Group, state: State, small: boolean) {
  const atlas = { value: print(small) };
  for (const leaf of [-1, 0, 1, 2]) {
    const mesh = new Mesh(
      new PlaneGeometry(1, 1, leaf < 0 ? 1 : 36, 1),
      new ShaderMaterial({
        uniforms: { ...state, atlas, leaf: { value: leaf } },
        side: DoubleSide,
        vertexShader: `
        uniform float leaf, page;
        varying vec2 coords;
        varying float shade;
        void main(){
          vec3 p;
          if(leaf<0.){
            p=vec3(-1.25+position.x*3.12,1.99+position.y*1.55,-1.94);
            coords=vec2(uv.x,.5+.5*uv.y);
            shade=.86;
          }else{
            float s=uv.x;
            float t=leaf==2.?page:1.-leaf;
            float a=3.14159*t;
            float curl=sin(s*3.14159)*.019+.01*s;
            float lift=leaf==2.?.005:0.;
            p=vec3(-1.27+.211*s*cos(a),1.26+curl+.214*s*sin(a)+lift,.819-.413*position.y);
            float sheet=leaf==2.?(page>.5?2.:1.):leaf*3.;
            coords=vec2((sheet+(cos(a)<0.?1.-s:s))*.25,.5*uv.y);
            shade=(.73+.27*smoothstep(0.,.18,s))*(1.-.31*sin(a))*(1.-.16*s*cos(a));
          }
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
        fragmentShader: `
        uniform float reading,dawn;
        uniform sampler2D atlas,grain;
        varying vec2 coords;
        varying float shade;
        void main(){
          vec3 printColour=texture2D(atlas,coords).rgb;
          float dust=texture2D(grain,coords*vec2(2.,1.)).r;
          gl_FragColor=vec4(printColour*shade*(.35+.55*reading+.085*dawn+.095*dust),1.);
        }`,
      }),
    );
    // The shader moves the unit plane into the room. Give it the bounds of
    // the actual chart or turning leaf, so other shores never submit it.
    mesh.geometry.boundingSphere =
      leaf < 0
        ? new Sphere(new Vector3(-1.25, 1.99, -1.94), 1.75)
        : new Sphere(new Vector3(-1.27, 1.26, 0.6125), 0.31);
    house.add(mesh);
  }
  return () => atlas.value.dispose();
}
