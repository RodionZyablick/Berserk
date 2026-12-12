// Original, generative score. The AudioContext is created only on a user gesture.
export function soundscape(){
  let context,out,air,playing=false,timer,note=0,chapter=0,drone=[]
  const roots=[55,73.42,82.41,55,51.91,61.74,55,49,73.42,87.31]
  const phrases=[[0,7,12,15,14,7,3,5],[12,14,19,16,11,7,9,4],[0,1,7,13,8,3,1,7]]
  function play(){
    if(!playing||document.hidden)return
    const now=context.currentTime+.05
    const major=[2,8,9].includes(chapter)
    const dark=[3,4,7].includes(chapter)
    const intervals=phrases[major?1:dark?2:0]
    const pitch=roots[chapter]*4*2**(intervals[note%8]/12)
    note++
    for(const [harm,volume] of [[1,.075],[2.002,.018],[3.001,.009]]){
      const oscillator=context.createOscillator(),env=context.createGain()
      oscillator.frequency.value=harm*pitch
      env.gain.setValueAtTime(.00001,now)
      env.gain.exponentialRampToValueAtTime(volume,now+.15)
      env.gain.exponentialRampToValueAtTime(.00001,now+6)
      oscillator.connect(env).connect(out)
      oscillator.start(now);oscillator.stop(now+6.1)
    }
  }
  function change(index){
    chapter=index
    if(!context||!playing)return
    const now=context.currentTime
    const ratios=[1,1.5,2.002,3.003,4.0]
    drone.forEach((osc,k)=>osc.frequency.setTargetAtTime(roots[index]*ratios[k],now,.85))
    air.frequency.setTargetAtTime([410,520,950,210,150,1550,820,380,1800,1380][index],now,1.2)
    note=0
  }
  function init(){
    context=new AudioContext()
    out=context.createGain();out.gain.value=0;out.connect(context.destination)
    for(const amplitude of [.155,.081,.065,.035,.014]){
      const osc=context.createOscillator(),gain=context.createGain()
      gain.gain.value=amplitude;osc.frequency.value=roots[chapter]*2**drone.length
      osc.connect(gain).connect(out);osc.start();drone.push(osc)
    }
    const len=context.sampleRate*4
    const buffer=context.createBuffer(1,len,context.sampleRate)
    let data=buffer.getChannelData(0)
    for(let n=0;n<len;n++)data[n]=(Math.random()-.5)*.25
    const source=context.createBufferSource()
    source.buffer=buffer;source.loop=true
    air=context.createBiquadFilter()
    air.type='lowpass'
    source.connect(air).connect(out);source.start()
  }
  async function toggle(index){
    chapter=index
    if(!context)init()
    await context.resume()
    playing=!playing
    const now=context.currentTime
    out.gain.setTargetAtTime(playing?.46:0,now,playing?.43:.12)
    clearInterval(timer)
    if(playing){change(chapter);play();timer=setInterval(play,2800)}
    return playing
  }
  document.addEventListener('visibilitychange',()=>{
    if(context&&playing)document.hidden?context.suspend():context.resume()
  })
  return {toggle,change}
}
