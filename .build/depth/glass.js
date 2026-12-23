import * as T from 'three';
// The B and H are drawn in the coordinate system of our original slanted mark.
// The outside and counters are separate paths so each cut edge catches light.
function monogram() {
  const b=new T.Shape();
  b.moveTo(1,0).lineTo(20,0).bezierCurveTo(30,0,34,5,34,11).bezierCurveTo(34,16,32,18,27,20)
    .bezierCurveTo(32,21,35,25,35,30).bezierCurveTo(35,38,29,42,19,42).lineTo(1,42).lineTo(1,24)
    .lineTo(-1,24).lineTo(-1,18).lineTo(1,18).closePath();
  let top=new T.Path();top.moveTo(12,9).lineTo(12,17).lineTo(18,17).bezierCurveTo(25,17,25,9,18,9).closePath();
  let low=new T.Path();low.moveTo(12,24).lineTo(12,33).lineTo(19,33).bezierCurveTo(26,33,26,24,19,24).closePath();
  b.holes.push(top,low);
  const h=new T.Shape();
  h.moveTo(38,0).lineTo(49,0).lineTo(49,16).lineTo(61,16).lineTo(61,0).lineTo(72,0).lineTo(72,42)
   .lineTo(61,42).lineTo(61,26).lineTo(49,26).lineTo(49,42).lineTo(38,42).closePath();
  const geo=new T.ExtrudeGeometry([b,h],{depth:4.8,bevelEnabled:true,bevelThickness:1.62,bevelSize:1.13,bevelSegments:8,curveSegments:18});
  geo.translate(-36,-21,-2.4);geo.rotateX(Math.PI);geo.applyMatrix4(new T.Matrix4().makeShear(0,0,.194,0,0,0));
  geo.scale(.0245,.0245,.0245);
  return geo;
}
const vertexShader=`
 varying vec3 surface,eye,N,world;
 void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   surface=position;world=(modelMatrix*vec4(position,1.)).xyz;
   N=normalMatrix*normal;eye=-v.xyz;
   gl_Position=projectionMatrix*v;
 }
`;
const fragmentShader=`
 precision highp float;
 varying vec3 surface,eye,N,world;
 uniform vec2 cursor;
 uniform float time,mode,travel,power,shine;
 float stripe(float x,float w){return exp(-x*x/w);}
 vec3 spectral(float x){
   return vec3(.58,.72,.86)+vec3(.42,.28,.14)*cos(x+vec3(0.,2.4,4.15));
 }
 // Analytic studio environment: softboxes, a refracted horizon, two coloured rim sources.
 vec3 sky(vec3 R,vec3 p,float t){
   float y=R.y+.14*R.x+.26*sin(2.7*R.x+1.9*R.z+t*.21)+.15*p.y;
   float x=R.x+.24*R.z+.12*p.x;
   float h=dot(R,vec3(.19,.58,.82))+.12*sin(x*5.+t*.37)+.085*p.x;
   vec3 col=vec3(.03,.065,.094)+vec3(.10,.19,.31)*smoothstep(-.3,.75,R.y);
   col+=vec3(.3,.9,1.)*(stripe(y-.45,.03)*.6+stripe(y-.4,.0003));
   col+=vec3(.55,.83,1.)*stripe(h-.8,.008)*.84;
   col+=vec3(.46,.43,.97)*stripe(x-.66,.006);
   col+=vec3(1.,.81,.48)*stripe(y+.5,.004)*(.48+.38*R.x);
   col+=vec3(.32,.92,.94)*stripe(x+.68,.028);
   col+=vec3(.77,.49,.91)*stripe(h+.34,.009);
   col+=vec3(.5,.95,1.)*stripe(x+.82,.00035)*.86;
   col+=vec3(.87,1.,1.)*(stripe(y-.86,.002)+stripe(h-.94,.0004)+stripe(y+.15,.00035));
   return col;
 }
 void main(){
   vec3 v=normalize(eye), n=normalize(N);
   vec3 p=surface;
   float t=time+2.8*travel;
   vec3 offset=vec3(cursor*.16,0.);
   float face=abs(dot(n,v));
   float edge=pow(1.-face,2.3);
   vec3 warped=normalize(n+vec3(.046*sin(4.*p.y+1.75*p.x+t*.51),.058*cos(2.*p.x+t*.53),0.));
   vec3 r=reflect(-v,warped);
   vec3 refr=refract(-v,warped,.66);
   float tilt=dot(r,vec3(.3,1.,.2));
   vec3 chroma=spectral(5.3*tilt+3.8*p.x+time*.44+8.*edge);
   vec3 a=sky(r+offset,p,t)*chroma;
   vec3 b=sky(refr+offset*.5,p,t)*spectral(p.y*4.+t*.6+edge*6.);
   float band=dot(p.xy,vec2(.53,.78))+.4*sin(t*.64)+.5*cursor.x;
   float sweep=stripe(band-.1,.013);
   vec3 c=mix(a,b,.17+.32*face);
   if(mode<.5){
     // Frosted core of the letters with a polished edge.
     float polish=.46+.38*sin(5.1*band+1.2);
     vec3 tint=mix(vec3(.13,.42,.63),vec3(.96,1.,1.),polish);
     c*=1.-.34*face;c+=tint*face*.38+vec3(.58,.8,1.)*sweep*.32;
     c+=vec3(.82,.95,1.)*stripe(band+.04,.0007)*.42;
   }else if(mode<1.5){
     float rr=length(p.xy);
     c+=spectral(p.y*3.+time*.62)*(.43*stripe(rr-1.368,.000008)+.87*stripe(rr-1.24,.00001));
     c+=vec3(.82,.94,1.)*pow(max(0.,cos(atan(p.y,p.x)-time*.56)),58.)*.72;
   }else{
     c=mix(c,vec3(.44,.7,1.)*edge,.22)*.84;
     c*=.67+.33*sin(world.y*3.+t*.8);
   }
   c+=edge*chroma*.68;
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   c+=(grain-.5)*.058;
   gl_FragColor=vec4(c*shine,power);
 }
`;
export function sculpt(shared){
  const group=new T.Group(),body=new T.Group(),spine=new T.Group(); group.add(body);group.add(spine);
  function material(mode,shine=1){
    return new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:true,uniforms:{...shared,mode:{value:mode},shine:{value:shine},power:{value:1}}});
  }
  const metal=material(0,.72),rim=material(1,.84),wire=material(2,.88),fibre=material(2,.85);
  const letters=new T.Mesh(monogram(),metal);letters.position.z=.035;body.add(letters);
  const circle=new T.Shape();circle.absarc(0,0,1.347,0,Math.PI*2,false);
  let inner=new T.Path();inner.absarc(0,0,1.265,0,Math.PI*2,true);circle.holes.push(inner);
  const rimGeo=new T.ExtrudeGeometry(circle,{depth:.093,bevelSegments:8,bevelThickness:.029,bevelSize:.027,curveSegments:120});
  rimGeo.translate(0,0,-.0465);
  body.add(new T.Mesh(rimGeo,rim));
  const glint=new T.Mesh(new T.TorusGeometry(1.368,.009,8,240),rim);glint.position.z=.04;body.add(glint);
  const inset=new T.Mesh(new T.TorusGeometry(1.232,.005,8,240),rim);inset.position.z=-.042;body.add(inset);
  // The strands pass on opposite sides of the camera as it follows the mark into the work.
  const lines=[];
  for(let arm=0;arm<2;arm++) {
    for(let l=0;l<4;l++){
      let trail=[];
      for(let k=0;k<=184;k++){
        let v=k/184,u=v*18;
        let phase=arm*Math.PI+Math.pow(u,1.34)*.292+(l?(.042*l*Math.min(1,u*.6)):0);
        const r=1.295+Math.min(1,u*.22)*(.16*l+.52*Math.sin(.66*u));
        trail.push(new T.Vector3(r*Math.cos(phase),-u,r*Math.sin(phase)-.095));
      }
      const tube=new T.TubeGeometry(new T.CatmullRomCurve3(trail),368,l===0?.034:(l===2?.011:.005),l===0?12:5,false);
      const strand=new T.Mesh(tube,l===0?wire:fibre);
      lines.push(strand);spine.add(strand);
    }
  }
  return {group,body,spine,update(time,progress,opacity){
    metal.uniforms.power.value=rim.uniforms.power.value=opacity;
    wire.uniforms.power.value=opacity*.88; fibre.uniforms.power.value=opacity*.45;
    group.visible=opacity>.008;
    spine.rotation.y=body.rotation.y;
    spine.rotation.z=body.rotation.z;
  }};
}

export function crystal(shared,shine=1){
  return new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:true,
    uniforms:{...shared,mode:{value:1},shine:{value:shine},power:{value:1}}});
}
