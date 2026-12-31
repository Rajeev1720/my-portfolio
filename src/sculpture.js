import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  TorusKnotGeometry,
  ShaderMaterial,
  Mesh,
  Points,
  PointsMaterial,
  BufferGeometry,
  Float32BufferAttribute,
} from "three";

// View-space reflections from curved studio lights on a polished surface.
const vertexShader = `
 varying vec3 normalV, positionV;
 void main(){
  normalV=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  positionV=p.xyz;
  gl_Position=projectionMatrix*p;
 }`;
const fragmentShader = `
 varying vec3 normalV, positionV;
 uniform float time;
 float strip(float x,float width){return exp(-x*x/(width*width));}
 void main(){
  vec3 n=normalize(normalV), v=normalize(-positionV);
  vec3 r=reflect(-v,n);
  float edge=pow(1.-max(dot(n,v),0.),2.);
  float h=r.y+.24*sin(r.x*4.+r.z+time*.45);
  float t=smoothstep(-1.6,1.7,positionV.x-positionV.y+.6*r.x);
  vec3 tint=mix(vec3(.02,.94,.95),vec3(.08,.28,1.),smoothstep(0.,.57,t));
  tint=mix(tint,vec3(.86,.22,1.),smoothstep(.48,1.,t));
  vec3 col=vec3(.015,.025,.105)+tint*(.15+.66*strip(h-.45,.36)+.55*strip(h+.72,.23));
  col+=mix(tint,vec3(1.),.8)*(.9*strip(h-.6,.07)+.55*strip(h+.84,.032));
  col+=vec3(.68,.9,1.)*pow(max(0.,dot(r,normalize(vec3(-.8,.4,.5)))),22.);
  col+=tint*strip(r.x-.88,.075)*.65;
  col+=edge*(tint+.28);
  gl_FragColor=vec4(col,1.);
 }`;
export function mount(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.z = 10;
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { time: { value: 0 } },
  });
  const knot = new Mesh(
    new TorusKnotGeometry(1.52, 0.59, 360, 64, 2, 3),
    material,
  );
  const coords = Array.from({ length: 1800 }, () => Math.random() * 9 - 4.5);
  const dust = new Points(
    new BufferGeometry().setAttribute(
      "position",
      new Float32BufferAttribute(coords, 3),
    ),
    new PointsMaterial({
      color: 0x93cfff,
      size: 0.016,
      transparent: true,
      opacity: 0.68,
    }),
  );
  scene.add(knot, dust);
  let frame,
    last = 0,
    visible = false,
    running = false,
    drag = null,
    x = 0,
    y = 0,
    time = 0;
  function draw() {
    knot.rotation.set(
      0.4 * Math.sin(time * 0.44) + y,
      time * 0.23 + x,
      0.48 + time * 0.13,
    );
    dust.rotation.z = time * 0.035;
    material.uniforms.time.value = time;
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
      for (const m of [dust, knot]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      renderer.dispose();
    },
  };
}
