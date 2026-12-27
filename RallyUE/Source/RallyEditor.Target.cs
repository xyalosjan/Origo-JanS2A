using UnrealBuildTool;
public class RallyEditorTarget : TargetRules {
public RallyEditorTarget(TargetInfo t):base(t){ Type=TargetType.Editor; DefaultBuildSettings=BuildSettingsVersion.V8; ExtraModuleNames.Add("Rally"); }}
