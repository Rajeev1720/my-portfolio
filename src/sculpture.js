import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  Group,
  ShaderMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Soft studio reflections and contact shading between stacked layers.
const vertexShader = `
varying vec3 n, local;
void main(){
 local=position;
 n=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragmentShader = `
varying vec3 n, local;
uniform float layer;
void main(){
 vec3 N=normalize(n);
 vec3 R=reflect(vec3(0.,0.,-1.),N);
 float gloss=pow(abs(R.x*.85+R.z*.52),8.);
 float edge=pow(1.-abs(N.z),2.);
 float top=smoothstep(.065,.095,local.y);
 float shine=.5+.5*sin(3.*R.x+local.z*.75+layer*.42);
 vec3 metal=mix(vec3(.09,.16,.27),vec3(.72,.84,.98),.18+.6*shine);
 metal+=gloss*.35+edge*.3;
 if(layer==0.)metal=vec3(.08,.42,.95)+vec3(.22,.46,.55)*shine+edge*.3;
 float d=max(abs(local.x),abs(local.z));
 float light=layer==4.?1.:.35+.35*smoothstep(.95,1.55,d);
 vec3 face=mix(vec3(.36,.55,.79),vec3(.93,.97,1.),.5+.16*local.x-.14*local.z);
 if(layer==0.)face=vec3(.1,.55,1.);
 vec3 color=mix(metal,face*light,top);
 color+=.35*exp(-pow(abs(local.y-.066)*95.,2.));
 gl_FragColor=vec4(color,1.);
}`;
export function mount(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.35, 3.35, 3.35, -3.35, 0.1, 30);
  camera.position.set(0, 5, 10);
  camera.lookAt(0, 0, 0);
  const stack = new Group();
  const geometry = new RoundedBoxGeometry(3.18, 0.2, 3.18, 5, 0.09);
  for (let layer = -4; layer <= 4; layer++) {
    const material = new ShaderMaterial({
      uniforms: { layer: { value: layer } },
      vertexShader,
      fragmentShader,
    });
    stack.add(new Mesh(geometry, material));
  }
  scene.add(stack);
  let frame,
    last = 0,
    visible = false,
    running = false,
    drag = null,
    x = 0,
    y = 0,
    time = 0;
  function draw() {
    stack.rotation.x = y;
    stack.rotation.y = 0.65 + x + time * 0.095;
    stack.children.forEach((plate, i) => {
      const level = i - 4;
      plate.position.y = level * (0.325 + 0.035 * Math.sin(time * 0.65));
      plate.rotation.y = level * 0.13 * Math.sin(time * 0.55 + 0.55);
    });
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (now - last >= 32) {
      time += Math.min(0.065, (now - last) / 1000);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && running) frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(() => {
    const size = Math.min(1100, canvas.clientWidth * devicePixelRatio);
    renderer.setSize(size, size, false);
    draw();
  });
  resize.observe(canvas);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, x, y];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    x = drag[2] + (e.clientX - drag[0]) * 0.011;
    y = drag[3] + (e.clientY - drag[1]) * 0.011;
    draw();
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  return {
    play(value) {
      running = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
      geometry.dispose();
      for (const m of stack.children) {
        m.material.dispose();
      }
      renderer.dispose();
    },
  };
}
