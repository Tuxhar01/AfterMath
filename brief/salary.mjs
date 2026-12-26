// Fictional closed model. Amounts authored in whole INR. Outputs in paise.
// Each option is [label, immediate net change, monthly change, number of months including current].
export const events = [
 ['Working phone, tempting upgrade',['12 instalments',0,-2000,12],['Buy outright',-21000],['Keep current',0]],
 ['Commute',['Pass',-1200],['20 rides at 70',-1400]],
 ['Job offer with an upfront fee (fictional scam)',['Verify independently',0],['Pay fee',-3000]],
 ['Unexpected care bill',['Pay bill',-18000],['Three instalments',0,-6500,3]],
 ['Streaming bundle',['Three monthly payments',0,-400,3],['Skip',0]],
 ['Pitch promising a guaranteed doubling (fictional loss)',['Decline',0],['Participate',-4000]],
 ['Essentials rise for the rest of the year',['Standard basket',0,-1500,6],['Switch basket',0,-900,6]],
 ['Weekend work',['Accept 4000 less 800 travel',3200],['Rest',0]],
 ['Training course',['Pay now',-3600],['Four payments',0,-1000,4],['Skip',0]],
 ['Travel',['Early ticket',-1800],['Flexible ticket',-2400]],
 ['Appliance repair',['Repair',-2500],['Replace',-7000]],
 ['Year end',['Celebrate',-2500],['Stay home',0]]
]
export const baseline=[0,0,0,0,1,0,0,0,2,0,0,1]
export function run(path){
 if(!Array.isArray(path)||path.length>12) throw Error('invalid horizon')
 let close=1200000, due=Array(12).fill(0), rows=[]
 for(let i=0;i<path.length;i++){
  let k=path[i], e=events[i]
  if(!Number.isInteger(k)||k<0||k>=e.length-1)throw Error('invalid choice')
  let [label,net,monthly=0,n=0]=e[k+1], open=close
  for(let j=i;j<i+n;j++)due[j]+=monthly*100
  close=open+3000000-2400000+net*100+due[i]
  rows.push({month:i+1,label,open,income:3000000,essentials:-2400000,net:net*100,recurring:due[i],close,remaining:-due.slice(i+1).reduce((a,b)=>a+b,0)||0})
 }
 return rows
}
export function fork(path,month,choice){
 if(!Number.isInteger(month)||month<1||month>path.length||path[month-1]===choice)throw Error('invalid fork')
 const alt=path.slice();alt[month-1]=choice
 return run(alt)
}
