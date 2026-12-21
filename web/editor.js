
const $=id=>document.getElementById(id)
const words={
 en:['System','Light','Dark','Impact','Tap to add a point. Depth and radius affect the last point and the next one.','Depth','Radius','Contour interval','Sample','Undo','Clear','Export','SVG has a transparent background. PNG and JPEG include the background.','impacts','Render failed','Rendering…'],
 ko:['시스템','라이트','다크','충격점','캔버스를 눌러 점을 추가하세요. 깊이와 반경은 마지막 점과 다음 점에 적용됩니다.','깊이','반경','등고선 간격','예제','실행 취소','지우기','내보내기','SVG는 배경이 투명합니다. PNG와 JPEG에는 배경이 포함됩니다.','개 충격점','렌더링 실패','렌더링 중…'],
 ru:['Система','Светлая','Тёмная','Удар','Нажми на карту. Глубина и радиус меняют последний удар и задают параметры следующего.','Глубина','Радиус','Шаг изолиний','Пример','Отменить','Очистить','Экспорт','У SVG прозрачный фон. PNG и JPEG сохраняют фон карты.','ударов','Ошибка отрисовки','Расчёт…']
}
let lang='en',theme=0
function preference(key,value){
 try{
  if(value!==undefined)localStorage.setItem('riftline.'+key,value)
  return localStorage.getItem('riftline.'+key)
 }catch{return null}
}
if(Object.hasOwn(words,preference('lang')))lang=preference('lang')
theme=Number(preference('theme')||0)
let rows=[],historyStack=[],initial=[],timer,version=0,vector,ready=false
const media=matchMedia('(prefers-color-scheme: light)')
const day=()=>theme===1||theme===0&&media.matches
const bg=()=>day()?'#f5faff':'#050b1e'
function buttons(id,labels,active,fn){
 $(id).replaceChildren(...labels.map((label,i)=>{
  const b=document.createElement('button')
  b.textContent=label
  if(active!==null)b.setAttribute('aria-pressed',i===active)
  b.onclick=()=>fn(i)
  return b
 }))
}
for(const [i,min,max,value] of [[0,0,2,1],[1,.03,.5,.2],[2,.1,1,.36]]){
 $('sliders').insertAdjacentHTML('beforeend',`<div class="row"><label for="s${i}" id="l${i}"></label><output id="o${i}"></output></div><input id="s${i}" type="range" min="${min}" max="${max}" step=".0001" value="${value}">`)
 const slider=$('s'+i)
 slider.onpointerdown=remember
 slider.onkeydown=()=>remember()
 slider.oninput=()=>{
  if(i<2&&rows.length)rows.at(-1)[i+2]=Number(slider.value)
  update()
 }
}
function remember(){
 historyStack.push([structuredClone(rows),...[0,1,2].map(i=>$('s'+i).value)])
 if(historyStack.length>60)historyStack.shift()
}
function ui(){
 document.documentElement.lang=lang
 document.documentElement.classList.toggle('light',day())
 const t=words[lang]
 buttons('themes',t.slice(0,3),theme,i=>{theme=i;preference('theme',i);ui()})
 buttons('langs',['EN','한국어','RU'],Object.keys(words).indexOf(lang),i=>{lang=Object.keys(words)[i];preference('lang',lang);ui()})
 ;['heading','hint','l0','l1','l2','sample','undo','clear','save','format'].forEach((id,i)=>$(id).textContent=t[i+3])
 update()
}
function update(){
 const v=++version
 ready=false
 for(const b of $('downloads').children)b.disabled=true
 $('status').textContent=words[lang][15]
 $('art').style.background=bg()
 for(let i=0;i<3;i++)$('o'+i).value=Number($('s'+i).value).toFixed(4)
 clearTimeout(timer)
 timer=setTimeout(async()=>{
  try{
   const markup=templates[day()?'day':'night'].replace('PATH_DATA',contours(rows,+$('s2').value))
   const blob=new Blob([markup],{type:'image/svg+xml'})
   if(v!==version)return
   const old=$('art').src
   $('art').src=URL.createObjectURL(blob)
   if(old)URL.revokeObjectURL(old)
   await $('art').decode()
   if(v!==version)return
   vector=blob
   ready=true
   for(const b of $("downloads").children)b.disabled=false
   $('status').textContent=rows.length+' / 64 '+words[lang][13]
  }catch{if(v===version)$('status').textContent=words[lang][14]}
 },100)
}
$('art').onclick=e=>{
 if(rows.length>=64)return
 remember()
 const box=$('art').getBoundingClientRect()
 rows.push([(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height,+$('s0').value,+$('s1').value])
 update()
}
function reset(){
 rows=structuredClone(initial)
 $('s0').value=rows.at(-1)[2]
 $('s1').value=rows.at(-1)[3]
 $('s2').value=.36
 update()
}
$('sample').onclick=()=>{remember();reset()}
$('clear').onclick=()=>{remember();rows=[];update()}
$('undo').onclick=()=>{
 if(!historyStack.length)return
 const [previous,...values]=historyStack.pop()
 rows=previous
 values.forEach((v,i)=>$('s'+i).value=v)
 update()
}
buttons('downloads',['SVG','PNG','JPEG','CSV'],null,i=>{
 if(!ready)return
 const a=document.createElement('a')
 a.download='riftline.'+['svg','png','jpg','csv'][i]
 function download(blob){
  a.href=URL.createObjectURL(blob)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 if(i===0)return download(vector)
 if(i===3)return download(new Blob(['x,y,depth,radius\n'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}))
 const canvas=document.createElement('canvas')
 canvas.width=1600
 canvas.height=1000
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=bg()
 ctx.fillRect(0,0,1600,1000)
 ctx.drawImage($('art'),0,0)
 canvas.toBlob(download,i===1?'image/png':'image/jpeg',.94)
})
media.onchange=ui
const templates={"night": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 16000 10000\" preserveAspectRatio=\"xMidYMid slice\"><defs>\n<linearGradient id=\"c0\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"8000\" x2=\"16000\" y2=\"3000\">\n<stop offset=\"0.05\" stop-color=\"#3df0b0\"/>\n<stop offset=\"0.5\" stop-color=\"#35d6e0\"/>\n<stop offset=\"1\" stop-color=\"#3f8cff\"/>\n</linearGradient>\n<linearGradient id=\"c1\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"8000\" x2=\"16000\" y2=\"3000\">\n<stop offset=\"0.05\" stop-color=\"#35d6e0\"/>\n<stop offset=\"0.5\" stop-color=\"#38b6f0\"/>\n<stop offset=\"1\" stop-color=\"#4a78ff\"/>\n</linearGradient>\n<linearGradient id=\"c2\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"8000\" x2=\"16000\" y2=\"3000\">\n<stop offset=\"0.05\" stop-color=\"#2fc4c8\"/>\n<stop offset=\"0.5\" stop-color=\"#2f9fe0\"/>\n<stop offset=\"1\" stop-color=\"#3a66e0\"/>\n</linearGradient>\n<linearGradient id=\"fade\" x2=\"0\" y2=\"1\">\n<stop offset=\"0\" stop-color=\"white\" stop-opacity=\".12\"/>\n<stop offset=\".3\" stop-color=\"white\" stop-opacity=\".55\"/>\n<stop offset=\".6\" stop-color=\"white\"/></linearGradient>\n<mask id=\"m\"><rect width=\"16000\" height=\"10000\" fill=\"url(#fade)\"/></mask>\n<g id=\"lines\" fill=\"none\" stroke-linejoin=\"round\">\nPATH_DATA\n</g></defs><g mask=\"url(#m)\">\n<use href=\"#lines\" stroke-width=\"120\" opacity=\"0.12\"/>\n<use href=\"#lines\" stroke-width=\"55\" opacity=\"0.28\"/>\n<use href=\"#lines\" stroke-width=\"16\" opacity=\"1\"/>\n</g></svg>", "day": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 16000 10000\" preserveAspectRatio=\"xMidYMid slice\"><defs>\n<linearGradient id=\"c0\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"8000\" x2=\"16000\" y2=\"3000\">\n<stop offset=\"0.05\" stop-color=\"#0fa98a\"/>\n<stop offset=\"0.5\" stop-color=\"#1692b8\"/>\n<stop offset=\"1\" stop-color=\"#2f6fd0\"/>\n</linearGradient>\n<linearGradient id=\"c1\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"8000\" x2=\"16000\" y2=\"3000\">\n<stop offset=\"0.05\" stop-color=\"#1692b8\"/>\n<stop offset=\"0.5\" stop-color=\"#2a84cf\"/>\n<stop offset=\"1\" stop-color=\"#4a6fd8\"/>\n</linearGradient>\n<linearGradient id=\"c2\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"8000\" x2=\"16000\" y2=\"3000\">\n<stop offset=\"0.05\" stop-color=\"#2aa5b5\"/>\n<stop offset=\"0.5\" stop-color=\"#3a8fd0\"/>\n<stop offset=\"1\" stop-color=\"#5a78d0\"/>\n</linearGradient>\n<linearGradient id=\"fade\" x2=\"0\" y2=\"1\">\n<stop offset=\"0\" stop-color=\"white\" stop-opacity=\".12\"/>\n<stop offset=\".3\" stop-color=\"white\" stop-opacity=\".55\"/>\n<stop offset=\".6\" stop-color=\"white\"/></linearGradient>\n<mask id=\"m\"><rect width=\"16000\" height=\"10000\" fill=\"url(#fade)\"/></mask>\n<g id=\"lines\" fill=\"none\" stroke-linejoin=\"round\">\nPATH_DATA\n</g></defs><g mask=\"url(#m)\">\n<use href=\"#lines\" stroke-width=\"120\" opacity=\"0.05\"/>\n<use href=\"#lines\" stroke-width=\"55\" opacity=\"0.11\"/>\n<use href=\"#lines\" stroke-width=\"16\" opacity=\"0.6\"/>\n</g></svg>"}
initial=[[0.774, 0.4389, 1.1798, 0.2549], [0.0942, 0.9756, 1.097, 0.274], [0.1281, 0.4504, 0.7652, 0.3043], [0.6439, 0.8228, 0.8269, 0.1539], [0.5546, 0.0638, 1.1535, 0.2408], [0.7581, 0.3545, 1.2751, 0.297], [0.7784, 0.1946, 0.8467, 0.1144], [0.1543, 0.683, 1.083, 0.313], [0.3258, 0.3705, 0.8491, 0.1457], [0.1299, 0.4757, 0.6429, 0.249], [0.4372, 0.8327, 1.0452, 0.1722], [0.8323, 0.8048, 0.7794, 0.167], [0.6825, 0.1398, 0.6199, 0.1066], [0.7869, 0.6649, 1.0494, 0.2729], [0.4589, 0.5687, 0.5688, 0.1296], [0.6684, 0.4711, 0.9305, 0.2695], [0.6347, 0.5536, 0.9253, 0.1703], [0.0308, 0.4367, 0.6324, 0.1928], [0.8534, 0.2339, 0.4996, 0.1655], [0.2936, 0.6619, 0.9235, 0.2735], [0.6643, 0.4064, 1.1419, 0.1409], [0.0227, 0.09, 1.064, 0.2043], [0.1613, 0.501, 0.5795, 0.2547], [0.4462, 0.381, 0.7063, 0.2405], [0.3618, 0.0876, 0.5503, 0.3118], [0.9086, 0.6997, 0.676, 0.3134], [0.7788, 0.7169, 0.832, 0.1635], [0.0964, 0.9026, 0.8374, 0.1485], [0.306, 0.5792, 0.6003, 0.2892], [0.7585, 0.7195, 0.8173, 0.2399], [0.5841, 0.6498, 0.5218, 0.1944], [0.0416, 0.494, 0.7304, 0.1361], [0.1034, 0.5876, 0.595, 0.3039], [0.5811, 0.3469, 0.9523, 0.1099], [0.9586, 0.4823, 1.1153, 0.1228]]
reset()
ui()
