'use strict';

const projection = `#version 300 es
precision highp float;
precision highp int;
uniform vec3 eye, across, above, ahead, offset;
uniform vec2 lens, resolution;
uniform mat3 model;
uniform int pass;
const vec3 sun = vec3(.42, .41, -.81);
vec3 lightSpace(vec3 point) {
  return vec3(dot(point,vec3(.888,0.,.46))/23.,dot(point,vec3(-.19,.91,.364))/19.,-dot(point,sun)/85.);
}
`;

const transform = `
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in vec3 mapping;
out vec3 position, surface, pigment, detail, local;
void main() {
  local=point;
  position=model*point+offset;
  surface=model*normal; pigment=paint; detail=mapping;
  vec3 relative=position-eye;
  float depth=dot(relative,ahead);
  if(pass==0) gl_Position=mapping.z==-3.?vec4(2.,2.,2.,1.):vec4(lightSpace(position),1.);
  else gl_Position=vec4(dot(relative,across)*lens.x,dot(relative,above)*lens.y,depth*1.00025-.08,depth);
}`;

const lighting = `
in vec3 position, surface, pigment, detail, local;
uniform highp sampler2DShadow shade;
uniform highp sampler2DArray albedo, relief;
uniform sampler2D atlas, sky, water, mirror, occlusion, patina;
uniform bool reflective;
uniform vec3 pilots[6];
out vec4 result;

vec3 atmosphere(vec3 ray, float blur) {
  vec2 uv=vec2(.525+atan(ray.x,-ray.z)*.159155,.5-asin(clamp(ray.y,-1.,1.))*.31831);
  uv.y+=.068*(1.-abs(ray.y));
  vec3 clouds=textureLod(sky,uv,blur).rgb;
  float sunset=max(0.,dot(ray,sun));
  vec3 gradient=mix(vec3(.10,.22,.31),vec3(.9,.47,.20),pow(sunset,5.));
  return pow(clouds,vec3(2.)) * (.72+gradient) + vec3(1.,.48,.18)*(.27*pow(sunset,24.)+2.*pow(sunset,550.));
}
float sunlight(vec3 point, float incidence) {
  vec3 shadow=lightSpace(point)*.5+.5;
  if(pass==2 || max(abs(shadow.x-.5),abs(shadow.y-.5))>.496) return 1.;
  shadow.z-=.00014+.00048*(1.-incidence);
  vec2 stepUV=vec2(.00036,.00012);
  return .25*(texture(shade,shadow+vec3(stepUV,0.))+texture(shade,shadow-vec3(stepUV,0.))
            +texture(shade,shadow+vec3(-stepUV.y,stepUV.x,0.))+texture(shade,shadow+vec3(stepUV.y,-stepUV.x,0.)));
}
vec3 film(vec3 radiance){
  vec3 light=max(vec3(0.),radiance);
  return sqrt(clamp(light*(2.51*light+.03)/(light*(2.43*light+.59)+.14),0.,1.));
}
void main() {
  if(pass==0){result=vec4(1.);return;}
  vec3 ray=normalize(position-eye);
  int material=int(round(detail.z));
  if(material==-3){result=vec4(film(atmosphere(ray,0.)),0.);return;}
  if(pass==3 && position.y<.018) discard;
  float distanceToEye=length(position-eye);
  float sunward=max(0.,dot(ray,sun));
  float haze=pass==2 ? 0. : 1.-exp(-max(distanceToEye-3.,0.)*.0135);
  vec3 mist=mix(vec3(.14,.24,.34),vec3(.77,.40,.18),pow(sunward,5.));
  if(material==-2){
    result=vec4(mix(pigment,film(mist),haze*.65),1.-haze*.65);return;
  }
  bool floorSurface=material==10;
  bool glass=material==11;
  bool decal=material>=3 && material<=9;
  bool metal=material<0 || material==12 || material==1;
  vec3 geometric=normalize(surface);
  vec3 normal=geometric;
  vec3 base=pigment;
  float roughness=.58;
  float wet=0.;
  if(decal){
    vec4 marking=texture(atlas,detail.xy);
    if(marking.a<.42)discard;
    base*=marking.rgb;
  }else if(!glass){
    int layer=floorSurface?0:material==0?1:material==1?2:3;
    vec3 coords=pass==2?local:position;
    vec3 axis=abs(geometric.y)>.7?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),geometric));
    vec3 polar=normalize(cross(geometric,axis));
    float frequency=floorSurface?.245:layer==1?.32:layer==2?.42:.49;
    if(pass==2) frequency=2.3;
    vec3 uv=vec3(vec2(dot(axis,coords),-dot(polar,coords))*frequency,float(layer));
    float lightness=texture(albedo,uv).r;
    vec3 wear=texture(patina,uv.xy*1.21).rgb;
    vec2 border=min(detail.xy,1.-detail.xy);
    float edge=1.-smoothstep(.002,.025,min(border.x,border.y));
    vec3 sampleData=texture(relief,uv).rgb;
    vec2 slopes=sampleData.xy*2.-1.;
    roughness=sampleData.z;
    if(floorSurface){
      float depth=texture(water,position.xz*.047+.5).r+(wear.g-.55)*.19;
      wet=smoothstep(.36,.6,depth+lightness*.11);
      float tracks=smoothstep(.35,.46,abs(sin(position.x*1.35)))*(1.-smoothstep(.62,.8,abs(sin(position.x*1.35))));
      lightness*=.86+wear.g*.24-tracks*.10;
      slopes+=.065*(wear.rb-.5);
      slopes*=mix(.72,.045,wet);
      roughness=mix(.52,.08,wet);
      base*=mix(1.,.60,wet);
    }
    if(layer==1 || layer==2){
      vec3 runoff=texture(patina,uv.xy*vec2(2.9,.38)).rgb;
      float stain=1.-smoothstep(.08,1.3,position.y+runoff.g*.42);
      lightness*=.73+.4*runoff.g-.31*stain;
      if(layer==1){
        lightness*=.48+.85*wear.g;
        base=mix(base,vec3(.44,.31,.19),stain*runoff.r*.53);
        roughness=clamp(roughness+wear.g*.38-.28,.24,.95);
      }else{
        float oxide=smoothstep(.66,.95,wear.r+edge*.34+stain*.32+runoff.r*.15);
        base=mix(base,vec3(.47,.23,.102),oxide*.84);
        lightness*=.69+.56*wear.b;
        roughness=mix(.34,.91,oxide);
      }
    }
    if(layer==3){
      vec3 scratches=texture(patina,uv.xy*2.6).rgb;
      lightness*=.71+scratches.b*.44+wear.g*.11;
      slopes=slopes*2.+.085*(scratches.bg-.5);roughness+=scratches.g*.23;
    }
    if(metal){
      float exposed=smoothstep(.48,.9,edge*.58+wear.b*.65);
      base=mix(base,vec3(.68,.69,.64),exposed*.62);
      roughness=mix(roughness,.27,exposed);
    }
    normal=normalize(geometric+axis*slopes.x+polar*slopes.y);
    base*=lightness*1.35;
  }
  float facing=clamp(dot(normal,-ray),0.,1.);
  float incidence=max(0.,dot(normal,sun));
  float lit=sunlight(position,max(0.,dot(geometric,sun)));
  float ambient=pass==2?1.:mix(.48,1.,smoothstep(.0,.65,position.y));
  if(floorSurface){
    ambient=texture(occlusion,position.xz/32.+.5).r;
    for(int index=0;index<6;index++) {
      vec3 pilot=pilots[index];
      vec2 delta=position.xz-pilot.xy;
      float spread=dot(delta,delta);
      ambient*=1.-.52*exp(-spread*1.8);
      base+=.32*exp(-spread*4.)*(pilot.z>0.?vec3(1.,.22,.07):vec3(.03,.83,1.));
    }
  }
  vec3 bounce=vec3(.14,.245,.355)*(.76+.35*normal.y);
  vec3 key=vec3(1.65,.94,.43)*incidence*lit;
  vec3 reflected=reflect(ray,normal);
  float fresnel=pow(1.-facing,4.);
  vec3 specular=vec3(1.,.64,.3)*lit*pow(max(dot(reflected,sun),0.),mix(208.,9.,roughness));
  vec3 color=base*base*(bounce+key)*ambient;
  if(metal || glass || pass==2){
    vec3 shine=atmosphere(reflected,roughness*7.);
    color+=shine*(.085+.45*fresnel)*(1.-roughness*.52)+specular*(1.-roughness)*.43;
    if(glass) color=.014*base+shine*vec3(.31,.54,.66)+specular;
  }
  if(pass==2){
    float rim=pow(1.-facing,2.);
    color+=base*base*vec3(.22,.32,.41)+rim*vec3(.05,.32,.42)*(.25+max(0.,dot(normal,-across)));
    color+=vec3(.04,.42,.62)*max(0.,normal.y)*exp(-length(local-vec3(-.04,.16,-.22))*6.);
  }
  if(floorSurface){
    vec3 reflection;
    if(reflective){
      vec2 uv=gl_FragCoord.xy/resolution+normal.xz*vec2(.046,.10);
      reflection=textureLod(mirror,uv,mix(2.8,.2,wet)).rgb;
    }else reflection=film(atmosphere(reflected,4.));
    float center=length(position.xz);
    float amber=exp(-abs(center-2.65)*6.);
    color+=vec3(.55,.16,.01)*amber;
    color+=specular*(.15+wet*.6);
    color=mix(color,reflection*reflection*.57*ambient,(.14+fresnel*.76)*(.43+wet*.57));
  }
  vec3 graded=mix(color,mist,haze);
  graded+=vec3(.23,.096,.028)*pow(sunward,12.)*smoothstep(1.,17.,distanceToEye);
  result=vec4(film(graded),0.);
}`;

const fullscreen = `
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const grade = `
uniform sampler2D frame;
in vec2 uv;
out vec4 result;
float luminance(vec2 offset){
  return dot(textureLod(frame,offset,0.).rgb,vec3(.299,.587,.114));
}
void main(){
  vec3 scene=textureLod(frame,uv,0.).rgb;
  vec2 halfPixel=.5/vec2(textureSize(frame,0));
  float nw=luminance(uv-halfPixel),ne=luminance(uv+vec2(halfPixel.x,-halfPixel.y));
  float sw=luminance(uv+vec2(-halfPixel.x,halfPixel.y)),se=luminance(uv+halfPixel);
  vec2 gradient=vec2(sw+se-nw-ne,nw+sw-ne-se);
  float strength=length(gradient);
  if(strength>.075){
    vec2 tangent=1.85*halfPixel*gradient/strength;
    vec3 adjacent=.5*(textureLod(frame,uv+tangent,0.).rgb+textureLod(frame,uv-tangent,0.).rgb);
    scene=mix(scene,adjacent,.54*smoothstep(.075,.37,strength));
  }
  vec4 halo=textureLod(frame,uv,2.6)*.48+textureLod(frame,uv,4.)*.37+textureLod(frame,uv,5.9)*.15;
  vec3 detail=scene-textureLod(frame,uv,1.).rgb;
  vec3 color=scene+.24*detail+halo.rgb*(halo.a*.86+.06);
  color=(color-.37)*1.09+.37;
  color*=1.-.45*dot(uv-.5,uv-.5);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  result=vec4(color+vec3(.005,.014,.021)+(grain-.5)*.015,1.);
}`;

async function makeRenderer(gl, high, atlas) {
  function link(vertex,fragment){
    const linked=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const part=gl.createShader(type);
      gl.shaderSource(part,projection+code);gl.compileShader(part);
      if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(part));
      gl.attachShader(linked,part);gl.deleteShader(part);
    }
    gl.linkProgram(linked);
    if(!gl.getProgramParameter(linked,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(linked));
    return linked;
  }
  const main=link(transform,lighting),post=link(fullscreen,grade);
  const loc={};
  gl.useProgram(main);
  for(const key of ['eye','across','above','ahead','lens','model','offset','pass','resolution','pilots','reflective'])loc[key]=gl.getUniformLocation(main,key);
  const flat=gl.TEXTURE_2D,array=gl.TEXTURE_2D_ARRAY;
  const slots=['atlas','shade','sky','water','albedo','relief','occlusion','mirror','patina'];
  const pictureUnit=slots.length;
  function bind(name,texture,target=flat){
    const slot=slots.indexOf(name);
    gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(target,texture);
    gl.uniform1i(gl.getUniformLocation(main,name),slot);
  }
  function upload(name,source){
    bind(name,gl.createTexture());
    gl.texImage2D(flat,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.generateMipmap(flat);
  }
  async function load(name){
    const image=new Image();image.src=window.riftMaterials?.[name] || `materials/${name}.jpg`;
    await image.decode();return image;
  }
  const surfaces=['road','wall','iron','hull'];
  const [skyImage,waterImage,wearImage,...images]=await Promise.all(['sunset','water','patina',...surfaces,...surfaces.map(name=>name+'-surface')].map(load));
  upload('atlas',atlas);upload('sky',skyImage);upload('water',waterImage);upload('patina',wearImage);
  const size=high?2048:1024;
  const resample=document.createElement('canvas');resample.width=resample.height=size;
  const context=resample.getContext('2d'),filter=gl.getExtension('EXT_texture_filter_anisotropic');
  for(const name of ['albedo','relief']){
    bind(name,gl.createTexture(),array);
    const monochrome=name==='albedo';
    gl.texStorage3D(array,1+Math.log2(size),monochrome?gl.R8:gl.RGBA8,size,size,surfaces.length);
    for(let layer=0;layer<surfaces.length;layer++){
      const image=images.shift();
      if(image.width!==size)context.drawImage(image,0,0,size,size);
      gl.texSubImage3D(array,0,0,0,layer,size,size,1,monochrome?gl.RED:gl.RGBA,gl.UNSIGNED_BYTE,image.width===size?image:resample);
    }
    gl.generateMipmap(array);gl.texParameteri(array,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    if(filter && high)gl.texParameterf(array,filter.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(filter.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  const mapSize=high?4096:2048;
  function bake(arena,barriers,draw){
    const mask=document.createElement('canvas');mask.width=mask.height=1024;
    const brush=mask.getContext('2d');brush.fillStyle='white';brush.fillRect(0,0,1024,1024);
    brush.translate(512,512);brush.scale(32,32);
    for(const {xx,zz,wide,deep} of barriers){
      for(const [blur,color] of [[28,'#0009'],[6,'#000b']]){
        brush.shadowBlur=blur;brush.shadowColor=color;brush.fillStyle='#181818';
        brush.fillRect(xx-wide/2,zz-deep/2,wide,deep);
      }
    }
    upload('occlusion',mask);
    const depth=gl.createTexture();bind('shade',depth);
    gl.texStorage2D(flat,1,gl.DEPTH_COMPONENT24,mapSize,mapSize);
    gl.texParameteri(flat,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(flat,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    const target=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,flat,depth,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    gl.bindTexture(flat,null);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,mapSize,mapSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(loc.pass,0);draw(arena);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(target);bind('shade',depth);
  }
  function target(){
    const buffer=gl.createFramebuffer(),texture=gl.createTexture(),depth=gl.createRenderbuffer();
    let width=0,height=0;
    return {
      texture,begin(wide,tall){
        gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
        if(width!==wide || height!==tall){
          width=wide;height=tall;
          gl.activeTexture(gl.TEXTURE0+pictureUnit);gl.bindTexture(flat,texture);
          gl.texImage2D(flat,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
          for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(flat,axis,gl.CLAMP_TO_EDGE);
          gl.texParameteri(flat,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,flat,texture,0);
          gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,width,height);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer allocation failed');
        }
        gl.viewport(0,0,width,height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
      }
    };
  }
  const reflection=target(),picture=target();
  const missing=[100,100,0];
  function begin(eye,across,above,ahead,lens,players,paint,reflective){
    const {width,height}=gl.canvas;
    gl.useProgram(main);gl.enable(gl.DEPTH_TEST);
    gl.uniform2fv(loc.lens,lens);gl.uniform2f(loc.resolution,width,height);
    gl.uniform3fv(loc.pilots,Array.from({length:6},(_,index)=>{
      const pilot=players?.[index];return pilot?.hp?[pilot.xx,pilot.zz,pilot.team]:missing;
    }).flat());
    gl.uniform1i(loc.reflective,reflective);
    function view(pass,flip){
      for(const [key,vector] of Object.entries({eye,across,above,ahead}))gl.uniform3f(loc[key],vector[0],vector[1]*flip,vector[2]);
      gl.uniform1i(loc.pass,pass);paint();
    }
    if(reflective){
      bind('mirror',null);reflection.begin(Math.ceil(width/2),Math.ceil(height/2));view(3,-1);
      bind('mirror',reflection.texture);gl.generateMipmap(flat);
    }
    picture.begin(width,height);view(1,1);
  }
  gl.useProgram(post);gl.uniform1i(gl.getUniformLocation(post,'frame'),pictureUnit);gl.useProgram(main);
  function finish(){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0+pictureUnit);gl.bindTexture(flat,picture.texture);gl.generateMipmap(flat);
    gl.useProgram(post);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {loc,bake,begin,finish};
}
