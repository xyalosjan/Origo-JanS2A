using UnrealBuildTool;
public class RallyTarget : TargetRules {
public RallyTarget(TargetInfo t):base(t){ Type=TargetType.Game; DefaultBuildSettings=BuildSettingsVersion.V8; ExtraModuleNames.Add("Rally"); }}
