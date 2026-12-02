import bpy
from pathlib import Path
from io_scene_fbx import import_fbx
bpy.ops.wm.read_factory_settings(use_empty=True)
import_fbx.blen_read_light=lambda *args: bpy.data.lights.new("Unused FBX light","POINT")
p=Path.home()/"Downloads"/"A"/"Breathing Idle.fbx"
bpy.ops.import_scene.fbx(filepath=str(p))
bpy.ops.object.select_all(action="DESELECT")
for o in bpy.context.scene.objects:
    if o.type in {"ARMATURE","MESH"}:
        o.select_set(True)
        if o.animation_data and o.animation_data.action:
            o.animation_data.action.name="Breathing Idle"
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).with_name("Breathing-Idle.glb")),export_format="GLB",use_selection=True,export_animations=True,export_vertex_color="ACTIVE",export_all_influences=True)
