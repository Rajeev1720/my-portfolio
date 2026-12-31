import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
} from "three";

// Screen-space sky, with distances measured in viewport heights.
const skyFragment = `
uniform float aspect, clock, travel, drift;
varying vec2 coord;
float random(vec2 p){return fract(sin(dot(p,vec2(41.23,73.7)))*4523.23);}
void main(){
 vec2 p=(coord-vec2(.5,.54))*vec2(aspect,1.);
 p.x+=drift*.024;
 float radius=.329+travel*.11;
 float d=length(p)-radius;
 float corona=exp(-abs(d)*17.);
 float flare=.68+.32*sin(atan(p.y,p.x)*3.+clock*.33);
 vec3 amber=vec3(1.,.43,.16);
 vec3 col=vec3(.025,.036,.069)+vec3(.12,.12,.17)*exp(-abs(d)*4.);
 vec2 stars=p*100.+clock*.11;
 float star=random(floor(stars));
 col+=step(.946,star)*(1.-smoothstep(0.,.135,length(fract(stars)-.5)))*(.4+.3*sin(clock+star*240.));
 col+=amber*(.58*corona*flare+.25*exp(-abs(d)*5.));
 col=mix(vec3(.019,.023,.044)+vec3(.14,.054,.025)*corona,col,smoothstep(-.003,.002,d));
 col+=vec3(1.,.69,.39)*flare*(1.6*exp(-abs(d)*520.)+.36*exp(-abs(d)*83.));
 col+=vec3(.85,.34,.12)*exp(-abs(p.y+.23)*9.)*(.5+abs(p.x));
 gl_FragColor=vec4(col,1.);
}`;
const groundFragment = `
varying vec3 point;
uniform float clock;
void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 float slope=max(0.,dot(n,normalize(vec3(-point.x,1.,-10.))));
 float distanceZ=cameraPosition.z-point.z;
 float fog=smoothstep(5.,48.,distanceZ);
 vec3 base=vec3(.018,.023,.043)+vec3(.15,.12,.14)*slope;
 base+=vec3(.56,.22,.07)*pow(slope,5.);
 float shimmer=sin(65.*point.z+clock+3.*sin(point.x*14.+clock));
 base+=vec3(1.,.48,.19)*exp(-abs(point.x)*1.8)*(.37+.27*shimmer)*smoothstep(2.,11.,distanceZ);
 gl_FragColor=vec4(mix(base,vec3(.69,.29,.16),fog*.88),1.);
}`;
export function mount(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene(),
    camera = new PerspectiveCamera(60, 1, 0.1, 65);
  const uniforms = {
    clock: { value: 0 },
    travel: { value: 0 },
    aspect: { value: 1 },
    drift: { value: 0 },
  };
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: skyFragment,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  const terrain = new PlaneGeometry(90, 115, 220, 300);
  terrain.rotateX(-Math.PI / 2);
  terrain.translate(0, 0, -37);
  const pos = terrain.attributes.position;
  // Keep the middle pass open along the entire camera path.
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    let hills = 0;
    for (let k = 1; k <= 16; k *= 2)
      hills +=
        (Math.sin((x * 0.47 + z * 0.31) * k) *
          Math.cos((z * 0.54 - x * 0.22) * k)) /
        k;
    pos.setY(
      i,
      Math.min(8, Math.max(0, Math.abs(x) - 1.1)) * (0.52 + 0.28 * hills) +
        0.016 * Math.sin(z * 62 + x * 7),
    );
  }
  const land = new Mesh(
    terrain,
    new ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 point; void main(){point=position;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
      fragmentShader: groundFragment,
    }),
  );
  scene.add(sky, land);
  let frame,
    last = 0,
    playing = false,
    pointer = 0,
    progress = 0,
    target = 0;
  function scroll() {
    target =
      scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
  }
  function pointerMove(e) {
    pointer = e.clientX / innerWidth - 0.5;
  }
  function render() {
    camera.position.set(
      uniforms.drift.value * 0.9,
      2.35 + Math.sin(progress * 10) * 0.55,
      10 - 47 * progress - Math.sin(uniforms.clock.value * 0.4) * 0.6,
    );
    camera.rotation.x = 0.19 + 0.05 * Math.cos(progress * 12);
    uniforms.travel.value = progress;
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (now - last >= 32) {
      uniforms.clock.value += Math.min(0.06, (now - last) / 1000);
      last = now;
      progress += (target - progress) * 0.11;
      uniforms.drift.value += (pointer - uniforms.drift.value) * 0.065;
      render();
    }
    frame = requestAnimationFrame(tick);
  }
  function resize() {
    camera.aspect = uniforms.aspect.value = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio, 1920 / innerWidth));
    renderer.setSize(innerWidth, innerHeight, false);
    scroll();
    render();
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", scroll);
  window.addEventListener("pointermove", pointerMove);
  return {
    play(value) {
      playing = value;
      cancelAnimationFrame(frame);
      if (playing) frame = requestAnimationFrame(tick);
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", pointerMove);
      for (const m of [sky, land]) {
        m.material.dispose();
        m.geometry.dispose();
      }
      renderer.dispose();
    },
  };
}
