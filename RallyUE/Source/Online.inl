void ACourt::RemoteShot(bool IsServe){
 // Use exactly the player's shot solver in the visiting player's coordinates.
 auto Flip=[](FVector& X){X.X=-X.X;X.Y=-X.Y;};
 Flip(P);Flip(V);Flip(Omega);
 TGuardValue<float> YGuard(PosY[0],-PosY[1]);
 TGuardValue<float> GuardAim(Aim,Remote[1]),GuardMove(Move,Remote[2]),GuardPower(Power,Remote[3]),GuardTwist(SideCut,Remote[4]),GuardCorner(Corner,Remote[5]),GuardCut(Cut,Remote[6]),GuardVertical(Vertical,Remote[7]);
 TGuardValue<int> GuardStroke(Stroke,int(Remote[8])),GuardServe(ServeType,int(Remote[9]));
 TGuardValue<bool> RubberGuard(BlackRubber,Remote[15]>.5f);
 TGuardValue<bool> GuardAuto(AutoHit,Remote[10]>.5f);
 TGuardValue<float> GuardBuffer(Buffer,RemoteBuffer),GuardHit(Hit[0],Hit[0]),GuardStamina(Stamina,Remote[14]),GuardPrecision(Precision,Remote[10]>.5f?64.f:84.f);
 TGuardValue<FString> GuardVerdict(Verdict,Verdict);
 TGuardValue<float> GuardFeedback(Feedback,Feedback);
 Shot(0,IsServe);
 Flip(P);Flip(V);Flip(Omega); Last=1;Hit[1]=.2f;RemoteBuffer=0;Reach=126+Remote[12];
}
void ACourt::Exchange(float Dt){
#if defined(__EMSCRIPTEN__)
 if(!NetRole)return;
 float In[26]={};
 const int Got=EM_ASM_INT({
   var pkt=globalThis.rallyIncoming;
   if(!pkt)return 0;
   globalThis.rallyIncoming=null;
   HEAPF32.set(pkt,Number($0)/4);return 1;
 },In);
 NetAge+=Dt;
 if(Got){
  NetAge=0;Scene.Rubber(1,In[25]>.5f);
  if(NetRole==1){
   for(int I=0;I<16;I++)Remote[I]=In[I];
   PosY[1]=-FMath::Clamp(In[0],-102.f,102.f);
   Reach=126+In[12];RemoteLift=In[13];
   if(In[11]!=RemoteSeq){RemoteSeq=In[11];RemoteBuffer=.24f;}
  }else{
   P=FVector(-In[0],-In[1],In[2]);V=FVector(-In[3],-In[4],In[5]);Omega=FVector(-In[6],-In[7],In[8]);
   PosY[1]=-In[9];Reach=126+In[10];RemoteLift=In[11];
   Hit[0]=In[12];Hit[1]=In[13];
   if(Score[0]!=In[15]||Score[1]!=In[14])Click(820);
   if(RallyCount!=In[19])Click(690);
   Score[0]=int(In[15]);Score[1]=int(In[14]);Server=1-int(In[16]);
   Last=1-int(In[17]);Live=In[18]>0;RallyCount=int(In[19]);Delay=In[20];
   Winner=In[21]<0?-1:1-int(In[21]);Previous=In[22]<0?-1:1-int(In[22]);
   Serving=In[23]>0;Toss=In[24]>0;Spin=Omega.Z;
  }
 }
 NetTimer-=Dt;
 if(NetTimer<=0||NetSeq!=LastSent){
  NetTimer=.022f;LastSent=NetSeq;
  float Out[26]={};
  if(NetRole==1){
   Out[0]=P.X;Out[1]=P.Y;Out[2]=P.Z;Out[3]=V.X;Out[4]=V.Y;Out[5]=V.Z;
   Out[6]=Omega.X;Out[7]=Omega.Y;Out[8]=Omega.Z;Out[9]=PosY[0];Out[10]=Depth;Out[11]=Lift;
   Out[12]=Hit[0];Out[13]=Hit[1];Out[14]=Score[0];Out[15]=Score[1];Out[16]=Server;Out[17]=Last;
   Out[18]=Live;Out[19]=RallyCount;Out[20]=Delay;Out[21]=Winner;Out[22]=Previous;Out[23]=Serving;Out[24]=Toss;
  }else{
   Out[0]=PosY[0];Out[1]=Aim;Out[2]=Move;Out[3]=Power;Out[4]=SideCut;Out[5]=Corner;Out[6]=Cut;Out[7]=Vertical;
   Out[8]=Stroke;Out[9]=ServeType;Out[10]=AutoHit;Out[11]=NetSeq;Out[12]=Depth;Out[13]=Lift;Out[14]=Stamina;Out[15]=BlackRubber;
  }
  Out[25]=BlackRubber;
  EM_ASM({
   var offset=Number($0)/4;
   globalThis.rallyPort.postMessage({frame:Array.from(HEAPF32.subarray(offset,offset+26))});
  },Out);
 }
 if(NetRole==2&&!Got&&NetAge<.035f&&Live)P+=V*Dt;
#endif
}
