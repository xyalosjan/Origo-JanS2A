#include "StaticMeshAttributes.h"
#include "MeshDescription.h"
#include "Misc/Base64.h"
#include "Stadium.inl"

// Blender export: RGB then three corners in cm/50, unit normal and UV.
static UStaticMeshComponent* AddStadiumDetail(AActor* Owner,const char* Encoded){
 TArray<uint8> Raw;
 if(!FBase64::Decode(FString(ANSI_TO_TCHAR(Encoded)),Raw)||Raw.IsEmpty()||Raw.Num()%36)return nullptr;
 auto Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Rally/M_Surface.M_Surface"));
 if(!Surface)return nullptr;
 auto Mesh=NewObject<UStaticMesh>(Owner);
 FMeshDescription D;
 FStaticMeshAttributes Attr(D);Attr.Register();
 auto UV=Attr.GetVertexInstanceUVs();UV.SetNumChannels(1);
 auto Norm=Attr.GetVertexInstanceNormals();auto Tan=Attr.GetVertexInstanceTangents();
 auto Sign=Attr.GetVertexInstanceBinormalSigns();auto Pos=Attr.GetVertexPositions();
 TMap<uint32,FPolygonGroupID> Slots;
 for(int32 I=0;I<Raw.Num();I+=36){
  const uint8* P=Raw.GetData()+I;
  uint32 RGB=(P[0]<<16)|(P[1]<<8)|P[2];
  if(!Slots.Contains(RGB)){
   auto G=D.CreatePolygonGroup();
   FName Name(*FString::Printf(TEXT("Trim%06x"),RGB));
   Attr.GetPolygonGroupMaterialSlotNames()[G]=Name;
   uint32 Tint=Encoded==PlayerData&&RGB==0xB51730&&Owner->Tags.Contains(TEXT("Home"))?0x0B818C:RGB;
   auto Mat=UMaterialInstanceDynamic::Create(Surface,Mesh);
   Mat->SetVectorParameterValue(TEXT("Color"),FLinearColor::FromSRGBColor(FColor((Tint>>16)&255,(Tint>>8)&255,Tint&255,255)));
   Mesh->GetStaticMaterials().Add(FStaticMaterial(Mat,Name));
   Slots.Add(RGB,G);
  }
  TArray<FVertexInstanceID> Tri;
  for(int J=0;J<3;J++){
   const uint8* B=P+3+J*11;
   auto Read=[B](int K){return int16(B[K]|(B[K+1]<<8))*.02f;};
   auto V=D.CreateVertex(); Pos[V]=FVector3f(Read(0),Read(2),Read(4));
   auto A=D.CreateVertexInstance(V);Tri.Add(A);
   FVector3f N=FVector3f(int8(B[6]),int8(B[7]),int8(B[8])).GetSafeNormal();
   Norm[A]=N;
   Tan[A]=FVector3f::CrossProduct(N,FMath::Abs(N.Z)>.95f?FVector3f(0,1,0):FVector3f(0,0,1)).GetSafeNormal();
   Sign[A]=1; UV.Set(A,0,FVector2f(B[9]/255.f,B[10]/255.f));
  }
  D.CreateTriangle(Slots[RGB],Tri);
 }
 UStaticMesh::FBuildMeshDescriptionsParams Params;
 Params.bFastBuild=true;Params.bBuildSimpleCollision=false;
 if(!Mesh->BuildFromMeshDescriptions({&D},Params))return nullptr;
 auto Part=NewObject<UStaticMeshComponent>(Owner);
 Part->SetupAttachment(Owner->GetRootComponent());
 Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
 Part->SetStaticMesh(Mesh);Part->RegisterComponent();return Part;
}
