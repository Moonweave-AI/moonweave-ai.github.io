// Direct light from the reading lamp and rafters, softer bounced light in the
// roof and a cool sky outside. Positions are in the studio's local coordinates.
export const timber = `
  uniform float clock, dawn;
  uniform sampler2D grain;
  varying vec3 paint, local;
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
    float stripe=texture2D(grain,(q.xz+q.y*vec2(.2,.91))*vec2(.056,.68)).r;
    float knots=texture2D(grain,q.xy*.085+q.z*.04).g;
    vec3 wood=paint*(.64+.48*stripe+.31*knots);
    float room=1.-smoothstep(1.7,2.5,p.z);
    float floorLight=lamp(n,vec3(-1.68,1.72,.86),2.1);
    float loft=lamp(n,vec3(1.26,2.42,.7),.56)+lamp(n,vec3(-1.73,2.6,-.45),.75);
    float deck=lamp(n,vec3(-1.42,.95,2.54),1.43)+lamp(n,vec3(3.06,.92,2.61),1.67)
              +lamp(n,vec3(-5.6,.86,6.25),1.43)+lamp(n,vec3(-5.9,.97,2.49),1.34);
    float sun=max(0.,dot(n,normalize(vec3(-.52,.72,-.64))));
    float inner=(loft*1.38+3.7*floorLight)*room;
    float bounce=exp(-abs(p.y-.7)*.73-abs(p.z-.18)*.89);
    float flicker=1.+.035*sin(3.*clock)+.014*sin(7.7*clock);
    vec3 lit=wood*vec3(1.,.72,.42)*((inner+deck*2.1)*flicker+.34*bounce);
    lit+=mix(vec3(.005,.013,.034),vec3(.05,.09,.135),dawn);
    lit+=wood*vec3(.28,.43,.74)*(.23+1.42*sun+dawn*1.56);
    lit+=vec3(.98,.46,.14)*pow(floorLight,1.54)*.36;
    if(paint.b>paint.r && p.y>3.)lit*=mix(.59,.98,dawn);
    lit+=dawn*(vec3(.095,.135,.18)+wood*.45);
    if(paint.r>.96 && paint.g>.71)lit+=paint*.92;
    gl_FragColor=vec4(1.-exp(-1.3*lit),1.);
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
    vec3 key=normalize(vec3(-.78,.64,.38));
    vec2 uv=local.xy+local.z*vec2(.37,.23);
    float patina=texture2D(grain,uv*.27).g;
    float roughness=texture2D(grain,uv*.024).b;
    float diffuse=max(0.,dot(n,key));
    float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
    float reflection=pow(max(0.,dot(reflect(-key,n),v)),24.);
    float warm=step(paint.b*1.46,paint.r);
    vec3 base=paint*(.77+.12*patina+.21*roughness);
    vec3 sky=mix(vec3(.28,.44,.78),vec3(1.08,1.04,.92),dawn);
    vec3 light=vec3(.18,.24,.36)+sky*(.12+.92*diffuse+.35*dawn+.17*n.y);
    vec3 result=base*light;
    result+=sky*(reflection*(.21+.19*air.y)+.26*rim);
    float y=local.y;
    float pool=exp(-max(0.,y-.83)*2.)*(.33+.67*pow(abs(cos(atan(local.z,local.x)*4.)),5.));
    float deck=exp(-abs(y-1.72)*5.)*.39;
    float lantern=exp(-abs(y-7.05)*1.8)*exp(-.28*length(local.xz));
    result+=vec3(1.,.57,.31)*base*(pool+deck+lantern*2.7);
    result+=dawn*vec3(.095,.125,.16);
    result+=air.z*max(0.,n.y)*vec3(.34,.44,.59);
    if(warm>.5 && paint.r>.8) {
      float glass=step(.78,paint.g);
      result=mix(result,paint*(.84-.28*dawn),.56);
      result+=glass*vec3(.74,.42,.19)*(.79+.21*roughness+.057*sin(clock*2.7));
    }
    result+=vec3(.13,.22,.38)*max(0.,.54-y)*(.74+.24*sin(point.x*9.+clock*1.85));
    gl_FragColor=vec4(result,1.);
  }
`;
