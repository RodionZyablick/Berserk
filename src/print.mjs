// Hand-lettered Cyrillic masthead and dry brush edges. Baked once for fast painting.
import fs from 'node:fs'
let seed=8756
const pick=()=>((seed = (Math.imul(1664525,seed) + 1013904223)>>>0)/4294967296)
const rand=(a,b)=>Number((a+pick()*(b-a)).toFixed(2))
const svg=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w*3+'" height="'+h*3+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+body+'</svg>'
const glyphs={
  'Б':[103,'M1 5L92 5L94 44L91 44Q84 14 60 14H40V66H53C86 66 100 81 100 107C100 132 85 151 53 151H1V148Q14 146 14 135V19Q14 9 1 8ZM40 74V134Q40 143 50 143C66 143 71 130 71 109Q71 74 49 74Z'],
  'Е':[97,'M1 5H88L90 44H87Q79 13 58 13H40V71H50Q68 71 70 46H73V104H70Q66 79 51 79H40V133Q40 143 50 143H60Q82 143 91 108H95L89 151H1V148Q14 146 14 135V21Q14 10 1 8Z'],
  'Р':[98,'M1 5H51C83 5 97 19 97 46C97 74 79 92 46 92H40V134Q40 146 56 148V151H1V148Q14 146 14 134V22Q14 9 1 8ZM40 13V84H45Q68 84 68 47Q68 13 47 13Z'],
  'С':[102,'M94 1L96 54H92C83 23 74 11 60 11C41 11 33 35 33 77C33 123 42 143 61 143Q83 143 94 103L98 104Q92 154 55 154C21 154 3 123 3 78C3 36 24 2 56 2Q69 2 82 10Q87 13 91 1Z'],
  'К':[114,'M0 5H51V8Q40 10 40 21V73H44Q47 70 53 57L68 25Q75 9 59 8V5H105V8Q89 10 81 24L59 66L95 133Q103 147 113 148V151H73L41 82H40V135Q40 146 52 148V151H0V148Q14 146 14 135V22Q14 9 0 8Z']
}
let pos=0, letters=''
for (const c of 'БЕРСЕРК') {
  let [width,d]=glyphs[c]
  letters+='<path fill-rule="evenodd" transform="translate('+pos+' 0)" d="'+d+'"/>'
  pos+=width
}
function scratches(w,h,n){
  let specks='', cuts=''
  for(let i=0;i<n;i++){
    let x=rand(0,w),y=rand(0,h),r=rand(.08,.9)**2*(i%8?1:2.6)
    if(i%9===0){
      let d=rand(-3,14)
      cuts+='M'+x+' '+y+'l'+d+' '+(-d*1.55).toFixed(2)+' '+(-d+.3).toFixed(2)+' '+(d*1.6).toFixed(2)+'z'
    }else specks+='M'+x+' '+y+'l'+r.toFixed(1)+' '+(-r*.65).toFixed(1)+' '+(-r*.46).toFixed(1)+' '+(r*1.4).toFixed(1)+'z'
  }
  return '<path fill="black" d="'+specks+'"/><path opacity=".8" d="'+cuts+'"/>'
}
fs.writeFileSync('site/assets/title.svg',svg(pos,156,'<defs><mask id="paper"><rect width="100%" height="100%" fill="white"/>'+scratches(pos,156,5100)+'</mask></defs><g mask="url(#paper)" fill="#f1e9d8">'+letters+'</g>'))
let brush='<path d="M6 7L238 5L226 58L8 58Z"/>'
for(let i=0;i<490;i++){
  let y=rand(2,62),x=rand(0,13)+Math.abs(y-30)*.13,end=rand(226,251)-y*.22
  brush+='<path d="M'+x+' '+y+'L'+end+' '+(y+rand(-3,2)).toFixed(1)+'L'+(x+rand(-5,4)).toFixed(2)+' '+(y+rand(0,1.5)).toFixed(1)+'z"/>'
}
fs.writeFileSync('site/assets/paint.svg',svg(252,65,'<defs><mask id="rough"><rect width="100%" height="100%" fill="#fff"/>'+scratches(252,65,420)+'</mask></defs><g mask="url(#rough)">'+brush+'</g>'))
