import * as T from 'three'
const pi=Math.PI, tau=2*pi
function mesh(root,geo,material,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,material)
  obj.position.set(x,y,z);root.add(obj)
  return obj
}
function light(root,hex,energy,x,y,z){
  const lamp=new T.DirectionalLight(hex,energy)
  lamp.position.set(x,y,z);root.add(lamp)
  return lamp
}
function makeMetal(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=768
  const context=canvas.getContext('2d')
  context.fillStyle='#adadad';context.fillRect(0,0,768,768)
  let seed=685
  const ran=()=>((seed=(seed*16807)%2147483647)/2147483647)
  for(let i=0;i<34000;i++){
    const x=ran()*768,y=ran()*768, size=ran()**5*50
    context.beginPath();context.moveTo(x,y)
    context.lineTo(x+size*(ran()-.4),y-size)
    context.strokeStyle=ran()<.6?'#08080865':'#ffffff88';context.lineWidth=.3+ran()*.92;context.stroke()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
}
// Every fold and ridge is part of one continuous surface. The features use
// local tangent coordinates, so the curves follow the stone when it turns.
function behelit(tex){
  const group=new T.Group()
  const geo=new T.SphereGeometry(1,248,192)
  const pos=geo.attributes.position,colors=[]
  const details=[
    [-.37,.34,-.65,'eye'],
    [.48,-.32,1.18,'eye'],
    [-.12,-.18,-.34,'nose'],
    [.47,.67,.75,'mouth'],
    [-1.68,-.25,.43,'ear'], [1.57,.14,-.4,'ear']
  ].map(([x,y,a,t])=>[x,y,Math.cos(a),Math.sin(a),t])
  const exp=x=>Math.exp(-x*x)
  const C=new T.Color()
  for(let k=0;k<pos.count;k++){
    let x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k),a=Math.atan2(x,z)
    const marble=Math.sin(x*9+y*13+Math.cos(y*9+z*10)*.5)*Math.sin(y*16+z*11)*.5+
      .27*Math.sin(26*x-23*y+24*z)+.18*Math.sin(45*x+25*z-36*y)+.04*Math.cos(63*x+48*y+z*39)
    const v=Math.sin(9*y+z*3+Math.sin(x*6+marble*1.3)*1.5)
    let h=.006*marble+.009*Math.sin(6*y+5*z)*Math.sin(8*x),tone=1+marble*.17
    for(const [cx,cy,co,si,kind] of details){
      let dx=(a-cx)*.98,dy=1.36*y-cy
      if(Math.abs(dx)>.85||Math.abs(dy)>.72)continue
      const u=dx*co+dy*si,b=-dx*si+dy*co
      if(kind==='eye'){
        let w=exp((u/.305)**2),f=b-.6*u*u+.07
        const line=exp(f/.02)*w
        h+=.129*exp(u/.265)*exp(b/.187)-.054*line
        h+=.03*w*exp((f-.048)/.043)+.032*w*exp((f+.037)/.047)
        h+=.052*w*exp((b-.218+1.62*u*u)/.073)-.027*w*exp((b-.158+1.32*u*u)/.041)
        h-=.022*w*exp((b+.177-1.1*u*u)/.04)
        tone*=1-.91*line-.19*w*exp((f-.165)/.052)
      }else if(kind==='nose'){
        const nostril=exp((Math.abs(u)-.084)/.039)*exp((b+.18)/.042)
        h+=.19*exp(u/.123)*exp((b+.015)/.28)+.124*exp(u/.13)*exp((b+.127)/.11)
        h+=.111*exp((Math.abs(u)-.15)/.071)*exp((b+.14)/.079)-.124*nostril
        tone*=1-.88*nostril
      }else if(kind==='mouth'){
        const w=exp((u/.31)**2),f=b+.02*Math.cos(21*u)+.42*u*u
        const slit=exp(f/.029)*w
        h+=w*(.076*exp((f-.054)/.056)+.105*exp((f+.071)/.075))-.049*slit
        tone*=1-.88*slit-.12*exp(f/.115)*w
      }else{
        const l=Math.hypot(u/.16,b/.286)
        h+=.13*exp((l-1)/.32)+.059*exp((u+.035)/.057)*exp(b/.16)-.047*exp(l/.6)
        tone*=1-.56*exp(l/.65)
      }
    }
    const radius=.957-.15*y+h
    pos.setXYZ(k,x*radius,1.33*y+h*y,z*radius*.93)
    tone*=1-.26*exp(v/.043)
    C.setRGB(.313*tone**1.7,.007*tone**2,.008*tone**2)
    colors.push(C.r,C.g,C.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.36,bumpMap:tex,bumpScale:.058})
  mesh(group,geo,enamel,0,-.17)
  const brass=new T.MeshStandardMaterial({color:0xa46a36,metalness:.65,roughness:.48,bumpMap:tex,bumpScale:.024})
  mesh(group,new T.CylinderGeometry(.096,.18,.105,32),brass,0,1.17,0)
  for(let n=0;n<3;n++){
    mesh(group,new T.TorusGeometry(.115+n*.028,.014,8,40),brass,0,1.21-n*.037,0).rotation.x=pi/2
  }
  mesh(group,new T.TorusGeometry(.146,.042,14,56),brass,0,1.35,0)
  const leather=new T.MeshStandardMaterial({color:0x492218,metalness:.11,roughness:.7})
  mesh(group,new T.TorusGeometry(.136,.041,10,48),leather,0,1.512,0).rotation.y=pi/2
  group.rotation.z=-.12
  return group
}
function helm(tex){
  const head=new T.Group()
  const metal=(color,roughness=.44,metalness=.58)=>new T.MeshStandardMaterial({
    color,roughness,metalness,side:T.DoubleSide,map:tex,bumpMap:tex,bumpScale:.011,flatShading:true
  })
  const plate=metal(0x414857),shadow=metal(0x171a23,.73,.24),steel=metal(0x5c6474),rim=metal(0x83848b),dark=metal(0x292935)
  const eye=new T.MeshBasicMaterial({color:0xfa1209,side:T.DoubleSide})
  const ember=new T.MeshBasicMaterial({color:0xff9473,side:T.DoubleSide})
  const edge=new T.LineBasicMaterial({color:0x99a7ad,transparent:true,opacity:.48})
  const black=new T.MeshBasicMaterial({color:0x0c090f,side:T.DoubleSide})
  const core=document.createElement('canvas')
  core.width=core.height=128
  const ctx=core.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64)
  glow.addColorStop(0,'#ff4c30ff');glow.addColorStop(.3,'#f90b008a');glow.addColorStop(1,'#ec0b0000')
  ctx.fillStyle=glow;ctx.fillRect(0,0,128,128)
  const glare=new T.SpriteMaterial({map:new T.CanvasTexture(core),opacity:.4,blending:T.AdditiveBlending,depthWrite:false})
  let side=1
  function facet(mat,pts,draw=true){
    const geometry=new T.BufferGeometry(),v=[],uv=[]
    const points=pts.map(([x,y,z])=>new T.Vector3(x*side,y,z))
    for(let j=2;j<pts.length;j++)for(const p of [points[0],points[j-1],points[j]]){
      v.push(...p.toArray());uv.push(.68*p.x+.41*p.z,.5*p.y+.15*p.z)
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.computeVertexNormals()
    mesh(head,geometry,mat)
    if(draw)head.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points),edge))
  }
  function fang(x,y,z,s,l,dy){
    const tip=[x+.025,y+dy*l,z-.035]
    const A=[x-s*.45,y,z+s*.8],B=[x+s*.45,y,z-s*.8],C=[x+.026,y-.03*dy,z+.01]
    facet(steel,[A,C,tip]);facet(plate,[B,C,tip]);facet(dark,[A,B,tip],false)
  }
  const shell=mesh(head,new T.IcosahedronGeometry(1,2),shadow,0,.14,-.2)
  shell.scale.set(.86,1.03,.99)
  const hollow=mesh(head,new T.IcosahedronGeometry(1,1),black,0,-.4,.47)
  hollow.scale.set(.52,.49,.87)
  for(side of [1,-1]){
    // Crown and swept-back cheek lames
    const ridge=[0,1.31,-.13],temple=[.79,.75,-.02],bridge=[0,.28,1.08],brow=[.67,.54,.65]
    facet(steel,[bridge,ridge,[.54,1.1,-.12],brow])
    facet(plate,[ridge,[0,.66,-1.27],[.64,.59,-.93],[.54,1.1,-.12]])
    facet(dark,[[.54,1.1,-.12],[.64,.59,-.93],temple,brow])
    facet(rim,[bridge,[.047,.85,.69],ridge],false)
    facet(plate,[bridge,[.047,.85,.69],brow])
    for(let i=0;i<5;i++){
      const y=.66-i*.286,z=-.62+i*.018
      facet(i%2?plate:dark,[[0,y+.08,-1.07],[.67,y+.15,z-.26],[.79,y-.24,z-.43],[0,y-.42,-1.28]])
    }
    const tip=[.99,1.85,-.91],ear=[.57,.5,.78],outer=[.93,.42,.05]
    facet(plate,[tip,ear,outer]);facet(shadow,[tip,outer,[.84,.16,-.71]])
    facet(steel,[ear,tip,[.54,.98,-.05]])
    facet(dark,[ear,[.86,1.53,-.5],[.78,.63,.27]])
    facet(rim,[ear,[.67,.82,.35],tip])
    // Glowing eye slits sheltered by the metallic brow ridge.
    facet(shadow,[[.05,-.04,1.096],[.32,.58,.947],[.96,.55,.34],[.735,-.16,.55]],false)
    facet(eye,[[.138,.045,1.19],[.345,.243,1.008],[.92,.487,.48],[.58,.149,.897]],false)
    facet(ember,[[.199,.084,1.208],[.452,.22,1.034],[.79,.4,.669]],false)
    const reflection=new T.Sprite(glare)
    reflection.scale.set(.82,.49,1)
    reflection.position.set(side*.503,.206,1.062)
    head.add(reflection)
    facet(plate,[[0,.118,1.21],[.38,.46,1.003],[1.08,.86,.07],[.91,.487,.501],[.34,.247,1.017]])
    facet(steel,[[0,.118,1.21],bridge,[.54,.74,.663],[1.08,.86,.07],[.38,.46,1.003]])
    facet(dark,[bridge,brow,[.54,.74,.663]])
    facet(rim,[[.185,.142,1.143],[.374,.271,1.02],[.96,.54,.442]],false)
    for(let j=0;j<4;j++){
      const y=.24-j*.28, z=.82-j*.062
      const A=[.58,y-.19,z+.084],B=[.968,y+.26,z-.45],C=[1.14-j*.068,y+.56,-1.12],D=[.96-j*.026,y-.12,-.41],E=[.61,y-.55,z-.21]
      facet(plate,[A,B,C]);facet(dark,[A,C,D,E])
      facet(steel,[A,[.91,y+.04,z-.4],C])
      facet(shadow,[C,D,[.71,y-.01,-.87]])
      mesh(head,new T.IcosahedronGeometry(.034,1),rim,.763*side,y-.08,z-.23)
    }
    // Muzzle and lower jaw
    const nose=[0,-.23,1.81],snout=[.24,-.25,1.68],lip=[.29,-.48,1.54]
    facet(plate,[[0,.21,1.12],nose,snout,[.31,.021,1.17]])
    facet(steel,[[0,.21,1.12],[.042,.062,1.39],nose])
    facet(shadow,[nose,[0,-.49,1.57],lip,snout])
    facet(steel,[snout,lip,[.49,-.2,1.13],[.31,.021,1.17]])
    facet(plate,[[.31,.021,1.17],[.67,.098,.786],[.59,-.24,.849],lip])
    facet(dark,[lip,[.58,-.19,.932],[.7,-.33,.61],[.36,-.56,1.346]])
    facet(steel,[[0,-1.18,1.442],[.345,-1.01,1.289],[.61,-.66,.688],[.52,-1.01,.379],[0,-1.39,.89]])
    facet(dark,[[0,-1.39,.89],[.52,-1.01,.379],[.37,-1.12,-.416],[0,-1.25,-.42]])
    facet(plate,[[.37,-1.08,1.28],[.69,-.47,.602],[.806,-.27,-.056],[.65,-1.13,.026],[.24,-1.37,.9]])
    facet(black,[[0,-1.06,1.41],[.362,-.947,1.25],[.58,-.675,.708],[0,-.71,.815]],false)
    facet(steel,[[0,-1.06,1.41],[0,-1.23,1.456],[.37,-1.08,1.28],[.69,-.47,.602],[.362,-.947,1.25]])
    facet(rim,[[0,-1.23,1.456],[.031,-1.098,1.45],[0,-.86,1.59]])
    for(let j=0;j<6;j++){
      fang(.295+j*.062,-.455+j*.028,1.527-j*.142,.107,j===0?.434:.19-.01*j,-1)
      fang(.292+j*.066,-1.01+j*.077,1.354-j*.122,.099,j===0?.278:.143,1)
    }
    for(let j=0;j<3;j++)fang(.072+j*.084,-.421,1.555-j*.012,.079,.16, -1)
  }
  head.position.set(0,-.112,-.08);head.scale.setScalar(.874)
  return head
}
export function artifacts(){
  const cache={}
  let renderer,texture,failed=false,dirty=true,slowFrames=0,lowPower=false
  function build(view,type){
    const isStone=type==='stone'
    const scene=new T.Scene()
    const camera=new T.PerspectiveCamera(34,1,.1,20)
    camera.position.z=6.85
    const pivot=new T.Group()
    scene.add(pivot)
    if(!failed){
      try{
        if(!renderer){
          const canvas=document.createElement('canvas')
          const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
          if(!context)throw Error('WebGL unavailable')
          renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true})
          renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65))
          renderer.outputColorSpace=T.SRGBColorSpace
          texture=makeMetal()
        }
        pivot.add(isStone?behelit(texture):helm(texture))
        scene.add(new T.HemisphereLight(0xfff4e5,0x74615d,isStone?.62:1.15))
        light(scene,0xffead4,isStone?2.1:2.85,-2,4,3)
        light(scene,isStone?0xff3821:0x889edd,3,3,2,-1)
        light(scene,isStone?0xff8c5d:0xf5f4ff,3.1,-1,4,-2)
        light(scene,isStone?0xff4433:0xff221d,1.3,-4,-1,-.6)
        light(scene,isStone?0xbaa9a5:0xadbfe8,.78,2,-1,3)
      }catch{failed=true}
    }
    const state={scene,camera,pivot,angle:0,tilt:0,velocity:0,holding:false,view,type,lastTime:null,lastAngle:NaN}
    let start=0,lastMove=0
    view.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      view.setPointerCapture(e.pointerId)
      state.holding=true;state.velocity=0;start=e.clientX
    })
    view.addEventListener('pointermove',e=>{
      if(!state.holding)return
      const delta=(e.clientX-start)/view.clientWidth*5
      start=e.clientX;lastMove=performance.now()
      state.angle+=delta;state.velocity=Math.max(-.065,Math.min(.065,delta))
    })
    view.onlostpointercapture=()=>{state.holding=false;if(performance.now()-lastMove>100)state.velocity=0}
    view.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        state.angle+=(e.key==='ArrowRight'?1:-1)*pi/18
        state.velocity=0
      }
      if(e.key==='Home'){e.preventDefault();state.angle=0;state.velocity=0}
    }
    return state
  }
  function show(view,type,t,x,y,still){
    const state=(cache[type]??=build(view,type))
    const {scene,pivot,camera}=state
    const isStone=type==='stone'
    if(!state.holding&&!still&&Math.abs(state.velocity)>.0001){
      state.angle+=state.velocity;state.velocity*=.9
    }
    if(still)state.velocity=0
    const degrees=Math.round((state.angle/tau*360%360+360)%360)
    if(view.getAttribute('aria-valuenow')!=degrees)view.setAttribute('aria-valuenow',degrees)
    const yaw=state.angle+(isStone?.08:-.64)
    const calc=still?0:t
    if(!failed){
      if(renderer.domElement.parentNode!==view){view.replaceChildren(renderer.domElement);dirty=true}
      if(!lowPower&&state.lastTime&&calc-state.lastTime>.052){
        if(++slowFrames>=9){
          lowPower=true;renderer.setPixelRatio(1);dirty=true
        }
      }
      if(dirty){
        const size=Math.min(view.clientWidth,lowPower?390:730)
        renderer.setSize(size,size,false);dirty=false
      }else if(yaw===state.lastAngle&&calc===state.lastTime)return
      pivot.rotation.y=yaw+(still?0:Math.sin(calc*.73)*.175+x*.125)
      pivot.rotation.x=(isStone?.025:.08)+(still?0:Math.cos(calc*.66)*.06+y*.12)
      pivot.position.y=Math.sin(calc*1.51)*.056
      renderer.render(scene,camera)
    }else{
      // A rotating contact sheet of the same geometry on devices without WebGL.
      if(!view.firstElementChild){
        const strip=document.createElement('div')
        strip.className='frames'
        view.append(strip)
      }
      const n=Math.round((degrees+(still?0:Math.sin(calc*.7)*16))/10+36)%36
      view.firstChild.style.backgroundPosition=(n%6)*20+'% '+Math.floor(n/6)*20+'%'
      view.firstChild.style.transform='translateY('+Math.sin(calc*1.51)*1.4+'%)'
    }
    state.lastTime=calc;state.lastAngle=yaw
  }
  return {show,resize(){dirty=true}}
}
