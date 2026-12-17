const fs=require('node:fs'),assert=require('node:assert/strict');
const {parse,build,pass,norm,solution,choices}=require('./course.js');
const read=p=>fs.readFileSync(p,'utf8'),data=parse(read('kurs.txt'),read('campus.txt')),cuts=JSON.parse(read('times.json'));
assert.equal(data.length,80);
assert.equal(cuts.flat().length,480);
assert(norm('Straße!')===norm('Strasse'));
assert(norm('die Tür')===norm('Die Tuer.'));
for(const [i,d] of data.entries()){
 assert(d.title&&d.rule&&d.task&&d.talk&&d.read.length===4);
 assert.equal(d.words.length,6);for(const w of d.words)assert(w.length===2&&w.every(Boolean));
 for(let trial=0;trial<30;trial++){
  for(const m of [0,1,2]){
   const list=build(i,m);
   if(m===2){
    const final=i%20===19;
    assert.equal(list.length,final?23:10);
    if(final)assert.equal(new Set(list.map(q=>q.n)).size,20);
    assert.equal(new Set(list.map(q=>q.k)).size,6);
    assert(pass(final?19:8,list.length));assert(!pass(final?18:7,list.length))
   }
   for(const q of list){
    assert(q.n>=0&&q.n<=i);assert(solution(q,data));
    if(q.k<=1){const opts=choices(q,data);assert.equal(new Set(opts).size,3);assert(opts.includes(solution(q,data)))}
    if(q.k===5)assert(solution(q,data).includes(' '),d.title);
   }
  }
 }
}
cuts.forEach((arr,i)=>{
 const file=(i<16?'de'+i:'uni'+(i-16))+'.mp3';
 assert.equal(arr.length,i<16?25:20);
 arr.forEach(([start,len],j)=>{assert(len>0);assert(start+len<= (arr[j+1]?.[0]||fs.statSync(file).size/5000))});
});
console.log('80 levels, 7200 quiz builds, all exam thresholds and 480 audio ranges passed.');
