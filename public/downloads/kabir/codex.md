---
name: blender-cast-from-rig
description: Adapt an existing rigged Blender actor into a distinct cast member while preserving reusable actions. Use for wardrobe changes, character variants and motion checks against a source rig.
---

# Adapt a rigged actor for a new role

## Establish a baseline

Open a trusted source scene with embedded scripts disabled. Record the active armature, bone hierarchy, rest transforms, body scale, deform groups, facial controls, wardrobe switches and action names. Identify the active action and unmuted NLA tracks. Sample the source walk and run at contact, passing and flight poses. Record which motion already exists.

## Make the actor distinct

Work in a new versioned copy. Give edited meshes, materials and actions independent data before changing them. Keep the original actor untouched. Select the most useful references for the new role and record which ones informed the face, silhouette and clothing.

Match the hairline, curls, brows, shoulder width and costume trim. Use authorized fabrics and credit their sources. Test close and full-body views in the same lighting. If changing height or limb proportions, inspect the resulting stride, hand reach and accessory alignment. Preserve bone names and action bindings. Isolate any newly authored corrective animation.

## Exercise the wardrobe and motion

Switch through each intended outfit. Check visibility, duplicate garments, cuff gaps and jacket clipping with bent elbows. Test the actual facial controls, whether driven by materials or shape keys. Inspect IK influence before claiming that a hand or foot is locked.

Replay the saved walk and run actions independently. Compare corresponding bone transforms with the source in armature space. For an in-place loop, check that the closing pose matches frame one and omit that duplicate from the export. For a forward action, measure root travel and planted-foot drift in world space. Report inherited, edited and newly created actions separately.

## Verify the handoff

Reopen the new .blend and confirm the new look and actions survived. If included, run scripts/inspect_rig.py as described in README.md. Check weight coverage and missing links. With both shoes in one mesh, omit the two-sole option. For combined clearance, measure the lowest evaluated vertex across both shoes against the same floor in every frame.

Deliver an outfit sheet, the editable copy and requested playback. Identify later still-only revisions and the actual source of each clip. Report elapsed time for the whole cast task separately from any timed work on this character.
