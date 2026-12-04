
const fallback:Record<string,any>={
 maximus:require('../../assets/images/fathers/maximus-mosaic.jpg'),

 paul:require('../../assets/images/fathers/paul.jpg'),
 john:require('../../assets/images/fathers/john.jpg'),
 peter:require('../../assets/images/fathers/peter.jpg'),
 mary:require('../../assets/images/fathers/mary.jpg'),
 ignatius:require('../../assets/images/fathers/ignatius.jpg'),
 irenaeus:require('../../assets/images/fathers/irenaeus.jpg'),
 athanasius:require('../../assets/images/fathers/athanasius.jpg'),
 basil:require('../../assets/images/fathers/basil.jpg'),
 gregory:require('../../assets/images/fathers/gregory.jpg'),
 cyril:require('../../assets/images/fathers/cyril.jpg'),
 isaac:require('../../assets/images/fathers/isaac.jpg'),
 ephrem:require('../../assets/images/fathers/ephrem.jpg'),
 chrysostom:require('../../assets/images/fathers/chrysostom.jpg'),

};

function canonical(value:string){
 const s=String(value).toLowerCase();

 const keys=[
  'chrysostom','athanasius','irenaeus',
  'ignatius','gregory','maximus',
  'ephrem','isaac','cyril','basil',
  'paul','peter','john','mary'
 ];

 if(/theotokos|virgin/.test(s))return 'mary';
 if(/ephraim/.test(s))return 'ephrem';

 return keys.find(k=>s.includes(k))||'';
}

export function resolveFatherPortrait(
 id:string,name:string,original:any
){
 const key=canonical(name)||canonical(id);

 return original?.[id]||
  original?.[name]||
  original?.[key]||
  fallback[key];
}
