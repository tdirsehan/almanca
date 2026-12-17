'use strict';
const bands=['A1','A2','B1','B2'], labels=['Başlangıç','Temel','Orta','Orta üstü'], skills=['Anlama','Okuma','Yazma','Dikte','Eşleştirme','Cümle kurma'];
const band=n=>Math.floor(n/20);
const range=n=>Array.from({length:n},(_,i)=>i);
function parse(course,school){
 const extra=school.trim().split('\n').map(l=>l.split('|'));
 return course.trim().split('\n').map((l,i)=>{
  const [title,rule,...parts]=l.split('|'),[de,tr,task]=extra[i];
  const words=parts.slice(0,5).map(p=>p.split('=')).concat([[de,tr]]);
  return {title,rule,words,read:parts[5].split('/'),talk:parts[6],task};
 })
}
const norm=t=>t.toLowerCase().normalize('NFC').replace(/i\u0307/g,'i').replace(/ß/g,'ss').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[.,?!;:“”„"]/g,'').replace(/\s+/g,' ').trim();
function mix(arr){
 const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
function build(n,mode){
 const pick=a=>mix(a)[0],q=(k,j=0,id=n)=>({k,j,n:id});
 if(mode===0)return [q(0,0),q(4),q(3,1),q(2,2)];
 if(mode===1)return [q(0,3),q(1),q(5,4),q(3,band(n)>0?3:0),q(5,5)];
 const end=(n+1)%20===0;
 const back=mix(range(Math.min(n,end?19:4)).map(i=>n-1-i));
 const prev=i=>back[i]??n;
 const [a,b,c]=mix([0,1,2]),s=pick([3,4]);
 const tests=[q(0,c),q(4),q(2,a),q(3,b),q(1),q(5,s),q(0,5),q(3,n<4?c:7-s,prev(0)),q(2,band(n)>0?pick([3,4]):b,prev(1)),q(5,5,prev(2))];
 if(end){tests[0].n=prev(3);tests[4].n=prev(4);tests[6].n=prev(5);tests.push(...back.slice(6).map((id,i)=>q([1,3,5,2,0][i%5],i%5===0?0:i%5===2?5:pick([0,1,2]),id)))}
 return mix(tests);
}
function pass(right,count){return right>=Math.ceil(count*.8)}
function choices(q,courses){
 const {n,j,k}=q,d=courses[n];
 if(k===1)return mix(d.read.slice(1));
 const ids=j>=3?[3,4,5]:[0,1,2];
 return mix(ids.map(i=>d.words[i][1]));
}
const key=q=>[q.n,q.k,q.j].join('.');
function solution(q,courses){
 const d=courses[q.n];if(q.k===1)return d.read[1];
 if(q.k===4)return d.words.slice(0,3).map(w=>w.join(' → ')).join(' · ');
 return d.words[q.j][q.k===0?1:0]
}
if(typeof module!=='undefined')module.exports={parse,build,pass,norm,solution,choices};
