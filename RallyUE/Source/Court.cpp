#include "Court.h"
#if defined(__EMSCRIPTEN__)
#include <emscripten/emscripten.h>
#endif
#include "CanvasItem.h"
#include "Styling/CoreStyle.h"
#include "RallyProfile.h"
#include "BallFlight.h"
#include "EnhancedInputSubsystems.h"
#include "EnhancedPlayerInput.h"
#include "InputMappingContext.h"
#include "InputAction.h"
#include "Engine/LocalPlayer.h"
#include "Misc/ConfigCacheIni.h"
#include "GameFramework/GameUserSettings.h"
#include "UnrealClient.h"
#include "Engine/Canvas.h"
#include "Components/AudioComponent.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Components/PointLightComponent.h"
#include "Engine/PointLight.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundWaveProcedural.h"
#include "GameFramework/PlayerController.h"
#include "InputCoreTypes.h"

ARallyMode::ARallyMode(){ DefaultPawnClass=nullptr; HUDClass=ACourt::StaticClass(); }
void ACourt::BindControls(){
 if(auto Sub=ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PlayerOwner->GetLocalPlayer())){
  if(Bindings)Sub->RemoveMappingContext(Bindings);
  Bindings=NewObject<UInputMappingContext>(this);Actions.Reset();
  for(auto K:Keys){
   auto Action=NewObject<UInputAction>(this); Action->bConsumeInput=false;
   Bindings->MapKey(Action,K); Actions.Add(Action);
  }
  Sub->AddMappingContext(Bindings,5);
 }
}
void ACourt::EndPlay(const EEndPlayReason::Type Reason){
 if(IsValid(PlayerOwner)&&Bindings){
  if(auto Sub=ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PlayerOwner->GetLocalPlayer()))
   Sub->RemoveMappingContext(Bindings);
 }
 Super::EndPlay(Reason);
}
void ACourt::BeginPlay(){
 Super::BeginPlay(); PrimaryActorTick.bCanEverTick=true; SetActorTickEnabled(true);
 Scene.World=GetWorld(); Scene.Build(); auto C=GetWorld()->SpawnActor<ACameraActor>();
 auto& Grade=C->GetCameraComponent()->PostProcessSettings;
 Grade.bOverride_VignetteIntensity=true;Grade.VignetteIntensity=.29f;
 Grade.bOverride_BloomIntensity=true;Grade.BloomIntensity=.22f;
 Grade.bOverride_MotionBlurAmount=true;Grade.MotionBlurAmount=.085f;
 Grade.bOverride_ColorContrast=true;Grade.ColorContrast=FVector4(1,1,1,1.055);
 Grade.bOverride_ColorSaturation=true;Grade.ColorSaturation=FVector4(1,1,1,.94);
 if(auto User=GEngine->GetGameUserSettings()){
  Sync=User->IsVSyncEnabled();Cap=int(User->GetFrameRateLimit());
  Quality=FMath::Clamp(User->GetOverallScalabilityLevel(),0,3);
 }
 Eye=C; C->GetCameraComponent()->SetFieldOfView(87);
 PlayerOwner->bAutoManageActiveCameraTarget=false;
 PlayerOwner->SetViewTarget(C); PlayerOwner->SetInputMode(FInputModeGameOnly());
 Keys={EKeys::A,EKeys::D,EKeys::W,EKeys::S,EKeys::LeftMouseButton,EKeys::RightMouseButton,EKeys::Q,EKeys::E,EKeys::LeftControl};
 for(int i=0;i<Keys.Num();i++){
  FString K;
  if(GConfig->GetString(TEXT("Rally.Keys"),*FString::FromInt(i),K,GGameUserSettingsIni)){
   FKey Value{FName(*K)};if(Value.IsValid())Keys[i]=Value;
  }
 }
 BindControls();
 BotTest=FParse::Param(FCommandLine::Get(),TEXT("RallyTest"));
 UE_LOG(LogTemp,Display,TEXT("RALLY court ready"));
 if(!BotTest)Profile=Cast<URallyProfile>(UGameplayStatics::LoadGameFromSlot(TEXT("RallyLocalV1"),0));
 if(!Profile)Profile=NewObject<URallyProfile>(this);
 if(BotTest){
  auto Temp=NewObject<URallyProfile>(this);
  for(int i=0;i<5;i++)Temp->Result(i!=3,2,5);
  TArray<uint8> Bytes;
  UGameplayStatics::SaveGameToMemory(Temp,Bytes);
  auto Back=Cast<URallyProfile>(UGameplayStatics::LoadGameFromMemory(Bytes));
  bool Same=Back&&Back->Rating==Temp->Rating&&Back->Ranked==5&&Back->Trend.Num()==5;
  Temp->Rating=1600;
  UE_LOG(LogTemp,Display,TEXT("RALLY CHECK saved=%d cap=%d tier=%d"),Same,Temp->Result(true,1,11),URallyProfile::Tier(2200));
  FVector X(-1,0,93),Y(450,0,0),Z(0,0,0);
  bool IsTape=RallyFlight::Advance(X,Y,Z,1./240)==RallyFlight::Contact::Tape;
  X=FVector(20,76.75,78.1);Y=FVector(100,0,-200);
  bool Edge=RallyFlight::Advance(X,Y,Z,1./240)==RallyFlight::Contact::Edge;
  UE_LOG(LogTemp,Display,TEXT("RALLY CHECK tape=%d edge=%d"),IsTape,Edge);
  UE_LOG(LogTemp,Display,TEXT("RALLY CHECK input %d"),Actions.Num());
  FReplayPose TestPose;
  Scene.Ball->SetActorLocation({24,8,122});Pose(TestPose,false);
  Scene.Ball->SetActorLocation({0,0,0});Pose(TestPose,true);
  UE_LOG(LogTemp,Display,TEXT("RALLY CHECK replay=%d"),Scene.Ball->GetActorLocation().Equals({24,8,122}));
  AutoHit=true;
  for(int k=0;k<240*8;k++) Step(1.f/240);
  int Returns=RallyCount;
  AutoHit=false;
  for(int k=0;k<240*3;k++) Step(1.f/240);
  bool Miss=Score[1]==1;
  UE_LOG(LogTemp,Display,TEXT("RALLY CHECK stats points=%d longest=%d speed=%.2f spin=%.2f"),Points,Longest,MaxSpeed,MaxSpin);
  BotTest=false;Last=0;Live=true;Serving=true;Bounces=2;P=FVector(40,0,79);V=FVector(200,0,135);Reaction=0;
  Step(1.f/240);UE_LOG(LogTemp,Display,TEXT("RALLY CHECK short reach %.1f"),Reach);
  BotTest=true;Live=false;
  Score[0]=Score[1]=10;Point(0);
  bool Advantage=Winner==-1&&Server==1;
  Point(0);
  UE_LOG(LogTemp,Display,TEXT("RALLY TEST returns=%d miss=%d deuce=%d win=%d"),Returns,Miss,Advantage,Winner==0);
  FPlatformMisc::RequestExit(false);
 }
}
void ACourt::Click(float Hz){
 if(BotTest||Muted)return;
 auto Wave=NewObject<USoundWaveProcedural>();
 bool Applause=Hz==960;
 int N=Applause?16800:3700;
 Wave->SetSampleRate(24000);Wave->NumChannels=1;Wave->Duration=N/24000.f;
 TArray<int16> Samples;Samples.SetNumUninitialized(N);
 FRandomStream Noise(729);
 float Low=0;
 for(int k=0;k<N;k++){
  float T=k/24000.f;
  float White=Noise.FRandRange(-1,1);
  Low+=.32f*(White-Low);
  float A=FMath::Exp(-(Hz<300?39.f:Hz<500?55.f:88.f)*T);
  float Pitch=Hz*6.2831853f*T;
  float Mix=A*(.57f*FMath::Sin(Pitch)+.28f*FMath::Sin(Pitch*2.17f)+.2f*FMath::Sin(Pitch*3.71f));
  Mix+=FMath::Exp(-T*275)*White*.48f;
  if(Applause)Mix+=Low*(1-T/.7f)*(.55f+.21f*FMath::Sin(T*84));
  if(k>1056)Mix+=Samples[k-1056]*.12f/12500;
  Samples[k]=int16(FMath::Clamp(Mix*12500,-32000.f,32000.f));
 }
 Wave->QueueAudio(reinterpret_cast<uint8*>(Samples.GetData()),N*2);
 auto Audio=UGameplayStatics::SpawnSound2D(this,Wave,Applause?.6f:.85f);
 if(Audio)Audio->StopDelayed(Wave->Duration+.005f);
}
void ACourt::Pose(FReplayPose& Snapshot,bool Read){
 if(Read){Scene.Ball->SetActorLocationAndRotation(Snapshot.Location,Snapshot.Rotation);}
 else{Snapshot.Location=Scene.Ball->GetActorLocation();Snapshot.Rotation=Scene.Ball->GetActorQuat();}
 int Index=0;
 for(int i=0;i<2;i++)for(auto Actor:{Scene.Body[i],Scene.Bat[i],Scene.Arm[i],Scene.Forearm[i]}){
  if(Read)Actor->SetActorTransform(Snapshot.Actors[Index]);
  else Snapshot.Actors[Index]=Actor->GetActorTransform();
  ++Index;
 }
 if(Read){
  auto X=Snapshot.Location;
  Scene.Shadow->SetActorLocation({X.X,X.Y,76.25});
  Scene.Shadow->SetActorHiddenInGame(FMath::Abs(X.X)>137||FMath::Abs(X.Y)>76);
 }
}
void ACourt::ResetMatch(){
 ReplayPos=-1;Clip.Reset();LastClip.Reset();FrameClock=0;FinalReplay=false;Committed=false;Margin=0;Delta=0;ReadY=Reaction=0;Reach=126;Omega=V=FVector::ZeroVector;
 if(Format==4)Rng.Initialize(FDateTime::UtcNow().GetDate().GetTicks()/ETimespan::TicksPerDay);
 Aces=Winners=Errors=TotalShots=Points=Longest=0;MaxSpeed=MaxSpin=Weak=0;Toss=false;Sets[0]=Sets[1]=First=0;Remaining=0;Stamina=100;SpeedX=SpeedY=Dash=Feedback=0; Score[0]=Score[1]=Server=RallyCount=0; Live=Paused=false; Winner=Previous=-1; Delay=.35; Buffer=Charge=0; BrushX=BrushY=Vertical=Move=Aim=Depth=Lift=0; 
}
void ACourt::Record(){
 if(BotTest||Format==2||!Profile)return;
 bool Win=Winner==0;
 Profile->Games++;Profile->Wins+=Win;
 Profile->Fastest=FMath::Max(Profile->Fastest,MaxSpeed);
 Profile->MaxRally=FMath::Max(Profile->MaxRally,Longest);
 Profile->AceTotal+=Aces;
 if(Format==1)Delta=Profile->Result(Win,Mode,Margin);
 if(Win)Profile->Badges.AddUnique(TEXT("Første seier"));
 if(Longest>=20)Profile->Badges.AddUnique(TEXT("Lang duell"));
 if(Aces>0)Profile->Badges.AddUnique(TEXT("Ess"));
 if(Format==3&&Round==2&&Win){Profile->Cups++;Profile->Badges.AddUnique(TEXT("Cupmester"));}
 if(Format==4&&Win){Profile->Day=int32(FDateTime::UtcNow().GetDate().GetTicks()/ETimespan::TicksPerDay);Profile->Badges.AddUnique(TEXT("Dagens seier"));}
 Profile->Logbook.Insert(FString::Printf(TEXT("%s    CPU %d    %d–%d    %s    %+d"),Win?TEXT("Seier"):TEXT("Tap"),Mode,Score[0],Score[1],Format==1?TEXT("Rangert"):TEXT("Lokal"),Delta),0);
 if(Profile->Logbook.Num()>40)Profile->Logbook.Pop();
 SaveFailed=!UGameplayStatics::SaveGameToSlot(Profile,TEXT("RallyLocalV1"),0);
}
void ACourt::Point(int Side){
 LastClip=MoveTemp(Clip);Clip.Reset();
 Margin+=Side?-1:1;
 ++Points;TotalShots+=RallyCount;Longest=FMath::Max(Longest,RallyCount);
 if(Side==0&&Last==0&&RallyCount==0&&Bounces==2)++Aces;
 if(Side==0&&Last==0&&RallyCount>0)++Winners;
 if(Side==1&&Last==0)++Errors;
 if(Side==1&&Last==1)Weak=FMath::Clamp(.78f*Weak+.22f*float(FMath::Sign(P.Y)),-1.f,1.f);
 Toss=false; Tape=false; Score[Side]++; Previous=Side; Delay=1.35f; Live=false;
 int Total=Score[0]+Score[1]; Server=(First+(Total>=20?Total:Total/2))%2;
 if(Score[Side]>=11 && Score[Side]-Score[1-Side]>=2){
  ++Sets[Side];
  if(Sets[Side]>Best/2){Winner=Side;if(!NetRole)Record();FinalReplay=!NetRole&&LastClip.Num()>5;if(FinalReplay)ReplayPos=FMath::Max(0,LastClip.Num()-120);}
  else{ Score[0]=Score[1]=0;Server=First=1-First;Delay=2; }
 }
 Click(Side?210:960);
 UE_LOG(LogTemp,Display,TEXT("RALLY point %d:%d hits %d"),Score[0],Score[1],RallyCount);
}
void ACourt::Shot(int Side,bool Service){
 Last=Side; Bounces=0; Live=true; Serving=Service; Hit[Side]=.2f;
 if(Service) RallyCount=0; else ++RallyCount;
 float Dir=Side?-1:1;
 float Force=Side?Rng.FRandRange(.25f,.82f):Power;
 float Target=Side?Rng.FRandRange(-47.f,47.f):(Corner!=0?Corner*(Service?44.f:AutoHit?48.f:62.f):FMath::Clamp(Aim*1.38f+Move*.65f,-59.f,59.f));
 Tape=false;
 if(!Side){
  Reaction=BotTest?0:.31f-.05f*Mode;
  AiNoise=BotTest?0:Rng.FRandRange(-1.f,1.f)*(18.f-3.2f*Mode);
  Reach=126;
  if(!BotTest){
   float Spread=AutoHit?10.f:1.8f+(100-Precision)*.075f;
   Target+=Rng.FRandRange(-Spread,Spread);
   Force*=.78f+.22f*FMath::Min(1.f,Stamina/45);
   if(AutoHit)Force=FMath::Min(.50f,Force);
  }
 }else if(!BotTest){
  float RangeY=25+6*Mode;
  Target=FMath::Clamp(Rng.FRandRange(-RangeY,RangeY)+Weak*6*Mode-Move*.05f*Mode,-59.f,59.f);
  Force=FMath::Clamp(.21f+Mode*.10f+Rng.FRandRange(-.12f,.18f),.21f,.94f);
  AiTwist=Rng.FRandRange(-.16f,.16f)*Mode;
 }
 float Twist=Side?AiTwist:SideCut;
 if(Service){
  int Type=Side?0:ServeType;
  float Pace=Type==1?318.f:Type==2?394.f:350.f;
  P=FVector(-Dir*140,PosY[Side]*.6,111);
  V=FVector(Dir*Pace,(Target-P.Y)/.68,-67);
  Omega=FVector(0,Dir*(34+(Side?0.f:Vertical*65)),Type==3?126:Type==4?-122:Twist*95);
  if(!Side)Omega*=BlackRubber?1.18:.92;
 } else {
  int Kind=Side?0:Stroke;
  float Top=Side?(BotTest?0:Rng.FRandRange(-.09f,.11f)*Mode):Vertical;
  if(!Side&&Cut!=0)Top=Cut;
  if(!Side&&!AutoHit&&Kind==0&&Power>=.8f&&P.Z>=96&&Stamina>=12){
   Kind=4; Stamina-=12;
  }
  if(!Side&&Kind==4&&!AutoHit){
   Top=FMath::Max(Top,.65f); Verdict=TEXT("Smash!"); Feedback=.65f;
  }
  if(Kind==1)Top=1;
  if(Kind==2)Top=-1;
  if(Kind==3)Force=.24f;
  if(Kind==4)Force=1.f;
  if(Kind==5)Force=.13f;
  if(Kind==6)Force=.76f;
  if(Kind==7)Force=.06f;
  if(Kind==8)Twist=Twist==0?1:Twist;
  if(Kind==9)Target=-Target;
  if(AutoHit&&!Side&&!BotTest) Force=FMath::Min(.5f,Force);
  double T=Kind==5?.84:Kind==3?.565:Kind==4&&(!AutoHit||Side)?.304:.582-.18*Force;
  double Range=Dir*((Kind==7?30.:66.)+Force*23)-P.X;
  Omega=Omega*.085+FVector(0,Dir*(38+Top*140),Dir*Twist*125);
  if(!Side&&!BotTest){
   Target=FMath::Clamp(Target+Twist*11.f,-71.f,71.f);
   Omega=Omega*.25+FVector(0,Dir*(28+Top*185),Dir*Twist*(AutoHit?105:185));
   Omega*=BlackRubber?1.18:.92;
   if(Kind==4&&!AutoHit)Range=102-P.X;
   else Range+=Top*13.f;
   // Keep low returns above the tape, including underspin.
   T=FMath::Max(T,P.Z<94?.465:P.Z<102?.375:.0);
  }
  double XSpeed=Range/T*(1+.00072*FMath::Abs(Range));
  double Accel=981+.0028*Omega.Y*XSpeed;
  double YSpeed=(Target-P.Y)/T*1.13-.0013*Omega.Z*XSpeed*T;
  V=FVector(XSpeed,YSpeed,(78-P.Z)*1.13/T+Accel*T*.535);
  if(!Side&&!BotTest){
   // Fit a landing point using the same drag and Magnus model as live play.
   for(int Pass=0;Pass<3;Pass++){
    FVector A=P,B=V,W=Omega;
    constexpr double Dt=1./120.;
    for(int I=0;I<120;I++){
     FVector G=FVector(0,0,-981)-B*(RallyFlight::Drag*B.Size())+FVector::CrossProduct(W,B)*.0028;
     A+=B*Dt+G*(Dt*Dt*.5);B+=G*Dt;W*=1-.19*Dt;
     if(A.Z<=78&&B.Z<0){
      double Flight=(I+1)*Dt-(A.Z-78)/B.Z;
      A-=B*((A.Z-78)/B.Z);
      V.X+=(P.X+Range-A.X)/FMath::Max(.18,Flight);
      V.Y+=(Target-A.Y)/FMath::Max(.18,Flight);
      break;
     }
    }
   }
  }
 }
 Spin=Omega.Z;
 MaxSpeed=FMath::Max(MaxSpeed,float(V.Size()*.036));
 MaxSpin=FMath::Max(MaxSpin,float(Omega.Size()*9.5493));
 Buffer=0; Click(620+Force*260);
}
#include "Online.inl"
void ACourt::Step(float D){
 RemoteBuffer-=D;
 Delay-=D; Buffer-=D;
 for(auto& H:Hit) H=FMath::Max(0.f,H-D);
 if(Winner>=0) return;
 if(!NetRole){
 Reaction-=D;
 if(Live&&Last==0&&Reaction<=0){
  // Observe only the current ball state. Predict the next bounce from that sample.
  ReadY=FMath::Clamp(float(P.Y+.1*V.Y)+AiNoise,-86.f,86.f);
  if(!BotTest&&Bounces==(Serving?2:1)){
   double Landing=P.X+V.X*(V.Z+FMath::Sqrt(FMath::Max(0.,V.Z*V.Z+1962*(P.Z-78))))/981;
   Reach=FMath::Clamp(float(Landing)-14,77.f,126.f);
  }
  Reaction=BotTest?0:.127f-.02f*Mode;
 }else if(!Live||Last!=0){ReadY=0;Reach=126;}
 PosY[1]=FMath::FInterpConstantTo(PosY[1],ReadY,D,BotTest?135.f:50.f+Mode*36);
 }
 if(BotTest) PosY[0]=P.Y;
 if(!Live){
  if(Toss){
   TossTime+=D;
   P.Z=111+196.2*TossTime-490.5*TossTime*TossTime;
   if(TossTime>=.4f){Toss=false;if(NetRole&&Server)RemoteShot(true);else Shot(Server,true);}
  }else{
   P=FVector(Server?140:-140,PosY[Server]*.6,111);
   if(Delay<=0 && (Server?(NetRole?(Remote[10]>.5f||RemoteBuffer>0):Delay<-.65f):AutoHit||Buffer>0)){Committed=true;Toss=true;TossTime=0;Buffer=0;}
  }
  return;
 }
 auto Contact=RallyFlight::Advance(P,V,Omega,D);
 if(Contact==RallyFlight::Contact::Net){Click(195);Point(1-Last);return;}
 if(Contact==RallyFlight::Contact::Tape){Tape=true;Click(275);}
 int Need=Serving?2:1;
 if(Contact==RallyFlight::Contact::Table||Contact==RallyFlight::Contact::Edge){
  int On=P.X>0?1:0;
  if(Bounces>=Need){Point(Last);return;}
  if(On!=(Serving&&Bounces==0?Last:1-Last)){Point(1-Last);return;}
  ++Bounces; Click(Contact==RallyFlight::Contact::Edge?885:425);
  if(Serving&&Tape&&Bounces==2){Live=false;Delay=.65f;Verdict=TEXT("Nett – ny serve");Feedback=.65f;return;}
 }
 int Receiver=1-Last;
 float Toward=Last?-P.X:P.X;
 float Plane=Receiver?Reach:126+Depth;
 bool Swing=Receiver?(NetRole==0||Remote[10]>.5f||RemoteBuffer>0):(AutoHit||Buffer>0);
 if(Swing&&Bounces==Need&&Toward>=Plane-5&&Toward<=Plane+14&&
    FMath::Abs(P.Y-PosY[Receiver])<(Receiver&&!NetRole?13:18)&&FMath::Abs(P.Z-(Receiver?103+RemoteLift:103+Lift))<32){
  if(!Receiver){
   float Timing=FMath::Abs(float(Toward-Plane))/15.f;
   Precision=FMath::Clamp(100.f-35*Timing-2*FMath::Abs(float(P.Y-PosY[0]))-(AutoHit?24.f:0.f)-FMath::Max(0.f,Buffer-.14f)*170,0.f,100.f);
   Verdict=Precision>82?TEXT("Perfekt"):Toward>Plane+6?TEXT("Sen"):TEXT("Bra");
   Feedback=.65f;if(Precision>82)Click(1220);
  }
  if(NetRole&&Receiver)RemoteShot(false);else Shot(Receiver,false);return;
 }
 if(P.Z<57||Toward>172||FMath::Abs(P.Y)>135) Point(Bounces==Need?Last:Receiver);
}
void ACourt::Tick(float dt){
 Super::Tick(dt); if(!Eye||!PlayerOwner)return;
 auto PC=PlayerOwner;
 auto Down=[PC](FKey K){return PC->IsInputKeyDown(K);};
 auto Tap=[PC](FKey K){return PC->WasInputKeyJustPressed(K);};
 if(Remap>=0){
  if(Tap(EKeys::Escape)||Tap(EKeys::BackSpace)){Remap=-1;return;}
  TArray<FKey> All;EKeys::GetAllKeys(All);
  for(auto K:All)if(!K.IsAnalog()&&Tap(K)&&!Keys.Contains(K)&&K!=EKeys::G&&K!=EKeys::P&&K!=EKeys::R&&K!=EKeys::V&&K!=EKeys::Enter){
   Keys[Remap]=K;
   GConfig->SetString(TEXT("Rally.Keys"),*FString::FromInt(Remap),*K.ToString(),GGameUserSettingsIni);
   GConfig->Flush(false,GGameUserSettingsIni);BindControls();Remap=-1;break;
  }
  return;
 }
 if(Tap(EKeys::Y))Muted=!Muted;
 if(Menu && !LaunchApplied && FParse::Param(FCommandLine::Get(),TEXT("RallySolo"))){
  BlackRubber=true;Scene.Rubber(0,BlackRubber);
  LaunchApplied=true;FParse::Value(FCommandLine::Get(),TEXT("RallyChannel="),WebChannel);
  FParse::Value(FCommandLine::Get(),TEXT("RallyNet="),NetRole);
  int32 Choice=0,Level=2;
  FParse::Value(FCommandLine::Get(),TEXT("RallyFormat="),Choice);
  FParse::Value(FCommandLine::Get(),TEXT("RallyLevel="),Level);
  Format=NetRole?0:FMath::Clamp(Choice,0,4);Practice=Format==2;
  Mode=Format==3?2:Format==4?3:FMath::Clamp(Level,1,5);
  ResetMatch();Menu=false;
 }
 if(FParse::Param(FCommandLine::Get(),TEXT("RallyViewTest")))Menu=false;
#if defined(__EMSCRIPTEN__)
 if(LaunchApplied){
  const int32 Web=EM_ASM_INT({
   if(!globalThis.rallyPort){
    var channel=new BroadcastChannel("rally-control-"+$0);
    globalThis.rallyPort=channel;
    channel.onmessage=function(e){ if(e.data&&Array.isArray(e.data.remote)&&e.data.remote.length===26)globalThis.rallyIncoming=e.data.remote;else if(typeof e.data==="number") globalThis.rallyControl=e.data; };
    channel.postMessage("ready");
   }
   var val=globalThis.rallyControl||0;
   globalThis.rallyControl=0;
   return val;
  },WebChannel);
  if(Web>0){
   Sens=FMath::Clamp((Web%1000)*.01f,.2f,3.f);
   Lens=FMath::Clamp(float((Web/1000)%1000),70.f,105.f);
   Invert=(Web&1048576)!=0;Muted=(Web&2097152)!=0;
   Paused=(Web&4194304)!=0;
   if(Paused){Charge=Buffer=0;WasHeld=false;}
  }
  if(Paused)return;
 }
#endif
 if(!LaunchApplied&&(Tap(EKeys::G)||Tap(EKeys::Gamepad_Special_Left)))Settings=!Settings;
 if(Settings){
  Sens=FMath::Clamp(Sens+dt*(Down(EKeys::X)-Down(EKeys::Z)),.2f,3.f);
  Zone=FMath::Clamp(Zone+dt*.25f*(Down(EKeys::N)-Down(EKeys::M)),.02f,.48f);
  if(Tap(EKeys::I))Invert=!Invert;
  if(!NetRole&&Tap(EKeys::Tab))KeyIndex=(KeyIndex+1)%Keys.Num();
  if(Tap(EKeys::Enter))Remap=KeyIndex;
  if(Down(EKeys::Right)||Down(EKeys::Left)){
   Lens=FMath::Clamp(Lens+dt*32*(Down(EKeys::Right)-Down(EKeys::Left)),70.f,105.f);
   CastChecked<ACameraActor>(Eye)->GetCameraComponent()->SetFieldOfView(Lens);
  }
  if(Tap(EKeys::T)){
   Temporal=!Temporal;
   PC->ConsoleCommand(Temporal?TEXT("r.AntiAliasingMethod 4"):TEXT("r.AntiAliasingMethod 2"));
  }
  if(auto User=GEngine->GetGameUserSettings()){
   bool Changed=false;
   if(Tap(EKeys::B)){Sync=!Sync;User->SetVSyncEnabled(Sync);Changed=true;}
   if(Tap(EKeys::F)){Cap=Cap==0?60:Cap==60?120:Cap==120?144:0;User->SetFrameRateLimit(Cap);Changed=true;}
   if(Tap(EKeys::Up)||Tap(EKeys::Down)){
    Quality=FMath::Clamp(Quality+(Tap(EKeys::Up)?1:-1),0,3);
    User->SetOverallScalabilityLevel(Quality);Changed=true;
   }
   if(Changed)User->ApplyNonResolutionSettings();
  }
  return;
 }
 if(!NetRole&&Tap(EKeys::L))Ladder=!Ladder;
 if(Ladder)return;
 if(!NetRole&&Tap(EKeys::O)&&(!Committed||Winner>=0)){
  Format=(Format+1)%5;Practice=Format==2;Round=0;
  if(Format==3)Mode=2;
  if(Format==4)Mode=3;
  ResetMatch();
 }
 if(Menu){
  FVector Vantage(-355,75,227);
  Eye->SetActorLocationAndRotation(Vantage,(FVector(0,0,95)-Vantage).Rotation());
  for(int i=0;i<2;i++){
   Scene.Body[i]->SetActorLocation({i?178.:-178.,i?24.:-35.,0});
   Scene.Bat[i]->SetActorLocation({i?130.:-130.,0,102});
   Scene.Arm[i]->SetActorHiddenInGame(true);Scene.Forearm[i]->SetActorHiddenInGame(true);
  }
  Scene.Ball->SetActorLocation({-40,-16,78.1});
  if(Tap(EKeys::Tab)||Tap(EKeys::Down)||Tap(EKeys::Up)||Tap(EKeys::Gamepad_DPad_Down)||Tap(EKeys::Gamepad_DPad_Up))OnlinePanel=!OnlinePanel;
  if(OnlinePanel)return;
  if(!Tap(EKeys::Enter)&&!Tap(EKeys::Gamepad_FaceButton_Bottom)&&!Tap(EKeys::SpaceBar))return;
  Menu=false;
  for(int i=0;i<2;i++){Scene.Arm[i]->SetActorHiddenInGame(false);Scene.Forearm[i]->SetActorHiddenInGame(false);}
 }
 if(!NetRole&&Tap(EKeys::Tab)&&LastClip.Num()>0){FinalReplay=false;ReplayPos=ReplayPos>=0?-1:0;}
 if(ReplayPos>=0&&LastClip.Num()){
  Pose(LastClip[FMath::Clamp(int(ReplayPos),0,LastClip.Num()-1)],true);
  ReplayPos+=dt*(FinalReplay?20:40);
  if(ReplayPos>=LastClip.Num())ReplayPos=-1;
  return;
 }
 if(!NetRole&&Tap(EKeys::H)&&Format!=1&&Format!=3&&Format!=4)Practice=!Practice;
 if(Tap(EKeys::Two)){
  BlackRubber=!BlackRubber;
  Scene.Rubber(0,BlackRubber);
 }
 if(Tap(EKeys::C))Stroke=(Stroke+1)%10;
 if(Tap(EKeys::J)&&!Live)ServeType=(ServeType+1)%5;
 if(!NetRole&&Tap(EKeys::K)&&!Live&&!Score[0]&&!Score[1]&&!Sets[0]&&!Sets[1])Best=Best==7?1:Best+2;
 if(Format<3&&(Format!=1||!Committed)){
 if(Tap(EKeys::One)) Mode=1;
 if(Tap(EKeys::NumPadTwo)) Mode=2;
 if(Tap(EKeys::Three)) Mode=3;
 if(Tap(EKeys::Four)) Mode=4;
 if(Tap(EKeys::Five)) Mode=5;
 }
 if(!NetRole&&Tap(EKeys::U))ShowStats=!ShowStats;
 if(Tap(EKeys::V)||Tap(EKeys::Gamepad_FaceButton_Top)){View=(View+1)%3;Third=View>0;}
 if(!LaunchApplied&&(Tap(EKeys::P)||Tap(EKeys::Gamepad_Special_Right))) Paused=!Paused;
 if((!NetRole||(NetRole==1&&Winner>=0))&&(Tap(EKeys::R)||Tap(EKeys::Gamepad_FaceButton_Right))){
  if(Winner==0&&Format==3&&Round<2){Round++;Mode=2+Round;}
  else if(Format==3){Round=0;Mode=2;}
  if(Format==1&&Committed&&Winner<0&&!BotTest){
   Winner=1;Margin=-11;Record();
  }
  ResetMatch();
 }
 if(Paused&&Tap(EKeys::Enter)){
  if(Format==1&&Committed&&Winner<0){Winner=1;Margin=-11;Record();}
  ResetMatch();Menu=true;Scene.Body[0]->SetActorHiddenInGame(false);return;
 }
 if(Paused) return;
 dt=FMath::Min(dt,.075f); Clock+=dt;Scene.Crowd(Clock,!Live&&Previous>=0&&Delay>0);
 auto Held=[&](int Index){
  if(auto Input=Cast<UEnhancedPlayerInput>(PC->PlayerInput)){
   if(Actions.IsValidIndex(Index)&&Input->GetActionValue(Actions[Index]).Get<bool>())return true;
  }
  return Down(Keys[Index]);
 };
 auto AxisValue=[&](FKey Key){
  float Raw=PC->GetInputAnalogKeyState(Key);
  return FMath::Sign(Raw)*FMath::Max(0.f,FMath::Abs(Raw)-Zone)/(1-Zone);
 };
 Feedback-=dt;
 float DX,DY; PC->GetInputMouseDelta(DX,DY);
 DX=(DX+AxisValue(EKeys::Gamepad_RightX)*dt*650)*Sens;
 DY=(DY+AxisValue(EKeys::Gamepad_RightY)*dt*390)*Sens*(Invert?-1:1);
 // Exponential racket velocity over the last ~100 ms. Ignore tiny aim corrections.
 const float Weight=1.f-FMath::Exp(-dt/.063f);
 auto Brush=[&](float& Speed,float Delta){
  Speed+=Weight*(FMath::Clamp(Delta/FMath::Max(.001f,dt),-1900.f,1900.f)-Speed);
  return FMath::Sign(Speed)*FMath::Clamp((FMath::Abs(Speed)-48.f)/570.f,0.f,1.f);
 };
 float Swipe=Brush(BrushX,DX);
 Vertical=Brush(BrushY,DY);
 Aim=FMath::Clamp(Aim+DX*.32f,-92.f,92.f);
 Lift=FMath::Clamp(Lift+DY*.18f,-12.f,22.f);
 float YAxis=FMath::Clamp(Held(1)-Held(0)+AxisValue(EKeys::Gamepad_LeftX),-1.f,1.f);
 float XAxis=FMath::Clamp(Held(3)-Held(2)-AxisValue(EKeys::Gamepad_LeftY),-1.f,1.f);
 bool Run=(Down(EKeys::LeftShift)||Down(EKeys::Gamepad_LeftThumbstick))&&Stamina>0&&FMath::Abs(YAxis)+FMath::Abs(XAxis)>.1f;
 if((Tap(Keys[8])||Tap(EKeys::Gamepad_FaceButton_Left))&&Stamina>=32&&Dash<=0){
  Stamina-=32; Dash=.14f; Dodge=FMath::Abs(YAxis)>.1f?FMath::Sign(YAxis):(Aim<0?-1:1);
 }
 Dash-=dt;
 Stamina=FMath::Clamp(Stamina+dt*(Run?-23.f:Dash>0?0.f:16.f),0.f,100.f);
 float Speed=Run?245:155;
 SpeedY=FMath::FInterpConstantTo(SpeedY,YAxis*Speed,dt,1950);
 SpeedX=FMath::FInterpConstantTo(SpeedX,XAxis*Speed,dt,1950);
 Move=FMath::Clamp(Move+(Dash>0?Dodge*390:SpeedY)*dt,-93.f,93.f);
 Depth=FMath::Clamp(Depth+SpeedX*dt,-22.f,16.f);
 PosY[0]=FMath::Clamp(Move+Aim,-102.f,102.f);
 Corner=Down(EKeys::X)-Down(EKeys::Z);
 Cut=Down(EKeys::T)-Down(EKeys::F);
 SideCut=FMath::Clamp(Swipe+(Held(7)||Down(EKeys::Gamepad_RightShoulder))-(Held(6)||Down(EKeys::Gamepad_LeftShoulder)),-1.f,1.f);
 bool Left=Held(4)||Down(EKeys::Gamepad_RightTrigger);
 AutoHit=Held(5)||Down(EKeys::Gamepad_LeftTrigger)||BotTest;
 if(!Left&&AutoHit)Charge=0;
 if(Left)Charge=FMath::Min(1.f,Charge+dt*1.45f);
 bool Released=WasHeld&&!Left;WasHeld=Left;
 if(Released||PC->WasInputKeyJustReleased(Keys[4])||Tap(EKeys::SpaceBar)||Tap(EKeys::Gamepad_FaceButton_Bottom)){
  NetSeq+=1; Buffer=.24f; Power=Charge>0?Charge:.54f; Charge=0;
 }
 if(AutoHit)Power=Left?.5f:.64f;
 Exchange(dt);
 if(!NetRole||(NetRole==1&&NetAge<.6f))Remaining+=dt;
 while(Remaining>=1./240){Step(1.f/240);Remaining-=1./240;}
 Scene.Ball->SetActorLocation(P);
 if(Live) Scene.Ball->AddActorWorldRotation(FRotator(-Omega.Y*dt*57.29578,Omega.Z*dt*57.29578,0));
 Scene.Shadow->SetActorLocation({P.X,P.Y,76.25});
 Scene.Shadow->SetActorHiddenInGame(FMath::Abs(P.X)>137||FMath::Abs(P.Y)>76);
 if(FParse::Param(FCommandLine::Get(),TEXT("RallyViewTest"))){
  Third=Clock>14;
  if(Clock>8&&Clock<18&&dt>0){ReplayFrames++;}
  if(Clock>19)UE_LOG(LogTemp,Display,TEXT("RALLY CHECK frames10s=%d"),ReplayFrames);
  if((Clock>=12&&Clock-dt<12)||(Clock>=17&&Clock-dt<17)) FScreenshotRequest::RequestScreenshot(true);
  if(Clock>19) FPlatformMisc::RequestExit(false);
 }
 for(int i=0;i<2;i++){
  float S=i?-1:1, Y=i?PosY[1]*.74f+14:Move-25, X=-S*(177+(i?(Reach-126)*.42f:Depth));
  // CMU 83_68 medium sidestep, resampled hip height, blended by court distance.
  static const float Dip[]={0.f,0.000f,0.000f,0.000f,0.000f,-0.021f,-0.127f,-1.489f,-1.561f,-1.380f,-1.313f,-1.474f,-2.557f,-2.070f,-2.124f,-2.568f,-2.966f,-3.158f,-3.183f,-3.111f,-2.941f,-2.608f,-2.220f,-1.827f,-1.439f,-1.106f,-0.814f,-0.551f,-0.371f,-0.226f,-0.108f,-0.003f,0.f};
  float Travel=FMath::Min(9.f,FMath::Abs(Y-Scene.PreviousY[i]));Scene.PreviousY[i]=Y;
  Scene.Stride[i]=FMath::Fmod(Scene.Stride[i]+Travel*.55f,32.f);
  Scene.Weight[i]=FMath::FInterpTo(Scene.Weight[i],Travel>.06f?1.f:0.f,dt,11);
  int Frame=FMath::Min(31,int(Scene.Stride[i]));
  float Bob=Scene.Weight[i]*FMath::Lerp(Dip[Frame],Dip[Frame+1],Scene.Stride[i]-Frame);
  Scene.Feet[i]->SetActorLocation({X,Y,.14});
  Scene.Body[i]->SetActorLocation({X,Y,Bob+.38*FMath::Sin(Clock*3+i)}); Scene.Body[i]->SetActorHiddenInGame(!i&&!Third);
  float Swing=FMath::Sin(Hit[i]*15.708f);
  float Lean=FMath::Clamp(float(PosY[i]-Y)*.22f,-10.f,10.f);
  Scene.Body[i]->SetActorRotation(FRotator(0,(i?180.f:0.f)+Lean*S-Swing*12.f,S*Lean*.18f));
  FVector R(-S*(125+(i?Reach-126:Depth)-Swing*15),PosY[i],i?104+RemoteLift:103+Lift);
  if(Live&&Last!=i&&FMath::Abs(P.X)>75)R.Z=FMath::Lerp(R.Z,FMath::Clamp(P.Z,90.,130.),.75);
  FRotator Turn(S*Swing*24+(!i?Cut*10:0),S*Swing*18+(!i?Corner*12:0),-S*35+S*Swing*13);
  Scene.Bat[i]->SetActorLocationAndRotation(R,Turn);
  FVector Hand=R+Turn.RotateVector({1,1.4,-19}), Shoulder=FVector(X,Y,Bob)+Scene.Body[i]->GetActorRotation().RotateVector(FVector(9,24,124));
  if(!Third&&!i)Shoulder=FVector(-185-Depth,Move+40,90);
  // Two-segment arm. Project an outward elbow pole onto the bend plane.
  FVector Axis=(Hand-Shoulder).GetSafeNormal();
  FVector Pole=FVector::VectorPlaneProject(FVector(-S*.2,S*.64,-1),Axis).GetSafeNormal();
  double Half=(Hand-Shoulder).Size()*.5;
  FVector Elbow=(Hand+Shoulder)*.5+Pole*FMath::Sqrt(FMath::Max(0.,34.*34.-Half*Half));
  auto Segment=[](AActor* A,FVector Start,FVector End,double Width){
   A->SetActorLocationAndRotation((Start+End)*.5,FRotationMatrix::MakeFromZ(End-Start).Rotator());
   A->SetActorScale3D({Width,Width,((End-Start).Size()+7)/100});
  };
  Segment(Scene.Arm[i],Shoulder,Elbow,1.1);
  Segment(Scene.Forearm[i],Elbow,Hand,.82);
 }
 FVector Cam=Third?FVector(-340,Move*.58+97,252):FVector(-228-Depth,Move,162);
 if(View==2)Cam=FVector(-361,Move*.35,298);
 if(!Third)Cam.Z+=.63*FMath::Sin(Clock*12)*FMath::Min(1.f,FMath::Abs(SpeedY)/160);
 CastChecked<ACameraActor>(Eye)->GetCameraComponent()->SetFieldOfView(Lens+Hit[0]*Power*13);
 if(Live){
  FrameClock+=dt;
  if(FrameClock>=1.f/60){
   FrameClock=FMath::Fmod(FrameClock,1.f/60);
   if(Clip.Num()>=1800)Clip.RemoveAt(0,120,EAllowShrinking::No);
   Pose(Clip.AddDefaulted_GetRef(),false);
  }
 }
 Cam.Z+=Hit[0]*Power*2*FMath::Sin(Clock*85);
 Eye->SetActorLocationAndRotation(Cam,(FVector(0,Move*.24,Third?85:96)-Cam).Rotation());
 
}

void ACourt::DrawHUD(){
 Super::DrawHUD(); if(!Canvas)return;
 float W=Canvas->SizeX,H=Canvas->SizeY,U=FMath::Min(W/1280,H/720),C=W*.5;
 FLinearColor Ink(.005,.016,.034,.90),A(.06,1,.75),B(1,.25,.19),White=FLinearColor::White;
#if defined(__EMSCRIPTEN__)
 if(LaunchApplied){
  EM_ASM({
   if(globalThis.rallyPort && globalThis.rallyRows){
    var serialized=JSON.stringify(globalThis.rallyRows);
    if(serialized!==globalThis.rallyLast){
     globalThis.rallyPort.postMessage({rows:globalThis.rallyRows});
     globalThis.rallyLast=serialized;
    }
   }
   globalThis.rallyRows=[];
  });
 }
#endif
 auto Label=[&](FString Str,float X,float Y,float S,FLinearColor Col){
#if defined(__EMSCRIPTEN__)
  if(LaunchApplied){
   const FColor Color=Col.ToFColor(true);
   const FTCHARToUTF8 Utf(*Str);
   EM_ASM({
    var rows=globalThis.rallyRows;
    if(rows)rows.push([UTF8ToString(Number($0)), $1,$2,$3,$4,$5,$6]);
   },Utf.Get(),X/W,Y/H,S*U/H,Color.R,Color.G,Color.B);
   return;
  }
#endif
  float TW,TH;auto Font=GEngine->GetMediumFont();GetTextSize(Str,TW,TH,Font,S*U);
  DrawText(Str,Col,X-TW/2,Y,Font,S*U,false);
 };
 DrawRect(Ink,C-188*U,22*U,376*U,60*U);
 DrawRect(A,C-188*U,22*U,4*U,60*U); DrawRect(B,C+184*U,22*U,4*U,60*U);
 if(!LaunchApplied||Settings||Paused||Menu){
 Label(TEXT("JAN S2A   /   BORDTENNIS"),122*U,30*U,1.13,A);
 Label(Mode==1?TEXT("1   /   Lett"):Mode==2?TEXT("2   /   Normal"):Mode==3?TEXT("3   /   Vanskelig"):Mode==4?TEXT("4   /   Proff"):TEXT("5   /   Legende"),122*U,55*U,.96f,White);
 Label(TEXT("G   /   Grafikk"),W-107*U,55*U,1,White);
 }
 if(Settings){
  DrawRect(Ink,C-240*U,H*.5-188*U,480*U,460*U);
  DrawRect(A,C-240*U,H*.5-188*U,480*U,3*U);
  const TCHAR* Names[]={TEXT("Lav"),TEXT("Middels"),TEXT("Høy"),TEXT("Ultra")};
  auto Row=[&](FString X,int Y){Label(X,C,H*.5+Y*U,1.25f,White);};
  Label(TEXT("G R A F I K K"),C,H*.5-163*U,1.65f,A);
  Row(FString::Printf(TEXT("Opp / ned     Kvalitet     %s"),Names[Quality]),-112);
  Row(FString::Printf(TEXT("Venstre / høyre     Synsfelt     %.0f°"),Lens),-69);
  DrawRect(B,C-140*U,H*.5-36*U,280*U,3*U);
  DrawRect(A,C-140*U,H*.5-36*U,8*(Lens-70)*U,3*U);
  Row(Temporal?TEXT("T     Kantutjevning     TSR"):TEXT("T     Kantutjevning     TAA"),-13);
  Row(Sync?TEXT("B     VSync     På"):TEXT("B     VSync     Av"),28);
  Row(Cap?FString::Printf(TEXT("F     Bildegrense     %d fps"),Cap):FString(TEXT("F     Bildegrense     Ubegrenset")),69);
  Row(FString::Printf(TEXT("Z/X   Mus %.2f    M/N   Dødsone %.2f"),Sens,Zone),108);
  Row(Invert?TEXT("I    Inverter Y    På"):TEXT("I    Inverter Y    Av"),140);
  const TCHAR* Acts[]={TEXT("Venstre"),TEXT("Høyre"),TEXT("Frem"),TEXT("Bak"),TEXT("Slag"),TEXT("Auto"),TEXT("Skru V"),TEXT("Skru H"),TEXT("Steg")};
  Row(Remap>=0?FString(TEXT("Trykk ny tast  /  Backspace avbryter")):FString::Printf(TEXT("Tab   %s    %s    Enter   Endre"),Acts[KeyIndex],*Keys[KeyIndex].ToString()),175);
  Label(TEXT("G    /    Tilbake til kampen"),C,H*.5+223*U,1.15f,A);
  return;
 }
 const TCHAR* Formats[]={TEXT("Urangert"),TEXT("Rangert"),TEXT("Trening"),TEXT("Turnering"),TEXT("Dagens utfordring")};
 if(!NetRole&&(!LaunchApplied||!Live))Label(FString::Printf(TEXT("O   %s     L   Profil"),Formats[Format]),W-136*U,82*U,.91f,A);
 if(Format==3)Label(Round==0?TEXT("Kvartfinale"):Round==1?TEXT("Semifinale"):TEXT("Finale"),W-136*U,106*U,1,White);
 if(SaveFailed)Label(TEXT("Kunne ikke lagre profilen"),C,178*U,1.12f,B);
 if(Ladder&&Profile){
  DrawRect(Ink,C-315*U,H*.5-285*U,630*U,570*U);
  auto Line=[&](FString T,float Y,float Size,FLinearColor Color){Label(T,C,H*.5+Y*U,Size,Color);};
  int Rank=URallyProfile::Tier(Profile->Rating);
  const TCHAR* Ranks[]={TEXT("Bronse"),TEXT("Sølv"),TEXT("Gull"),TEXT("Platina"),TEXT("Diamant"),TEXT("Mester"),TEXT("Legende")};
  Line(FString::Printf(TEXT("SESONG  %d    /    LOKAL RANGERING"),Profile->Season),-260,1.2f,A);
  Line(Profile->Ranked<5?FString::Printf(TEXT("Plassering    %d / 5"),Profile->Ranked):FString::Printf(TEXT("%s  %d   ·   %d Elo"),Ranks[Rank/3],3-Rank%3,Profile->Rating),-218,1.8f,White);
  Line(FString::Printf(TEXT("Seiere %d / %d      Beste %d      Pokaler %d"),Profile->Wins,Profile->Games,Profile->Peak,Profile->Cups),-166,1,White);
  auto& T=Profile->Trend;
  DrawRect(FLinearColor(.03f,.09f,.13f,1),C-250*U,H*.5-126*U,500*U,95*U);
  int Min=Profile->Rating-25,Max=Profile->Rating+25;
  for(int N:T){Min=FMath::Min(Min,N);Max=FMath::Max(Max,N);}
  for(int i=1;i<T.Num();i++){
   float DX=470*U/(T.Num()-1);
   DrawLine(C-235*U+(i-1)*DX,H*.5-(42+73.f*(T[i-1]-Min)/(Max-Min))*U,C-235*U+i*DX,H*.5-(42+73.f*(T[i]-Min)/(Max-Min))*U,A,2*U);
  }
  if(T.Num()<2)Line(TEXT("Grafen vises etter to rangerte kamper"),-91,1,White);
  Line(TEXT("SISTE KAMPER"),-8,1,A);
  for(int i=0;i<FMath::Min(5,Profile->Logbook.Num());i++)Line(Profile->Logbook[i],22+i*26,1,White);
  Line(FString::Join(Profile->Badges,TEXT("  ·  ")),166,.9f,A);
  Line(FString::Printf(TEXT("Lengste %d   /   Ess %d   /   %.1f km/t"),Profile->MaxRally,Profile->AceTotal,Profile->Fastest),199,1,White);
  Line(TEXT("L    Tilbake"),242,1,White);return;
 }
 if(Menu){
  DrawRect(FLinearColor(.004f,.011f,.022f,.56f),0,0,W,H);
  const float Mid=H*.5f;
  auto Panel=[&](float x,float y,float w,float h,FLinearColor col){DrawRect(col,C+x*U,Mid+y*U,w*U,h*U);};
  auto TextAt=[&](const FString& t,float x,float y,float scale,FLinearColor col){Label(t,C+x*U,Mid+y*U,scale,col);};
  FLinearColor Slate(.022f,.054f,.085f,1),Soft(.58f,.72f,.82f,1);
  Panel(-310,-213,620,426,Ink);
  Panel(-310,-213,452,4,A);Panel(142,-213,168,4,B);
  TextAt(TEXT("R A L L Y"),-150,-181,2.3f,White);
  TextAt(TEXT("B O R D T E N N I S"),-150,-126,.95f,A);
  if(Profile){
   const TCHAR* Divisions[]={TEXT("Bronse"),TEXT("Sølv"),TEXT("Gull"),TEXT("Platina"),TEXT("Diamant"),TEXT("Mester"),TEXT("Legende")};
   const int32 TierIndex=FMath::Clamp(URallyProfile::Tier(Profile->Rating),0,20);
   Panel(12,-186,274,84,Slate);
   TextAt(Profile->Ranked<5?FString::Printf(TEXT("Plassering   %d / 5"),Profile->Ranked):FString::Printf(TEXT("%s  %d"),Divisions[TierIndex/3],3-TierIndex%3),149,-175,1.15f,A);
   TextAt(FString::Printf(TEXT("%d Elo    /    Lokal rang"),Profile->Rating),149,-141,1,White);
  }
  Panel(-286,-76,280,54,OnlinePanel?Slate:A);
  Panel(6,-76,280,54,OnlinePanel?A:Slate);
  TextAt(TEXT("Enkeltspiller"),-146,-62,1.28f,OnlinePanel?White:Ink);
  TextAt(TEXT("Flerspiller"),146,-62,1.28f,OnlinePanel?Ink:White);
  if(OnlinePanel){
   TextAt(TEXT("Opprett rom          /          Finn rom"),0,4,1.24f,Soft);
   TextAt(TEXT("Nettspill er ikke tilgjengelig i dette bygget."),0,53,1,White);
  }else{
   TextAt(FString::Printf(TEXT("O   /   %s"),Formats[Format]),0,0,1.15f,White);
   Panel(-139,39,278,46,A);
   TextAt(TEXT("ENTER    Start kamp"),0,50,1.16f,Ink);
  }
  TextAt(TEXT("↑ ↓   Velg spillertype      G   Innstillinger      L   Profil"),0,113,1,Soft);
  TextAt(Muted?TEXT("Y   Lyd av"):TEXT("Y   Lyd på"),0,158,.96f,A);
  return;
 }
 if(ReplayPos>=0){
  Label(FinalReplay?TEXT("MATCHBALL   /   SAKTE FILM"):TEXT("REPRISE   /   TAB for å avslutte"),C,H-75*U,1.35f,A);
  DrawRect(A,C-200*U,H-38*U,400*U*ReplayPos/FMath::Max(1,LastClip.Num()),3*U);
  return;
 }
 if(Winner>=0&&Format==1)Label(FString::Printf(TEXT("Rangering    %+d    /    L  Profil"),Delta),C,H-170*U,1.4f,Delta>=0?A:B);
 if(!LaunchApplied||!Live)Label(View==2?TEXT("V   /   BAKFRA"):Third?TEXT("V   /   3. PERSON"):TEXT("V   /   1. PERSON"),W-107*U,30*U,1,White);
 Label(TEXT("DU"),C-139*U,42*U,1.2,A);Label(NetRole?TEXT("RIVAL"):TEXT("CPU"),C+139*U,42*U,1.2,B);
 Label(FString::Printf(TEXT("%02d    :    %02d"),Score[0],Score[1]),C,29*U,2.15,White);
 DrawRect(Server?B:A,C+(Server?118:-160)*U,72*U,42*U,2*U);
 DrawRect(Ink,39*U,85*U,164*U,6*U);
 DrawRect(Stamina<32?B:A,39*U,85*U,1.64f*Stamina*U,6*U);
 if(!NetRole&&LastClip.Num()>0&&!Live)Label(TEXT("TAB    /    Reprise"),W-112*U,H-87*U,1,A);
 if(Feedback>0)Label(FString::Printf(TEXT("%s    %.0f / 100"),*Verdict,Precision),C,141*U,1.4f,Precision>82?A:White);
 const TCHAR* Names[]={TEXT("Drive"),TEXT("Toppspinn"),TEXT("Underskru"),TEXT("Blokk"),TEXT("Smash"),TEXT("Lobb"),TEXT("Flikk"),TEXT("Kort dytt"),TEXT("Sideskru"),TEXT("Backhand")};
 const TCHAR* Serves[]={TEXT("Vanlig"),TEXT("Kort"),TEXT("Lang"),TEXT("Sideskru"),TEXT("Pendel")};
 if(!Live||!LaunchApplied)Label(FString::Printf(TEXT("C  %s   /   J  %s"),Names[Stroke],Serves[ServeType]),C,85*U,.95f,White);
 if(!NetRole)Label(FString::Printf(TEXT("K   Best av %d    |    Sett %d–%d"),Best,Sets[0],Sets[1]),C,110*U,.92f,White);
 if(Practice){
  Label(FString::Printf(TEXT("H   Trening    %.0f rpm    %.1f km/t"),Omega.Size()*9.5493,V.Size()*.036),C,H-146*U,1,White);
  if(Live){
   FVector X=P,Y=V,Z=Omega;
   for(int i=1;i<=180;i++){
    auto HitType=RallyFlight::Advance(X,Y,Z,1./240);
    if(X.Z<65||HitType==RallyFlight::Contact::Net)break;
    if(i%6==0||HitType!=RallyFlight::Contact::Air){
     FVector2D Pixel;
     if(PlayerOwner->ProjectWorldLocationToScreen(X,Pixel,true)){
      float R=HitType==RallyFlight::Contact::Air?2:6;DrawRect(R==2?A:B,Pixel.X-R,Pixel.Y-R,2*R,2*R);
     }
    }
   }
  }
 }
 if(ShowStats||Winner>=0){
  DrawRect(Ink,20*U,H*.27,240*U,182*U);
  auto Stat=[&](FString Value,int Index){Label(Value,140*U,H*.27+(12+Index*23)*U,1,White);};
  Stat(TEXT("KAMPSTATISTIKK    /    U"),0);
  Stat(FString::Printf(TEXT("Ess   %d      Vinnere   %d"),Aces,Winners),1);
  Stat(FString::Printf(TEXT("Egne slagfeil   %d"),Errors),2);
  Stat(FString::Printf(TEXT("Snitt   %.1f    Lengste   %d"),float(TotalShots)/FMath::Max(1,Points),Longest),3);
  Stat(FString::Printf(TEXT("Maksfart   %.1f km/t"),MaxSpeed),4);
  Stat(FString::Printf(TEXT("Maks skru   %.0f rpm"),MaxSpin),5);
  Stat(FString::Printf(TEXT("Poeng spilt   %d"),Points),6);
 }
 FString Msg;
 if(Paused&&!LaunchApplied)Msg=TEXT("P   Fortsett    /    Enter   Meny");
 else if(Winner==0&&Format==3)Msg=Round<2?TEXT("Seier!   R for neste runde"):TEXT("Turneringsseier!");
 else if(NetRole&&Winner>=0)Msg=NetRole==1?(Winner?TEXT("Tap / R for omkamp"):TEXT("Seier / R for omkamp")):(Winner?TEXT("Tap / Venter p\u00e5 verten"):TEXT("Seier / Venter p\u00e5 verten"));
 else if(Winner>=0)Msg=Winner?TEXT("CPU vant    /    R for omkamp"):TEXT("Du vant!    /    R for omkamp");
 else if(!Live&&Delay>0&&Previous>=0)Msg=Previous?(NetRole?TEXT("Poeng til rivalen"):TEXT("Poeng til CPU")):TEXT("Ditt poeng!");
 else if(!Live)Msg=Server?(NetRole?TEXT("Rivalen server"):TEXT("CPU server")):TEXT("Din serve   /   Hold høyre museknapp");
 else Msg=FString::Printf(TEXT("BALLVEKSLING    %02d"),RallyCount);
 DrawRect(Ink,C-200*U,H-125*U,400*U,42*U);
 Label(Msg,C,H-116*U,1.23,White);
 DrawRect(A,C-200*U,H-85*U,400*U*Charge,4*U);
 Label(BlackRubber?TEXT("2   /   Svart +skru"):TEXT("2   /   Rød -skru"),122*U,116*U,.9f,White);
 if(LaunchApplied&&Live)return;
 DrawRect(Ink,0,H-74*U,W,74*U);
 Label(FString::Printf(TEXT("Z / X   %s     |     T   Toppspinn     F   Slice     |     Smash   Lad drive 80%% + hoy ball"),Corner<0?TEXT("Venstre"):Corner>0?TEXT("Hoyre"):TEXT("Velg hjørne")),C,H-59*U,.94f,White);
 Label(TEXT("WASD   Flytt     /     Mus   Sikt     /     Venstre   Lad og slipp     /     Høyre   Auto     /     Q E   Skru     /     V   Kamera     /     P   Pause     /     R   Ny kamp"),C,H-34*U,1.04,White);
}

