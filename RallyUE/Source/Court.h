#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "CourtScene.h"
#include "Court.generated.h"

UCLASS()
class ARallyMode : public AGameModeBase {
 GENERATED_BODY()
public:
 ARallyMode();
};
UCLASS()
class ACourt : public AHUD {
 GENERATED_BODY()
public:
 virtual void BeginPlay() override;
 virtual void EndPlay(const EEndPlayReason::Type Reason) override;
 virtual void Tick(float dt) override;
 virtual void DrawHUD() override;
private:
 FCourtScene Scene;
 AActor* Eye=nullptr;
 void Step(float D);
 void Shot(int Side,bool Service);
 void Point(int Side);
 void Click(float Hz);
 UPROPERTY() TObjectPtr<class UInputMappingContext> Bindings;
 UPROPERTY() TArray<TObjectPtr<class UInputAction>> Actions;
 TArray<FKey> Keys;
 void BindControls();
 bool BlackRubber=true;
 float Sens=1,Zone=.16f,Stamina=100,Dash=0,Dodge=0,SpeedY=0,SpeedX=0,Feedback=0,Precision=0,Vertical=0,BrushX=0,BrushY=0;
 int View=0,Remap=-1,KeyIndex=0;
 bool Invert=false,WasHeld=false;
 FString Verdict;
 int Quality=2, Cap=0;
 float Lens=87;
 bool Settings=false,Sync=false,Temporal=false;
 FRandomStream Rng{1647};
 FVector Omega=FVector::ZeroVector;
 double Remaining=0;
 bool Toss=false,Tape=false,Practice=false;
 int Stroke=0,ServeType=0,Best=1,Sets[2]{},First=0;
 float TossTime=0;
 float Reaction=0,ReadY=0,Reach=126,AiNoise=0,Weak=0,AiTwist=0,MaxSpeed=0,MaxSpin=0;
 int Aces=0,Winners=0,Errors=0,TotalShots=0,Points=0,Longest=0;
 bool ShowStats=false;
 UPROPERTY() TObjectPtr<class URallyProfile> Profile;
 int Format=0,Round=0,Delta=0,Margin=0;
 bool Ladder=false,Committed=false,SaveFailed=false;
 void Record();
 void ResetMatch();
 struct FReplayPose {
  FVector Location;
  FQuat Rotation;
  FTransform Actors[8];
 };
 TArray<FReplayPose> Clip,LastClip;
 float ReplayPos=-1,FrameClock=0;
 int32 WebChannel=0,NetRole=0;
 float Remote[16]{},NetTimer=0,NetAge=100,RemoteBuffer=0,RemoteLift=0,RemoteSeq=0,NetSeq=0,LastSent=0;
 void Exchange(float Dt);
 void RemoteShot(bool IsServe);
 bool LaunchApplied=false,OnlinePanel=false;
 bool Menu=true,Muted=false,FinalReplay=false;
 int ReplayFrames=0;
 void Pose(FReplayPose& Snapshot,bool Read);
 int Mode=2; int Score[2]{},Server=0,Last=0,Bounces=0,RallyCount=0,Winner=-1,Previous=-1;
 float Delay=.4f,Charge=0,Buffer=0,Power=.5f,Corner=0,Cut=0,Aim=0,Lift=0,Move=0,Depth=0,Clock=0,Hit[2]{},PosY[2]{},Spin=0,SideCut=0;
 bool Live=false,Third=false,Paused=false,Serving=false,AutoHit=false,BotTest=false;
 FVector P=FVector::ZeroVector,V=FVector::ZeroVector;
};

