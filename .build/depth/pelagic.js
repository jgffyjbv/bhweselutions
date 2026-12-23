// A free-swimming medusa. All the anatomy shares a single indexed mesh.
// position.xy runs across and along each surface, position.z identifies the tissue.
// The only changing inputs are time and opacity, including for the long filaments.
export function createJelly(THREE, seed = 1) {
  const group = new THREE.Group();
  const xyz = [], parameters = [], faces = [];
  let state = (Math.floor(seed * 17681) + 0x16fe3) >>> 0;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  function surface(part, across, along, angle=0, length=0, phase=0, width=0) {
    const row = across + 1;
    for (let j=0; j<=along; j++) {
      for (let i=0; i<=across; i++) {
        const p = xyz.length/3;
        xyz.push(i/across, j/along, part);
        parameters.push(angle, length, phase, width);
        if (i && j) faces.push(p-row-1,p-row,p, p-row-1,p,p-1);
      }
    }
  }

  const tau = Math.PI*2;
  surface(0, 144, 32); // exumbrella
  surface(1, 96, 16);  // lobed translucent stomach
  for (let j=0; j<4; j++) {
    surface(2, 6, 92, j*tau/4 + seed, 1.45 + .92*random(), random()*tau, .11+.045*random());
  }
  for (let j=0; j<24; j++) {
    const length = j%4 === 0 ? 3.55+random() : 1.65+random()*2.1;
    surface(3, 1, 58, (j + .22*random())*tau/24, length, random()*tau, .0026+.0045*random());
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('anatomy',new THREE.Float32BufferAttribute(parameters,4));
  geometry.setIndex(faces);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,-2,0),3.65);

  const uniforms = {
    uTime:{value:0}, uSeed:{value:seed}, uOpacity:{value:1}
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending, toneMapped:false,
    vertexShader:`
      attribute vec4 anatomy;
      uniform float uTime, uSeed;
      varying vec3 vParam, vView;
      varying float vBeat, vPhase, vCoverage;

      vec2 polar(float a) { return vec2(cos(a),sin(a)); }
      // A brief contraction drives the stroke. The margin opens more gradually.
      float beat(float f) {
        float b=.5+.5*cos(f+.42*sin(f));
        return b*b;
      }
      vec3 dome(float a, float h, float f) {
        float p = beat(f-.77*h);
        float flutes = cos(16.*a+.20*sin(8.*a+.8*h));
        float lobes = cos(8.*a+uSeed+.45*sin(f));
        float curl = smoothstep(.88,1.,h);
        float r = sin(h*1.704)*(.984-.157*p*h*h);
        r += (.014*flutes+.020*lobes)*h*h - .054*curl*curl;
        float y = .846*cos(h*1.695)-.353 + p*(.085-.136*h);
        y += (.035*flutes+.035*lobes+.012*cos(32.*a))*curl;
        y += .048*sin(3.*a+f*.7)*h*h;
        vec2 xz = r*polar(a);
        return vec3(xz.x,y,xz.y);
      }
      // A pressure wave passes down the trailing arms with increasing drag.
      vec2 current(float d, float f) {
        float u = f*.61 - d*1.2;
        return d*vec2(.155*sin(u*.76) + .064*sin(u*.53+1.3),
                       .115*cos(u*.75+.76)) + .023*d*polar(1.62*u);
      }
      void main() {
        const float tau=6.283185307;
        float t=uTime;
        float f=t*(1.76+.15*cos(uSeed)) + uSeed*1.41;
        float a=position.x*tau, h=position.y, part=position.z;
        float q=anatomy.z, d=h*anatomy.y, side=position.x*2.-1.;
        float phase=f-1.27*d;
        vec3 pos;
        vCoverage=1.;
        if(part<.5) {
          pos=dome(a,h,f);
        } else if(part<1.5) {
          float b=a+.3*h+.085*sin(f);
          float lobe=.5+.5*cos(4.*b);
          float r=(.33+.23*lobe+.034*sin(16.*b))*sin(h*2.18)*(1.-.07*beat(f));
          float y=.29-.68*h+.10*lobe*h+.06*beat(f);
          vec2 xz=polar(b)*r;
          pos=vec3(xz.x,y,xz.y);
        } else if(part<2.5) {
          // Four coiling oral arms with pleats strongest at their loose edges.
          float b=anatomy.x + .93*d+.31*sin(q+phase);
          float taper=1.-smoothstep(.40,1.02,h);
          float fringe=side*side*sin(42.*d+q+2.*sin(8.*d)+phase);
          float w=anatomy.w*(.82+.21*sin(18.*d+q-.4*f)+.28*fringe)*taper;
          float roll=b+5.2*d+q+.52*sin(9.*d+phase*.65)+.62*fringe;
          vec2 xz=polar(b)*(.16+.06*sin(d*5.+phase+q)+.13*h);
          xz+=current(d,f)+side*w*polar(roll);
          pos=vec3(xz.x,-.186-d+.045*fringe*taper+.055*side*sin(roll)*taper,xz.y);
        } else {
          // Root each thread on the actual moving bell. Stagger their response
          // lower down so that no two tips travel along the same path.
          float b=anatomy.x;
          vec3 anchor=dome(b,1.,phase);
          float root=1.-exp(-2.45*d);
          float fan=1.-root*(.31+.12*cos(q));
          vec2 xz=anchor.xz*fan+current(d,f);
          xz+=root*(.12*polar(b+q+.77*phase)+.037*polar(q+2.6*d+phase*.3));
          xz+=.012*root*polar(9.*d-phase*.55+q);
          pos=vec3(xz.x,anchor.y-d+.06*root*sin(phase+q),xz.y);
        }
        pos.y+=.058*sin(f-.73);
        vec4 p=modelViewMatrix*vec4(pos,1.);
        if(part>2.5){
          // Camera-facing thread strips, with opacity compensation at subpixel widths.
          float r=length(modelViewMatrix[0].xyz)*anatomy.w*(1.-.69*h);
          float px=max(.001,-p.z)*.00145/projectionMatrix[1][1];
          vCoverage=clamp(r/px,.27,1.);
          p.x+=side*max(r,px);
        }
        vView=p.xyz;
        vParam=position;
        vBeat=f;
        vPhase=q;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float uTime, uSeed, uOpacity;
      varying vec3 vParam, vView;
      varying float vBeat, vPhase, vCoverage;
      float fleck(vec2 st){
        vec3 p=fract(vec3(st.xyx)*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float line(float x,float size){
        float w=max(fwidth(x),.002);
        return (1.-smoothstep(size*.15,size+w,abs(x)))*min(1.,size/w+.16);
      }
      void main(){
        float a=vParam.x*6.283185307, h=vParam.y, part=vParam.z;
        vec3 normal=normalize(cross(dFdx(vView),dFdy(vView)));
        vec3 eye=normalize(-vView);
        float cosV=clamp(abs(dot(normal,eye)),0.,1.);
        float fres=pow(1.-cosV,2.7);
        float shift=.5+.5*sin(8.*cosV+vBeat*.53+uSeed+a*2.);
        vec3 ice=vec3(.34,.90,1.);
        vec3 pearl=vec3(.80,.91,1.);
        vec3 hue=mix(ice,vec3(.53,.57,1.),shift);
        float energy;
        float pulse=.5+.5*cos(6.2*h-vBeat);
        if(part<.5){
          float along=a+.016*sin(8.*a+4.9*h+vBeat*.65)+.014*cos(11.*h);
          float radial=line(sin(8.*along),.078);
          float capillaries=line(sin(16.*along+sin(10.*h)*.28),.070);
          float brim=line(h-.974,.014);
          float lip=line(h-.932,.009);
          float field=smoothstep(.13,.62,h);
          float scint=fleck(floor(vParam.xy*vec2(254.,77.)));
          vec3 key=normalize(vec3(-.60,.72,.34));
          float glint=pow(abs(dot(normal,normalize(eye+key))),35.);
          float soft=pow(abs(dot(normal,key)),5.);
          float silk=.5+.5*cos(a*3.+h*2.2+vBeat*.42);
          energy=.037+.098*soft+(.29+.38*silk)*fres+.67*glint;
          energy+=field*(.27*radial+.12*capillaries)*(.45+.55*pulse);
          energy+=(.46*brim+.18*lip)*(.54+.46*silk);
          energy+=.61*smoothstep(.952,1.,scint)*(.16+.84*h)*pulse;
          hue=mix(hue,pearl,min(1.,glint+fres+.71*brim));
        }else if(part<1.5){
          float canals=line(sin(a*4.+h*1.7+vBeat*.15),.13);
          float lobes=pow(.5+.5*cos(4.*a+1.2*h),3.);
          energy=(.060+.145*lobes+.13*canals+.205*fres)*(.53+.47*pulse);
          energy*=1.-smoothstep(.72,1.,h);
          hue=mix(vec3(.27,.48,1.),vec3(.40,1.,.92),lobes);
        }else if(part<2.5){
          float seam=line(abs(2.*vParam.x-1.)-.94,.08);
          float ruffle=.5+.5*cos(h*47.+vPhase+vBeat*.7);
          energy=(.050+.134*fres+.22*seam+.043*ruffle)*(1.-smoothstep(.44,1.,h));
          hue=mix(vec3(.31,.61,1.),ice,ruffle);
        }else{
          float x=abs(2.*vParam.x-1.);
          float cord=1.-smoothstep(.13,1.,x);
          float fire=pow(.5+.5*cos(27.*h-vBeat*1.65+vPhase),9.);
          float pearlLight=pow(.5+.5*cos(127.*h-vPhase+vBeat),6.);
          energy=vCoverage*(.13+.64*cord)*(.40+.54*fire+.21*pearlLight);
          energy*=1.-smoothstep(.51,1.,h);
          hue=mix(vec3(.22,.63,1.),pearl,.43*fire+.18*pearlLight);
        }
        gl_FragColor=vec4(hue,clamp(energy,0.,1.)*uOpacity);
      }`
  });
  material.forceSinglePass = true;
  const body = new THREE.Mesh(geometry,material);
  group.add(body);
  return {
    group,
    update(timeSeconds, opacity=1) {
      uniforms.uTime.value = timeSeconds;
      uniforms.uOpacity.value = opacity;
      body.visible = opacity > .001;
    }
  };
}
