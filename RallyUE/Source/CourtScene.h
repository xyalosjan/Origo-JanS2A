#pragma once
#include "CoreMinimal.h"

struct FCourtScene {
 UWorld* World=nullptr;
 UWorld* GetWorld() const { return World; }
 void Asset(AActor* Parent,const TCHAR* Key);
 AActor *Stage=nullptr,*Eye=nullptr,*Ball=nullptr,*Shadow=nullptr;
 AActor *Body[2]{},*Bat[2]{},*Arm[2]{},*Forearm[2]{};
 AActor* Group();
 void Build();
};
