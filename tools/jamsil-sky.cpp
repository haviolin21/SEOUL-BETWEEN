// Rebuild the two Jamsil materials from the project root (C++17, libwebp).
// g++ -O3 -ffast-math -fopenmp tools/jamsil-sky.cpp -lwebp -o /tmp/sky && /tmp/sky
// There is no runtime dependency on the generator. Coordinates are in radians.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <string>
#include <vector>
using namespace std;
using byte_t = unsigned char;
extern "C" size_t WebPEncodeRGBA(const byte_t*,int,int,int,float,byte_t**);
extern "C" void WebPFree(void*);
constexpr float pi=3.14159265f;
float sat(float a){return clamp(a,0.f,1.f);}
float smooth(float a){return a*a*(3-2*a);}
float ramp(float a,float b,float x){return smooth(sat((x-a)/(b-a)));}
float sq(float x){return x*x;}
float lerp(float a,float b,float t){return a+(b-a)*t;}
struct RGB{
  float r,g,b;
  RGB operator+(RGB a)const{return {r+a.r,g+a.g,b+a.b};}
  RGB operator*(float k)const{return {r*k,g*k,b*k};}
};
RGB blend(RGB a,RGB b,float t){return a*(1-t)+b*t;}
struct Texture{
  int w,h;
  vector<byte_t> buf;
  Texture(int w,int h):w(w),h(h),buf(w*h*4){}
  void set(int x,int y,RGB c,float coverage=1){
    byte_t* p=&buf[(y*w+x)*4];
    auto quant=[](float a){return byte_t(clamp(a+.5f,0.f,255.f));};
    p[0]=quant(c.r);p[1]=quant(c.g);p[2]=quant(c.b);p[3]=quant(coverage*255);
  }
  void save(const char* file,float quality){
    byte_t* data=nullptr;
    size_t len=WebPEncodeRGBA(buf.data(),w,h,w*4,quality,&data);
    auto fp=fopen(file,"wb");
    if(!fp||!len||fwrite(data,1,len,fp)!=len)exit(1);
    fclose(fp);WebPFree(data);
  }
};
float values[1<<18];
float sample(int x,int y,int z=0){
  return values[(x*73u+y*3121u+z*13007u)&262143];
}
float noise(float x,float y,float z=0){
  int i=floorf(x),j=floorf(y),k=floorf(z);
  float a=smooth(x-i),b=smooth(y-j),c=smooth(z-k);
  auto layer=[&](int l){
    return lerp(lerp(sample(i,j,l),sample(i+1,j,l),a),
                lerp(sample(i,j+1,l),sample(i+1,j+1,l),a),b);
  };
  if(z==0)return layer(0);
  return lerp(layer(k),layer(k+1),c);
}
// Twist nested cells counter to their neighbours. Oblate storms advect
// the same streams of cloud around the eye instead of painting a spot.
void swirl(float& x,float& y,float scale,float stretch,float twist){
  float u=x*scale,v=y*scale*stretch;
  int i=floorf(u),j=floorf(v);
  float a=u-i-.5f,b=v-j-.5f,d=sq(a)+sq(b);
  if(d>=.25f)return;
  float angle=twist*sq(1-4*d)*sample(i,j,7);
  x+=(a*(cosf(angle)-1)-b*sinf(angle))/scale;
  y+=(b*(cosf(angle)-1)+a*sinf(angle))/(scale*stretch);
}
struct Vortex{float x,y,w,h,turn;};
const Vortex eddies[]={
  {-.46,.39,.202,.107,6.3},{-.99,.31,.092,.048,-3.3},{.11,.07,.123,.074,-4.8},
  {-.28,-.13,.066,.037,4.2},{-.74,-.47,.17,.092,4.3},{.29,.61,.157,.073,4.6},
  {-1.43,.64,.14,.049,-4.1},{1.15,-.21,.17,.113,4.7},{-.82,.04,.077,.044,4.1}
};
RGB belts(float lon,float lat){
  float x=lon,y=lat;
  float a0=noise(4*x,9*y),a1=noise(11*x,24*y),a2=noise(38*x,48*y);
  y+=.015f*a0+.005f*a1+.002f*a2;
  float wall=0,eye=0;
  for(auto s:eddies){
    float a=(x-s.x)/s.w,b=(y-s.y)/s.h;
    float d2=sq(a)+sq(b);
    if(d2>3.7f)continue;
    float d=sqrtf(d2),angle=s.turn*expf(-1.45f*d2)*ramp(1.91f,1.53f,d);
    x=s.x+(a*cosf(angle)-b*sinf(angle))*s.w;
    y=s.y+(b*cosf(angle)+a*sinf(angle))*s.h;
    eye+=expf(-5*d2);
    wall+=expf(-sq((d-.8f)*5.5f))-.62f*expf(-sq((d-1.04f)*7));
  }
  float width=.75f+.25f*sinf(23*y);
  x+=.024f*noise(6*x,27*y)+.009f*a2;
  swirl(x,y,3.3f,1.9f,3.7f*width);
  x+=.033f*sinf(46*y+noise(7*x,25*y));
  swirl(x,y,7.7f,1.4f,3.2f);
  y+=.007f*noise(20*x,41*y)+.004f*noise(60*x,110*y);
  swirl(x,y,16.f,1.45f,3.2f);
  swirl(x,y,29.f,1.2f,-2.8f);
  float lace=noise(x*107,y*154),fibre=noise(x*273,y*411);
  float jet=y+.0026f*lace+.00095f*fibre;
  float fog=.5f*noise(x*3,14*jet)+.32f*noise(9*x,44*jet)+.18f*noise(x*29,78*jet);
  float threads=.38f*noise(7*x,139*jet)+.23f*noise(x*3,275*jet)+.19f*noise(x*25,412*jet)+.15f*lace+.05f*fibre;
  float base=.51f+.21f*sinf(17*jet+.29f)+.076f*sinf(56*jet-.58f)
            +.082f*sinf(78*jet+.4f)+.065f*sinf(112*jet)+.055f*noise(0,65*jet);
  float value=.09f+.86f*base+.28f*fog+.3f*threads+.19f*wall-.19f*eye;
  RGB col=blend({37,67,98},{104,149,179},ramp(-.18,.39,value));
  col=blend(col,{203,211,206},ramp(.32,.64,value));
  col=blend(col,{255,239,205},ramp(.58,.99,value));
  float bronze=.74f*expf(-sq((jet-.376f)*12))+.64f*expf(-sq((jet+.302f)*14))
             +.48f*expf(-sq((jet-.008f)*29))+.4f*expf(-sq((jet-.77f)*19));
  col=blend(col,blend({133,68,43},{255,220,165},sat(value)),sat(bronze+.45f*eye));
  col=blend(col,{43,83,128},.52f*ramp(.89,1.54,abs(lat)));
  col=col*(1+.12f*threads+.041f*lace+.027f*fibre+.077f*wall);
  // Rejoin longitudes away from the visible storms for continuous rotation.
  float join=ramp(3.026,pi,abs(lon));
  return blend(col,{105+85*base,134+75*base,165+47*base},join);
}
void makePlanet(int scale){
  Texture tex(2304/scale,1152/scale);
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<tex.h;j++)for(int i=0;i<tex.w;i++){
    float x=((i+.5f)/tex.w-.5f)*2*pi,y=(.5f-(j+.5f)/tex.h)*pi;
    tex.set(i,j,belts(x,y));
  }
  tex.save("dist/assets/belts.webp",74);
}
void makeClouds(int);
int main(int argc,char** argv){
  uint32_t seed=662815;
  for(auto& v:values){seed=1664525u*seed+1013904223u;v=(seed>>8)/8388608.f-1;}
  string what=argc>1?argv[1]:"both";
  int scale=argc>2?max(1,atoi(argv[2])):1;
  if(what!="clouds")makePlanet(scale);
  if(what!="belts")makeClouds(scale);
}


// Integrate an uneven layer of moist air. Trace from the viewer into the
// bank and sample optical depth back toward a grazing light through each tuft.
// x is a longitude offset from the bridge, y is elevation / horizontal range.
float vapour(float x,float y,float z,int octaves){
  float curl=noise(x*4.1f,y*8.5f,z*1.6f);
  float fil=noise(x*13.f-2,y*29.f,z*3.1f);
  float u=x+.032f*curl+.015f*fil,v=y+.017f*curl+.006f*fil;
  float n=.28f*curl+.143f*fil;
  float f=19,k=.13f;
  for(int i=0;i<octaves;i++){
    n+=k*noise(f*u,f*v*1.42f,z*f*.225f);
    f*=2.12f;k*=.58f;
  }
  // Lower stratus crosses the limb. Cumulus builds to either side.
  float base=.096f+.057f*abs(x)+.048f*curl;
  float height=.081f+.172f*ramp(.16f,.66f,abs(x))+.093f*sq(sinf(3.55f*x-.38f));
  height+=.205f*expf(-sq((x+.54f)*6))+.078f*expf(-sq((x-.57f)*9));
  float shape=ramp(base-.055f,base+.048f,y)*(1-ramp(base+height*.46f,base+height,y));
  float profile=shape*(.58f+.252f*ramp(.14f,.54f,abs(x)));
  float occlusion=.29f*expf(-sq((x-.075f)*3.45f)-sq((y-.345f)*3.3f));
  float veil=.38f*noise(x*6+9,y*72,z*4)+.25f*noise(x*14,y*111,z*4);
  float low=(.86f+.29f*veil)*expf(-sq((y-.116f-.016f*fil-.017f*x)*21));
  float density=n+max(profile,low)-.663f-.89f*sq(z)-occlusion;
  return sat(density*2.38f);
}
void makeClouds(int scale){
  Texture tex(3072/scale,1152/scale);
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<tex.h;j++)for(int i=0;i<tex.w;i++){
    float x=2.72f*((i+.5f)/tex.w-.5f),y=1.02f*(1-(j+.5f)/tex.h);
    float a=0;
    RGB clouds{0,0,0};
    float noisePixel=sample(i,j,1);
    float solar=expf(-sq((x+.375f)*2.2f)-sq((y-.25f)*3));
    float sunX=-.375f-x,sunY=.44f-y;
    float len=sqrtf(sq(sunX)+sq(sunY)+.146f);
    if(y<.8f)for(int k=0;k<51&&a<.992f;k++){
      float z=-.87f+(k+.48f+.41f*noisePixel)*.034f;
      float d=vapour(x,y,z,5);
      if(d<.005f)continue;
      float depth=0;
      for(float l:{.006f,.017f,.038f,.072f,.122f,.194f}){
        depth+=vapour(x+sunX/len*l,y+sunY/len*l,z+1.3f*l,3)*(.5f+26*l);
      }
      float light=expf(-2.6f*depth-.96f*d);
      float scatter=expf(-depth*.52f);
      float softness=ramp(.082f,.44f,y)*.6f+.4f;
      RGB shade=blend({37,51,77},{9,25,53},softness);
      RGB fill=RGB{66,67,71}*(scatter*.8f)+RGB{64,40,28}*(scatter*solar);
      RGB sun=RGB{250,170,90}*(light*(.43f+1.3f*solar));
      float weight=(1-a)*(1-expf(-d*.72f));
      clouds=clouds+(shade+fill+sun)*weight;
      a+=weight;
    }
    // A much thinner, sheared sheet of cirrus fills part of the high sky.
    float h=y-.062f*noise(2*x,4*y)-.028f*noise(x*5,y*9)+.13f*x-.073f*sq(x);
    float f=.46f*noise(4.3f*x,h*19)+.23f*noise(9*x,53*h)+.16f*noise(20*x,h*97)
           +.1f*noise(55*x,h*275)+.07f*noise(119*x,515*h);
    float ice=.72f*ramp(.04f,.76f,f)*ramp(.09f,.31f,y)*(1-ramp(.64f,1.f,y));
    ice*=.19f+.81f*ramp(.19f,.65f,hypotf(x,y-.32f));
    RGB high=blend({106,135,168},{247,199,158},.72f*solar);
    float b=ice*(1-a);
    RGB total=(clouds+high*b)*(1/max(.001f,a+b));
    float fade=ramp(1.36f,1.09f,abs(x))*ramp(.045f,.12f,y);
    float alpha=sat(a+b)*fade;
    // Quantise transmission, preserving full RGB range on the lit edges.
    tex.set(i,j,total,roundf(alpha*48)/48);
  }
  tex.save("dist/assets/clouds.webp",83);
}
