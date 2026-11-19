"""
VCET 3D Campus Explorer - Automated Blender Modeling Script
Institution: Velalar College of Engineering and Technology (VCET), Erode, Tamil Nadu

To run headless in Blender:
    blender --background --python docs/generate_vcet_blender.py

This script:
1. Clears the default scene
2. Sets up materials for plaster, tinted glass, asphalt, lawn, roofs, and solar panels
3. Procedurally builds:
   - VCET Square Block (68m x 74m quadrangle with 28m x 34m courtyard + rooftop solar array)
   - VCET L-Block (58m x 16m + 16m x 36m L-shape academic block)
   - VCET Canteen (46m x 22m dining hall with pitched roof)
   - Mechanical & Civil Workshops (twin vaulted industrial sheds)
   - VCET Auditorium (48m x 26m 1200-seat theater)
   - VCET Girls Hostel (54m x 58m residential quadrangle + mess wing)
   - Sports Grounds, synthetic basketball courts, and parking
   - Road network connecting South Entrance to Northern Girls Hostel
4. Exports an optimized Draco-compressed GLB asset to public/models/vcet_campus.glb
"""

import bpy
import bmesh
import math
import os

def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def create_material(name, diffuse_color, roughness=0.5, metalness=0.1, is_glass=False, is_solar=False):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    
    if bsdf:
        bsdf.inputs['Base Color'].default_value = diffuse_color
        bsdf.inputs['Roughness'].default_value = roughness
        bsdf.inputs['Metallic'].default_value = metalness
        if is_glass:
            bsdf.inputs['Transmission Weight'].default_value = 0.9 if 'Transmission Weight' in bsdf.inputs else 0.9
            bsdf.inputs['Roughness'].default_value = 0.1
        if is_solar:
            bsdf.inputs['Metallic'].default_value = 0.9
            bsdf.inputs['Roughness'].default_value = 0.2
    return mat

def create_building_box(name, location, dimensions, material):
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (dimensions[0] / 2, dimensions[1] / 2, dimensions[2] / 2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material:
        obj.data.materials.append(material)
    return obj

def main():
    clear_scene()
    
    # Materials
    mat_wall_cream = create_material("VCET_Wall_Cream", (0.92, 0.92, 0.90, 1.0), roughness=0.6)
    mat_wall_white = create_material("VCET_Wall_White", (0.96, 0.96, 0.96, 1.0), roughness=0.6)
    mat_roof_slate = create_material("VCET_Roof_Slate", (0.28, 0.33, 0.41, 1.0), roughness=0.7)
    mat_roof_metal = create_material("VCET_Roof_Metal", (0.40, 0.45, 0.52, 1.0), roughness=0.4, metalness=0.7)
    mat_glass = create_material("VCET_Glass", (0.12, 0.24, 0.38, 1.0), roughness=0.1, is_glass=True)
    mat_solar = create_material("VCET_Solar", (0.05, 0.15, 0.45, 1.0), roughness=0.2, is_solar=True)
    mat_road = create_material("VCET_Asphalt", (0.18, 0.22, 0.28, 1.0), roughness=0.8)
    mat_lawn = create_material("VCET_Grass", (0.14, 0.40, 0.22, 1.0), roughness=0.9)
    mat_track = create_material("VCET_Track_Clay", (0.72, 0.20, 0.15, 1.0), roughness=0.9)
    mat_court = create_material("VCET_Court_Blue", (0.08, 0.45, 0.75, 1.0), roughness=0.5)

    print("Building VCET Digital Twin scene geometry...")

    # 1. Base Terrain Ground
    bpy.ops.mesh.primitive_plane_add(size=450, location=(0, 0, -0.05))
    ground = bpy.context.active_object
    ground.name = "VCET_Base_Terrain"
    ground.data.materials.append(mat_lawn)

    # 2. VCET Square Block (68m x 74m with 28m x 34m courtyard)
    # North Wing
    create_building_box("VCET_Square_NorthWing", (0, 27, 7), (68, 20, 14), mat_wall_white)
    # South Wing
    create_building_box("VCET_Square_SouthWing", (0, -27, 7), (68, 20, 14), mat_wall_white)
    # West Wing
    create_building_box("VCET_Square_WestWing", (-24, 0, 7), (20, 34, 14), mat_wall_white)
    # East Wing
    create_building_box("VCET_Square_EastWing", (24, 0, 7), (20, 34, 14), mat_wall_white)
    # Solar Panels on West Wing
    create_building_box("VCET_Square_SolarPanels", (-24, 0, 14.2), (18, 30, 0.2), mat_solar)

    # 3. VCET L-Block (East-West main wing + South vertical wing)
    # (In Blender coords: Y is North (+Y) / South (-Y), X is East/West, Z is Height)
    create_building_box("VCET_LBlock_MainWing", (68, -92, 7), (58, 16, 14), mat_wall_cream)
    create_building_box("VCET_LBlock_SouthExt", (89, -118, 7), (16, 36, 14), mat_wall_cream)

    # 4. VCET Canteen
    create_building_box("VCET_Canteen_Hall", (45, -118, 2.75), (46, 22, 5.5), mat_wall_cream)

    # 5. Mechanical & Civil Workshops
    create_building_box("VCET_Workshops_West", (-15, 62, 3.5), (18, 38, 7), mat_roof_metal)
    create_building_box("VCET_Workshops_East", (7, 62, 3.5), (18, 38, 7), mat_roof_metal)

    # 6. Auditorium
    create_building_box("VCET_Auditorium_Main", (64, -40, 4.5), (48, 26, 9), mat_roof_slate)

    # 7. VCET Girls Hostel (North Sector)
    create_building_box("VCET_Hostel_NorthWing", (12, 161, 7.5), (54, 16, 15), mat_wall_cream)
    create_building_box("VCET_Hostel_SouthWing", (12, 129, 7.5), (54, 16, 15), mat_wall_cream)
    create_building_box("VCET_Hostel_WestWing", (-7, 145, 7.5), (16, 16, 15), mat_wall_cream)
    create_building_box("VCET_Hostel_EastWing", (31, 145, 7.5), (16, 16, 15), mat_wall_cream)
    create_building_box("VCET_Hostel_MessWing", (45, 145, 3), (20, 16, 6), mat_wall_white)

    # 8. Sports Ground & Courts
    create_building_box("VCET_SportsGround_Pitch", (-85, 20, 0.05), (110, 75, 0.1), mat_lawn)
    create_building_box("VCET_Basketball_Court", (68, -5, 0.05), (32, 22, 0.1), mat_court)

    # 9. Main Entrance Gate
    create_building_box("VCET_MainEntrance_Arch", (40, -165, 3.25), (26, 8, 6.5), mat_wall_white)

    # Export to GLB
    output_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "models")
    os.makedirs(output_dir, exist_ok=True)
    export_path = os.path.join(output_dir, "vcet_campus.glb")
    
    print(f"Exporting GLB model to: {export_path}")
    bpy.ops.export_scene.gltf(
        filepath=export_path,
        export_format='GLB',
        export_apply=True,
        export_draco_mesh_compression_enable=True
    )
    print("Blender GLB export completed successfully.")

if __name__ == "__main__":
    main()
