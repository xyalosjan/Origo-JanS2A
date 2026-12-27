import unreal as u, os
root=os.path.dirname(os.path.abspath(__file__))
lib=u.EditorAssetLibrary
tools=u.AssetToolsHelpers.get_asset_tools()
for file in sorted(os.listdir(root)):
    if not file.endswith(('.fbx','.png')): continue
    if lib.does_asset_exist('/Game/Rally/'+file.split('.')[0]) and not u.SystemLibrary.get_command_line().lower().count('-refreshart'):continue
    t=u.AssetImportTask()
    t.filename=os.path.join(root,file)
    t.destination_path='/Game/Rally'
    t.automated=True;t.replace_existing=True;t.save=True
    if file.endswith('.fbx'):
        op=u.FbxImportUI()
        op.import_mesh=True;op.import_materials=False;op.import_textures=False
        op.import_as_skeletal=False;op.static_mesh_import_data.combine_meshes=True
        op.static_mesh_import_data.auto_generate_collision=False
        t.options=op
    tools.import_asset_tasks([t])
    u.log_warning('RALLYIMPORT '+file+' '+str(t.imported_object_paths))
    for p in t.imported_object_paths:
        obj=lib.load_asset(p)
        if isinstance(obj,u.StaticMesh):
            u.log_warning('RALLYMESH '+str(obj.get_bounding_box())+' '+str([str(m.material_slot_name) for m in obj.static_materials]))
    assert t.imported_object_paths,file

for name,kind in [('Grain_N',u.TextureCompressionSettings.TC_NORMALMAP),('Grain_ORM',u.TextureCompressionSettings.TC_MASKS)]:
    tex=lib.load_asset('/Game/Rally/'+name)
    assert tex, name
    tex.set_editor_property('srgb',False)
    tex.set_editor_property('compression_settings',kind)
    lib.save_loaded_asset(tex)
path='/Game/Rally/M_Surface'
if not lib.does_asset_exist(path):
    mat=tools.create_asset('M_Surface','/Game/Rally',u.Material,u.MaterialFactoryNew())
    E=u.MaterialEditingLibrary
    def expr(cls,y):
        return E.create_material_expression(mat,cls,-450,y)
    col=expr(u.MaterialExpressionVectorParameter,-300)
    col.set_editor_property('parameter_name','Color')
    col.set_editor_property('default_value',u.LinearColor(.25,.28,.33,1))
    assert E.connect_material_property(col,'',u.MaterialProperty.MP_BASE_COLOR)
    for name,kind,y,channels in [('Grain_N',u.MaterialSamplerType.SAMPLERTYPE_NORMAL,0,[('RGB',u.MaterialProperty.MP_NORMAL)]),('Grain_ORM',u.MaterialSamplerType.SAMPLERTYPE_MASKS,350,[('R',u.MaterialProperty.MP_AMBIENT_OCCLUSION),('G',u.MaterialProperty.MP_ROUGHNESS)])]:
        tex=lib.load_asset('/Game/Rally/'+name)
        tex.set_editor_property('srgb',False)
        tex.set_editor_property('compression_settings',u.TextureCompressionSettings.TC_NORMALMAP if y==0 else u.TextureCompressionSettings.TC_MASKS)
        lib.save_loaded_asset(tex)
        sm=expr(u.MaterialExpressionTextureSample,y)
        sm.set_editor_property('texture',tex);sm.set_editor_property('sampler_type',kind)
        for channel,prop in channels:assert E.connect_material_property(sm,channel,prop)
    # The renderer compiles the saved graph at editor load.
    lib.save_loaded_asset(mat)
    u.log_warning('RALLY PBR saved')


