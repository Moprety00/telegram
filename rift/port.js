'use strict';

function paintSigns(brush,random){
  function label(tile,code,caption,color){
    brush.save();brush.translate(tile%4*256,Math.floor(tile/4)*256);
    brush.fillStyle=color;
    brush.fillRect(17,12,55,6);brush.fillRect(184,12,55,6);
    brush.font='1000 182px Arial';brush.textAlign='center';brush.fillText(code,128,177,224);
    brush.font='900 25px Arial';brush.fillText(caption,128,215,231);
    for(let index=0;index<12;index++)brush.fillRect(24+index*18,231,12,7);
    for(let index=0;index<1500;index++)brush.clearRect(random()*255,random()*255,1+random()*4,1+random()*2);
    brush.restore();
  }
  label(4,'01','SOLIS   /   38 T','#ffecd0');label(5,'02','SOLIS   /   38 T','#e8f5ef');
  label(6,'SOLIS','P O R T    A U T H O R I T Y','#ffbd5a');
  label(7,'A','SECTOR','#e1612b');label(8,'››','TRANSIT','#fff6dc');
  brush.save();brush.translate(256,512);
  brush.fillStyle='#101b22';brush.fillRect(2,3,252,250);
  brush.fillStyle='#f2b02e';brush.fillRect(6,8,244,48);
  brush.fillStyle='#101b22';brush.font='900 32px Arial';brush.fillText('SOLIS  /  09',14,44);
  brush.fillStyle='#e6dfc8';brush.font='700 20px monospace';
  ['XPU  701628  5','MAX.   30 480 KG','TARE    3 840 KG','VOL.    76.4 M3'].forEach((row,index)=>brush.fillText(row,15,86+index*26));
  for(let index=15;index<240;index+=6)brush.fillRect(index,190,index%5+1,47);
  brush.restore();
  brush.save();brush.translate(768,0);brush.beginPath();brush.rect(0,0,256,256);brush.clip();
  brush.fillStyle='#f3ae28';brush.fillRect(0,0,256,256);brush.fillStyle='#21242a';
  for(let row=-80;row<280;row+=48){
    brush.beginPath();brush.moveTo(0,row);brush.lineTo(256,row+43);brush.lineTo(256,row+66);brush.lineTo(0,row+23);brush.fill();
  }
  for(let speck=0;speck<360;speck++)brush.clearRect(random()*256,random()*256,random()*11+2,random()*2+1);
  brush.restore();
}

function buildPort({face,mesh,box,tube,random}) {
  const barriers=[],radius=2.72;
  const rust=0xd94d24, steel=0x415161, ivory=0xb1b8b6, teal=0x146475, black=0x171f27;
  const amber=0xffaa39, white=0xffefd5, cyan=0x6aedff, sides=[-1,1];
  const turn=Math.PI*2;
  function sign(xx,yy,zz,size,tile,side,aspect=1){
    const extent=side*size/2*aspect;
    face([xx-extent,yy-size/2,zz],[xx+extent,yy-size/2,zz],[xx+extent,yy+size/2,zz],[xx-extent,yy+size/2,zz],0xffffff,tile);
  }
  function block(xx,zz,wide,deep,high,color,tile=0){
    barriers.push({xx,zz,wide,deep,high});
    box(xx,high/2,zz,wide,high,deep,color,tile);
    box(xx,.11,zz,wide+.04,.22,deep+.04,black);
    box(xx,high-.045,zz,wide+.05,.105,deep+.05,steel);
    if(wide>10 || deep>10)return;
    for(const side of sides){
      const edge=zz+side*deep/2;
      for(const end of sides){
        const post=xx+end*(wide/2-.062);
        box(post,high/2,edge,.14,high+.045,.11,steel);
        for(const height of [.14,high-.14]){
          box(post,height,edge,.17,.22,.14,black);
          box(post,height,edge+.073*side,.076,.079,.018,0x889296);
        }
      }
      if(tile===1){
        box(xx,high-.19,edge,wide-.19,.065,.095,black);
        for(const end of sides){
          const rule=xx+end*wide*.28;
          tube([rule,.21,edge+.041*side],[rule,high-.18,edge+.041*side],.038,ivory,6);
          for(const height of [.27,.6,high-.28])box(rule,height,edge+.054*side,.108,.085,.092,steel);
        }
        if(wide>=2)sign(xx,high*.54,edge+side*.013,Math.min(wide*.44,high*.64),color===rust?4:5,side);
        sign(xx+side*wide*.37,high*.71,edge+side*.017,Math.min(.44,wide*.15),9,side,.86);
        if(wide<2)sign(xx,high*.48,edge+side*.02,high*.36,9,side,.84);
      }else{
        for(const end of sides)sign(xx+end*(wide*.5-.22),high*.56,edge+side*.027,high*.54,3,side,.103);
        box(xx,.34,edge+.01*side,wide-.16,.074,.04,rust);
        box(xx,high-.27,edge+.012*side,wide-.3,.019,.037,black);
        for(const end of sides)box(xx+end*(wide*.5-.23),high-.19,edge+.025*side,.2,.055,.06,amber,-2);
      }
      const joint=xx+side*(wide/2+.015);
      box(joint,.31,zz,.035,.13,deep,steel);
      for(const end of sides)box(joint,high*.5,zz+end*(deep/2-.16),.048,high-.21,.08,black);
    }
  }
  function cable(start,end,sag,thickness){
    const point=index=>start.map((value,axis)=>value+(end[axis]-value)*index/18-(axis===1?sag*Math.sin(index*Math.PI/18):0));
    for(let index=0;index<18;index++)tube(point(index),point(index+1),thickness,black,4);
  }
  function crane(xx,zz,height,side){
    const paint=0xd75924;
    for(const edge of sides){
      box(xx+edge*.85,height*.5,zz,.36,height,.53,paint);
      for(let rise=0;rise<height-2;rise+=2.1){
        tube([xx+edge*.83,rise,zz],[xx-edge*.83,rise+2.14,zz],.105,paint,4);
      }
    }
    box(xx,height-.64,zz,3.6,1.65,2.3,steel);
    box(xx+side*1.4,height-.34,zz,1.85,2,2.6,paint);
    box(xx+side*1.46,height-.23,zz,1.95,1.02,2.65,steel,11);
    box(xx-side*4,height+.55,zz,4.1,2.44,2.3,0x455058,1);
    for(const edge of sides){
      const depth=zz+edge*.69;
      box(xx+side*6,height+.85,depth,25,.32,.31,paint);
      box(xx+side*6,height+2.04,depth,25,.22,.24,paint);
      for(let index=-5;index<18;index++){
        tube([xx+index*side,height+(.85+(index&1)*1.18),depth],[xx+(index+1)*side,height+(2.03-(index&1)*1.18),depth],.078,paint,4);
      }
      const peak=[xx-side*.5,height+6,depth];
      tube([xx-1.3*side,height+2,depth],peak,.11,paint,5);
      tube([xx+1.4*side,height+2,depth],peak,.11,paint,5);
      for(const length of [-6,10,18])tube(peak,[xx+length*side,height+2.19,depth],.052,black,4);
      tube([xx+12*side,height+.86,depth],[xx+12*side,height-4,depth],.034,black,4);
    }
    box(xx+side*12,height-4,zz,1,.62,1.88,amber);
    for(const [offset,rise] of [[-.5,6],[18.3,2],[-6.3,2]])box(xx+offset*side,height+rise,zz,.23,.32,.32,0xff3930,-2);
  }
  function dock(xx,zz,side){
    const height=xx===0?5.74:6.86;
    box(xx,height*.5,zz,8.86,height,3.6,xx===0?0x344452:0xa6b0b9,1);
    const front=zz-side*1.82;
    box(xx,height+.05,zz,9.15,.27,4.1,steel);
    box(xx,height-.46,front,9,.082,.085,rust);
    box(xx,3.91,front,8.83,.26,.45,black);
    for(let index=-3;index<=3;index++){
      const bay=xx+index*1.17;
      box(bay,height-1.24,front,1.09,.93,.16,steel,11);
      if(index%3===0)box(bay,height-.84,front-.088*side,.86,.04,.02,white,-2);
    }
    for(const end of sides){
      const post=xx+end*3.94;
      box(post,height*.5,front,.29,height,.5,steel);
      box(post,3.65,front-side*.26,.18,1.45,.06,side===1?cyan:amber,-2);
    }
    if(xx===0){
      box(xx,2,front,5.5,3.83,.13,black);
      for(let index=0;index<15;index++)box(xx,.22+index*.24,front-side*.087,5.2,.2,.17,steel);
      sign(xx,3.02,front-side*.22,1.18,6,-side,2.42);
      box(xx,3.85,front-side*.25,2.67,.065,.17,white,-2);
    }else{
      for(let index=0;index<=8;index++)box(xx+index-4,height+.59,front,.057,1.07,.07,steel);
      for(const rise of [.55,1.1])box(xx,height+rise,front,8.12,.053,.06,rust);
      box(xx,height+.76,zz,3.5,1.34,1.87,steel,1);
      for(const end of sides)tube([xx+end, height+1.4,zz],[xx+end,height+2.15,zz],.35,steel,10);
    }
  }
  box(0,5,0,192,137,192,0xffffff,-3);
  for(let index=0;index<52;index++){
    const angle=turn*index/52,dist=37+random()*29;
    const xx=Math.cos(angle)*dist,zz=Math.sin(angle)*dist;
    const height=5+random()*12;
    const width=4+random()*5;
    box(xx,height/2-1,zz,width,height+2,6,steel,0);
    box(xx,height+.16,zz,width+.34,.32,6.35,black);
    box(xx+width*.18,height+.48,zz,width*.43,1.1,4.6,index%3?steel:rust,1);
    const front=zz-Math.sign(zz)*3.02;
    for(let level=0;level<3;level++){
      box(xx,height-level*1.43-1,front,width-.24,.54,.09,black,11);
      if((index+level)%4===0)box(xx-.36,height-level*1.43-1,front-Math.sign(zz)*.07,1.37,.25,.075,amber,-2);
    }
    if(index%4===0){
      tube([xx,0,zz],[xx,height+4,zz],1.4,steel,12,0,.68);
      tube([xx,height+4,zz],[xx,height+5,zz],.72,rust,12);
      box(xx,height+5,zz,.18,.41,.18,0xff5630,-2);
    }
  }
  crane(-12,-29,14.1,1);crane(21,-24,19,-1);crane(10,27,13.5,-1);
  for(const side of sides){
    block(0,side*15.5,28,1,2.6,0x78808a);
    block(side*13.5,0,1,30,1.3,ivory);
    block(side*5.2,side*9.1,5,2.3,3.2,side===1?teal:rust,1);
    block(-side*6,side*8,3.3,3.5,2.1,0xa6a8a6);
    block(-side*9.8,side*5.3,2.4,4.2,4.4,side===1?rust:teal,1);
    block(side*3.45,side*4.35,2.7,2.2,2.4,ivory);
    block(-side*3.9,side*3.7,1.65,2.2,1.9,0x5088a2,1);
    block(side*8.1,0,4.7,2.15,2.85,0x858b8d);
    block(side*1.9,-side*1.45,1.25,1.25,1.15,0xd87823,1);
    for(const lane of [-9,0,9])dock(lane,side*17.14,side);
    sign(side*3.45,1.28,side*5.47,1.49,7,side);
    for(const end of sides){
      sign(side*8.1,1.57,end*1.11,1.38,8,end);
      box(side*15.3,2.4,end*6.7,3.5,4.8,8,steel,1);
      box(side*15.3,4.6,end*6.7,3.68,.83,8.06,end===side?rust:teal,1);
      const mast=side*12.97,depth=end*10.6;
      box(mast,4.29,depth,.19,8.58,.19,black);
      box(mast,8.45,depth,1.95,.55,.34,steel);
      for(const lamp of [-.64,0,.64])box(mast+lamp,8.42,depth-end*.18,.53,.35,.05,white,-2);
    }
    for(const rise of [3.7,4.1,4.5])tube([side*14.6,rise,12],[side*14.6,rise,-12],.14,rust,7);
    for(let index=0;index<3;index++)cable([side*12.97,8.15-index*.22,10.6],[side*12.97,8.15-index*.22,-10.6],1.03+index*.48,.022);
    cable([side*12.97,8.1,-10.6],[side*5,7.8,-15.35],.7,.035);
    for(let index=0;index<10;index++)box(side,.006,side*(4.38+index),.106,.009,.63,ivory);
    for(const xx of [5.96,11.9])box(side*xx,.008,0,.085,.013,29,0xffac35);
  }
  const arena=mesh();
  function ring(distance,line,color,height,material,spacing=0){
    for(let index=0;index<96;index++){
      if(spacing && index%spacing===0)continue;
      const point=(part,size)=>[Math.cos(part*turn/96)*size,height,Math.sin(part*turn/96)*size];
      face(point(index,distance),point(index+1,distance),point(index+1,distance+line),point(index,distance+line),color,material);
    }
  }
  ring(radius-.17,.22,black,.023,-1);ring(radius-.136,.106,amber,.03,-2,12);
  ring(radius-.34,.058,white,.025,-2,3);ring(.82,.038,amber,.031,-2,8);
  for(const side of sides)for(const end of sides){
    box(1.42*side,.034,1.42*end,.44,.024,.07,ivory);
    box(1.42*side,.034,1.42*end,.07,.024,.44,ivory);
  }
  const beacon=mesh();
  face([-14,0,16],[14,0,16],[14,0,-16],[-14,0,-16],0xb4bcc4,10);
  return {barriers,radius,arena,beacon,floor:mesh()};
}
