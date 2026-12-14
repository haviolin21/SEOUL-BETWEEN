// Offline panoramic light fields. Run from the project root:
// g++ -std=c++17 -O3 -ffast-math -fopenmp tools/night-sky.cpp -lwebp -o /tmp/night && /tmp/night
#include "sky-math.h"

float fbm(float x,float y,int n=7){
  float v=0,a=.55f;
  for(int k=0;k<n;k++){
    v+=a*noise(x,y);
    float xx=1.71f*x-1.17f*y;
    y=1.17f*x+1.71f*y+49.8f;x=xx+13.5f;a*=.53f;
  }
  return v;
}
float scatter(float x,float y){
  float sum=0,a=.48f;
  for(int i=0;i<6;i++){
    sum+=a*noise(x,y);
    x=2.17f*x+31.2f;y*=1.3f;a*=.67f;
  }
  return sum;
}
// Looking out of the submerged concourse. More distant crests are compressed
// near the horizon. Turbulence modulates both light transmission and the fan.
RGB water(float x,float y){
  float a=x-.88f;
  float h=y-.032f*noise(x*3,y*6);
  float z=1.03f/(.27f+h)+.87f-.6f*h;
  float w=fbm(x*5,z*7),n=fbm(x*14+w*2,z*28+3*w);
  float crest=fbm(x*27+2.4f*n,z*44+w*6+n*3);
  float fan=a/(2.34f-y+.88f);
  float plume=scatter(35*fan,y*.83f)+.58f*scatter(172*fan,y*2)+.27f*scatter(550*fan,y*2);
  float sun=expf(-sq(a*1.77f)-sq((h-1.06f)*2.39f));
  float l=sat(.33f+.51f*y+.18f*w);
  RGB c=blend({3,21,40},{4,97,121},l);
  float sky=ramp(.22f,.86f,h+.14f*w);
  float froth=sat(.55f+crest*.94f+n*.63f+w*.59f);
  c=c+RGB{8,53,44}*((.25f+plume)*l*1.39f+sun*.16f);
  RGB wave=blend({0,46,72},{22,182,189},froth);
  wave=wave+RGB{127,91,67}*(powf(froth,5.f)*(.32f+sun*.41f));
  wave=wave+RGB{105,77,53}*(sun*sat(.57f+2*n+crest+1.35f*w)*1.7f);
  c=blend(c,wave,sky*.91f);
  c=c+RGB{123,140,109}*(sun*(.35f+.15f*plume)+.57f*sq(sq(sun)));
  float glint=ramp(.24f,.6f,crest+n*.28f+.1f*w);
  return blend(c+RGB{87,115,95}*(glint*sky*.85f),{2,50,69},ramp(1.17f,1.91f,y)*.76f);
}
RGB sky(float x,float y,bool city){
  float q=fbm(x*2.8f,y*7.2f);
  float n=fbm(x*6+q,y*27-3*q);
  float veil=fbm(14*x+3*n,63*y+q*11+n*3,5);
  float v=.63f*q+.32f*n+.21f*veil;
  float light=expf(-sq((x-.35f)*1.08f));
  RGB c;
  if(!city){
    c=blend({10,13,39},{81,46,85},expf(-3.2f*y));
    c=c+RGB{122,53,31}*((.57f+.43f*light)*expf(-sq(y*4.2f)));
    c=c+RGB{37,22,28}*(v+.23f);
    float dark=ramp(-.05f,.26f,v+.067f-y*.24f);
    c=blend(c,{42,24,58},dark*.70f);
    float edge=expf(-sq((v-.014f-y*.19f)*11))*ramp(.61f,.05f,y);
    c=c+RGB{112,48,23}*((.26f+.74f*light)*edge*.71f);
    c=c+RGB{87,50,14}*(expf(-sq(y*9.3f))*light);
  }else{
    float glow=expf(-sq((y-1.23f-.34f*sin(x*4))*.98f));
    c=blend({19,29,54},{46,98,130},sat(.17f+.81f*glow+.74f*v));
    c=c+RGB{134,62,40}*(expf(-sq((y-.49f)*3.1f))*(.65f+.44f*cosf(x*5)));
  }
  // Layers of backlit towers. A second city recedes from the zenith in 2050.
  for(int k=0;k<4;k++){
    float w=(city?.043f:.017f)*(1+k*.64f);
    float u=x/w+42.7f*k;
    int i=floorf(u);
    float f=u-i,b=.82f+.157f*sample(i,k,15),scale=1+.54f*sample(i,k,7);
    float size=city?(.27f+1.1f*sq(sample(i,k,32)))*(.99f-.18f*k):.152f-.03f*k;
    float height=scale*size;
    bool upside=city&&k%2==1;
    float d=upside?2.47f-y:y;
    if(f>b||d>height+.54f*w)continue;
    float core=abs(f-.45f);
    bool tip=core<.069f&&d<height+.54f*w;
    if(d>height&&core>.21f&&!tip)continue;
    if(d>height+.14f*w&&!tip)continue;
    float haze=(1-k*.28f)*.59f;
    c=blend(city?RGB{9,19,34}:RGB{21,13,34},c,haze);
    if(f<.22f)c=c+RGB{8,11,15};
    if(d>height){
      if(tip&&d>height+.49f*w)c=c+RGB{178,28,5};
      continue;
    }
    float col=f*10,row=(height-d)/w*6.84f;
    int ix=floorf(col),iy=floorf(row);
    float blink=sample(ix+93*i,iy,k+1)+.31f*sample(i,iy,k);
    RGB lamp=sample(i,iy,53)>.21f?RGB{255,155,77}:RGB{90,209,246};
    if(blink>.48f&&col-ix<.53f&&row-iy<.46f)
      c=c+lamp*((blink-.37f)*(.68f-.45f*haze));
    if(city&&((f<.022f&&scale>1.05f)||row<.34f))c=c+lamp*.45f;
  }
  return c;
}
int main(){
  uint32_t seed=292137;
  for(auto& v:values){seed=1664525u*seed+1013904223u;v=(seed>>8)/8388608.f-1;}
  for(int k=0;k<3;k++){
    Texture tex(k==0?3328:3328,k==0?988:k==1?620:1264);
    float height=k==0?1.92f:k==1?1.2f:2.48f;
    #pragma omp parallel for schedule(dynamic)
    for(int j=0;j<tex.h;j++)for(int i=0;i<tex.w;i++){
      float x=2*pi*((i+.5f)/tex.w-.5f),y=height*(1-(j+.5f)/tex.h);
      auto field=[&](float u){return k==0?water(u,y):sky(u,y,k==2);};
      RGB c=field(x);
      if(x>2.81f)c=blend(c,field(x-2*pi),ramp(2.81f,pi,x));
      tex.set(i,j,c+RGB{1,1,1}*(1.8f*sample(i,j,k)));
    }
    tex.save(k==0?"dist/assets/abyss.webp":k==1?"dist/assets/dusk.webp":"dist/assets/inversion.webp",k==0?74:83);
  }
}
