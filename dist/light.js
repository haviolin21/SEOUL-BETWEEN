// Shared surface response for the bridge, rolling stock and trees.
// Vertex colours, environment and maps are authored in display space.
export const vertex=`
  attribute vec3 tint;
  attribute float finish;
  varying vec3 wp, N, base;
  varying float style;
  varying vec2 st;
  uniform float clock,age,district,fold,pass,omen,sway;
  uniform vec4 tide;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    if(finish>2.5 && finish<3.5){
      float gust=.6+.4*sin(.41*clock+p.z*.18);
      float wind=sway*gust*(sin(1.31*clock+p.z*.67+sin(p.x*1.3+clock*.62))+.36*sin(clock*3.19+p.z*2.17));
      p.x+=wind*uv.y*(.048+.026*smoothstep(1.,6.,p.y));
      p.z+=wind*uv.y*.019;
    }
    if(district<.5 && (tide.z>0. || abs(tide.y)>.0001)){
      float span=sin((p.z+6.)*.174532925);
      float wave=tide.y+.09*tide.z*sin(12.6*clock+.77*p.z);
      if(p.y>6.19){
        // Conductors bow between their fixed anchors.
        p.y+=span*span*(.41*tide.z+.20*wave);
        p.x+=span*span*(.19*tide.z+.13*wave);
      }else if(abs(p.x)<3.7 && p.y>.14){
        float lever=smoothstep(.14,1.22,p.y);
        p.x+=.059*lever*wave;
        p.y+=.028*lever*wave;
      }
    }
    vec3 worldNormal=mat3(modelMatrix)*normal;
    bool future=age>1.5 && age<2.5;
    bool inMirror=pass>.5 && pass<1.5 && abs(age-1.)<.1 && omen>0.;
    if(district>2.5 && (future || inMirror || fold<.99999)){
      // Roll the entire street around a horizontal axis ahead of the viewer.
      float k=inMirror?smoothstep(.0,.86,omen):smoothstep(0.,1.,fold);
      float edge=cameraPosition.z-10.-(1.-k)*62.;
      float bend=clamp((edge-p.z)/15.,0.,3.141593);
      float beyond=max(0.,edge-p.z-47.12389);
      if(bend>0.){
        float movement=sway*sin(clock*1.9+p.z*.59)*smoothstep(.03,.91,bend);
        // Flexible wires and cantilevered signs move about their attachments.
        if(finish>6.5)p.x+=.25*movement*(1.-uv.y);
        else if(finish>5.5)p.x+=.19*movement*max(0.,7.3-p.y);
        p.z=edge-(15.-p.y)*sin(bend)+beyond;
        p.y=15.-(15.-p.y)*cos(bend);
        worldNormal.yz=mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*worldNormal.yz;
      }
    }
    wp=p.xyz;
    N=worldNormal;
    base=tint;
    style=finish;st=uv;
    gl_Position=projectionMatrix*viewMatrix*p;
  }
`
export const fragment=`
  uniform float clock, age, pass, head, level, omen, front;
  uniform vec4 tide;
  uniform sampler2D grain, atlas, depthAtlas, river, road, skyMap;
  uniform vec3 sun, mist, sunlight;
  uniform vec2 dims;
  uniform mat4 toLight;
  varying vec3 wp, N, base;
  varying float style;
  varying vec2 st;
  float shade(vec3 n){
    vec3 p=(toLight*vec4(wp+n*.009,1.)).xyz*.5+.5;
    float fade=smoothstep(.41,.499,max(abs(p.x-.5),abs(p.y-.5)));
    if(fade>=1. || p.z>1. || p.z<0.)return .94;
    float bias=.00017+.00043*(1.-abs(dot(n,sun)));
    float a=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 o=vec2(float(i),float(j))*.000465;
      a+=step(p.z-bias,texture2D(depthAtlas,p.xy+o).x);
    }
    return mix(a/9.,.94,fade);
  }
  float hash(vec2 u){return fract(52.982*fract(dot(u,vec2(.06711056,.00583715))));}
  void main(){
    vec4 sampleMat=texture2D(atlas,st);
    if(sampleMat.a<.43)discard;
    if(pass>1.5){gl_FragColor=vec4(1.);return;}
    bool wet=age>2.5;
    bool ground=style>3.5&&style<4.5;
    bool plant=style>2.5&&style<3.5;
    vec3 n=normalize(N);
    vec3 dir=cameraPosition-wp;
    float d=length(dir);
    // The two surfaces meet in world space. An elevated wire is reached
    // before the pavement beneath it, even when the viewer turns around.
    float edgeDist=d-front;
    if(front>0.){
      edgeDist+=.22*sin(3.3*wp.x+wp.z)+.14*sin(wp.z*6.1+wp.y);
      if(wet!=(edgeDist>=0.))discard;
    }
    dir/=max(.001,d);
    if(dot(n,dir)<0.)n=-n;
    vec3 an=abs(n);
    vec2 local=an.y>.7?wp.xz:an.x>.65?wp.zy:wp.xy;
    bool rolling=style>1.5&&style<2.5&&wp.x>3.7;
    if(rolling)local=st*(an.x>.8?vec2(18.49,3.22):vec2(3.16,3.79));
    vec3 grime=texture2D(grain,local*.32).rgb;
    vec3 peb=texture2D(road,wp.xz*.19).rgb;
    float speck=grime.r-.55;
    float facing=max(0.,dot(n,sun));
    float occl=shade(n);
    vec3 diffuse=base*sampleMat.rgb;
    float shiny=style>.5&&style<1.5?1.:.1;
    vec3 halfL=normalize(sun+dir);
    float gloss=pow(max(0.,dot(halfL,n)),36.);
    float edge=pow(1.-max(dot(dir,n),0.),3.);
    float ao=smoothstep(-.08,1.1,wp.y);
    float cloud=texture2D(grain,local*.073+vec2(.17,.1)).r;
    diffuse*=clamp(.96+speck*.71+(.54-cloud)*.27,.47,1.13);
    vec3 light=vec3(.53,.62,.74)+n.y*vec3(.15,.15,.16);
    if(wet)light=vec3(.58,.71,.75)+n.y*.13;
    vec3 color=diffuse*(light*(.72+.28*ao)+sunlight*occl*(.85*facing+.09));
    color+=sunlight*occl*shiny*(gloss*.74+edge*.21);
    if(shiny>.9 && wp.y<1.58 && abs(wp.x)<3.8){
      float chip=texture2D(grain,local*vec2(4.6,2.8)).g;
      float oxide=smoothstep(.47,.67,.53*chip+.45*cloud+.48*speck+(wet?.14:0.));
      color=mix(color,vec3(.39,.179,.082)*(.65+occl*.45+chip*.53),oxide*(wet?.81:.38));
      color+=vec3(.37,.30,.228)*smoothstep(.64,.82,chip)*edge*(1.-oxide);
    }
    if(wp.x<-.35 && (shiny>.9||ground)){
      float band=exp(-.51*abs(wp.z-cameraPosition.z+6.-5.*omen));
      color+=vec3(.95,.58,.24)*band*omen*(ground?.24:.84)*smoothstep(.37,3.18,-wp.x);
    }
    if(wet && !plant && !ground){
      float algae=texture2D(grain,local*vec2(.92,.23)+.33).r;
      float damp=smoothstep(.47,.74,algae-.34*(cloud-.53));
      color=mix(color,vec3(.17,.26,.135)*(.42+occl*.59),damp*.59);
      if(style<.5 && wp.y>1.)color+=.09*(texture2D(grain,local*vec2(2.8,.32)).rgb-.5);
    }
    if(plant){
      float translucency=.2+.42*abs(dot(n,sun));
      color=diffuse*(vec3(.53,.63,.68)+occl*sunlight*(.49+translucency));
      color*=.57+.43*smoothstep(0.,.71,wp.y);
    }
    if(style>1.5&&style<2.5)color=mix(color,diffuse*1.16,.78);
    if(style>4.5)color=diffuse*1.23;
    if(ground){
      vec2 uv=gl_FragCoord.xy/dims;
      uv.y=2.*level-uv.y;
      float puddle=texture2D(road,wp.xz*.066+vec2(.18,.29)).r;
      float ripple=texture2D(grain,wp.xz*vec2(.28,1.31)+vec2(.042,.031)*clock).g-.52;
      float rough=peb.g-.33;
      puddle+=.13*speck+.24*(texture2D(grain,wp.xz*vec2(.082,.216)).g-.5);
      float water=wet?1.-smoothstep(.19,.52,puddle-.11+.25*cloud):smoothstep(.39,.61,puddle+.17*cloud);
      ripple+=.087*sin(wp.z*8.2+wp.x*4.1+clock*1.62)*water;
      uv+=vec2(.018*ripple,.061*ripple)+(wet?.014:.094)*rough*vec2(.18,1.);
      vec3 reflection=texture2D(river,clamp(uv,.002,.998)).rgb;
      float side=min(wp.x+3.55,2.55-wp.x);
      float contact=.47+.53*smoothstep(0.,1.2,side);
      float sheen=pow(max(0.,dot(halfL,normalize(n+vec3(rough*.21,0.,ripple*.29)))),85.);
      color=diffuse*(vec3(.53,.63,.79)+sunlight*(.84+rough*.34)*occl);
      if(wet){
        color=mix(color,vec3(.105,.3,.29)+peb*.16,.67);
        color=mix(color,reflection*vec3(.83,1.,.95),clamp(.26+edge*.39+water*.41,.28,.9));
        color+=sunlight*occl*sheen*.79;
      }else{
        color=mix(color,reflection,(.027+water*.29)*(.6+edge*.55));
        color+=sunlight*occl*sheen*(.26+water*.32);
      }
      color+=vec3(.84,.48,.22)*omen*.22*exp(-abs(wp.x+2.83)*1.5)*(.48+water*.48);
      color*=contact;
      if(!wet){
        float z=mod(-wp.z-10.7+9.,18.)-9.;
        float lamp=exp(-.22*pow(length(vec2(wp.x-1.38,z*.74)),2.));
        color+=vec3(.16,.105,.056)*lamp;
      }
    }
    if(!wet && wp.x<3.7){
      float rz=wp.z+head;
      float lamp=exp(-abs(rz-3.)*.215-abs(2.88-wp.x)*.6);
      color+=lamp*vec3(.28,.19,.092)*smoothstep(-.2,1.2,n.x+.53);
      // Narrow reflections from the passing windows travel down the steel and asphalt.
      float trail=-rz;
      float row=smoothstep(0.,1.,trail)*(1.-smoothstep(73.6,74.8,trail));
      float panes=.40+.60*smoothstep(-.65,.63,cos(1.344*trail-.83));
      float fall=exp(-abs(wp.x-2.6)*.84-abs(wp.y-1.1)*.63);
      color+=vec3(1.,.62,.26)*fall*row*panes*(.11+.19*shiny);
      color+=vec3(.26,.036,.018)*fall*exp(-abs(74.8-trail)*.68);
    }
    if(rolling){
      // A shallow convex windscreen and slightly bowed steel doors. The dirt
      // travels with the train. Reflected masts and lamps stay on the bridge.
      bool side=an.x>.8;
      float x=fract(st.x*4.);
      float windowX=side?x:st.x;
      float y=st.y;
      float narrow=1.-smoothstep(.048,.06,abs(abs(x-.227)-.096));
      float wide=smoothstep(.487,.508,x)*(1.-smoothstep(.948,.97,x));
      float pane=side?max(wide,narrow)*(1.-smoothstep(.198,.222,abs(y-.681))):
        (1.-smoothstep(.148,.175,abs(y-.623)))*(1.-smoothstep(.386,.421,abs(windowX-.5)));
      float brush=texture2D(grain,local*vec2(.7,5.4)).r-.52;
      float streak=texture2D(grain,local*vec2(2.4,.18)).g-.51;
      float curve=side?.006*sin(6.28318*x):.13*(windowX-.5);
      vec3 normal=normalize(n+vec3(side?0.:curve,.014*streak+.018*(y-.6),side?curve:0.));
      vec3 ray=reflect(-dir,normal);
      float offset=(.006*streak+.009*brush)*(1.-.84*pane);
      vec2 uv=vec2(.5+atan(ray.x,-ray.z)/6.2831853+offset,
        clamp(abs(ray.y)*1.05145/max(.12,length(ray.xz))+offset,.002,.999));
      vec3 env=texture2D(skyMap,uv).rgb;
      float contact=max(.0,dot(n,dir));
      float grazing=pow(1.-min(contact,1.),5.);
      float fresnel=mix(.158+.19*grazing,.096+.61*grazing,pane);
      float steel=(1.-pane)*smoothstep(.16,.51,sampleMat.r);
      float edgeLight=smoothstep(.36,1.,ray.y+.48);
      float bevel=side?0.:smoothstep(.425,.488,abs(st.x-.5));
      if(side){
        float span=(wp.x-2.39)/max(.05,-ray.x);
        float z=-wp.z-span*ray.z;
        float mast=abs(mod(z-10.7+9.,18.)-9.);
        float post=(1.-smoothstep(.045,.14,mast))*step(span,30.);
        env*=1.-.8*post;
        float lamp=exp(-.32*mast*mast-abs(wp.y+span*ray.y-5.17)*1.15);
        env+=vec3(1.,.68,.34)*lamp*(wet?.02:.54);
      }
      if(wet){
        // Most of the abandoned metal has lost its gloss.
        color=mix(color,env,(.05+.17*grazing)*pane*(.9+streak));
        color+=vec3(.17,.20,.15)*steel*max(0.,brush)*occl;
      }else{
        vec3 face=sampleMat.rgb*(.954+.16*streak+.09*brush);
        vec3 metal=face*mix(vec3(.64,.7,.81),vec3(1.09,.975,.89),edgeLight);
        metal*=.79+.21*occl;
        vec3 glass=face*(side?1.01:.91);
        color=mix(metal,glass,pane);
        color=mix(color,env,fresnel*(.25+.75*max(pane,steel)));
        float shine=pow(clamp(dot(ray,sun),0.,1.),mix(14.,118.,pane));
        color+=sunlight*occl*(shine*(.19+.23*steel)+steel*(.052+.06*edgeLight)+bevel*.083);
        // Retain luminance in the destination display and headlamps.
        if(!side)color=mix(color,sampleMat.rgb*1.09,smoothstep(.66,.98,sampleMat.r));
      }
    }
    float toward=pow(max(0.,dot(-dir,sun)),7.);
    vec3 air=mix(mist,vec3(1.,.867,.67),toward*.82);
    if(style>5.5){gl_FragColor=vec4(mix(diffuse,air,.21),1.);return;}
    bool sunrise=abs(age-1.)<.1;
    if(sunrise)air=mix(vec3(.32,.35,.43),vec3(.94,.65,.44),toward*.91);
    float fog=1.-exp(-max(0.,d-3.)*(wet?.031:sunrise?.015:.022));
    color=mix(color,air,fog*.96);
    color+=vec3(1.,.68,.35)*toward*.075;
    if(tide.x>0. || front>0.){
      float shoal=sin(wp.z*.59+clock*2.2+wp.y*.91);
      vec3 copper=vec3(1.,.63,.29);
      float rim=pow(1.-clamp(abs(dot(n,dir)),0.,1.),2.);
      vec3 cool=color*vec3(.19,.32,.54)+vec3(.017,.034,.057);
      cool+=vec3(.048,.128,.19)*rim*(.7+.3*shoal);
      if(style>4.5)cool*=.06;
      color=mix(color,cool,tide.x);
      color+=copper*(.05+.18*shiny)*tide.z*(.7+.3*shoal)*occl*max(0.,-n.x+.4);
      color+=vec3(.26,.56,.82)*tide.w*(.28+.65*rim);
      if(front>0.){
        float width=.28+.024*front;
        color+=vec3(.58,.84,1.)*.78*exp(-abs(edgeDist)/width);
        color+=copper*.32*exp(-abs(edgeDist)/(4.*width));
      }
    }
    gl_FragColor=vec4(color+(hash(gl_FragCoord.xy)-.5)*.013,1.);
  }
`


// Ambient night exposure, pools cast by local lights and irregular reflections.
export const nocturne=`
  uniform float clock, age, pass, level, district, fire, omen, blackout, sway, candle, coverage;
  uniform vec3 carLight;
  float caustics(vec2 u){
    vec2 drift=vec2(clock*.34,clock*.22);
    u+=.26*sin(u.yx*2.2+drift)+.14*cos(u.yx*4.1-drift);
    vec3 p=vec3(u,clock*.33);
    const mat3 foldLight=mat3(-2.,-1.,2., 3.,-2.,1., 1.,2.,2.);
    vec3 a=fract(p*foldLight*.53)-.5;
    vec3 b=fract((p*foldLight)*foldLight*.21)-.5;
    vec3 c=fract((p*foldLight)*foldLight*foldLight*.076)-.5;
    float f=min(dot(a,a),min(dot(b,b),dot(c,c)));
    return smoothstep(.08,.32,f);
  }
  uniform sampler2D grain, atlas, river, road;
  uniform vec2 dims;
  varying vec3 wp, N, base;
  varying float style;
  varying vec2 st;
  float hash(vec2 u){return fract(52.982*fract(dot(u,vec2(.06711056,.00583715))));}
  void main(){
    if(coverage<1.&&hash(gl_FragCoord.xy)>=coverage)discard;
    vec4 s=texture2D(atlas,st);
    if(s.a<.44)discard;
    vec3 n=normalize(N),delta=cameraPosition-wp;
    float d=length(delta);
    vec3 dir=delta/d;
    if(dot(dir,n)<0.)n=-n;
    bool old=age>2.5,terminal=district<1.5,park=district>1.5&&district<2.5;
    bool ground=style>3.5&&style<4.5;
    vec3 nn=abs(n);
    vec2 plane=nn.y>.65?wp.xz:nn.z>.63?wp.xy:wp.zy;
    vec3 gr=texture2D(grain,plane*.25).rgb;
    float stain=texture2D(grain,plane*.093).r;
    float noise=(gr.r-.5)*.9+(stain-.55)*.56;
    float x=wp.x,y=wp.y,z=-wp.z;
    float a=terminal?7.:park?11.:6.6;
    float u=mod(z-(terminal?4.9:park?6.:4.3)+a*.5,a)-a*.5;
    float side=terminal?min(abs(x+3.2),abs(x-.9)):abs(abs(x)-3.3);
    vec3 bulb=terminal?vec3(.95,.91,.76):park?vec3(1.,.55,.25):
      mix(vec3(.26,.67,1.),vec3(1.,.28,.12),.5+.5*cos(1.12*floor((z-1.)/a)+sign(x)*1.7));
    if(age>1.5&&!old)bulb=mix(bulb,vec3(.16,.81,1.),.57);
    vec3 light=vec3(.28,.38,.55)+n.y*.06;
    float reach=1./(1.+.15*side*side+.13*u*u);
    if(old)light+=vec3(.074,.138,.185)*(.45+.55*sin(z*.67+x*.21));
    float block=.5+.5*sin(z*.107+cos(.071*z)*1.38+district*4.);
    float ballast=1.-sway*.135*pow(.5+.5*cos(clock*3.3+floor(z/a)*17.),16.)*smoothstep(.35,.92,block);
    bulb*=ballast*(.76+.4*block);
    if(!old)light+=bulb*reach*(.64+.26*n.y)+vec3(.13,.094,.073)*smoothstep(1.,4.,abs(x));
    vec3 col=base*s.rgb*light*(.93+noise);
    col*=.54+.46*smoothstep(0.,.73,y);
    float rim=pow(1.-max(0.,dot(n,dir)),3.);
    if(style>.5&&style<1.5)col+=bulb*(.19+noise)*rim*reach*(old?.18:1.);
    if(style>1.5&&style<2.5)col=base*s.rgb*(old?.58:1.08)*(.97+noise*.48);
    // Negative finishes are unlit photographs. Keep dirt in object space
    // and project the reflected light in world space, even on a rolling bus.
    if(style<-.5){
      vec3 ray=reflect(-dir,n);
      float edge=clamp(1.-dot(dir,n),0.,1.);
      float fresnel=.052+.73*edge*edge*edge*edge*edge;
      bool vehicle=style< -2.5;
      bool flank=style> -3.5;
      vec2 size=vehicle?(flank?vec2(10.9,3.28):vec2(3.09,3.65)):vec2(6.6,3.78);
      vec2 local=st*size;
      float soil=texture2D(grain,local*vec2(1.07,.21)).g-.52;
      float dust=texture2D(road,local*vec2(.64,1.33)).r-.34;
      float dirt=clamp(.96+.31*soil+.18*dust,.71,1.1);
      vec3 paint=s.rgb*base;
      if(vehicle){
        bool rear=style< -4.5;
        float glass=flank?smoothstep(.537,.568,st.y):
          smoothstep(.36,.41,st.y)*(1.-smoothstep(rear?.87:.78,rear?.91:.814,st.y));
        // Keep the rubber seals, mullions and the destination board dark.
        if(flank)glass*=smoothstep(.01,.05,abs(fract((st.x-.108)*4.52+.5)-.5));
        else glass*=1.-smoothstep(.424,.479,abs(st.x-.5));
        float wrap=flank?0.:pow(abs(2.*st.x-1.),4.);
        ray.x+=.24*(st.x-.5)*wrap+.014*soil;
        ray.y+=.055*(st.y-.65)+.03*dust;
        vec3 env=mix(vec3(.015,.026,.043),vec3(.2,.34,.48),smoothstep(-.24,.52,ray.y));
        if(old){
          // Passing ripples are visible in glass, not printed on the coach.
          float band=sin(ray.x*8.+ray.y*17.+clock*.77+wp.z*.29);
          env+=vec3(.09,.28,.31)*smoothstep(.34,.99,band);
        }else{
          // Mirror the two rows of 3.73 m tubes and the actual 7 m bay spacing.
          float dist=(4.894-y)/max(.04,ray.y);
          vec2 hit=vec2(x,z)+vec2(ray.x,-ray.z)*dist;
          float strip=min(abs(hit.x+3.2),abs(hit.x-.9));
          float span=abs(mod(hit.y-4.9+3.5,7.)-3.5);
          float tube=exp(-strip*mix(2.2,7.5,glass))*(1.-smoothstep(1.75,2.18,span));
          float posts=abs(mod(z-ray.z*(x-2.44)/max(.03,-ray.x)+1.5,7.)-3.5);
          env+=vec3(1.,.9,.72)*tube*smoothstep(.08,.33,ray.y)*2.4;
          env*=1.-.72*(1.-smoothstep(.14,.29,posts))*step(ray.x,-.1);
        }
        float bottom=smoothstep(.012,.22,st.y);
        col=paint*dirt*(old?.78:.83+.16*reach)*(.76+.24*bottom);
        col=mix(col,env,clamp((.068+fresnel+.08*wrap)*(.35+.65*glass),0.,.6));
        col+=paint*bulb*reach*(old?.02:.18)*(1.-glass);
        col+=vec3(.12,.19,.22)*wrap*(.4+rim);
      }else{
        bool rooms=style< -1.5;
        float floors=round((-style-2.)*10.);
        float height=rooms?fract(st.y*floors):st.y;
        float pane=smoothstep(.16,.24,height)*(1.-smoothstep(.81,.87,height));
        pane*=1.-smoothstep(.385,.425,abs(st.x-.5));
        if(!rooms)pane=(style< -1.1?0.:1.)*smoothstep(.053,.1,st.y)*(1.-smoothstep(.69,.755,st.y));
        float lit=smoothstep(.35,.86,max(paint.r,max(paint.g,paint.b)));
        float beam=exp(-abs(u-.42+ray.z*2.46+soil*.12)*2.85);
        float darken=rooms?.83:.99;
        col=paint*dirt*(old?.52:darken)*(.9+.14*reach);
        col+=paint*lit*(old?.06:.28);
        col+=bulb*reach*(old?.018:.19)*paint*(1.-pane);
        if(!old){
          vec3 reflected=bulb*(.046+.31*beam)+vec3(.04,.077,.121);
          col+=reflected*(fresnel+.095)*pane*(1.-lit*.66);
        }
      }
    }
    if(style>2.5&&style<3.5)col*=old?1.19:.68;
    if(style>4.5&&style<5.5)col=base*s.rgb*(old?.29:1.55);
    if(style>6.5){
      float run=clamp((z+cameraPosition.z+y-4.)/25.,0.,1.);
      float charge=exp(-abs(run-omen)*11.)*omen;
      float drain=texture2D(grain,plane*vec2(2.18,.15)).r;
      col=base*s.rgb*(old?.37:1.1)*(.83+.33*drain)*ballast;
      col+=base*s.rgb*.59*charge;
    }
    if(style>4.5&&style<5.5)col*=ballast;
    if(ground){
      vec2 uv=gl_FragCoord.xy/dims;
      uv.y=2.*level-uv.y;
      float grit=texture2D(road,wp.xz*.29).g-.34;
      float warp=texture2D(grain,wp.xz*vec2(.45,2.1)+clock*vec2(.027,.041)).r-.52;
      float region=texture2D(grain,wp.xz*vec2(.079,.15)).g;
      float pool=texture2D(road,wp.xz*.095).r+.14*noise+.41*(region-.46)+.075*sin(2.3*x+.49*z);
      float damp=smoothstep(.275,.43,pool);
      float boundary=smoothstep(.32,.35,pool)*(1.-smoothstep(.35,.38,pool));
      warp+=.082*sin(11.*z+3.6*x+clock*1.62)*damp;
      uv+=vec2(.015,.094)*warp+(old?.021:.17)*grit*vec2(.25,1.);
      float preFold=district>2.5?smoothstep(.02,.64,omen):0.;
      uv.x+=preFold*.014*sin(uv.y*47.+clock*3.);
      vec3 mirror=texture2D(river,clamp(uv,.001,.999)).rgb;
      mirror*=mix(vec3(1.),vec3(.83,1.45,1.71),preFold);
      float shine=old?.64+rim*.21:(park?.21:terminal?.38:.56)*(.4+.39*rim+.64*damp);
      col=base*s.rgb*(.79+noise)*light*(.61+.72*grit);
      if(!old)col+=bulb*reach*.133;
      if(park){
        float row=floor(z*2.414);
        vec2 seams=abs(fract(vec2(x*1.2+.5*mod(row,2.),z*2.414))-.5);
        float joint=smoothstep(.475,.498,max(seams.x,seams.y));
        float worn=smoothstep(.31,.66,region+noise*.5);
        col*=1.-.38*joint*(1.-smoothstep(4.,14.,d));
        col+=vec3(.103,.073,.055)*worn*(.9-.53*joint);
      }
      col=mix(col,mirror,clamp(shine+preFold*(.18+.18*damp),.08,.93));
      col+=bulb*boundary*.083*(1.-smoothstep(5.,15.,d));
      if(!old)col*=.91+.13*damp;
      if(old)col+=vec3(.011,.047,.049);
      col*=.58+.42*smoothstep(0.,1.,abs(abs(x)-(terminal?4.7:3.95)));
    }
    if(!park&&!terminal&&omen>0.){
      float lift=exp(-1.8*abs((z+cameraPosition.z)*.25+y*.53-omen*8.));
      col+=vec3(.19,.65,.82)*lift*omen*(style>4.5?.73:.29);
    }
    if(park && omen>0.){
      float wake=smoothstep(.3,.49,omen-.4*fract(.08*z+.03*x));
      col*=1.-smoothstep(.02,.31,omen)*(1.-wake)*.73;
      col+=vec3(.32,.126,.031)*wake*reach;
    }
    if(terminal && omen>0.){
      float cutoff=.11+(6.+floor(-cameraPosition.z/7.)-floor((z-1.4)/7.))*.09;
      col*=1.-smoothstep(cutoff,cutoff+.12,omen)*(style>4.5?.98:.49);
      col*=mix(vec3(1.),vec3(.47,.93,1.24),smoothstep(.05,.96,omen));
      col+=vec3(.12,.36,.39)*caustics(plane*.32)*omen*omen;
    }
    if(park&&age<.5){
      float glow=fire*(.32+.68*max(0.,dot(n,normalize(vec3(-.28,.88,-.38)))));
      col+=vec3(1.,.52,.22)*glow*(.046+.095*s.rgb+.025*rim);
    }
    if(ground && !terminal && !park && age>1.5 && !old && y>.095){
      col=mix(col,base*s.rgb*vec3(.29,.55,.66)*(.91+noise)+bulb*reach*.22,smoothstep(.09,1.8,y));
      col+=vec3(.15,.89,1.)*(1.-smoothstep(.019,.053,abs(x)))*step(.44,fract(y*.22));
    }
    if(!terminal && !park && age>1.5 && !old){
      float scan=exp(-abs(fract((z+y-clock*6.)/21.)-.5)*36.);
      if(ground){
        float wet=exp(-abs(abs(x)-1.87+noise*.85)*1.8);
        vec3 neon=mix(vec3(1.,.25,.07),vec3(.07,.75,1.),step(0.,x));
        col+=wet*neon*(.12+.29*pow(hash(floor(vec2(x*49.,(y+z)*7.))),5.));
      }
      if(style>4.5||ground)col+=vec3(.051,.28,.31)*scan;
      col*=vec3(.79,1.09,1.27);
      col+=vec3(.015,.12,.18)*smoothstep(1.,11.,y);
    }
    if(old && terminal){
      if(ground)col+=vec3(.05,.15,.19)*caustics(plane*.27);
      float fan=x*.58+y*.23-z*.31+.11*sin(clock*.61+y*.59);
      float beam=pow(max(0.,.52+.26*cos(2.12*fan)+.22*cos(4.69*fan+clock*.41)),4.);
      col+=vec3(.037,.122,.147)*beam*smoothstep(0.,7.,d);
      col=mix(col,vec3(.027,.165,.194),.32*(1.-exp(-d*.12)));
    }
    if(old && terminal && y>2.){
      col+=vec3(.042,.137,.161)*smoothstep(2.,5.,y);
      col+=vec3(.13,.32,.29)*caustics(plane*.32+vec2(z,x)*.081);
      if(style>1.5&&style<2.5)col+=base*s.rgb*.44;
      if(style>4.5)col+=vec3(.66,.63,.46);
    }
    if(old){
      float moonbeam=pow(.5+.5*cos(.76*(x+.24*y)+.42*z),5.);
      col+=vec3(.086,.161,.208)*moonbeam*max(.08,n.y*.69+.31)*(.87+noise);
      if(ground)col+=vec3(.026,.068,.094)*(.32+moonbeam);
    }
    vec3 fog=old?vec3(.13,.24,.286):park?vec3(.245,.173,.25):vec3(.12,.167,.235);
    float haze=(old?.047:.032)*(.82+.33*block);
    col=mix(col,fog,1.-exp(-max(0.,d-6.)*haze));
    if(park&&age<.5){
      vec3 moon=vec3(.026,.041,.096)+vec3(.12,.16,.28)*min(col,vec3(.72));
      float ember=1.-smoothstep(.9,1.6,length(wp-carLight));
      col=mix(col,moon,blackout);
      col+=vec3(1.,.56,.19)*s.rgb*ember*candle*blackout;
    }
    gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.013,1.);
  }`
