/* eslint-disable */
// @ts-nocheck
import { sig } from './seance1';
const pN=v=>v<0?`(${v})`:`${v}`;
export function genCalc(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));let w1=0,w2=0;while(!w1||!w2){w1=r(-3,3);w2=r(-3,3)}
  const x1=r(-2,2)||1,x2=r(-2,2)||-1,b=r(-2,2),z=w1*x1+w2*x2+b;
  const set=[z];for(const c of[z-2*b||z+1,w1*x1-w2*x2+b,z+3,z-3])if(set.length<3&&!set.includes(c))set.push(c);
  const o=set.sort(()=>Math.random()-.5);
  return {id:'calc',tag:'Calcul express',q:`$w = (${w1}, ${w2})$, $b = ${b}$, $x = (${x1}, ${x2})$. Que vaut $z = w^\\top x + b$ ?`,o:o.map(v=>`$z = ${v}$`),a:o.indexOf(z),e:`$z = ${w1} \\times ${pN(x1)} + ${pN(w2)} \\times ${pN(x2)} + ${pN(b)} = ${z}$, donc $\\hat y = \\sigma(${z}) \\approx ${sig(z).toFixed(2)}$ : classe ${z>=0?1:0}.`};
}
