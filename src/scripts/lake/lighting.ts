import { finish } from "./surfaces";
// The scan travels across actual surfaces. Keep the samples anchored in
// model space as the boat pitches, including on the reflection pass.
export const inspection =
  finish +
  `
  varying vec4 projected;
  uniform vec2 lake;
  uniform vec3 flare;
  vec3 scan(vec3 base, vec3 pos, float age, float light) {
    float envelope=1.-smoothstep(1.,2.25,age);
    if(envelope<.002)return base;
    vec2 uv=projected.xy/projected.w*.5+.5;
    float radius=length((uv-flare.xy)*vec2(lake.x,1.));
    float d=radius-.48*age;
    float front=exp(-abs(d)*65.)*envelope;
    float field=smoothstep(-.41,-.045,d)*(1.-smoothstep(-.02,.01,d))*envelope;
    vec3 g=pos*13.;
    vec3 a=abs(fract(g)-.5);
    float pts=1.-smoothstep(.065,.18,min(length(a.xy),min(length(a.yz),length(a.xz))));
    float grid=(1.-smoothstep(.01,.033,min(a.x,min(a.y,a.z))));
    vec3 ink=mix(vec3(.39,.89,1.),vec3(.18,.31,.66),light);
    vec3 dots=ink*(.14+.27*grid+1.13*pts)+base*.26;
    return mix(base,dots,field)+ink*front*.63;
  }
`;

export const canvas = `
  varying vec3 paint, point, local;
  uniform float clock,dawn;
  uniform sampler2D grain;
  void main(){
    vec3 n=normalize(cross(dFdx(point),dFdy(point)));
    vec3 view=normalize(cameraPosition-point);
    bool sail=paint.b>.61 && paint.r<paint.b;
    bool blue=paint.b>paint.r*1.33 && !sail;
    bool bronze=paint.r>.61 && paint.g>.46 && paint.b<.55;
    vec3 axis=abs(normalize(cross(dFdx(local),dFdy(local))));
    vec2 uv=axis.y>.65?local.xz:axis.z>.53?local.xy:local.zy;
    vec2 panel=blue?uv*vec2(.96,1.3):uv.yx*vec2(1.47,.69);
    Surface oak=finish(blue?1.:bronze?2.:sail?3.:0.,panel,point,n);
    n=normalize(mix(oak.normal,n,sail?.84:bronze?.4:.13));
    float sheen=abs(dot(n,normalize(vec3(.53,.7,.45))));
    vec3 col=paint*(.51+.57*sheen+dawn*.18);
    if(!sail){
      float luma=dot(oak.dye,vec3(.31,.57,.12));
      col*=clamp(.28+1.67*luma,.31,1.68);
      col=mix(col,oak.dye*vec3(.67,.85,.98),blue?.5:0.);
      col+=varnish(n,view,bronze?.24:oak.roughness*.81,dawn)*(bronze?1.31:.49);
      float edge=pow(abs(dot(n,view)),.17);
      col+=vec3(.22,.105,.04)*(1.-edge);
      if(blue)col*=.55+.45*smoothstep(-.04,.085,local.y);
    }
    float lantern=exp(-length((local-vec3(-.27,.41,.19))*vec3(2.8,2.1,3.)));
    if(paint.b>.61 && paint.r<paint.b){
      float line=abs(fract(local.y*5.4+.16*local.x)-.5);
      float seam=1.-smoothstep(.01,.04+fwidth(line),line);
      float fold=sin(48.*local.x+sin(local.y*15.)*.86);
      float thread=texture2D(grain,local.xy*vec2(.62,.38)).r;
      float weave=texture2D(grain,local.xy*.94).b;
      col*=.62+.17*thread+.1*weave-.15*seam+.039*fold;
      col*=1.-.44*exp(-abs(local.x-.04)*21.);
      col+=vec3(.13,.18,.24)*pow(1.-abs(dot(n,view)),2.);
      col+=vec3(1.,.44,.11)*lantern*.95;
    }else{
      float varnish=pow(max(.0,dot(n,normalize(view+vec3(-.5,.53,.16)))),12.);
      uv=local.xz+vec2(.09,.7)*local.y;
      float grain1=texture2D(grain,uv*vec2(.05,.49)).r;
      float seam=fract(local.x*14.4+.15);
      if(paint.r>paint.b*1.6 && paint.g<.52){
        col*=.78+.23*grain1+.065*sin(local.x*413.+grain1*4.);
        col*=.72+.28*smoothstep(.02,.07,seam);
      }
      col+=vec3(.23,.33,.49)*varnish;
      col+=vec3(.81,.39,.17)*lantern*(.71-.57*dawn);
      if(paint.r>.82)col+=paint*.34;
    }
    col=mix(1.-exp(-col*1.14),col,smoothstep(.67,5.,projected.w));
    gl_FragColor=vec4(scan(col,local*2.,clock-flare.z,dawn),1.);
  }
`;

// Direct light from the reading lamp and rafters, softer bounced light in the
// roof and a cool sky outside. Positions are in the studio's local coordinates.
export const timber = `
  uniform float reading;
  uniform float clock, dawn;
  uniform sampler2D grain;
  varying vec3 paint, local,point;
  float lamp(vec3 n, vec3 bulb, float reach){
    vec3 ray=bulb-local;
    float d=length(ray);
    float diffuse=max(.0,dot(n,ray/max(.001,d)));
    return (.23+.77*diffuse)/(1.+reach*d*d);
  }
  void main(){
    vec3 p=local;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    vec3 q=p+sin(p.zxy*1.8)*.008;
    vec2 uv=abs(n.y)>.65?q.xz:abs(n.x)>.7?q.zy:q.xy;
    Surface oak=finish(5.,uv.yx*vec2(.94,.54),p,n);
    n=oak.normal;
    float stripe=texture2D(grain,uv*vec2(.048,.48)).r;
    float knots=texture2D(grain,q.xy*.085+q.z*.04).g;
    vec3 wood=paint*(.64+.48*stripe+.31*knots);
    wood*=clamp(.37+2.67*oak.dye.r,.48,1.38);
    float room=1.-smoothstep(1.7,2.5,p.z);
    float floorLight=lamp(n,vec3(-1.68,1.72,.86),2.1);
    float loft=lamp(n,vec3(1.26,2.42,.7),.56)+lamp(n,vec3(-1.73,2.6,-.45),.75);
    float deck=lamp(n,vec3(-1.42,.95,2.54),1.43)+lamp(n,vec3(3.06,.92,2.61),1.67)
              +lamp(n,vec3(-5.6,.86,6.25),1.43)+lamp(n,vec3(-5.9,.97,2.49),1.34);
    float sun=max(0.,dot(n,normalize(vec3(-.52,.72,-.64))));
    float inner=(loft*1.38+3.7*floorLight)*room*(.12+.88*reading);
    float bounce=exp(-abs(p.y-.7)*.73-abs(p.z-.18)*.89);
    float flicker=1.+.035*sin(3.*clock)+.014*sin(7.7*clock);
    vec3 lit=wood*vec3(1.,.72,.42)*((inner+deck*2.1)*flicker+.34*bounce);
    lit+=mix(vec3(.005,.013,.034),vec3(.05,.09,.135),dawn);
    lit+=wood*vec3(.28,.43,.74)*(.23+1.42*sun+dawn*1.56);
    lit+=vec3(.98,.46,.14)*pow(floorLight,1.54)*.36*reading;
    if(paint.b>paint.r && p.y>3.)lit*=mix(.59,.98,dawn);
    lit+=varnish(n,normalize(cameraPosition-point),oak.roughness,dawn)*.19;
    lit+=dawn*(vec3(.095,.135,.18)+wood*.45);
    if(paint.r>.96 && paint.g>.71)lit+=paint*.92*reading;
    if(p.y<.62&&p.z>1.71){
      float gleam=pow(max(0.,n.y),4.);
      float spec=sin(p.x*1.44+p.z*.179)*.5+.5;
      lit+=vec3(.24,.14,.067)*gleam*pow(spec,5.)*(1.-.7*dawn)*(.4+.6*stripe);
    }
    gl_FragColor=vec4(scan(1.-exp(-mix(.72,1.3,smoothstep(.7,6.,projected.w))*lit),local,clock-flare.z,dawn),1.);
  }
`;

// Local coordinates keep the metal seams, weathering and lamp pools attached
// to the buildings as they cross the frame and their reflections.
export const shoreline = `
  uniform float clock,dawn;
  uniform vec4 air;
  uniform sampler2D grain;
  varying vec3 paint, point, local;
  void main() {
    vec3 n=normalize(cross(dFdx(point),dFdy(point)));
    vec3 v=normalize(cameraPosition-point);
    // Use all three local axes for stone, horizontal timber and sheet metal.
    // A vertical lookup alone leaves long diagonal smears on horizontal decks.
    vec3 weights=pow(abs(n),vec3(4.));
    weights/=dot(weights,vec3(1.));
    vec2 uv=local.zy*weights.x+local.xz*weights.y+local.xy*weights.z;
    vec3 chip=texture2D(grain,uv*.194).rgb;
    vec3 grainy=texture2D(grain,uv*.061+.009*chip.gb).rgb;
    vec3 broad=texture2D(grain,uv*.0134+.001*chip.bg).rgb;
    float y=local.y;
    float wet=clamp(air.y+.79*exp(-max(0.,y)*4.),0.,1.);
    float rock=step(paint.r,.46)*step(paint.r,paint.b)*(1.-smoothstep(.52,.77,y));
    float steel=step(paint.r*1.33,paint.b)*(1.-rock);
    float brass=step(paint.b*1.7,paint.r)*step(.65,paint.r)*step(paint.r,.83);
    float metal=max(steel,brass);
    vec3 localNormal=abs(normalize(cross(dFdx(local),dFdy(local))));
    vec2 plane=localNormal.y>.66?local.xz:localNormal.z>.57?local.xy:local.zy;
    Surface enamel=finish(2.,plane*vec2(1.52,1.16)+vec2(.052,.072),point,n);
    float wear=clamp((enamel.dye.r-enamel.dye.g)*2.9,0.,1.);
    float corrosion=1.-smoothstep(.16,.39,enamel.dye.r);
    n=normalize(mix(n,enamel.normal,(.42+.47*metal)*(1.-rock)));
    float dirt=.22*broad.g+.25*grainy.g+.17*chip.r;
    vec3 albedo=paint*(.76+.77*dirt);
    albedo*=mix(vec3(1.),vec3(.39+1.12*enamel.dye.r+.12*wear),.77*(1.-rock));
    albedo=mix(albedo,vec3(.237,.109,.066)*(.6+chip.b),.38*corrosion*metal);
    // Fine grit and dark seams below the tideline. A shorter highlight lobe
    // on limestone, a sharper sky reflection on polished or wet surfaces.
    float strata=sin(uv.y*74.+3.*grainy.b+17.*broad.b+4.*uv.x);
    float vein=smoothstep(.66,.91,grainy.r*.4+.4*broad.b+.23*chip.g);
    vec3 bump=grainy.xyz-.5+.58*(chip-.5);
    n=normalize(n+bump*(.088+.63*rock-.063*metal));
    albedo*=1.-rock*(.29*vein+.087*strata+.11);
    vec3 key=normalize(vec3(-.75,.64,.17));
    vec3 halfVec=normalize(key+v);
    float nl=max(.0,dot(n,key));
    float nv=clamp(dot(n,v),.01,1.);
    float nh=clamp(dot(n,halfVec),.0,1.);
    float hv=clamp(dot(halfVec,v),.0,1.);
    float rough=clamp(.42+.37*enamel.roughness-.24*metal+.19*(grainy.r-.45)-.22*wet,.23,.85);
    float a2=rough*rough*rough*rough;
    float d=nh*nh*(a2-1.)+1.;
    float ggx=a2/(3.14159*d*d);
    float k=.125*(rough+1.)*(rough+1.);
    float visibility=.25/((nv*(1.-k)+k)*(nl*(1.-k)+k));
    vec3 reflectance=mix(vec3(.044),albedo,.74*metal);
    vec3 fresnel=reflectance+(1.-reflectance)*pow(1.-hv,5.);
    vec3 sky=mix(vec3(.42,.61,.94),vec3(1.,.95,.82),dawn);
    vec3 down=mix(vec3(.09,.135,.21),vec3(.27,.35,.42),dawn);
    vec3 ambient=mix(down,sky,.28+.24*n.y+.062*dawn);
    vec3 result=albedo*(ambient+sky*nl*(.82+.22*dawn));
    result+=sky*min(vec3(.76),fresnel*ggx*visibility)*nl;
    float rim=pow(1.-nv,3.);
    float edgeLight=smoothstep(.32,.65,reflect(-v,n).y);
    result+=sky*(.14*rim+.096*edgeLight)*(.66+metal+wet);
    float pool=exp(-abs(y-.78)*3.)*(.36+.64*pow(abs(cos(atan(local.z,local.x)*4.)),7.));
    float deck=exp(-abs(y-1.72)*5.)*.43;
    float lantern=exp(-abs(y-7.05)*2.)*exp(-.49*length(local.xz));
    float sunset=4.*dawn*(1.-dawn);
    vec3 amber=vec3(1.,.56,.24);
    result+=amber*albedo*(.51*pool+deck+lantern*3.)*(1.-.65*dawn);
    result+=amber*albedo*sunset*nl*.64;
    result=mix(1.-exp(-result*1.19),result,smoothstep(.3,3.,projected.w));
    result+=air.z*max(0.,n.y)*vec3(.47,.57,.71);
    if(paint.r>.86 && paint.g>.54 && paint.b<.57) {
      // The diffuse glow in a pane rolls off towards the sill.
      float warmth=.84+.16*grainy.g+.035*sin(clock*2.7+local.x);
      result=mix(paint*vec3(1.3,.95,.72)*warmth,result,.16+.58*dawn);
    } else if(brass>.5)result+=albedo*vec3(.47,.28,.1)*(.31+nl);
    // Prismatic lens. Thin metal spacers divide the glass, with a hot
    // filament behind the centre and narrow cool reflections at grazing angles.
    if(y>6.77 && y<7.62 && length(local.xz)<.62){
      float accent=fract((y-6.77)/.097);
      float ribs=pow(.5+.5*cos(6.2832*accent),5.);
      float bars=pow(.5+.5*cos(18.*atan(local.x,local.z)),22.);
      float image=pow(max(.0,1.-abs(y-7.17)*2.),1.6);
      vec3 fresnelLight=vec3(1.,.61,.21)*(.63+.51*image+.38*accent)+vec3(.3,.36,.54)*ribs;
      result=mix(fresnelLight,result*.23,.75*bars+.29*ribs);
    }
    result+=varnish(n,v,rough,dawn)*metal*.66;
    float sunken=(1.-smoothstep(.035,.34,y))*smoothstep(1.,2.,projected.w);
    result*=1.-.55*sunken;
    result+=vec3(.031,.086,.143)*sunken*(.57+.43*sin(point.x*9.+clock*1.85));
    vec3 haze=mix(vec3(.25,.29,.46),vec3(.79,.81,.86),dawn);
    result=mix(result,haze,smoothstep(21.,78.,projected.w)*(.47+.51*air.x));
    gl_FragColor=vec4(scan(result,local,clock-flare.z,dawn),1.);
  }
`;
export const upholstery = `
  uniform float clock,dawn;
  varying vec3 paint, local,point;
  void main(){
    vec3 n=normalize(cross(dFdx(point),dFdy(point)));
    vec3 axis=abs(normalize(cross(dFdx(local),dFdy(local))));
    vec2 uv=axis.y>.68?local.xz:axis.x>.68?local.zy:local.xy;
    float leather=1.-step(.07,abs(paint.r-.49)+abs(paint.g-.27));
    Surface metal=finish(mix(2.,3.,leather),uv*vec2(1.7,1.04),point,n);
    float interior=1.-smoothstep(.29,.318,abs(local.x));
    float height=local.y;
    float dust=clamp(.21+1.86*metal.dye.r,.21,1.52);
    vec3 pigment=paint*(.51+.49*dust);
    float rust=1.-smoothstep(.081,.34,metal.dye.r);
    pigment=mix(pigment,vec3(.133,.075,.041),rust*(1.-leather)*.74);
    vec3 view=normalize(cameraPosition-point);
    n=normalize(mix(n,metal.normal,.61+.26*leather));
    vec3 shine=varnish(n,view,metal.roughness*.8,dawn);
    vec3 key=normalize(vec3(.84,.54,.34));
    float light=max(0.,dot(n,key));
    float panel=fract((local.z+.099)/.61);
    float pool=1.-smoothstep(.15,.5,abs(panel-.5));
    vec3 outside=vec3(.26,.4,.69)*(.52+.6*max(0.,n.y))+vec3(.68,.54,.42)*light;
    float spill=exp(-abs(height-.42)*5.);
    float shade=1.-.52*exp(-abs(height-.016)*17.)*smoothstep(.057,.21,abs(local.x));
    float pools=pow(.5+.5*sin(local.z*3.15+clock*4.),4.);
    vec3 lamp=vec3(1.,.83,.63);
    vec3 bounced=vec3(.29,.39,.48)+lamp*(.21+(.19+.31*spill)*pool+.22*pools);
    vec3 base=pigment*mix(outside,bounced,interior)*shade+shine*(.65+.23*leather);
    base+=vec3(1.,.82,.54)*pools*.08*interior;
    base*=mix(1.,.48+.6*shade,interior);
    base=1.-exp(-base*1.08);
    if(paint.r>.95)base=paint*1.2;
    base+=pigment*dawn*.39;
    gl_FragColor=vec4(base,1.);
  }
`;
export const glazing = `
  varying vec3 point,local;
  uniform sampler2D grain;
  void main(){
    vec3 n=normalize(cameraPosition-point);
    float blur=texture2D(grain,local.xy*vec2(1.16,.8)).g;
    float streak=pow(.5+.5*cos(n.x*31.+n.y*23.),13.);
    gl_FragColor=vec4(.32,.53,.65,.05+.03*blur+.14*streak+.22*pow(1.-abs(n.z),4.));
  }`;
