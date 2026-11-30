# Free Open-Source 3D & BIM Toolchain Guide

Every project generated in **ArchPlan Monolith** (via the web studio, CLI `npm run generate`, or MCP tools) exports ready-to-run files for free, open-source 3D and CAD software.

---

## 1. Blender 4.x (Cycles PBR + Nishita Sky + 9:16 1080×1920 Reel)

1. Download **Blender 4.x** free from [blender.org](https://www.blender.org/).
2. In the **3D & Blender / UE5** tab, click **Download 3D Engine Kit (.zip)** and extract it.
3. **Interactive GUI**:
   - Open Blender → switch to the **Scripting** workspace → Open `archplan_blender.py` → click **Run Script**.
   - Switch Viewport Shading to **Rendered** to inspect Cycles PBR materials and Nishita Physical Sky.
   - Press `Ctrl + F12` to render the animated 10-second 9:16 vertical camera reel.
4. **Headless CLI Render** (fastest, zero GUI overhead):
   ```bash
   blender -b -P archplan_blender.py -a
   ```

---

## 2. Unreal Engine 5 (Lumen Global Illumination + CineCameraActor)

1. Open Unreal Engine 5 (free for indie/architectural visualization).
2. Enable **Python Editor Script Plugin** and **Sequencer Scripting** under **Edit → Plugins** and restart.
3. Go to **Tools → Execute Python Script** and select `archplan_ue5.py`.
4. The script spawns scaled architectural massing (in centimeters), Golden-Hour Directional Light, SkyAtmosphere, Lumen SkyLight, and a 9:16 `CineCameraActor`.

---

## 3. FreeCAD BIM (Parametric Slabs, Walls & IFC Export)

1. Download **FreeCAD** free from [freecad.org](https://www.freecad.org/).
2. Go to **Macro → Macros → Create**, paste `archplan_freecad.py`, and click **Execute**.
3. Export directly to **IFC**, **STEP**, **DXF**, or **STL** for construction drafting.

---

## 4. Wavefront `.obj` Mesh

Import `archplan_model.obj` directly into **Blender**, **Godot**, **FreeCAD**, **MeshLab**, or **Three.js** scenes.
