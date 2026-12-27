/* How much daylight reaches every corner of the house: rays go out in all directions, light bounces from wall to wall. */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef struct {float lo[3],hi[3],alb[3];int face[6];int roof;} Box;
typedef struct {float p[3][3],n[3],up[3],dn[3],eu[3],ed[3];} Tri;
typedef struct {int base,nu,nv,ou,ov;} Grid;
static int NB,NT,NG,NV,NR,PASS;static Box*B;static Tri*T;static Grid*G;static float*L,*P,*N,*E,*F,*D;static float SUN[3],SC[3],SKY[3],GND[3];static char*bad;static int NLP;static float*LP,LC[3];
static float *rd(FILE*f,int n){float*a=malloc(4L*n);if(fread(a,4,n,f)!=(size_t)n)exit(2);return a;}
/* boxes in a small tree */
typedef struct{float lo[3],hi[3];int l,r,a,n;}Node;static Node nd[8192];static int nn=0,*ord;
static int cmpax;static int cmp(const void*x,const void*y){float a=B[*(int*)x].lo[cmpax]+B[*(int*)x].hi[cmpax],b=B[*(int*)y].lo[cmpax]+B[*(int*)y].hi[cmpax];return a<b?-1:a>b;}
static int build(int a,int n){int id=nn++;Node*k=&nd[id];for(int i=0;i<3;i++){k->lo[i]=1e9;k->hi[i]=-1e9;}for(int j=a;j<a+n;j++)for(int i=0;i<3;i++){k->lo[i]=fminf(k->lo[i],B[ord[j]].lo[i]);k->hi[i]=fmaxf(k->hi[i],B[ord[j]].hi[i]);}k->a=a;k->n=n;k->l=k->r=-1;if(n<=3)return id;int ax=0;for(int i=1;i<3;i++)if(k->hi[i]-k->lo[i]>k->hi[ax]-k->lo[ax])ax=i;cmpax=ax;qsort(ord+a,n,4,cmp);int l=build(a,n/2),r=build(a+n/2,n-n/2);nd[id].l=l;nd[id].r=r;nd[id].n=0;return id;}
static inline int slab(const float*lo,const float*hi,const float*o,const float*iv,float tm,float*tn,int*ax){float t0=-1e9,t1=1e9;int a=0;for(int i=0;i<3;i++){float x=(lo[i]-o[i])*iv[i],y=(hi[i]-o[i])*iv[i];if(x>y){float q=x;x=y;y=q;}if(x>t0){t0=x;a=i;}if(y<t1)t1=y;}*tn=t0;*ax=a;return t0<=t1&&t1>1e-5f&&t0<tm;}
static int hit(const float*o,const float*d,float*tt,int*fc,int any){float iv[3];for(int i=0;i<3;i++)iv[i]=1.f/(fabsf(d[i])<1e-7f?(d[i]<0?-1e-7f:1e-7f):d[i]);float best=1e8;int id=-1,st[64],s=0;st[s++]=0;while(s){Node*k=&nd[st[--s]];float t;int a;if(!slab(k->lo,k->hi,o,iv,best,&t,&a))continue;if(k->l>=0){st[s++]=k->l;st[s++]=k->r;continue;}for(int j=k->a;j<k->a+k->n;j++){Box*b=&B[ord[j]];if(slab(b->lo,b->hi,o,iv,best,&t,&a)&&t>1e-4f){best=t;id=ord[j];*fc=a*2+(d[a]<0?1:0);if(any)return id;}}}
 for(int i=0;i<NT;i++){float(*p)[3]=T[i].p,e1[3],e2[3],h[3],q[3],r[3];for(int k=0;k<3;k++){e1[k]=p[1][k]-p[0][k];e2[k]=p[2][k]-p[0][k];r[k]=o[k]-p[0][k];}
  h[0]=d[1]*e2[2]-d[2]*e2[1];h[1]=d[2]*e2[0]-d[0]*e2[2];h[2]=d[0]*e2[1]-d[1]*e2[0];float a=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(fabsf(a)<1e-8f)continue;float f=1/a,u=f*(r[0]*h[0]+r[1]*h[1]+r[2]*h[2]);if(u<0||u>1)continue;q[0]=r[1]*e1[2]-r[2]*e1[1];q[1]=r[2]*e1[0]-r[0]*e1[2];q[2]=r[0]*e1[1]-r[1]*e1[0];float v=f*(d[0]*q[0]+d[1]*q[1]+d[2]*q[2]);if(v<0||u+v>1)continue;float t=f*(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2]);if(t>1e-3f&&t<best){best=t;id=100000+i;if(any)return id;}}
 *tt=best;return id;}
static int find(const float*a,int n,float x){int l=0,h=n-1;while(h-l>1){int m=(l+h)/2;if(a[m]<=x)l=m;else h=m;}return l;}
static void look(int g,float x,float y,float*c){Grid*k=&G[g];float*U=L+k->ou,*V=L+k->ov;int i=find(U,k->nu,x),j=find(V,k->nv,y);float s=(x-U[i])/(U[i+1]-U[i]),t=(y-V[j])/(V[j+1]-V[j]);s=fminf(1,fmaxf(0,s));t=fminf(1,fmaxf(0,t));int b=k->base+j*k->nu+i;for(int q=0;q<3;q++)c[q]=(E[b*3+q]*(1-s)+E[(b+1)*3+q]*s)*(1-t)+(E[(b+k->nu)*3+q]*(1-s)+E[(b+k->nu+1)*3+q]*s)*t;}
static void sky(const float*d,float*c){float t=.5f+.5f*d[1];for(int q=0;q<3;q++)c[q]=GND[q]*(1-t)+SKY[q]*t;}
/* ceiling lights: small lamps that shine downwards */
static void lamps(const float*q,const float*n,float*c){for(int i=0;i<NLP;i++){float d[3],l=0;for(int k=0;k<3;k++){d[k]=LP[i*3+k]-q[k];l+=d[k]*d[k];}if(l>700)continue;float r=sqrtf(l);for(int k=0;k<3;k++)d[k]/=r;float a=d[0]*n[0]+d[1]*n[1]+d[2]*n[2],b=d[1];if(a<=0||b<=.05f)continue;float o[3],t;int f;for(int k=0;k<3;k++)o[k]=q[k]+n[k]*.02f;int h=hit(o,d,&t,&f,0);if(h>=0&&t<r-.15f)continue;float e=a*b/fmaxf(l,4.f);for(int k=0;k<3;k++)c[k]+=LC[k]*e;}}
static void gather(const float*o,const float*n,float*out){float t[3],b[3],u[3]={0,1,0};if(fabsf(n[1])>.9f){u[0]=1;u[1]=0;}t[0]=u[1]*n[2]-u[2]*n[1];t[1]=u[2]*n[0]-u[0]*n[2];t[2]=u[0]*n[1]-u[1]*n[0];float l=1/sqrtf(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]);for(int i=0;i<3;i++)t[i]*=l;b[0]=n[1]*t[2]-n[2]*t[1];b[1]=n[2]*t[0]-n[0]*t[2];b[2]=n[0]*t[1]-n[1]*t[0];double S[3]={0,0,0};
 for(int r=0;r<NR;r++){float*w=D+r*3,d[3],c[3]={0,0,0};for(int i=0;i<3;i++)d[i]=t[i]*w[0]+n[i]*w[1]+b[i]*w[2];float tt;int fc=0,id=hit(o,d,&tt,&fc,0);if(id<0)sky(d,c);else{float q[3];for(int i=0;i<3;i++)q[i]=o[i]+d[i]*tt;float alb[3],nr[3]={0,0,0};
   if(id>=100000){Tri*T0=&T[id-100000];int top=d[0]*T0->n[0]+d[1]*T0->n[1]+d[2]*T0->n[2]<0;for(int i=0;i<3;i++){c[i]=top?T0->eu[i]:T0->ed[i];alb[i]=top?T0->up[i]:T0->dn[i];nr[i]=top?T0->n[i]:-T0->n[i];}}
   else{Box*x=&B[id];int a=fc/2;nr[a]=(fc&1)?1:-1;for(int i=0;i<3;i++)alb[i]=x->alb[i];int g=x->face[fc];int uv[3][2]={{2,1},{0,2},{0,1}};if(g>=0)look(g,q[uv[a][0]],q[uv[a][1]],c);else for(int i=0;i<3;i++)c[i]=.35f*SKY[i];}
   float ns=nr[0]*SUN[0]+nr[1]*SUN[1]+nr[2]*SUN[2];if(ns>0){float z[3];for(int i=0;i<3;i++)z[i]=q[i]+nr[i]*.02f;float tq;int fq;if(hit(z,SUN,&tq,&fq,1)<0)for(int i=0;i<3;i++)c[i]+=SC[i]*ns;}
   if(q[1]<26.2f)lamps(q,nr,c);
   for(int i=0;i<3;i++)c[i]*=alb[i];}
  for(int i=0;i<3;i++)S[i]+=c[i];}
 for(int i=0;i<3;i++)out[i]=S[i]/NR;}
static int nextv;static pthread_mutex_t mu=PTHREAD_MUTEX_INITIALIZER;
static void*work(void*z){for(;;){pthread_mutex_lock(&mu);int a=nextv;nextv+=64;pthread_mutex_unlock(&mu);if(a>=NV)return 0;for(int i=a;i<a+64&&i<NV;i++){if(bad[i]){F[i*3]=F[i*3+1]=F[i*3+2]=0;continue;}gather(P+i*3,N+i*3,F+i*3);if(P[i*3+1]<26.2f)lamps(P+i*3,N+i*3,F+i*3);}}}
/* does the sun reach this corner, or any spot close to it on the same wall? */
static float*Q;static void*sunny(void*z){for(;;){pthread_mutex_lock(&mu);int a=nextv;nextv+=64;pthread_mutex_unlock(&mu);if(a>=NV)return 0;for(int i=a;i<a+64&&i<NV;i++){float*n=N+i*3,*p=P+i*3;Q[i]=0;if(bad[i]){Q[i]=1;continue;}if(n[0]*SUN[0]+n[1]*SUN[1]+n[2]*SUN[2]<=0)continue;float u[3]={0,1,0},t[3],b[3];if(fabsf(n[1])>.9f){u[0]=1;u[1]=0;}t[0]=u[1]*n[2]-u[2]*n[1];t[1]=u[2]*n[0]-u[0]*n[2];t[2]=u[0]*n[1]-u[1]*n[0];b[0]=n[1]*t[2]-n[2]*t[1];b[1]=n[2]*t[0]-n[0]*t[2];b[2]=n[0]*t[1]-n[1]*t[0];
 for(int k=0;k<49&&!Q[i];k++){float r=1.5f*sqrtf(k/48.f),w=k*2.39996f,d[3],o[3],tt=0;int f;for(int q=0;q<3;q++)d[q]=t[q]*cosf(w)+b[q]*sinf(w);if(k){int h=hit(p,d,&tt,&f,0);if(h>=0&&tt<r+.02f)continue;}for(int q=0;q<3;q++)o[q]=p[q]+d[q]*r;if(hit(o,SUN,&tt,&f,1)<0)Q[i]=1;}}}}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");int h[8];if(fread(h,4,8,f)!=8)return 1;NB=h[0];NT=h[1];NG=h[2];NV=h[3];int NL=h[4];NR=h[5];PASS=h[6];float*s=rd(f,12);memcpy(SUN,s,12);memcpy(SC,s+3,12);memcpy(SKY,s+6,12);memcpy(GND,s+9,12);
 B=malloc(sizeof(Box)*NB);for(int i=0;i<NB;i++){float*q=rd(f,9);memcpy(B[i].lo,q,36);if(fread(B[i].face,4,6,f)!=6)return 1;free(q);}T=calloc(NT,sizeof(Tri));for(int i=0;i<NT;i++){float*q=rd(f,18);memcpy(T[i].p,q,36);memcpy(T[i].n,q+9,12);memcpy(T[i].up,q+12,12);memcpy(T[i].dn,q+15,12);free(q);}
 NLP=h[7];LP=rd(f,NLP*3);{float*q=rd(f,3);memcpy(LC,q,12);}
 G=malloc(sizeof(Grid)*NG);if(fread(G,sizeof(Grid),NG,f)!=(size_t)NG)return 1;L=rd(f,NL);P=rd(f,NV*3);N=rd(f,NV*3);fclose(f);ord=malloc(4*NB);for(int i=0;i<NB;i++)ord[i]=i;build(0,NB);
 E=calloc(NV*3,4);F=calloc(NV*3,4);bad=calloc(NV,1);int nb=0;for(int i=0;i<NV;i++)for(int j=0;j<NB;j++){float*p=P+i*3;Box*b=&B[j];if(p[0]>b->lo[0]&&p[0]<b->hi[0]&&p[1]>b->lo[1]&&p[1]<b->hi[1]&&p[2]>b->lo[2]&&p[2]<b->hi[2]){bad[i]=1;nb++;break;}}
 D=malloc(12L*NR);for(int i=0;i<NR;i++){float r=sqrtf((i+.5f)/NR),a=i*2.39996323f;D[i*3]=r*cosf(a);D[i*3+2]=r*sinf(a);D[i*3+1]=sqrtf(fmaxf(0,1-r*r));}
 fprintf(stderr,"%d corners, %d hidden, %d blocks\n",NV,nb,NB);
 for(int k=0;k<PASS;k++){nextv=0;pthread_t t[9];for(int i=0;i<9;i++)pthread_create(&t[i],0,work,0);for(int i=0;i<9;i++)pthread_join(t[i],0);
  /* hidden corners borrow from their neighbours in the same face */
  for(int g=0;g<NG;g++){Grid*x=&G[g];for(int it=0;it<3;it++)for(int j=0;j<x->nv;j++)for(int i=0;i<x->nu;i++){int a=x->base+j*x->nu+i;if(!bad[a])continue;float S[3]={0,0,0};int m=0;for(int q=0;q<8;q++){static const int dx[]={1,-1,0,0,1,1,-1,-1},dy[]={0,0,1,-1,1,-1,1,-1};int I=i+dx[q],J=j+dy[q];if(I<0||J<0||I>=x->nu||J>=x->nv)continue;int b=x->base+J*x->nu+I;if(bad[b]&&F[b*3]==0)continue;m++;for(int w=0;w<3;w++)S[w]+=F[b*3+w];}if(m)for(int w=0;w<3;w++)F[a*3+w]=S[w]/m;}}
  float*q=E;E=F;F=q;for(int i=0;i<NT;i++){float o[3],m[3];for(int w=0;w<3;w++)o[w]=(T[i].p[0][w]+T[i].p[1][w]+T[i].p[2][w])/3+T[i].n[w]*.05f;gather(o,T[i].n,T[i].eu);for(int w=0;w<3;w++){m[w]=-T[i].n[w];o[w]-=T[i].n[w]*.1f;}gather(o,m,T[i].ed);}
  double a=0;for(int i=0;i<NV*3;i++)a+=E[i];fprintf(stderr,"bounce %d mean %.4f\n",k,a/NV/3);}
 Q=malloc(4L*NV);nextv=0;{pthread_t t[9];for(int i=0;i<9;i++)pthread_create(&t[i],0,sunny,0);for(int i=0;i<9;i++)pthread_join(t[i],0);}
 f=fopen(v[2],"wb");fwrite(E,4,NV*3,f);fwrite(Q,4,NV,f);fclose(f);return 0;}
