import * as T from 'three';
// Geodesic communication globe, meridian grid with a family of precessing trajectories.
export function sphere(){
 const group=new T.Group();
 const thin=new T.LineBasicMaterial({color:0x294750,transparent:true,opacity:.32,blending:T.AdditiveBlending});
 const ball=new T.SphereGeometry(4.56,40,26);
 let lines=[];
 const pos=ball.attributes.position;
 for(let i=0;i<pos.count;i++){
   if(i%41!==40)lines.push(i,i+1);
   if(i+41<pos.count)lines.push(i,i+41);
 }
 ball.setIndex(lines);
 group.add(new T.LineSegments(ball,thin));
 let points=[];
 for(let k=0;k<4200;k++){
   const theta=k*.018;
   const phi=k*2.39996;
   let z=Math.sin(theta*1.3)*.7+.11*Math.cos(13.*phi);
   let a=theta*.85+.142*Math.sin(phi*4.);
   const rad=(4.62+.046*Math.sin(phi))*Math.sqrt(1-z*z);
   points.push(rad*Math.sin(a),4.62*z,rad*Math.cos(a));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const gold=new T.PointsMaterial({color:0xfaac53,transparent:true,size:.017,depthWrite:false,blending:T.AdditiveBlending});
 group.add(new T.Points(geo,gold));
 return {group,update(t,alpha){
   group.visible=alpha>.001;
   thin.opacity=alpha*.55;gold.opacity=alpha*.84;
   group.rotation.set(-.23,-t*.072,.19);
 }};
}

export function gallery(shared,metal){
 // Each vertebra catches a different part of the moving environment.
 const rack=new T.Group();
 const beads=new T.Group();rack.add(beads);
 const glass=metal.clone();
 Object.assign(glass.uniforms,shared);
 glass.uniforms.shine.value=.385;
 let shape=new T.TorusKnotGeometry(.83,.22,128,10,2,3);
 shape.scale(1.3,.67,1.1);
 for(let i=-9;i<=9;i++){
    const loop=new T.Mesh(shape,glass);
    loop.position.y=i*1.21;loop.rotation.set(.35+i*.45,i*1.9,i*.24);
    beads.add(loop);
 }
 const rig=new T.Group();
 const frame=metal.clone(); Object.assign(frame.uniforms,shared);
 const ringGeo=new T.TorusGeometry(3.76,.073,12,138);
 for(let j of [-1,1]) {
    for(let i=0;i<3;i++){
      const ring=new T.Mesh(ringGeo,frame);ring.scale.setScalar(1-.045*i);
      ring.rotation.x=1.57;ring.position.y=j*(3.44+.22*i);rig.add(ring);
    }
 }
 for(let k=0;k<24;k++){
   let path=[];
   for(let j=0;j<48;j++){
     let a=k*Math.PI/12+.52*Math.sin(j*.065)*Math.cos(k*.35),r=3.62+.38*Math.sin(j*.067+k*.29);
     path.push(new T.Vector3(Math.cos(a)*r,(j/47-.5)*6.9,Math.sin(a)*r));
   }
   rig.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),48,k%4===0?.041:.011,6),frame));
 }
 return {rig,rack,update(time,s,w,f){
    rack.visible=w>0;rig.visible=f>0;
    glass.uniforms.power.value=w*.8; frame.uniforms.power.value=f*.59;
    rack.rotation.set(.08*Math.sin(s),-s*1.96+.3*time,.19*Math.cos(1.2*s));
    rack.position.set(.35*Math.sin(s*2.),0,-1.72);
    beads.position.y=(s-4.2)*2.31;
    rig.rotation.set(.085*Math.cos(time*.31),time*.085,.05*Math.sin(time*.24));
    rig.position.set(0,0,-1.55);
 }};
}

export function wake(){
 const path=new T.BufferGeometry(),n=86, v=new Float32Array(n*6),uv=[],index=[];
 for(let i=0;i<n;i++){
   uv.push(i/(n-1),-1,i/(n-1),1);
   if(i>0){const j=i*2;index.push(j-2,j-1,j,j,j-1,j+1)}
 }
 const stream=new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage);
 path.setAttribute('position',stream);path.setAttribute('uv',new T.Float32BufferAttribute(uv,2));path.setIndex(index);
 const mat=new T.ShaderMaterial({
   transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.); }`,
   fragmentShader:`varying vec2 v;void main(){
    float a=v.x,m=v.y-.49*sin(a*15.);
    float b=exp(-m*m*300.)+.35*exp(-m*m*21.)+.67*exp(-480.*pow(abs(v.y+.42*cos(16.*a)),2.));
    gl_FragColor=vec4(mix(vec3(.38,.92,1.),vec3(.8,.48,1.),v.x),b*pow(1.-a,1.36));}`
 });
 mat.forceSinglePass=true;
 const ribbon=new T.Mesh(path,mat);
 ribbon.renderOrder=15;ribbon.frustumCulled=false;
 let trace=[];
 return {ribbon,update(point,dt,w,h){
   if(!trace.length)trace=Array.from({length:n},()=>point.clone());
   // Hold the wake for roughly half a second on 60 and 120 Hz screens alike.
   const k=dt/(dt+.0054);
   let dist=0;
   trace[0].copy(point);
   for(let i=1;i<n;i++){
     trace[i].lerp(trace[i-1],k);
     dist+=trace[i-1].distanceTo(trace[i]);
   }
   ribbon.visible=dist>.002;
   if(!ribbon.visible)return;
   for(let i=0;i<n;i++){
     let p=trace[i],b=trace[Math.max(0,i-1)],a=trace[Math.min(n-1,i+1)];
     let angle=Math.atan2((b.y-a.y)*h,(b.x-a.x)*w);
     let radius=Math.min(1,dist*7)*Math.min(1,Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)*.68)*(8+37*Math.sin(i/n*Math.PI));
     let dx=Math.sin(angle)*radius/w,dy=Math.cos(angle)*radius/h;
     stream.setXYZ(i*2,p.x-dx,p.y+dy,0);stream.setXYZ(i*2+1,p.x+dx,p.y-dy,0);
   }
   stream.needsUpdate=true;
 }};
}
