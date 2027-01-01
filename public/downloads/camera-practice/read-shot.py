"""TEELI / Platform 02 / read the cameras in your open scene.
Pause playback. In Scripting > Text Editor, open this file and run it.
Windows: Window > Toggle System Console shows the printed report.
This visits eight frames and restores your playhead. Nothing is saved.
"""

import bpy
from bpy_extras.object_utils import world_to_camera_view


def read_shots(scene):
    cuts = sorted((m.frame, m.camera.name) for m in scene.timeline_markers if m.camera)
    if len(cuts) != 3 or [f for f, _ in cuts] != [1, 241, 481]:
        raise ValueError("Check Platform 02. Expected camera markers at 1, 241 and 481.")
    tag = [o for o in scene.objects if o.type == 'FONT' and
           o.data.body == '02' and o.location.y < 0]
    if len(tag) != 1:
        raise ValueError("Could not identify the luggage tag. Open the original kit.")
    r = scene.render
    w = r.resolution_x * r.resolution_percentage // 100
    h = r.resolution_y * r.resolution_percentage // 100
    rows = [
        "PLATFORM 02 / Shot check",
        f"Scene {scene.name}   |   frames {scene.frame_start}-{scene.frame_end}   |   "
        f"{r.fps / r.fps_base:g} fps   |   {w} x {h}",
        "Tag = projected origin of the 02 lettering in pixels from the top left.",
        "A larger Y value puts the tag lower in the picture.",
    ]
    original = scene.frame_current, scene.frame_subframe, scene.camera
    try:
        for i, (start, name) in enumerate(cuts):
            end = cuts[i+1][0] - 1 if i < 2 else scene.frame_end
            rows.extend(["", f"Frames {start}-{end}   /   {name}"])
            for frame in sorted({start, (105, 480, 610)[i], end}):
                scene.frame_set(frame)
                cam = scene.camera
                if cam is None or cam.name != name:
                    raise ValueError(f"Check the camera assigned at frame {frame}.")
                aim = next((c.target for c in cam.constraints if c.type == 'TRACK_TO'
                            and not c.mute and c.influence > 0 and c.target), None)
                dof = cam.data.dof
                focus = dof.focus_object
                if not aim or not focus or not dof.use_dof:
                    raise ValueError(f"Check the aim target and depth of field at {frame}.")
                if frame == start:
                    rows.append(f"  {aim.name}   /   {focus.name}")
                p = world_to_camera_view(scene, cam, tag[0].matrix_world.translation)
                rows.append(f"  {frame:3d}   {cam.data.lens:g} mm   f/{dof.aperture_fstop:g}"
                            f"   aim Z {aim.matrix_world.translation.z:.3f} m"
                            f"   tag X {p.x*w:.2f}   Y {(1-p.y)*h:.2f}")
    finally:
        scene.frame_set(original[0], subframe=original[1])
        if scene.camera != original[2]:
            scene.camera = original[2]
    return "\n".join(rows)


print(read_shots(bpy.context.scene))
