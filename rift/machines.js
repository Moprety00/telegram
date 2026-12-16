'use strict';

function buildMachines({box,tube,face,mesh}){
  const carbon=0x161b22,edge=0x414e5c,steel=0x778492,ceramic=0xcad3d1,ice=0x3bdfff;
  const sides=[-1,1];
  function drone(enemy){
    const paint=enemy?0xce321e:0x126983,light=enemy?0xff3a13:ice;
    function collar(depth,length,radius,tip,color,material=-1){
      tube([0,.06,depth],[0,.06,depth+length],radius,color,36,material,tip);
    }
    collar(-.48,.24,.23,.45,edge);
    collar(-.245,.37,.49,.5,carbon);
    collar(.12,.12,.505,.45,steel);
    collar(.24,.079,.453,.409,carbon);
    collar(.319,.036,.403,.4,paint);
    collar(.355,.054,.388,.352,steel);
    collar(.41,.031,.336,.32,carbon);
    collar(.44,.018,.278,.257,light,-2);
    collar(.46,.022,.239,.233,edge);
    collar(.482,.021,.209,.185,carbon);
    collar(.507,.022,.169,.14,0x143442,11);
    collar(.529,.015,.098,.09,light,-2);
    collar(.544,.012,.071,.049,0xf7ffff,-2);
    for(let index=0;index<24;index++){
      const angle=index*Math.PI/12,dx=Math.cos(angle),dy=Math.sin(angle);
      const point=(radius,depth)=>[dx*radius,.06+dy*radius,depth];
      tube(point(.299,.451),point(.312,.451),.009,index%3?steel:light,6,index%3?-1:-2);
      tube(point(.43,.303),point(.373,.416),.017,carbon,6);
      if(index%3===0)tube(point(.47,.219),point(.438,.312),.033,steel,6);
    }
    for(const side of sides){
      const xx=side*.651;
      tube([side*.35,.02,0],[xx,-.08,0],.19,edge,16);
      tube([xx,-.378,0],[xx,.186,0],.203,carbon,14,-1,.223);
      tube([xx,.177,0],[xx,.28,0],.225,steel,14,-1,.164);
      tube([xx,-.18,0],[xx,.106,0],.229,paint,14);
      for(let index=0;index<4;index++){
        const height=-.4+index*.052;
        tube([xx,height,0],[xx,height+.028,0],.223,edge,16,-1,.238);
        box(xx,-.126+index*.052,.226,.188,.032,.042,carbon);
      }
      tube([xx,-.49,0],[xx,-.414,0],.161,edge,18,-1,.19);
      tube([xx,-.514,0],[xx,-.478,0],.144,light,18,-2,.166);
      tube([xx,-.54,0],[xx,-.515,0],.109,0xe3ffff,16,-2,.118);
      tube([xx,.079,.185],[xx,.118,.27],.084,carbon,12);
      tube([xx,.118,.27],[xx,.122,.285],.046,light,12,-2);
      tube([xx,.153,-.095],[side*.77,.59,-.41],.115,steel,6,-1,.058);
      tube([side*.76,.56,-.39],[side*.84,.77,-.53],.066,paint,6,-1,.021);
      tube([side*.84,.76,-.53],[side*.855,.814,-.56],.023,light,6,-2,.014);
      for(const direction of sides){
        const height=.06+direction*.33;
        tube([side*.13,height+.119*direction,.17],[side*.418,height-.12*direction,.126],.103,ceramic,8,-1,.096);
        tube([side*.17,height+.119*direction,.236],[side*.395,height-.094*direction,.18],.041,paint,8);
        tube([side*.386,height-.05*direction,.232],[side*.536,height-.14*direction,-.25],.102,edge,7);
      }
    }
    box(0,.54,-.11,.34,.097,.58,ceramic,-1,.059);
    box(0,.60,-.09,.18,.053,.235,paint,-1,.021);
    for(let index=-2;index<=2;index++)box(.053*index,.54,.19,.025,.043,.018,carbon);
    return mesh();
  }
  function glove(){
    const copper=0xdc6424;
    const wrist=depth=>[.344*(depth+.107),-.279*(depth+.107),depth];
    function cuff(start,end,size,tip,color,material=-1){
      tube(wrist(start),wrist(end),size,color,28,material,tip);
    }
    cuff(-.119,.39,.091,.142,carbon);
    for(let index=0;index<10;index++){
      const depth=-.066+index*.037;
      cuff(depth,depth+.014,.101+index*.0062,.106+index*.0062,index%2?edge:0x2d3743);
    }
    for(const offset of [0,.138]){
      cuff(.014+offset,.027+offset,.129+offset*.14,.141+offset*.14,steel);
      cuff(.027+offset,.098+offset,.141+offset*.14,.144+offset*.14,offset?edge:0x8a938f);
      cuff(.098+offset,.109+offset,.145+offset*.14,.142+offset*.14,carbon);
      cuff(.109+offset,.125+offset,.142+offset*.14,.139+offset*.14,copper);
    }
    cuff(-.068,-.052,.104,.114,edge);
    cuff(-.052,-.044,.117,.117,ice,-2);
    cuff(-.044,-.016,.117,.126,0x0b2937);
    for(let index=0;index<12;index++){
      const angle=index*Math.PI/6;
      const xx=Math.cos(angle),yy=Math.sin(angle);
      tube([.05+.144*xx,-.042+.144*yy,.028],[.076+.147*xx,-.058+.147*yy,.093],.009,carbon,7);
      tube([.065+.139*xx,-.051+.139*yy,.102],[.121+.157*xx,-.081+.157*yy,.244],.013,edge,6);
    }
    box(.057,.081,.079,.11,.058,.154,carbon,-1,.019);
    box(.057,.112,.077,.083,.009,.132,edge,-1,.011);
    for(let index=0;index<6;index++)box(.056,.119,.025+index*.018,.06,.005,.009,index===5?copper:ice,-2);
    box(0,-.004,-.164,.209,.113,.202,carbon,-1,.044);
    box(.005,.044,-.152,.164,.037,.154,edge,-1,.038);
    for(let index=0;index<4;index++){
      const xx=(index-1.5)*.048;
      const joint=[xx*1.24,.008,-.316+.02*Math.abs(index-1)];
      const curve=[xx*1.49,.041,joint[2]-.052],tip=[xx*1.57,.095-.009*index,curve[2]-.016];
      tube([xx,.008,-.216],joint,.028,carbon,12,-1,.021);
      tube([xx,.037,-.223],[joint[0],.032,joint[2]+.013],.016,steel,8);
      tube(joint,curve,.024,edge,10,-1,.021);
      tube(curve,tip,.023,carbon,10,-1,.018);
      tube([curve[0],.067,curve[2]-.009],tip,.022,steel,10,-1,.018);
      box(tip[0],tip[1],tip[2],.026,.007,.022,ice,-2);
    }
    tube([-.072,0,-.117],[-.144,.017,-.165],.044,carbon,11,-1,.032);
    tube([-.144,.017,-.165],[-.172,.062,-.214],.038,edge,10,-1,.032);
    tube([-.172,.062,-.214],[-.164,.098,-.25],.032,carbon,10,-1,.024);
    face([-.19,.042,-.217],[-.18,.06,-.16],[-.16,.074,-.185],[-.164,.087,-.23],steel);
    return mesh();
  }
  return {drones:[drone(false),drone(true)],hand:glove()};
}
