import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  PlaneGeometry,
  Mesh,
  ShaderMaterial,
  AdditiveBlending,
  DoubleSide,
} from "three";

// One indexed mesh of narrow ribbons. UV coordinates encode the lane and distance.
const vertexShader = `
uniform float time;
varying float lane,depth,across;
void main(){
 float row=position.x;
 lane=floor(row);
 across=position.y;
 float d=position.z;
 depth=d;
 float z=cameraPosition.z-d;
 float offset=(lane-89.5)/90.;
 float curve=sin(-z*.18+time*.42)*min(d*.22,3.)*(1.-smoothstep(25.,80.,d));
 float bank=sin(d*.27+time)*.74;
 float x=offset*22.+curve;
 float y=bank*offset+.48*sin(lane*.48+d*.18+time)+.24*cos(lane*.3-d*.25);
 y+=pow(abs(offset),2.)*1.65;
 float width=.046+d*.0024;
 gl_Position=projectionMatrix*viewMatrix*vec4(x+across*width,y,z,1.);
}`;
const fragmentShader = `
uniform float time;
varying float lane,depth,across;
void main(){
 float phase=fract(sin(lane*132.31)*124.42);
 vec3 tint=mix(vec3(.13,.19,1.),vec3(.98,.12,.72),phase);
 float streak=fract(depth*.04+time*(.29+.18*phase)+phase*17.);
 float spark=pow(streak,24.);
 float core=exp(-abs(across)*11.);
 float halo=exp(-abs(across)*2.7);
 float fade=smoothstep(1.,7.,depth);
 float intensity=(.77+4.2*spark)*(.77+.23*sin(lane*3.));
 gl_FragColor=vec4(tint*intensity*fade*(core+halo*.24),1.);
}`;

function ribbons() {
  const geometry = new PlaneGeometry(1, 1, 359, 160);
  const vertices = geometry.attributes.position,
    indices = [];
  for (let j = 0; j <= 160; j++) {
    for (let i = 0; i < 180; i++) {
      const n = j * 360 + i * 2;
      const d = 1 + 95 * (j / 160) ** 1.7;
      vertices.setXYZ(n, i, -1, d);
      vertices.setXYZ(n + 1, i, 1, d);
      if (j < 160) indices.push(n, n + 1, n + 360, n + 1, n + 361, n + 360);
    }
  }
  geometry.setIndex(indices);
  return geometry;
}

export function mount(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene(),
    camera = new PerspectiveCamera(58, 1, 0.1, 140);
  const uniforms = {
    time: { value: 0 },
    aspect: { value: 1 },
    focusX: { value: 0 },
  };
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 coord;uniform float aspect,focusX,time;
 void main(){
 vec2 p=(coord-vec2(focusX,.44))*vec2(aspect,1.);
 float d=length(p);
 vec3 col=vec3(.032,.015,.09)+vec3(.32,.04,.44)*exp(-d*3.8)+vec3(.94,.25,.66)*exp(-d*19.)+vec3(1.,.75,.76)*exp(-length(p*vec2(1.,3.))*64.);
 vec2 stars=coord*vec2(aspect,1.)*94.+vec2(time*.075,0.);
 float seed=fract(sin(dot(floor(stars),vec2(21.7,74.9)))*1263.7);
 col+=step(.957,seed)*(1.-smoothstep(.0,.12,length(fract(stars)-.5)))*.64;
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  const road = new Mesh(
    ribbons(),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    }),
  );
  road.material.forceSinglePass = true;
  road.frustumCulled = false;
  scene.add(sky, road);
  let width,
    height,
    last = 0,
    elapsed = 0,
    target = 0,
    position = 0,
    frame,
    visible = false,
    playing = false;
  function draw() {
    const shift = position - 1;
    const aspect = camera.aspect;
    camera.position.set(
      shift * 2.6 + Math.sin(elapsed * 0.8) * 1.1,
      3.5 + 0.43 * Math.sin(elapsed + 0.6),
      -elapsed * 2,
    );
    camera.rotation.set(
      0.027,
      Math.atan(0.17 * shift * aspect),
      0.028 * Math.sin(elapsed * 0.6),
    );
    uniforms.time.value = elapsed;
    uniforms.focusX.value = 0.5 + 0.15 * shift;
    renderer.render(scene, camera);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = uniforms.aspect.value = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
    renderer.setSize(width, height, false);
    draw();
  }
  function tick(now) {
    if (now - last >= 32) {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      elapsed += dt;
      position += (target - position) * (1 - Math.exp(-6 * dt));
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (playing && visible) frame = requestAnimationFrame(tick);
    else {
      position = target;
      draw();
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  observer.observe(canvas);
  size.observe(canvas);
  resize();
  return {
    select(i) {
      target = i;
      sync();
    },
    play(value) {
      playing = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      for (const mesh of [sky, road]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      renderer.dispose();
    },
  };
}
