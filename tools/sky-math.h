#pragma once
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
