// Sample the same 401 × 251 field as the command-line renderer.
function contours(points,step){
 const stride=401, field=new Float64Array(stride*251)
 for(const [x,y,depth,radius] of points){
  const reach=radius*6
  for(let j=Math.max(0,Math.floor((y-reach)*250));j<=Math.min(250,(y+reach)*250);j++){
   const dy=(j/250-y)/radius
   for(let i=Math.max(0,Math.floor(x*400-reach*250));i<=Math.min(400,x*400+reach*250);i++){
    const dx=(i/250-1.6*x)/radius
    const q2=dx*dx+dy*dy
    field[j*stride+i]-=depth*Math.exp(-q2/2)*Math.cos(3*Math.sqrt(q2))
   }
  }
 }
 // Join segments by grid edge before rounding their coordinates.
 const levels=new Map()
 for(let j=0;j<250;j++)for(let i=0;i<400;i++){
  const n=j*stride+i,a=field[n],b=field[n+1],c=field[n+stride+1],d=field[n+stride]
  const max=Math.max(a,b,c,d)
  for(let k=Math.ceil(Math.min(a,b,c,d)/step-.5);(k+.5)*step<max;k++){
   const z=(k+.5)*step
   if(!levels.has(k))levels.set(k,new Map())
   const graph=levels.get(k),edges=[]
   function edge(id,x,y){
    if(!graph.has(id))graph.set(id,{point:Math.round(x*40)+','+Math.round(y*40),neighbors:[]})
    edges.push(graph.get(id))
   }
   if((a>z)!==(b>z))edge(2*n,i+(z-a)/(b-a),j)
   if((b>z)!==(c>z))edge(2*n+3,i+1,j+(z-b)/(c-b))
   if((d>z)!==(c>z))edge(2*(n+stride),i+(z-d)/(c-d),j+1)
   if((a>z)!==(d>z))edge(2*n+1,i,j+(z-a)/(d-a))
   if(edges.length===4 && (a>z)!==((a+b+c+d)/4>z))edges.push(edges.shift())
   for(let m=0;m<edges.length;m+=2){
    edges[m].neighbors.push(edges[m+1])
    edges[m+1].neighbors.push(edges[m])
   }
  }
 }
 const paths=[]
 for(const [k,graph] of [...levels].sort(([a],[b])=>a-b)){
  for(const degree of [1,2])for(const start of graph.values()){
   if(start.used||start.neighbors.length!==degree)continue
   let current=start
   const line=[]
   while(current){
    current.used=true
    line.push(current.point)
    current=current.neighbors.find(next=>!next.used)
   }
   paths.push(`<path stroke="url(#c${(k%3+3)%3})" d="M${line.join(' ')}${degree===2?'Z':''}"/>`)
  }
 }
 return paths.join('\n')
}
