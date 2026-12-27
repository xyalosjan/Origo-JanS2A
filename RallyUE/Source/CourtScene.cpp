#include "CourtScene.h"
#include "Engine/World.h"
#include "Engine/StaticMesh.h"
#include "Components/StaticMeshComponent.h"
#include "Components/RectLightComponent.h"
#include "Engine/RectLight.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Materials/MaterialInstanceDynamic.h"

#include "Trim.inl"
void FCourtScene::Rubber(int Index,bool Black){
 if(Blade[Index])Blade[Index]->SetRelativeRotation(FRotator(0,Black?0.f:180.f,0));
}
void FCourtScene::Asset(AActor* Parent,const TCHAR* Key){
 FString Path=FString::Printf(TEXT("/Game/Rally/%s.%s"),Key,Key);
 auto Mesh=LoadObject<UStaticMesh>(nullptr,*Path);
 if(!ensure(Mesh))return;
 auto Comp=NewObject<UStaticMeshComponent>(Parent);
 if(FString(Key)==TEXT("Bat"))Blade[Parent==Bat[0]?0:1]=Comp;
 Comp->SetupAttachment(Parent->GetRootComponent());
 Comp->SetStaticMesh(Mesh);
 Comp->SetCollisionEnabled(ECollisionEnabled::NoCollision);
 Comp->RegisterComponent();
 auto Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Rally/M_Surface.M_Surface"));
 if(!Surface)Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
 for(int32 Slot=0;Slot<Mesh->GetStaticMaterials().Num();++Slot){
  FString Name=Mesh->GetStaticMaterials()[Slot].MaterialSlotName.ToString();
  if(Name==TEXT("M116495"))Name=TEXT("M09507B");
  if(Name==TEXT("M344962"))Name=TEXT("M512535");
  if(Name==TEXT("M32465E"))Name=TEXT("M542736");
  if(Name==TEXT("MFFE080"))Name=TEXT("MFFF5DA");
  if(Name==TEXT("MDD3844"))Name=TEXT("MC42038");
  if(Name==TEXT("M233850")||Name==TEXT("M294058"))Name=TEXT("M142136");
  if(Name==TEXT("M17C5AF")&&FString(Key)==TEXT("Hall"))Name=TEXT("M168890");
  auto MID=Comp->CreateDynamicMaterialInstance(Slot,Surface);
  if(MID&&Name.StartsWith(TEXT("M")))MID->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(Name.Mid(1,6))));
 }
 UE_LOG(LogTemp,Display,TEXT("RALLY asset %s %s"),Key,*Mesh->GetBoundingBox().GetSize().ToString());
}
AActor* FCourtScene::Group(){
 auto A=GetWorld()->SpawnActor<AActor>();
 auto Root=NewObject<USceneComponent>(A);
 A->SetRootComponent(Root); Root->RegisterComponent(); return A;
}
void FCourtScene::Build(){
 Stage=Group(); Ball=Group(); Shadow=Group();
 Asset(Ball,TEXT("Ball")); Asset(Ball,TEXT("Logo"));
 Asset(Stage,TEXT("Table")); Asset(Stage,TEXT("Net"));
 Asset(Shadow,TEXT("Contact"));
 if(auto Hall=AddStadiumDetail(Stage,VenueData))Hall->SetCastShadow(false);
 else Asset(Stage,TEXT("Hall"));
#if defined(__EMSCRIPTEN__)
 // Direct fill through the indoor roof on WebGPU mobile renderers.
 auto WebKeyLight=NewObject<UDirectionalLightComponent>(Stage);
 WebKeyLight->SetupAttachment(Stage->GetRootComponent());
 WebKeyLight->SetMobility(EComponentMobility::Movable);
 WebKeyLight->SetRelativeRotation(FRotator(-57,19,0));
 WebKeyLight->SetCastShadows(true);WebKeyLight->SetShadowBias(.72f);
 WebKeyLight->SetDynamicShadowDistanceMovableLight(820.f);
 WebKeyLight->SetDynamicShadowCascades(2);
 WebKeyLight->SetIntensity(3.15f);
 WebKeyLight->RegisterComponent();
#else
 for(int Side:{-1,1})for(int End:{-1,1}){
  auto Lamp=GetWorld()->SpawnActor<ARectLight>(FVector(End*144,Side*140,350),FRotator(-90,90,0));
  auto Light=Lamp->RectLightComponent;
  Light->SetMobility(EComponentMobility::Movable);
  Light->SetSourceWidth(155); Light->SetSourceHeight(32);
  Light->SetIntensity(6400); Light->SetAttenuationRadius(810);
  Light->SetCastShadows(Side==1);
  Light->SetLightColor(End>0?FLinearColor(.82f,.92f,1):FLinearColor(1,.93f,.85f));
 }
#endif
 const char* Sources[]={Gallery0Data,Gallery1Data,Gallery2Data};
 FRandomStream Seats(239);
 for(int K=0;K<3;K++){
  auto Ref=AddStadiumDetail(Stage,Sources[K]);
  if(!Ref)continue;
  auto Fans=NewObject<UInstancedStaticMeshComponent>(Stage);
  Fans->SetupAttachment(Stage->GetRootComponent());
  Fans->SetStaticMesh(Ref->GetStaticMesh());Ref->SetVisibility(false);Ref->SetCastShadow(false);
  Fans->SetCollisionEnabled(ECollisionEnabled::NoCollision);Fans->SetCastShadow(false);
  Fans->RegisterComponent();
  auto Fabric=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
  if(Fabric)for(int Slot=0;Slot<Fans->GetStaticMesh()->GetStaticMaterials().Num();++Slot){
   FString Name=Fans->GetStaticMesh()->GetStaticMaterials()[Slot].MaterialSlotName.ToString();
   if(auto Material=Fans->CreateDynamicMaterialInstance(Slot,Fabric))
    Material->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(Name.Right(6))));
  }
  Gallery.Add(Fans);Rows.AddDefaulted();
  for(int Side:{-1,1})for(int Row=0;Row<5;Row++)for(int Seat=-7;Seat<=7;Seat++){
   int Id=Seat+7+15*Row+(Side==1?75:0);
   FRandomStream Choice(4867+Id*9817);
   if(Choice.RandRange(0,2)!=K||Seats.FRand()<.14f)continue;
   FTransform Pose(FRotator(0,-Side*90+Seats.FRandRange(-14,14)-Side*Seat*3.,0),
    FVector(Seat*54,Side*(300+Row*57),3+49*Row),FVector(Seats.FRandRange(.85f,1.07f)));
   Fans->AddInstance(Pose);Rows.Last().Add(Pose);
  }
 }
 for(int i=0;i<2;i++){
  Body[i]=Group();Bat[i]=Group();Arm[i]=Group();Forearm[i]=Group();
  Feet[i]=Group();Asset(Feet[i],TEXT("Contact"));Feet[i]->SetActorScale3D({8,15,.6});
  if(!i)Body[i]->Tags.Add(TEXT("Home"));
  if(!AddStadiumDetail(Body[i],PlayerData))Asset(Body[i],i?TEXT("Away"):TEXT("Home"));
  if(i)Body[i]->SetActorRotation(FRotator(0,180,0));
  Asset(Bat[i],TEXT("Bat"));if(!AddStadiumDetail(Bat[i],ProGripData))Asset(Bat[i],TEXT("Grip"));
  AddStadiumDetail(Bat[i],BladeTrimData);
  Asset(Arm[i],TEXT("Arm")); Asset(Forearm[i],TEXT("Arm"));
 }
}

void FCourtScene::Crowd(float Time,bool Cheer){
 if(Time<NextUpdate)return;
 NextUpdate=Time+.066f;
 for(int K=0;K<Gallery.Num();K++){
  auto Poses=Rows[K];
  for(int I=0;I<Poses.Num();I++){
   float Seed=I*13.7f+K*4;
   float Motion=FMath::Sin(Time*(1.3f+.14f*(I%6))+Seed);
   float Rise=Cheer&&I%3?FMath::Max(0.f,FMath::Sin(Time*7+Seed))*6:0;
   Poses[I].AddToTranslation(FVector(0,0,.65f*Motion+Rise));
   Poses[I].ConcatenateRotation(FRotator(1.3f*Motion,3*FMath::Sin(Seed+Time),0).Quaternion());
  }
  if(Poses.Num())Gallery[K]->BatchUpdateInstancesTransforms(0,Poses,false,true,true);
 }
}

