#pragma once
#include "CoreMinimal.h"

struct FCourtScene {
 UWorld* World=nullptr;
 UWorld* GetWorld() const { return World; }
 void Asset(AActor* Parent,const TCHAR* Key);
 AActor *Stage=nullptr,*Eye=nullptr,*Ball=nullptr,*Shadow=nullptr;
 AActor *Body[2]{},*Bat[2]{},*Arm[2]{},*Forearm[2]{};
 AActor* Group();
 AActor* Feet[2]{};
 TArray<class UInstancedStaticMeshComponent*> Gallery;
 TArray<TArray<FTransform>> Rows;
 float NextUpdate=0,PreviousY[2]{},Stride[2]{},Weight[2]{};
 void Crowd(float Time,bool Cheer);
 class UStaticMeshComponent* Blade[2]{};
 void Rubber(int Index,bool Black);
 void Build();
};
