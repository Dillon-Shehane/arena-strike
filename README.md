# Weapon models

Drop real 3D weapon files in this folder and the game uses them instead of the built-in guns.

| Weapon | File name |
|---|---|
| AR-9 | `ar9.glb` |
| VK-7 SMG | `vk7.glb` |
| M12 Shotgun | `m12.glb` |
| DMR-X Sniper | `dmrx.glb` |

A weapon with no file keeps its built-in detailed gun, so you can add them one at a time.

## File requirements
- Format: `.glb` (binary glTF). On Sketchfab, download the "glTF" option; if you get a `.zip` with a `.gltf` plus a `.bin` and textures, put all of those files in this folder, or convert to `.glb` with https://gltf.report
- Do not use Draco or Meshopt compression (the loader does not read it).
- Keep each file small for phones: about 15,000 triangles and under 2 MB is a good target.
- Use models you have the right to use. Your repository is public, so check the licence (CC0 or CC-BY are fine; credit the author for CC-BY). Do not use models ripped from other games.

## Getting the size and direction right
Open `index.html`, find `const MODELS=[`, and adjust the entry for that weapon:

| Setting | What it does |
|---|---|
| `len` | Gun length in game units, muzzle to stock. The defaults match the built-in guns. |
| `rotY` | Degrees to spin the model so the barrel points forward. If the gun looks sideways or backwards, try 90, 180 or 270. |
| `dx`, `dy`, `dz` | Nudge the gun left/right, up/down, forward/back. |
| `scale` | Extra size multiplier. |
| `topY` | Height of the top of the sights. The default lines the sights up with the aim view. |
| `skinMats` | Part of a material name that should take skins, for example `"camo|receiver"`. By default the game guesses. |
| `v` | Raise this number whenever you replace a file, so players download the new one instead of the old copy. |

After changing a file or setting, push to GitHub and let Render redeploy.

# New skins
Gilded Oath, Aurora, Dragonscale and Void Rift are added to the shop once, on the first server start. In the shop, Inspect shows your current gun wearing a skin.
