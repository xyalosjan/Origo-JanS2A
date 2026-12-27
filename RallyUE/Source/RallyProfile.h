#pragma once
#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "RallyProfile.generated.h"

UCLASS()
class URallyProfile : public USaveGame {
 GENERATED_BODY()
public:
 UPROPERTY(SaveGame) int32 Rating=1000;
 UPROPERTY(SaveGame) int32 Ranked=0;
 UPROPERTY(SaveGame) int32 Wins=0;
 UPROPERTY(SaveGame) int32 Games=0;
 UPROPERTY(SaveGame) int32 Season=1;
 UPROPERTY(SaveGame) int32 Peak=1000;
 UPROPERTY(SaveGame) int32 MaxRally=0;
 UPROPERTY(SaveGame) int32 AceTotal=0;
 UPROPERTY(SaveGame) int32 Day=0;
 UPROPERTY(SaveGame) int32 Cups=0;
 UPROPERTY(SaveGame) float Fastest=0;
 UPROPERTY(SaveGame) TArray<int32> Trend;
 UPROPERTY(SaveGame) TArray<FString> Logbook;
 UPROPERTY(SaveGame) TArray<FString> Badges;
 static int32 Tier(int32 R){return FMath::Clamp((R-600)/75,0,20);}
 int32 Result(bool Won,int32 Level,int32 Margin){
  const int32 Rival=600+Level*265;
  const double Expected=1./(1.+FMath::Pow(10.,(Rival-Rating)/400.));
  const int32 K=Ranked<5?54:27;
  int32 Delta=FMath::RoundToInt(K*((Won?1.:0.)-Expected)*(1.+FMath::Min(10,FMath::Abs(Margin))*.019));
  if(Won)Delta=FMath::Clamp(Delta,0,FMath::Max(0,Rival+140-Rating));
  int32 Old=Rating;
  Rating=FMath::Clamp(Rating+Delta,400,2400);
  Ranked++;Peak=FMath::Max(Peak,Rating);
  Trend.Add(Rating);if(Trend.Num()>28)Trend.RemoveAt(0);
  return Rating-Old;
 }
};
