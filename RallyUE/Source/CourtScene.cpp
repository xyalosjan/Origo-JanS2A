#include "CourtScene.h"
#include "Engine/World.h"
#include "Engine/StaticMesh.h"
#include "Components/StaticMeshComponent.h"
#include "Components/RectLightComponent.h"
#include "Engine/RectLight.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Materials/MaterialInstanceDynamic.h"

void FCourtScene::Asset(AActor* Parent,const TCHAR* Key){
 FString Path=FString::Printf(TEXT("/Game/Rally/%s.%s"),Key,Key);
 auto Mesh=LoadObject<UStaticMesh>(nullptr,*Path);
 if(!ensure(Mesh))return;
 auto Comp=NewObject<UStaticMeshComponent>(Parent);
 Comp->SetupAttachment(Parent->GetRootComponent());
 Comp->SetStaticMesh(Mesh);
 Comp->SetCollisionEnabled(ECollisionEnabled::NoCollision);
 Comp->RegisterComponent();
 auto Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Rally/M_Surface.M_Surface"));
 if(!Surface)Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
 for(int32 Slot=0;Slot<Mesh->GetStaticMaterials().Num();++Slot){
  FString Name=Mesh->GetStaticMaterials()[Slot].MaterialSlotName.ToString();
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
 Asset(Stage,TEXT("Hall"));
#if defined(__EMSCRIPTEN__)
 // Direct fill through the indoor roof on WebGPU mobile renderers.
 auto WebKeyLight=NewObject<UDirectionalLightComponent>(Stage);
 WebKeyLight->SetupAttachment(Stage->GetRootComponent());
 WebKeyLight->SetMobility(EComponentMobility::Movable);
 WebKeyLight->SetRelativeRotation(FRotator(-57,36,0));
 WebKeyLight->SetCastShadows(false);
 WebKeyLight->SetIntensity(4.0f);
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
 auto Fans=NewObject<UInstancedStaticMeshComponent>(Stage);
 Fans->SetupAttachment(Stage->GetRootComponent());
 auto FanMesh=LoadObject<UStaticMesh>(nullptr,TEXT("/Game/Rally/Fan.Fan"));
 if(ensure(FanMesh)){
  Fans->SetStaticMesh(FanMesh); Fans->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  Fans->SetCastShadow(false); Fans->RegisterComponent();
  auto Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
  for(int i=0;i<FanMesh->GetStaticMaterials().Num();i++){
   auto Name=FanMesh->GetStaticMaterials()[i].MaterialSlotName.ToString();
   if(auto Mat=Fans->CreateDynamicMaterialInstance(i,Base))
    Mat->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(Name.Mid(1,6))));
  }
  FRandomStream Seats(4021);
  for(int Side:{-1,1})for(int Row=0;Row<4;Row++)for(int Seat=-7;Seat<=7;Seat++){
   if(Seats.FRand()<.17f)continue;
   Fans->AddInstance(FTransform(FRotator(0,-Side*90+Seats.FRandRange(-12,12),0),
    FVector(Seat*50,Side*(307+Row*53),6+54*Row),FVector(Seats.FRandRange(.84f,1.06f))));
  }
 }
 for(int i=0;i<2;i++){
  Body[i]=Group();Bat[i]=Group();Arm[i]=Group();Forearm[i]=Group();
  Asset(Body[i],i?TEXT("Away"):TEXT("Home"));
  if(i)Body[i]->SetActorRotation(FRotator(0,180,0));
  Asset(Bat[i],TEXT("Bat"));Asset(Bat[i],TEXT("Grip"));
  Asset(Arm[i],TEXT("Arm")); Asset(Forearm[i],TEXT("Arm"));
 }
}
