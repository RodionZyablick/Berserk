import {atmosphere} from './atmosphere.js'
// One transparent surface covers all chapters. Dust, glowing coals, rain and petals
// use different trajectories. Long-lived particles loop off the edge of the frame.
export function makeEffects(canvas){
  const ctx=canvas.getContext('2d')
  const rand=Math.random, tau=Math.PI*2, fract=n=>n-Math.floor(n)
  const pool=Array.from({length:285},()=>({
    x:rand(),y:rand(),s:rand()**2+.12,v:rand()*.8+.55,r:rand()*tau,f:rand()*.6+.5
  }))
  let w,h,count,scale,last=0,moved=[],lastX,lastY
  const palette=['#ff3516','#2f2012','#ffcf6d','#ff2617','#ff391e','#b2d4ff','#ff8422','#e5efff','#a4ebff','#ffd0db']
  const sprites=palette.map((c,i)=>{
    const temp=document.createElement('canvas');temp.width=temp.height=60
    const a=temp.getContext('2d'),glow=a.createRadialGradient(30,30,0,30,30,30)
    glow.addColorStop(0,i===1?c:'#fff8df');glow.addColorStop(.088,c);glow.addColorStop(.175,c+'98')
    glow.addColorStop(.37,c+'31');glow.addColorStop(1,c+'00')
    a.fillStyle=glow;a.fillRect(0,0,60,60)
    return temp
  })
  function resize(){
    const dpr=Math.min(devicePixelRatio||1,1.6)
    w=canvas.clientWidth;h=canvas.clientHeight
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
    scale=Math.min(1.4,Math.max(.78,w/1500));count=Math.min(170,Math.round(68+w*h/14000))
  }
  function pointer(e){
    if (e.buttons||typeof lastX==='undefined'||moved.length>=26||Math.hypot(e.clientX-lastX,e.clientY-lastY)<16){
      if(lastX===undefined){lastX=e.clientX;lastY=e.clientY}
      return
    }
    lastX=e.clientX;lastY=e.clientY
    moved.push({x:lastX,y:lastY,life:.7,v:rand()*45-22})
  }
  function petal(x,y,angle,s,i){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s*(.15+.85*Math.abs(Math.cos(angle))))
    ctx.fillStyle=i%2?'#ffe7e8':'#f2a4b5'
    ctx.beginPath();ctx.moveTo(0,-5);ctx.bezierCurveTo(-11,0,-5,5,3,11);ctx.bezierCurveTo(9,3,8,-5,3,-6);ctx.lineTo(2,-3);ctx.fill()
    ctx.restore()
  }
  function draw(i,t,dt,off,age){
    if(off&&last===-1)return
    ctx.clearRect(0,0,w,h)
    if(off){last=-1;moved=[];return}
    last=i
    const amount=i===5?285:i===6?count*1.55:i===9?count*.52:i===1?count*.8:count
    const breeze=Math.sin(t*.32)*.38
    const fire=i===0||i===3||i===6||i===7
    const speed=i===6?1.7:i===7?.48:1
    const wind=i===0?1.6:i===3?.18:i===7?1.25:.75
    const cx=w*.5,cy=h*.256
    const u=1-Math.exp(-age*5)
    ctx.strokeStyle=ctx.fillStyle=palette[i]
    for(let n=0;n<amount;n++){
      const p=pool[n],k=p.s*scale,a=p.r+t*p.f
      let x,y,glow=k*22
      const light=.45+.5*Math.sin(p.r+t*(fire?3.9:1.54))
      ctx.globalAlpha=Math.max(0,Math.min(.97,(p.s*.6+light*.55)*u))
      if(fire){
        const v=t*speed*(10+p.v*26)*(.45+p.s)
        x=fract(p.x+(v*wind+Math.sin(a)*19)/w)*w
        y=(1-fract(p.y+v/h))*h
        if(i===0||i===6)ctx.globalAlpha*=.17+Math.min(1,Math.pow(y/h,1.85))*.81
        if(i===7&&n%2===0)continue
        glow*=.55+Math.max(light,0)
        ctx.drawImage(sprites[i],x-glow/2,y-glow/2,glow,glow)
        if(n%4===0){
          ctx.lineWidth=k*1.35;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-k*wind*5,y+k*4);ctx.stroke()
        }
      }else if(i===5){
        x=fract(p.x-t*.2*p.v)*w;y=fract(p.y+t*(.75+p.s*.67))*h
        ctx.globalAlpha=.06+.26*k;ctx.lineWidth=.45+k*.6
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4*k,y+21*k);ctx.stroke()
      }else if(i===4){
        let d=fract(p.x-t*.046*p.v)
        const r=h*(.115+d*d*1.2),angle=p.r+d*1.3
        x=cx+r*Math.cos(angle);y=cy+r*Math.sin(angle)
        ctx.globalAlpha*=Math.sin(Math.PI*d)
        ctx.drawImage(sprites[i],x-glow/2,y-glow/2,glow,glow)
      }else if(i===9){
        x=fract(p.x+(-38*t*p.v+Math.sin(a*.62)*83)/w)*w
        y=fract(p.y+(35*t*p.v+33*Math.cos(a*.79))/h)*h
        petal(x,y,p.r+a*1.24,k*(1+breeze*.25),n)
      }else{
        x=fract(p.x+(t*p.v*(i===1?35:9)+Math.sin(a*.6)*26)/w)*w
        y=fract(p.y+((i===1?1:-1)*t*18*p.v+Math.cos(a)*9)/h)*h
        if(i===1){
          ctx.globalAlpha*=.7
          ctx.beginPath();ctx.ellipse(x,y,k*2.6,k*.9,a,0,tau);ctx.fill()
        }else{
          if(i===8)glow*=1.5
          ctx.drawImage(sprites[i],x-glow/2,y-glow/2,glow,glow)
          if(i===8&&n%7===0){
            ctx.fillRect(x-.45,y-8*k,1,16*k);ctx.fillRect(x-6*k,y-.5,12*k,1)
          }
        }
      }
    }
    atmosphere(ctx,i,w,h,t,pool)
    for(const s of moved){
      s.life-=dt;s.y-=dt*24;s.x+=dt*s.v
      ctx.globalAlpha=Math.max(0,s.life)
      ctx.drawImage(sprites[i],s.x-7,s.y-7,14,14)
    }
    moved=moved.filter(s=>s.life>0)
    ctx.globalAlpha=1
  }
  return {resize,draw,pointer}
}
