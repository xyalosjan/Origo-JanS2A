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
 Asset(Stage,TEXT("Hall"));
 AddStadiumDetail(Stage,ArenaTrimData);
#if defined(__EMSCRIPTEN__)
 // Direct fill through the indoor roof on WebGPU mobile renderers.
 auto WebKeyLight=NewObject<UDirectionalLightComponent>(Stage);
 WebKeyLight->SetupAttachment(Stage->GetRootComponent());
 WebKeyLight->SetMobility(EComponentMobility::Movable);
 WebKeyLight->SetRelativeRotation(FRotator(-65,27,0));
 WebKeyLight->SetCastShadows(false);
 WebKeyLight->SetIntensity(3.55f);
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
 const TCHAR* Jerseys[]={TEXT("273B58"),TEXT("5D2739"),TEXT("19464B"),TEXT("434B61"),TEXT("1B2438")};
 FRandomStream Seats(4021);
 for(int Section=0;Section<5;Section++){
 auto Fans=NewObject<UInstancedStaticMeshComponent>(Stage);
 Fans->SetupAttachment(Stage->GetRootComponent());
 auto FanMesh=LoadObject<UStaticMesh>(nullptr,TEXT("/Game/Rally/Fan.Fan"));
 if(ensure(FanMesh)){
  Fans->SetStaticMesh(FanMesh); Fans->SetCollisionEnabled(ECollisionEnabled::NoCollision);
  Fans->SetCastShadow(false); Fans->RegisterComponent();
  auto Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Engine/BasicShapes/BasicShapeMaterial.BasicShapeMaterial"));
  for(int i=0;i<FanMesh->GetStaticMaterials().Num();i++){
   auto Name=FanMesh->GetStaticMaterials()[i].MaterialSlotName.ToString();
   if(Name==TEXT("M334864")||Name==TEXT("M475B78"))Name=FString(TEXT("M"))+Jerseys[Section];
   if(Name==TEXT("MA3765C"))Name=Section==1?TEXT("M593D32"):Section==2?TEXT("M88604C"):TEXT("M735043");
   if(auto Mat=Fans->CreateDynamicMaterialInstance(i,Base))
    Mat->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor::FromHex(Name.Mid(1,6))));
  }

  for(int Side:{-1,1})for(int Row=0;Row<4;Row++)for(int Seat=-7;Seat<=7;Seat++){
   if((Seat*Seat+Row*7+Seat*3+Side*2+20)%5!=Section||Seats.FRand()<.23f)continue;
   Fans->AddInstance(FTransform(FRotator(0,-Side*90+Seats.FRandRange(-23,23),0),
    FVector(Seat*50,Side*(307+Row*53),6+54*Row),FVector(Seats.FRandRange(.81f,1.12f))));
  }
 }
 }
 for(int i=0;i<2;i++){
  Body[i]=Group();Bat[i]=Group();Arm[i]=Group();Forearm[i]=Group();
  Asset(Body[i],i?TEXT("Away"):TEXT("Home"));
  if(i)Body[i]->SetActorRotation(FRotator(0,180,0));
  Asset(Bat[i],TEXT("Bat"));if(!AddStadiumDetail(Bat[i],ProGripData))Asset(Bat[i],TEXT("Grip"));
  AddStadiumDetail(Bat[i],BladeTrimData);AddStadiumDetail(Body[i],KitData);
  Asset(Arm[i],TEXT("Arm")); Asset(Forearm[i],TEXT("Arm"));
 }
}
