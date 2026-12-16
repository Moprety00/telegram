'use strict';

const playlists=[
  {id:'capture',name:'Захват',format:'3 × 3',seconds:50,goal:3,zone:true,
    hint:'Удерживай центр пять секунд без соперников или отключи всех красных. До трёх побед.',
    icon:'M12 2 22 12 12 22 2 12Z M12 8 16 12 12 16 8 12Z'},
  {id:'clash',name:'Выбывание',format:'3 × 3',seconds:45,goal:4,
    hint:'Одна жизнь на раунд. Отключи всю команду соперников. До четырёх побед.',
    icon:'M3 4 20 21m1-17L4 21M3 9V4h5m8 0h5v5M4 16l4 4m8 0 4-4'},
  {id:'duel',name:'Дуэль',format:'1 × 1',seconds:30,goal:5,
    hint:'Только ты и один соперник. Выиграй пять раундов без поддержки союзников.',
    icon:'M3 4l6 8-6 8m18-16-6 8 6 8M12 2v3m0 14v3'},
  {id:'surge',name:'Один импульс',format:'3 × 3',seconds:30,goal:5,
    hint:'Одного попадания достаточно для отключения. Победи в пяти раундах.',
    icon:'M14 2 4 14h7l-1 8 10-13h-7Z'},
  {id:'rush',name:'Командный бой',format:'3 × 3',seconds:120,goal:15,respawn:true,points:true,
    hint:'Набери 15 отключений вместе с командой. Возвращение в бой через две секунды.',
    icon:'M3 8h12l-4-4m4 4-4 4m10 4H9l4-4m-4 4 4 4'},
  {id:'control',name:'Фронтир',format:'3 × 3',seconds:100,goal:30,respawn:true,points:true,zone:true,
    hint:'Удерживай активный сектор суммарно 30 секунд. Каждые 15 секунд сектор меняется.',
    icon:'M3 7h7V3l11 9-11 9v-4H3m0-5h10'},
  {id:'relay',name:'Курьер',format:'3 × 3',seconds:120,goal:3,respawn:true,points:true,zone:true,
    hint:'Забери ядро в центре и отнеси на свою базу. При отключении оно выпадает. До трёх доставок.',
    icon:'M12 2 21 7v10l-9 5-9-5V7Z M3 7l9 5 9-5m-9 5v10'},
  {id:'waves',name:'Вторжение',format:'1 × 3',seconds:40,goal:5,
    hint:'Отбей пять волн дронов в одиночку. С каждой волной они крепче. Одна потеря — конец матча.',
    icon:'M3 18l9-6 9 6M3 12l9-6 9 6M3 6l9-5 9 5'},
  {id:'trial',name:'Спринт',format:'Соло',seconds:45,goal:8,points:true,zone:true,solo:true,
    hint:'Пройди восемь маяков за 45 секунд. Следующий маяк отмечен на радаре. Соперников нет.',
    icon:'M6 21V3m0 1h13l-3 4 3 4H6M3 21h6'},
  {id:'range',name:'Реакция',format:'Соло',seconds:45,goal:20,points:true,solo:true,
    hint:'Попади по 20 мишеням за 45 секунд. Следующая появляется в новом месте прямо перед тобой.',
    icon:'M12 2v6m0 8v6M2 12h6m8 0h6M12 4a8 8 0 1 0 .01 0'},
];

const sectors=[[0,0],[-7,-4],[7,4],[-7,4],[7,-4]];
const gates=[[0,6],[0,0],[-6,-4],[-11,-10],[-11,0],[-7,4],[0,5],[0,-7]];
const bases=[[0,12.5],[0,-12.5]];
const nearPoint=(actor,point)=>Math.hypot(actor.xx-point[0],actor.zz-point[1]);

function newObjective(rule){
  return {point:rule.id==='trial'?gates[0]:sectors[0],carrier:null,index:0,progress:[0,0],
    radius:rule.id==='trial'||rule.id==='relay'?1.35:2.72};
}

function objectiveFor(actor,objective,rule){
  if(rule.id!=='relay')return objective.point;
  const carrier=objective.carrier;
  if(!carrier)return objective.point;
  if(carrier===actor)return bases[actor.team];
  return [carrier.xx,carrier.zz];
}

function updateObjective(rule,objective,players,score,elapsed,delta){
  if(rule.id==='trial' && nearPoint(players[0],objective.point)<objective.radius){
    score[0]++;
    objective.point=gates[score[0]]||objective.point;
    return 'Маяк  '+score[0]+' / '+rule.goal;
  }
  if(rule.id==='control'){
    const index=Math.floor(elapsed/15)%sectors.length;
    if(index!==objective.index){
      objective.index=index;objective.point=sectors[index];return 'Сектор сменился';
    }
    const teams=[false,false];
    for(const actor of players)if(actor.hp && nearPoint(actor,objective.point)<objective.radius)teams[actor.team]=true;
    if(teams[0]!==teams[1]){
      const team=Number(teams[1]);
      objective.progress[team]+=delta;score[team]=Math.floor(objective.progress[team]);
    }
  }
  if(rule.id==='relay'){
    const carrier=objective.carrier;
    if(!carrier){
      const pickup=players.find(actor=>actor.hp && nearPoint(actor,objective.point)<1.3);
      if(pickup){objective.carrier=pickup;return pickup.id===0?'Доставь ядро на базу':pickup.name+' взял ядро';}
    }else if(!carrier.hp){
      objective.point=[carrier.xx,carrier.zz];objective.carrier=null;return 'Ядро потеряно';
    }else if(nearPoint(carrier,bases[carrier.team])<objective.radius){
      score[carrier.team]++;objective.point=sectors[0];objective.carrier=null;
      return carrier.team?'Соперник доставил ядро':'Ядро доставлено';
    }
  }
}
