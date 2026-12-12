const loop=x=>x-Math.floor(x)
const feather=new Path2D('M0 22Q-11 15-10 1L-5 5L-10-4Q-9-19 0-27Q8-15 8-6L5-2L9-4Q11 7 6 13L3 15L4 13Q4 18 0 22Z')
function plume(c,x,y,s,a){
  c.save()
  c.globalAlpha=.6*s
  c.translate(x,y);c.rotate(a)
  c.scale(s*(.52+.5*Math.cos(2*a)),s)
  c.fillStyle='#ffefcb'
  c.fill(feather)
  c.beginPath();c.strokeStyle='#8e7439';c.lineWidth=1.2;c.moveTo(-1,-19);c.quadraticCurveTo(3,2,0,28);c.stroke()
  c.restore()
}
function flock(c,w,h,t){
  const base=loop((t+5)*.053)
  const cy=h*(w>h?.26:.165)
  c.save();c.fillStyle='#221b17'
  for(let j=0;j<8;j++){
    const k=1.75-.087*j
    const x=-20+w*(.74*base+.03*j+.036*Math.sin(7*j+t*.38))
    const y=cy+Math.sin(15*j+t*.6)*h*.038-h*.18*base
    const beat=Math.sin(t*(4+.17*j)+j)*5
    c.globalAlpha=Math.max(0,Math.min(.8,(1-base)*6,base*4))*k*.48
    c.beginPath()
    c.moveTo(x-k*7,y-beat*k)
    c.quadraticCurveTo(x-k*4,y-(beat+2)*k,x,y)
    c.quadraticCurveTo(x+k*3,y-(beat+2)*k,x+k*8,y-(beat+1)*k)
    c.quadraticCurveTo(x+k*3,y-beat*k,x+k,y+k*1.45)
    c.lineTo(x-2*k,y+k*2.5)
    c.quadraticCurveTo(x-k*2,y-beat*k,x-k*7,y-beat*k)
    c.fill()
  }
  c.restore()
}
export function atmosphere(c,i,w,h,t,pool){
  if(i===1)flock(c,w,h,t)
  if(i===2){
    for(let j=0;j<7;j++){
      const p=pool[j]
      const x=w*(1-loop(p.x+t*.036*p.v)),y=(h+90)*loop(p.y+t*.083*p.v)-45
      plume(c,x+Math.sin(t*.78+p.r)*66,y,(.26+.47*p.s),p.r+t*.7)
    }
  }
  if(i===0||i===6){
    c.save()
    c.globalCompositeOperation='lighter'
    for(let j=0;j<48;j++){
      const p=pool[j]
      const life=loop(p.y+t*(.125+.11*p.v))
      const s=p.s*(w<620?.64:1)
      const x=(w+110)*loop(p.x+.36*life+.022*Math.cos(p.r+t*.9))-65
      const y=h*(1.06-life*(i===0?.51:.73))+32*Math.cos(life*10+p.r)
      const a=.29+.6*Math.sin(life*4.7+p.r)*.37+(i===0?.22:.71)
      const size=(4+Math.sin(t*5+p.r)*2.5)*s*1.7
      c.globalAlpha=Math.sin(life*Math.PI)**2*(.49+.46*Math.sin(t*4+p.r)**2)
      c.fillStyle=j%3?'#f5340a':'#fa7926'
      c.beginPath()
      c.moveTo(x+size*Math.cos(a),y-size*Math.sin(a))
      c.lineTo(x+s,y+s)
      c.lineTo(x-size*1.5*Math.cos(a),y+size*1.5*Math.sin(a))
      c.lineTo(x-1.4*s,y-s)
      c.fill()
    }
    c.restore()
  }
  if(i===8){
    c.save()
    const f=loop(t*.137)
    const x=w*(.76-f*.56),y=h*(.05+f*.34)
    const g=c.createLinearGradient(x,y,x+w*.13,y-h*.08)
    g.addColorStop(0,'#f1fcff');g.addColorStop(.08,'#a5e0ffbb');g.addColorStop(1,'#a5e0ff00')
    c.globalAlpha=Math.max(0,Math.sin(Math.min(1,f*2.35)*Math.PI))
    c.lineWidth=1.7;c.strokeStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.13,y-h*.08);c.stroke()
    c.restore()
  }
}
