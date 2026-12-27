using UnrealBuildTool;
public class Rally : ModuleRules { public Rally(ReadOnlyTargetRules t):base(t){PCHUsage=PCHUsageMode.UseExplicitOrSharedPCHs; PublicDependencyModuleNames.AddRange(new[]{"Core","CoreUObject","Engine","InputCore","EnhancedInput","SlateCore","MeshDescription","StaticMeshDescription"});}}
