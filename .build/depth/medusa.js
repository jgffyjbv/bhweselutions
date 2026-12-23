// A moon jelly. Each sheet, from the bell to a single marginal filament, has
// its own continuous coordinates. The CPU builds the topology just once.
export function createMedusa(THREE) {
  const group = new THREE.Group();
  const geometry = new THREE.BufferGeometry();
  const coords = [], traits = [], indices = [];
  const tau = Math.PI * 2;
  let state = 7495;
  const random = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
  function sheet(kind, columns, rows, angle=0, length=0, phase=0, width=0) {
    const pitch = columns + 1;
    for (let j=0; j<=rows; ++j) {
      for (let i=0; i<=columns; ++i) {
        const v = coords.length/3;
        coords.push(i/columns, j/rows, kind);
        traits.push(angle, length, phase, width);
        if (i && j) indices.push(v-pitch-1, v-pitch, v, v-pitch-1, v, v-1);
      }
    }
  }
  sheet(0,288,60);  // mesoglea and rolled margin
  sheet(1,144,36);  // digestive cavity
  sheet(2,256,16);  // lobed subumbrella
  for (let j=0; j<4; ++j) {
    const a = tau*j/4+.4;
    sheet(3,16,188,a,[2.21,1.53,2.49,1.92][j],random()*tau,.16+.052*random());
    sheet(3,12,104,a+.72,1.01+random()*.55,random()*tau,.083+.051*random());
  }
  // Threads grow in loose families. Their roots follow the very same surface
  // as the bell, but their free ends sample earlier phases of the stroke.
  for (let j=0; j<64; ++j) {
    const a = (j + random()*.57)*tau/64;
    const long = j%4 === 0;
    const len = long ? 3.05+random()*.78 : 1.03+random()*2.31;
    sheet(4,1,Math.ceil(26*len),a,len,random()*tau,(long?.0036:.0016)+.002*random());
  }
  for (let j=0; j<144; ++j) {
    const a = (j+random()*.7)*tau/144;
    const len = .065+.18*random()+.09*(1+Math.cos(a*16));
    sheet(4,1,11,a,len,random()*tau,.0013+.0013*random());
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  geometry.setAttribute('organ',new THREE.Float32BufferAttribute(traits,4));
  geometry.setIndex(indices);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(-.35,-1.8,0),3.4);
  const uniforms = {clock:{value:0}, strength:{value:1}};
  const material = new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide,
    // Screen the emitted light through translucent layers. This keeps the
    // central folds legible where several sheets overlap, even under bloom.
    blending:THREE.CustomBlending, blendEquation:THREE.AddEquation,
    blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcColorFactor,
    toneMapped:false,
    vertexShader:`
      attribute vec4 organ;
      uniform float clock;
      varying vec3 uvw, viewPos, shellNormal;
      varying float phase, coverage, stroke;

      vec2 axis(float a) { return vec2(cos(a),sin(a)); }
      float beat(float x) {
        float k=.5+.5*cos(x+.39*sin(x));
        return k*k;
      }
      // An elastic hood with eight soft lobes, fluted gutters and an inturned lip.
      vec3 bell(float a, float v, float t) {
        float h=v*v;
        float edge=smoothstep(.68,1.,v);
        float lip=smoothstep(.92,1.,v);
        float b=beat(t-.89*v);
        float f=a+.016*sin(3.*a+v*3.+t*.25)+.009*cos(7.*a-4.*v);
        float lobe=cos(8.*f-.46*v);
        float rib=cos(16.*f+.23*sin(9.*v));
        float flute=cos(32.*f+v*2.);
        float r=sin(v*1.733)*(.983-.103*b*h);
        r+=h*(.018*lobe+.008*rib+.010*cos(3.*a+t*.42));
        r+=edge*(.012*flute+.009*rib)+.019*sin(lip*4.8)-.026*lip*lip;
        float y=.83*cos(v*1.705)-.316 + (.063-.118*h)*b;
        y+=h*(.045*cos(3.*a+t*.46)+.021*sin(5.*a-.41*t));
        y+=edge*(.037*lobe+.023*rib+.009*flute)+.016*lip*cos(48.*f);
        vec2 xz=r*axis(a);
        return vec3(xz.x,y,xz.y);
      }
      vec2 drift(float d,float t) {
        float w=.53*t-1.72*d;
        return d*vec2(-.115+.114*sin(.69*w+.2)+.043*sin(1.67*w),.112*cos(.8*w+.85));
      }
      void main(){
        float t=1.51*clock+2.1;
        float v=position.y, a=position.x*6.28318531, side=position.x*2.-1.;
        float d=v*organ.y, q=organ.z;
        float delayed=t-1.53*d;
        vec3 p;
        shellNormal=vec3(0.,0.,1.);
        coverage=1.;
        if(position.z<.5) {
          p=bell(a,v,t);
          float k=max(.001,v);
          vec3 base=bell(a,k,t);
          vec3 da=bell(a+.001,k,t)-base;
          vec3 dv=bell(a,k+.001,t)-base;
          shellNormal=normalMatrix*normalize(cross(da,dv));
        } else if(position.z<1.5) {
          float f=a+.24*v+.056*sin(t*.35);
          float petal=.5+.5*cos(4.*f+.34);
          float lobe=sin(v*2.62);
          float r=lobe*(.283+.299*petal+.017*cos(24.*f+v*6.)+.041*sin(v*8.));
          vec2 xz=axis(a)*r*(1.-.046*beat(t));
          p=vec3(xz.x,.307-.661*v+.093*lobe*petal+.055*beat(t),xz.y);
        } else if(position.z<2.5) {
          vec3 root=bell(a,1.,t);
          float frill=.5+.5*sin(32.*a+.96*sin(8.*a+2.*v)+6.*v);
          float r=mix(.59,.98,v)+.048*frill*sin(v*3.14);
          p=root;
          p.xz*=r;
          p.y+=.24*(1.-v)-.093*v*frill+.031*sin(48.*a-7.*v)*v;
        } else if(position.z<3.5) {
          // Each arm winds around a flexible spine. The long outer edge
          // buckles into successively smaller pleats as the wave passes.
          float phi=organ.x+.83*d+.28*sin(q+.41*delayed+3.54*d);
          float taper=1.-smoothstep(.42,1.035,v);
          float f=43.*d+q+.57*delayed+2.14*sin(6.7*d+q)+side*1.64;
          float ruffle=sin(f)+.49*sin(1.96*f+.58*side);
          float edge=side*side;
          float curl=phi+q+4.4*d+.64*sin(8.2*d+.46*delayed+q);
          float r=.154+.111*d+.078*sin(4.4*d+q+.53*delayed)+.074*cos(q+3.*d);
          vec2 xz=axis(phi)*r+drift(d,t);
          float width=organ.w*(.88+.19*sin(11.*d-q+.33*delayed)+.163*edge*ruffle)*taper;
          xz+=width*(side*axis(curl)+edge*(.26*ruffle+.31)*axis(curl+1.57));
          float y=-.136-d+.048*beat(delayed);
          y+=taper*(.062*side*sin(curl*1.35)+edge*.034*cos(f)+edge*.014*cos(1.96*f));
          p=vec3(xz.x,y,xz.y);
        } else {
          float b=organ.x;
          vec3 root=bell(b,1.,delayed);
          float loosen=1.-exp(-2.76*d);
          float fan=1.-loosen*(.26+.18*sin(q))+.12*sin(4.*d+q+.34*delayed)*loosen;
          vec2 xz=root.xz*fan+drift(d,t);
          float wave=b+q+.61*delayed;
          xz+=loosen*((.12+.06*d)*axis(wave)+.042*axis(3.5*d+wave*.72));
          xz+=loosen*(.013*axis(9.*d+q+.42*delayed)+.007*axis(17.*d+q+.27*delayed));
          p=vec3(xz.x,root.y-d+.046*loosen*sin(q+delayed),xz.y);
        }
        p.y+=.036*sin(t-.97);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        if (position.z>3.5) {
          float w=length(modelViewMatrix[0].xyz)*organ.w*(1.-.68*v);
          float px=max(.001,-mv.z)*.00171/projectionMatrix[1][1];
          coverage=clamp(w/px,.27,1.);
          mv.xy+=side*max(w,px)*normalize(modelViewMatrix[0].xy);
        }
        viewPos=mv.xyz;
        uvw=position;
        phase=q;
        stroke=t;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec3 uvw, viewPos, shellNormal;
      varying float phase, coverage, stroke;
      const vec3 azure=vec3(.048,.325,.92);
      const vec3 ice=vec3(.15,.895,1.);
      const vec3 pearl=vec3(.76,.965,1.);
      const vec3 violet=vec3(.72,.35,1.);
      const vec3 rose=vec3(1.,.43,.79);
      float hash(vec2 p) {
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p) {
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
      }
      float line(float x,float radius) {
        float w=max(.0001,.62*fwidth(x));
        return (1.-smoothstep(max(0.,radius-w),radius+w,abs(x)))*min(1.,radius/w);
      }
      // Rounded inclusions in the tissue. Use the projected footprint to
      // thin them out gracefully as the camera pulls away.
      float pearls(vec2 p) {
        vec2 cell=floor(p);
        float grain=hash(cell);
        vec2 offset=vec2(hash(cell+1.4),hash(cell+8.3))*.56+.22;
        float r=length(fract(p)-offset);
        float w=.53*length(fwidth(p));
        return (1.-smoothstep(.04,.19+w,r))*smoothstep(.78,.94,grain)*min(1.,.26/max(.01,w));
      }
      void main(){
        float a=uvw.x*6.28318531, v=uvw.y, side=abs(uvw.x*2.-1.);
        float t=stroke;
        vec3 eye=normalize(-viewPos);
        vec3 n=normalize(cross(dFdx(viewPos),dFdy(viewPos)));
        if (uvw.z<.5) n=normalize(shellNormal);
        float facing=dot(n,eye);
        float rim=1.-min(1.,abs(facing));
        float fres=rim*rim*rim;
        float pulse=.5+.5*cos(6.3*v-t);
        vec3 light;
        if (uvw.z<.5) {
          float f=a+.016*sin(3.*a+v*3.+t*.25)+.009*cos(7.*a-4.*v);
          float g=f+.011*sin(13.*v+4.*a+.3*t)+.004*sin(23.*v+16.*a);
          float cell=noise(vec2(a*26.,v*27.));
          float scatter=noise(vec2(a*117.,v*111.));
          float edge=smoothstep(.71,.98,v);
          float silk=.5+.5*sin(3.*a+5.*v+.33*t);
          float sheen=.5+.5*cos(10.*rim+1.92*v+2.*a+.36*t);
          float irid=smoothstep(.12,.99,.62*sheen+.5*edge+.17*sin(8.*a));
          vec3 film=mix(ice,mix(violet,rose,.78*silk),irid);
          vec3 key=normalize(vec3(-.49,.78,.35));
          vec3 fill=normalize(vec3(.72,.58,.34));
          float nl=max(0.,dot(n,key));
          float gloss=max(0.,dot(n,normalize(key+eye)));
          float kicker=max(0.,dot(n,normalize(eye+fill)));
          float spec=.33*pow(gloss,118.)+.14*pow(gloss,24.);
          float glint=pow(kicker,63.);
          float sheath=.5+.5*cos(16.*f+.23*sin(9.*v));
          float gauze=.5+.5*cos(64.*g+2.1*cell);
          vec3 glass=mix(azure,ice,.22+.64*nl+.13*sheath);
          light=glass*(.057+.087*nl*nl+.047*sheath+.024*gauze)*(.7+.25*cell+.31*scatter);
          light+=film*(.115*rim+.214*fres)*(.65+.6*silk);
          light+=pearl*spec+mix(violet,pearl,.26)*(.25*glint);
          // Bifurcating canals and fine strands suspended in the clear dome.
          float trunk=sin(8.*g-.29*v);
          float split=.36*smoothstep(.26,.58,v)+.15*smoothstep(.66,.87,v);
          float veins=line(trunk,.041)+.75*line(abs(trunk)-split,.033)*smoothstep(.28,.48,v);
          float thread=line(sin(32.*g+.53*cell+.21*sin(v*36.+16.*a)),.092);
          float fibers=line(sin(80.*g+cell*1.9),.21);
          float growth=smoothstep(.10,.58,v);
          float wave=(.5+.49*pulse+.33*silk)*(.54+.53*scatter);
          light+=mix(film,pearl,.44)*growth*wave*(.232*veins+.117*thread+.084*fibers);
          light+=mix(ice,pearl,silk)*pearls(uvw.xy*vec2(231.,59.))*(.2+.52*growth)*(.36+.64*pulse);
          // Thin pink and cobalt lips separated by a transparent channel.
          float lace=line(v-.968-.009*sin(48.*f),.0055);
          float seam=line(v-.908-.013*sin(24.*a),.0037);
          float lip=line(v-.994,.0056);
          float tuft=.5+.5*sin(136.*f+v*38.);
          light+=mix(violet,rose,.28+.72*silk)*(.19*seam+.24*lace+.08*edge*tuft);
          light+=mix(film,pearl,.45)*(.35*lip+.15*lace+.13*edge*thread);
          // The opposite edge is in the shadow of the overhanging bell.
          float occlusion=.66+.34*smoothstep(-.65,.87,n.x+.25*n.y+.1*sheen);
          light*=occlusion*(facing<0.?.48:.91);
          light+=film*(.065*pow(1.-rim,3.)*gauze*edge);
          light+=mix(rose,pearl,silk)*.081*lip;
        } else if (uvw.z<1.5) {
          float f=a+.24*v+.056*sin(t*.35);
          float petal=.5+.5*cos(4.*f+.34);
          float canal=line(petal-.65,.058);
          float fibers=line(sin(36.*f+3.17*sin(v*6.8)),.16);
          float falloff=1.-smoothstep(.46,1.,v);
          float energy=.044+.097*petal*petal+.089*canal+.065*fibers+.18*fres;
          light=mix(azure,ice,petal)*energy*falloff*(.58+.42*pulse);
          light+=pearl*.29*pearls(uvw.xy*vec2(105.,28.))*falloff;
        } else if (uvw.z<2.5) {
          float ruffle=.5+.5*cos(32.*a+5.*v);
          float rib=line(sin(64.*a+2.*v),.12);
          float fringe=line(v-.978,.043);
          light=mix(violet,rose,ruffle)*(.025+.045*fres+.069*rib+.10*fringe)*v;
          light+=mix(ice,pearl,ruffle)*.28*pearls(uvw.xy*vec2(285.,15.));
        } else if (uvw.z<3.5) {
          float weave=noise(vec2(uvw.x*15.+phase,v*62.));
          float fold=.5+.5*sin(37.*v+phase+.41*t+1.9*weave);
          float fibers=line(sin(37.*uvw.x+2.3*weave+sin(17.*v+phase)),.24);
          float hem=line(side-.963,.042);
          float lace=pearls(vec2(uvw.x*19.,v*94.+phase));
          float fade=1.-smoothstep(.49,1.,v);
          vec3 cloth=mix(azure,ice,.14+.59*fold+.24*rim);
          vec3 trim=mix(violet,rose,.38+.36*sin(4.*v+phase));
          light=cloth*(.032+.068*fres+.038*fibers+.021*fold)*(.43+.95*weave);
          light+=mix(trim,pearl,.55*fold)*(.147*hem+.044*side*side+.23*lace);
          light*=fade*(.72+.28*pulse);
        } else {
          float beam=1.-smoothstep(.02,1.,side);
          float gleam=pow(.5+.5*cos(26.*v+phase-.77*t),6.);
          float knots=pow(.5+.5*cos(213.*v+phase),12.);
          float energy=(.16+.37*gleam+.21*knots)*(.14+.86*beam);
          vec3 strand=mix(azure,ice,.53+.42*cos(phase+5.*v));
          strand=mix(strand,mix(violet,rose,gleam),smoothstep(.28,.87,sin(phase)));
          light=mix(strand,pearl,gleam*.58)*energy*coverage*(1.-smoothstep(.56,1.,v));
        }
        gl_FragColor=vec4(light*strength,1.);
      }`
  });
  material.forceSinglePass = true;
  const body = new THREE.Mesh(geometry,material);
  group.add(body);
  return {
    group,
    update(timeSeconds, opacity=1) {
      uniforms.clock.value = timeSeconds;
      uniforms.strength.value = opacity;
      body.visible = opacity > .001;
    }
  };
}
