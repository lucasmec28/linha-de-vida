function check(ok,txt){if(!ok)throw Error(txt)}
// Unidades SI coerentes em kN e m. IRSST R-971, 2.2, eq. 2–13 e 2.5, eq. 20.
// Peso linear adotado para o teste. Não inferir propriedades de produtos nacionais.
const reference=Object.freeze({EA:64.8*64.18,w:0.0065,F:4,lead:1.2,unfold:1.2,body:1.5,harness:.20,margin:1})
function solveCase(L,K){
 const {EA,w,F}=reference, f1=.02*L, Sa=L/2+4*f1*f1/(3*L)
 const co=t=>L/(2*(Sa*(1+t/EA)+t/K))
 const residual=t=>2*t*Math.sqrt((1-co(t))*(1+co(t)))-F
 let lo=F/2,hi=F
 while(residual(hi)<0 && hi<1e5)hi*=2
 check(residual(hi)>=0,'A tração não convergiu.')
 for(let i=0;i<75;i++){
  const t=(lo+hi)/2
  if(residual(t)>0)hi=t;else lo=t
 }
 const T=(lo+hi)/2, H=T*co(T), f=(w*L*L+2*F*L)/(8*T)
 check(Math.abs(residual(T))<1e-8&&f>f1&&Number.isFinite(f),'Não foi possível conferir a raiz e a flecha.')
 return {L,K,T,H,V:-F/2,f1,f,dx:H/K,Sa,T1:w*L*L/(8*f1)}
}
function targetK(L,b){
 const {EA,w,F}=reference, Sa=L/2+4*(.02*L)**2/(3*L)
 const T=(w*L*L+2*F*L)/(8*b)
 const d=L/(2*Math.sqrt(1-(F/(2*T))**2))-Sa*(1+T/EA)
 return T/d
}

