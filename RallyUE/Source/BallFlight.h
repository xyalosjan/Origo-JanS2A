#pragma once
#include "CoreMinimal.h"
namespace RallyFlight {
constexpr double Mass=.0027, Radius=2., Area=.001256637;
constexpr double Drag=.5*1.20*.45*Area/Mass/100.;
enum class Contact { Air, Table, Edge, Tape, Net };
inline Contact Advance(FVector& P,FVector& V,FVector& W,double D){
 const FVector Old=P;
 FVector G=FVector(0,0,-981)-V*(Drag*V.Size())+FVector::CrossProduct(W,V)*.0028;
 P+=V*D+G*(D*D*.5);V+=G*D;W*=1-.19*D;
 if(Old.X*P.X<=0&&Old.X!=P.X){
  auto Hit=FMath::Lerp(Old,P,Old.X/(Old.X-P.X));
  if(FMath::Abs(Hit.Y)<=93.5&&Hit.Z<93.25){
   if(Hit.Z<91.2){ V.X*=-.17; V.Z*=.45; return Contact::Net; }
   P.Z=93.26;V.X*=.78;V.Z=FMath::Abs(V.Z)*.38+36;W*=.65;return Contact::Tape;
  }
 }
 if(Old.Z>78&&P.Z<=78){
  auto Hit=FMath::Lerp(Old,P,(Old.Z-78)/(Old.Z-P.Z));
  double Outside=FMath::Max(FMath::Abs(Hit.X)-137.,FMath::Abs(Hit.Y)-76.25);
  if(Outside>1.9)return Contact::Air;
  FVector Slip(V.X-2*W.Y,V.Y+2*W.X,0);
  FVector Change=(-Slip*.125).GetClampedToMaxSize(.16*1.89*FMath::Abs(V.Z));
  V+=Change; W+=FVector(Change.Y,-Change.X,0)*.75;
  P.Z=78+(78-P.Z)*.89;V.Z*=-.89;
  if(Outside>0){V.Z*=.61; V.Y+=FMath::Sign(Hit.Y)*Outside*32;return Contact::Edge;}
  return Contact::Table;
 }
 return Contact::Air;
}
}
