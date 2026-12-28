---
name: blender-character-from-reference
description: Build a fresh, editable Blender character from an image, fit a rig and test the walk and run. Use when the brief calls for new geometry and a new skeleton.
---

# Build a character from a reference image

## Establish the likeness

Read the supplied image and brief. Record the visible silhouette, eye spacing, hair outline, jacket seams and hand pose. List what the image hides. A seated portrait can establish a striped cuff while leaving the jeans and shoes to the brief. For a one-image test, use only that image. Otherwise log each additional reference you consult.

Start a new versioned Blender scene. Match the reference camera before refining the face. Compare a flat silhouette and a lit crop side by side with the source. Check the profile and back for gaps. Fit clothing over a neutral body and test the sleeves at a bent elbow. Use authorized textures and record their sources. Keep render dimensions and texture resolution separate.

## Fit the rig

Fit a metarig to the shoulders, wrists, hips, knees and toe pivots. Generate Rigify if available or document the alternative. Use leg IK to plant the feet and arm FK for a free swing. Weight the jacket, cuffs, hair and shoes. Test a deep knee bend, a curled hand and a raised shoulder. Check eyelids and mouth controls in a close-up. Keep a named action for the reference pose.

## Test movement

For a walk and run at 24 fps, try 24 and 16 frames per cycle. Match frame 25 to 1 for the walk and 17 to 1 for the run. Exclude the duplicate closing pose from playback. Keep separate actions. For a traveling shot, mark acceleration and the first running step. Check a planted toe in world space from a fixed side camera. Review the soles and wrists at contact and release.

## Verify the handoff

Save a new .blend, reopen it with embedded scripts disabled and play the intended action. If available, use scripts/inspect_rig.py with the commands in README.md. Check unweighted vertices and missing files. Measure sole clearance only with two distinct shoe meshes and a known floor height. Review horizontal sliding separately.

Deliver the scene, reference comparison, requested preview and unresolved issues. Record the time of the brief, file save and preview export. State which animation each clip shows and check its decoded duration and resolution.
