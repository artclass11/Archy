import type { ArchitecturePlanResult, PlanRequest } from "../src/types/architecture";

export interface ParsedArchGeometry {
  widthM: number;
  depthM: number;
  floors: number;
  floorHeightM: number;
  roofOverhangM: number;
  bedroomsCount: number;
  hasPool: boolean;
  hasCourtyard: boolean;
  hasTerrace: boolean;
  hasDoubleHeight: boolean;
  styleKey: "brutalist" | "tropical" | "nordic" | "indian" | "industrial" | "mediterranean";
  concreteHex: string;
  timberHex: string;
  accentHex: string;
}

export interface OpenSourceTemplate {
  id: string;
  name: string;
  category: string;
  tools: string[];
  request: PlanRequest;
}

export const FREE_PROJECT_TEMPLATES: OpenSourceTemplate[] = [
  {
    id: "cliffside-monolith",
    name: "Cliffside Concrete Monolith",
    category: "Coastal Brutalist",
    tools: ["Blender 4.x Cycles", "Unreal Engine 5 Lumen", "FreeCAD BIM"],
    request: {
      prompt:
        "A cantilevered board-formed concrete residence overlooking coastal basalt cliffs, with an internal sunken courtyard, floor-to-ceiling low-iron glass, and smoked oak interiors.",
      plotSize: "60x90 ft (5,400 sq.ft)",
      facing: "West Facing",
      style: "Modern Minimalist",
      bedrooms: "4 BHK",
      budget: "Ultra-Luxury (Bespoke Tectonics)",
      features: "Cantilevered infinity pool, sunken courtyard, double-height living room",
    },
  },
  {
    id: "tropical-courtyard",
    name: "Biophilic Tropical Pavilion",
    category: "Tropical Modernism",
    tools: ["Blender 4.x Cycles", "Unreal Engine 5 Lumen", "Wavefront OBJ"],
    request: {
      prompt:
        "A climate-responsive tropical modernist pavilion organized around a shaded lotus reflection pond, deep overhanging teak eaves, operable louvers, and lime plaster walls.",
      plotSize: "50x80 ft (4,000 sq.ft)",
      facing: "North Facing",
      style: "Tropical Modernism",
      bedrooms: "4 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Central reflection pool, operable timber louvers, terrace garden",
    },
  },
  {
    id: "nordic-timber",
    name: "Nordic Glulam Sanctuary",
    category: "Low-Carbon Timber",
    tools: ["FreeCAD BIM", "Blender 4.x EEVEE", "Unreal Engine 5"],
    request: {
      prompt:
        "A low-carbon Nordic glulam timber and charred cedar sanctuary nestled among evergreens, featuring a clerestory daylight spine, limestone floors, and panoramic forest deck.",
      plotSize: "40x60 ft (2,400 sq.ft)",
      facing: "South Facing",
      style: "Modern Minimalist",
      bedrooms: "3 BHK",
      budget: "Standard (Good Quality Materials)",
      features: "Clerestory daylight spine, timber deck, passive solar glazing",
    },
  },
  {
    id: "contemporary-indian",
    name: "Jaali Courtyard Residence",
    category: "Contemporary Vernacular",
    tools: ["FreeCAD BIM", "Blender 4.x Cycles", "Unreal Engine 5"],
    request: {
      prompt:
        "A contemporary courtyard house featuring perforated terracotta jaali screens, Kota stone flooring, a double-height dining atrium, and passive-cooled shaded verandah terraces.",
      plotSize: "30x40 ft (1,200 sq.ft)",
      facing: "East Facing",
      style: "Contemporary Indian",
      bedrooms: "3 BHK",
      budget: "Premium (Luxury Finishes & Amenities)",
      features: "Vastu courtyard, terracotta jaali facade, terrace garden",
    },
  },
];

export function parseArchitecturalGeometry(request: PlanRequest): ParsedArchGeometry {
  const plot = (request.plotSize || "").toLowerCase();
  let widthM = 10.5;
  let depthM = 14.0;

  const dimMatch = plot.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/);
  if (dimMatch) {
    const rawW = parseFloat(dimMatch[1]);
    const rawD = parseFloat(dimMatch[2]);
    const isMeters = plot.includes("m") && !plot.includes("ft");
    const factor = isMeters ? 1 : 0.3048;
    widthM = Math.max(7, Math.min(28, rawW * factor));
    depthM = Math.max(9, Math.min(36, rawD * factor));
  } else {
    const sqmMatch = plot.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:sqm|m2|m²)/);
    const sqftMatch = plot.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:sq\.?ft|sqft|ft2)/);
    if (sqmMatch) {
      const area = parseFloat(sqmMatch[1].replace(/,/g, ""));
      const side = Math.sqrt(Math.max(60, Math.min(1800, area)));
      widthM = side * 0.85;
      depthM = side * 1.15;
    } else if (sqftMatch) {
      const areaSqm = parseFloat(sqftMatch[1].replace(/,/g, "")) * 0.0929;
      const side = Math.sqrt(Math.max(60, Math.min(1800, areaSqm)));
      widthM = side * 0.85;
      depthM = side * 1.15;
    }
  }

  const bedroomMatch = (request.bedrooms || "3").match(/\d+/);
  const bedroomsCount = bedroomMatch ? Math.max(1, Math.min(6, parseInt(bedroomMatch[0], 10))) : 3;
  const floors = bedroomsCount >= 3 ? 2 : 1;

  const combined = `${request.prompt} ${request.features} ${request.style}`.toLowerCase();
  const hasPool = /pool|water|pond|reflection/.test(combined);
  const hasCourtyard = /courtyard|atrium|garden|patio|court/.test(combined);
  const hasTerrace = /terrace|deck|rooftop|balcony/.test(combined);
  const hasDoubleHeight = /double[- ]?height|atrium|clerestory|loft/.test(combined);

  let styleKey: ParsedArchGeometry["styleKey"] = "brutalist";
  if (/tropical/.test(combined)) styleKey = "tropical";
  else if (/indian|vastu|jaali|terracotta/.test(combined)) styleKey = "indian";
  else if (/industrial|loft/.test(combined)) styleKey = "industrial";
  else if (/mediterranean|spanish|stucco/.test(combined)) styleKey = "mediterranean";
  else if (/nordic|timber|scandinavian|cedar/.test(combined)) styleKey = "nordic";

  const paletteMap: Record<
    ParsedArchGeometry["styleKey"],
    { concreteHex: string; timberHex: string; accentHex: string }
  > = {
    brutalist: { concreteHex: "#8c8d8a", timberHex: "#7c5839", accentHex: "#27272a" },
    tropical: { concreteHex: "#d6cfc2", timberHex: "#8d5b34", accentHex: "#365314" },
    nordic: { concreteHex: "#dcdad3", timberHex: "#b08455", accentHex: "#292524" },
    indian: { concreteHex: "#d5cbbd", timberHex: "#8f4e32", accentHex: "#a85232" },
    industrial: { concreteHex: "#57534e", timberHex: "#6f4e37", accentHex: "#18181b" },
    mediterranean: { concreteHex: "#e6dfd3", timberHex: "#9c6b43", accentHex: "#9a5b3c" },
  };

  const palette = paletteMap[styleKey];

  return {
    widthM: Number(widthM.toFixed(2)),
    depthM: Number(depthM.toFixed(2)),
    floors,
    floorHeightM: hasDoubleHeight ? 3.6 : 3.2,
    roofOverhangM: styleKey === "tropical" || styleKey === "indian" ? 1.4 : 0.9,
    bedroomsCount,
    hasPool,
    hasCourtyard,
    hasTerrace,
    hasDoubleHeight,
    styleKey,
    ...palette,
  };
}

export function generateFreeOpenSourcePlan(request: PlanRequest): ArchitecturePlanResult {
  const geo = parseArchitecturalGeometry(request);
  const projectId = `OS-${Math.floor(10000 + Math.random() * 90000)}`;
  const footprintSqm = Math.round(geo.widthM * geo.depthM * 0.58);
  const totalBuiltSqm = footprintSqm * geo.floors;
  const totalBuiltSqft = Math.round(totalBuiltSqm * 10.764);

  const brief = request.prompt?.trim() || `${request.style} residence on ${request.plotSize}`;
  const materialSummary =
    geo.styleKey === "tropical"
      ? "Board-formed lime plaster, oiled Burmese teak louvers, honed Kota limestone, and anodized bronze mullions"
      : geo.styleKey === "indian"
        ? "Hand-pressed terracotta jaali screens, honed Kota stone, lime-washed masonry, and seasoned teakwood joinery"
        : geo.styleKey === "nordic"
          ? "Cross-laminated Douglas fir glulam, charred cedar cladding, honed basalt stone, and triple-glazed low-iron glass"
          : "Exposed architectural board-formed concrete, smoked European oak, brushed blackened steel, and floor-to-ceiling low-iron glazing";

  const text = `# Project Brief & Site Analysis
**Project ID:** ${projectId} *(Generated with Open-Source Parametric Engine — 100% Free & Local)*  
**Architectural Thesis:** ${brief}

- **Plot Dimensions:** ${request.plotSize} (approx. ${geo.widthM}m × ${geo.depthM}m parametric envelope)
- **Solar Orientation (${request.facing}):** Primary living pavilion and deepest glazing apertures are oriented to harvest morning/ambient indirect daylight while deep ${geo.roofOverhangM}m cantilevered roof eaves mitigate high-angle solar heat gain.
- **Passive Climate Strategy:** Cross-ventilation corridors align windward operable louvers with leeward clerestory exhaust vents${geo.hasCourtyard ? ", anchored by an internal microclimate courtyard" : ""}${geo.hasPool ? " and evaporative cooling water edge" : ""}.
- **Open-Source Toolchain Ready:** Parametric geometry is pre-configured for **Blender 4.x Cycles**, **Unreal Engine 5 Lumen**, **FreeCAD BIM**, and **Wavefront OBJ** export.

# Spatial Zoning & Area Schedule
The plan organizes program into three clear spatial bands: an open social threshold facing the primary garden edge, a sheltered service & vertical circulation spine, and stacked private sleeping suites above. Total built-up footprint is approximately **${totalBuiltSqm} sqm (${totalBuiltSqft.toLocaleString()} sq.ft)** across **${geo.floors} level(s)**.

| Zone / Space | Level | Approx. Dimensions | Area (sq.ft) | Daylight & Ventilation |
| :--- | :--- | :--- | :--- | :--- |
| Arrival Foyer & Water Court | Ground | 12 × 10 ft | 120 | Filtered side glazing, cross-draft |
| ${geo.hasDoubleHeight ? "Double-Height Living Pavilion" : "Main Living Pavilion"} | Ground | 22 × 16 ft | 352 | Full-height low-iron curtain wall |
| Dining Hall & Open Kitchen | Ground | 18 × 14 ft | 252 | Dual-aspect courtyard opening |
| Primary Guest / Ground Suite | Ground | 14 × 13 ft | 182 | Shaded garden corner aperture |
| ${geo.floors > 1 ? `Upper Sleeping Suites (${Math.max(1, geo.bedroomsCount - 1)} Rooms)` : "Additional Bedroom Wing"} | ${geo.floors > 1 ? "Level 01" : "Ground"} | 26 × 16 ft | ${Math.max(1, geo.bedroomsCount - 1) * 195} | Operable timber louver screens |
| ${geo.hasTerrace ? "Cantilevered Terrace Garden" : "Verandah & Utility Core"} | ${geo.floors > 1 ? "Level 01" : "Ground"} | 18 × 12 ft | 216 | Open sky / pergola shading |

# Structural System & Building Envelope
- **Foundation & Plinth:** Reinforced concrete raft/strip footing elevated +0.45m above grade on a monolithic stone plinth for moisture protection and floating shadow-gap aesthetics.
- **Primary Frame:** Cast-in-place architectural concrete shear walls combined with slender steel or glulam secondary beams spanning ${(geo.widthM * 0.62).toFixed(1)}m clear across the living pavilion.
- **Roof & Overhang Assembly:** Flat insulated concrete/timber deck with tapered drainage screed, EPDM waterproofing, and a ${geo.roofOverhangM}m perimeter soffit overhang.
- **Thermal Envelope:** High-mass thermal walls paired with thermally broken aluminum frames and low-emissivity double glazing (SHGC <= 0.28).

# Materials & Finishes Schedule
- **Exterior Primary Facade:** ${materialSummary}
- **Roof Soffits & Shading:** Vertical timber or anodized aluminum brise-soleil fins spaced at 180mm centers
- **Interior Flooring:** Large-format honed limestone / micro-cement slab with recessed brass shadow-gap skirting
- **Ceilings:** Acoustic slatted timber coffers over the living zone; matte lime-plaster elsewhere
- **Hardware & Fixtures:** Matte blackened steel levers, concealed magnetic door frames, linear recessed slot diffusers

# Lighting & Landscape Integration
- **Daylighting:** Clerestory ribbons (${geo.floorHeightM}m soffit height) wash interior concrete and stone surfaces with diffused sky light without harsh glare.
- **Evening Lighting Scenes:** 2700K concealed linear cove grazing along textured walls, low-glare floor wash markers along steps, and warm underwater uplights${geo.hasPool ? " inside the reflection pool" : " at feature trees"}.
- **Landscape & Water:** Permeable gravel drainage borders, native drought-tolerant planting beds, and rainwater harvesting cistern beneath the arrival court.

# Reel Storyboard & Cinematography Script
- **Beat 1 (0.0s–2.5s) — Exterior Approach:** Low-angle 24mm Steadicam push toward the cantilevered ${request.style} facade in golden-hour raking light; crisp shadows stretch across the stone plinth.
- **Beat 2 (2.5s–5.0s) — Living Pavilion Threshold:** Smooth gimbal glide across the threshold into the ${geo.hasDoubleHeight ? "double-height" : "expansive"} living volume as warm interior 2700K light balances twilight sky outside.
- **Beat 3 (5.0s–7.5s) — Tactile Material Detail:** 50mm macro pan over timber louver joinery, stone grain, and glazing mullions as sunlight traces across the surface.
- **Beat 4 (7.5s–10.0s) — Site Wide Reveal:** Ascending 9:16 drone pull-back revealing the full massing, roof geometry, and landscape integration at dusk.

# Architecture Detail Story
At the meeting point of raw stone plinth and cantilevered roof plane, a 25mm recessed shadow reveal separates mass from light—allowing afternoon sun to graze across textured surfaces while sheltered courtyard breezes cool the heart of the home.

# Instagram Caption
${brief}

Designed with open-source parametric architecture tools (Blender Cycles · Unreal Engine 5 · FreeCAD · MCP). Reach out for collaborations & custom studio concepts: @amormagics (https://www.instagram.com/amormagics/)

#architecture #modernarchitecture #parametricdesign #blender3d #unrealengine5 #opensourcearchitecture #architecturalreel #minimalistarchitecture #archplan
`;

  return {
    projectId,
    text,
    heroImage: null,
    interiorImage: null,
    detailImage: null,
    wideShotImage: null,
    sources: [],
    imageWarning: null,
  };
}

function addObjBox(
  lines: string[],
  vertexOffset: { count: number },
  name: string,
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number
) {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const x0 = cx - hx;
  const x1 = cx + hx;
  const y0 = cy - hy;
  const y1 = cy + hy;
  const z0 = cz - hz;
  const z1 = cz + hz;

  lines.push(`o ${name}`);
  const verts = [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y1, z0],
    [x0, y1, z0],
    [x0, y0, z1],
    [x1, y0, z1],
    [x1, y1, z1],
    [x0, y1, z1],
  ];

  for (const [vx, vy, vz] of verts) {
    lines.push(`v ${vx.toFixed(4)} ${vy.toFixed(4)} ${vz.toFixed(4)}`);
  }

  const o = vertexOffset.count;
  const faces = [
    [1, 2, 3, 4],
    [5, 8, 7, 6],
    [1, 5, 6, 2],
    [2, 6, 7, 3],
    [3, 7, 8, 4],
    [4, 8, 5, 1],
  ];

  for (const [a, b, c, d] of faces) {
    lines.push(`f ${o + a} ${o + b} ${o + c} ${o + d}`);
  }

  vertexOffset.count += 8;
}

export function generateWavefrontObj(request: PlanRequest): string {
  const g = parseArchitecturalGeometry(request);
  const bw = g.widthM * 0.68;
  const bd = g.depthM * 0.62;
  const fh = g.floorHeightM;

  const lines: string[] = [
    "# ArchPlan Monolith - Open-Source Parametric 3D Architectural Model",
    `# Style: ${request.style} | Plot: ${request.plotSize} | Units: Meters (Y-up)`,
    "# Contact: https://www.instagram.com/amormagics/",
    "",
  ];

  const offset = { count: 0 };

  // 1. Site Plinth
  addObjBox(lines, offset, "Site_Plinth", 0, 0.22, 0, g.widthM * 0.9, 0.44, g.depthM * 0.9);
  // 2. Ground Floor Living Pavilion
  addObjBox(lines, offset, "Ground_Pavilion", -bw * 0.08, 0.44 + fh / 2, 0, bw, fh, bd);
  // 3. Glazing Curtain Core
  addObjBox(lines, offset, "Curtain_Glazing", bw * 0.34, 0.44 + fh / 2, 0, 0.16, fh - 0.3, bd * 0.86);

  // 4. Upper Cantilevered Volume
  if (g.floors > 1) {
    addObjBox(
      lines,
      offset,
      "Upper_Cantilever_Volume",
      bw * 0.12,
      0.44 + fh + fh * 0.46,
      -bd * 0.06,
      bw * 0.92,
      fh * 0.92,
      bd * 0.78
    );
  }

  // 5. Roof Canopy Overhang
  const roofY = 0.44 + (g.floors > 1 ? fh * 1.92 : fh) + 0.18;
  addObjBox(
    lines,
    offset,
    "Roof_Canopy_Slab",
    0,
    roofY,
    0,
    bw + g.roofOverhangM * 2,
    0.36,
    bd + g.roofOverhangM * 2
  );

  // 6. Architectural Louver Fins
  for (let i = 0; i < 6; i++) {
    const zPos = -bd * 0.35 + i * (bd * 0.14);
    addObjBox(lines, offset, `Timber_Louver_${i + 1}`, -bw * 0.56, 0.44 + fh / 2, zPos, 0.12, fh, 0.32);
  }

  // 7. Reflection Pool / Courtyard Deck
  if (g.hasPool || g.hasCourtyard) {
    addObjBox(lines, offset, "Courtyard_Water_Basin", bw * 0.48, 0.18, bd * 0.1, bw * 0.36, 0.36, bd * 0.65);
  }

  return lines.join("\n");
}

export function generateBlenderPythonScript(request: PlanRequest, projectId: string): string {
  const g = parseArchitecturalGeometry(request);
  const bw = Number((g.widthM * 0.68).toFixed(2));
  const bd = Number((g.depthM * 0.62).toFixed(2));

  return `"""
ArchPlan Monolith — Blender 4.x Parametric Scene & 9:16 Reel Generator
Project ID: ${projectId}
Style: ${request.style} | Plot: ${request.plotSize} | Orientation: ${request.facing}
Open-Source Contact: https://www.instagram.com/amormagics/

How to run (100% Free in Blender):
1. Open Blender 4.x -> Scripting tab -> Open this file -> Click "Run Script"
2. Switch Viewport Shading to Rendered (Cycles or EEVEE Next)
3. Press Ctrl+F12 to render the 10-second 9:16 architectural reel!
"""

import bpy
import math

# 1. Clear existing scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 64
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 240

def make_pbr_material(name, base_color, roughness=0.5, metallic=0.0, transmission=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    return mat

mat_concrete = make_pbr_material("Arch_Concrete", (0.48, 0.48, 0.46), roughness=0.72)
mat_timber   = make_pbr_material("Arch_Timber",   (0.42, 0.25, 0.14), roughness=0.55)
mat_stone    = make_pbr_material("Arch_Limestone",(0.76, 0.72, 0.66), roughness=0.62)
mat_glass    = make_pbr_material("Arch_Glass",    (0.88, 0.94, 0.96), roughness=0.04, transmission=0.92)
mat_water    = make_pbr_material("Arch_Water",    (0.08, 0.22, 0.26), roughness=0.03, transmission=0.85)

def add_box(name, loc, scale, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    return obj

BW = ${bw}
BD = ${bd}
FH = ${g.floorHeightM}
OVERHANG = ${g.roofOverhangM}
FLOORS = ${g.floors}

# 2. Ground Landscape & Plinth
add_box("Site_Terrain", (0, 0, -0.15), (BW * 5.0, BD * 5.0, 0.3), make_pbr_material("Site_Earth", (0.14, 0.16, 0.12), 0.95))
add_box("Stone_Plinth", (0, 0, 0.22), (BW * 1.35, BD * 1.35, 0.44), mat_stone)

# 3. Primary Architectural Volumes
add_box("Ground_Pavilion", (-BW * 0.08, 0, 0.44 + FH / 2), (BW, BD, FH), mat_concrete)
add_box("Curtain_Wall_Glass", (BW * 0.36, 0, 0.44 + FH / 2), (0.12, BD * 0.85, FH - 0.25), mat_glass)

if FLOORS > 1:
    add_box("Upper_Cantilever", (BW * 0.14, -BD * 0.05, 0.44 + FH + FH * 0.46), (BW * 0.92, BD * 0.78, FH * 0.92), mat_stone)

roof_z = 0.44 + (FH * 1.92 if FLOORS > 1 else FH) + 0.18
add_box("Roof_Canopy", (0, 0, roof_z), (BW + OVERHANG * 2, BD + OVERHANG * 2, 0.36), mat_concrete)

# 4. Timber Louver Screen
for i in range(7):
    y_pos = -BD * 0.36 + i * (BD * 0.12)
    add_box(f"Timber_Louver_{i+1}", (-BW * 0.58, y_pos, 0.44 + FH / 2), (0.10, 0.28, FH), mat_timber)

# 5. Courtyard Reflection Pool
add_box("Reflection_Pool", (BW * 0.56, BD * 0.06, 0.14), (BW * 0.38, BD * 0.65, 0.28), mat_water)

# 6. Nishita Physical Sky Lighting
world = bpy.data.worlds.new("ArchPlan_Sky")
scene.world = world
world.use_nodes = True
wnodes = world.node_tree.nodes
wlinks = world.node_tree.links
wnodes.clear()

out_node = wnodes.new("ShaderNodeOutputWorld")
bg_node = wnodes.new("ShaderNodeBackground")
sky_node = wnodes.new("ShaderNodeTexSky")
sky_node.sky_type = 'NISHITA'
sky_node.sun_elevation = math.radians(18.0)
sky_node.sun_rotation = math.radians(52.0)
bg_node.inputs["Strength"].default_value = 0.8
wlinks.new(sky_node.outputs["Color"], bg_node.inputs["Color"])
wlinks.new(bg_node.outputs["Background"], out_node.inputs["Surface"])

# 7. 9:16 Animated Cine Camera Walkthrough
bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 2.2))
target_empty = bpy.context.active_object
target_empty.name = "Camera_Focus"

bpy.ops.object.camera_add(location=(BW * 1.6, -BD * 1.4, 2.6))
cam = bpy.context.active_object
cam.name = "ArchPlan_Reel_Cam"
cam.data.lens = 26
scene.camera = cam

track = cam.constraints.new(type='TRACK_TO')
track.target = target_empty
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

# Keyframe 10s smooth arc sweep
cam.location = (BW * 1.75, -BD * 1.45, 2.4)
cam.keyframe_insert(data_path="location", frame=1)

cam.location = (BW * 0.95, -BD * 0.95, 1.8)
cam.keyframe_insert(data_path="location", frame=120)

cam.location = (-BW * 1.35, -BD * 1.55, 6.2)
cam.keyframe_insert(data_path="location", frame=240)

print("ArchPlan Monolith Blender scene built successfully!")
`;
}

export function generateUnrealEngine5Script(request: PlanRequest, projectId: string): string {
  const g = parseArchitecturalGeometry(request);
  const bwCm = Math.round(g.widthM * 68);
  const bdCm = Math.round(g.depthM * 62);
  const fhCm = Math.round(g.floorHeightM * 100);

  return `"""
ArchPlan Monolith — Unreal Engine 5 Python Editor Utility Script
Project ID: ${projectId}
Style: ${request.style} | Plot: ${request.plotSize} | Orientation: ${request.facing}
Open-Source Contact: https://www.instagram.com/amormagics/

How to run in Unreal Engine 5 (Free):
1. Enable "Python Editor Script Plugin" & "Sequencer Scripting" in Plugins.
2. Tools -> Execute Python Script -> Select this file.
3. Render the generated 9:16 Level Sequence via Movie Render Queue with Lumen GI!
"""

import unreal

editor_actor_sub = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)

def spawn_arch_block(label, loc_cm, scale_vec):
    cube_mesh = unreal.EditorAssetLibrary.load_asset("/Engine/BasicShapes/Cube.Cube")
    actor = editor_actor_sub.spawn_actor_from_class(unreal.StaticMeshActor, unreal.Vector(*loc_cm))
    actor.set_actor_label(label)
    actor.static_mesh_component.set_static_mesh(cube_mesh)
    actor.set_actor_scale3d(unreal.Vector(*scale_vec))
    return actor

# Unreal Basic Cube is 100cm x 100cm x 100cm
BW = ${bwCm} / 100.0
BD = ${bdCm} / 100.0
FH = ${fhCm} / 100.0
FLOORS = ${g.floors}

# 1. Architectural Massing (Centimeters)
spawn_arch_block("ArchPlan_Plinth", (0, 0, 22), (BW * 1.35, BD * 1.35, 0.44))
spawn_arch_block("ArchPlan_GroundPavilion", (-${Math.round(bwCm * 0.08)}, 0, 44 + ${Math.round(fhCm / 2)}), (BW, BD, FH))

if FLOORS > 1:
    spawn_arch_block("ArchPlan_UpperCantilever", (${Math.round(bwCm * 0.14)}, -${Math.round(bdCm * 0.05)}, 44 + ${fhCm} + ${Math.round(fhCm * 0.46)}), (BW * 0.92, BD * 0.78, FH * 0.92))

roof_z = 44 + (${fhCm} * 1.92 if FLOORS > 1 else ${fhCm}) + 18
spawn_arch_block("ArchPlan_RoofCanopy", (0, 0, roof_z), (BW + 1.8, BD + 1.8, 0.36))

# 2. Lumen Sun & Sky Atmosphere
sun = editor_actor_sub.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 1000))
sun.set_actor_label("ArchPlan_GoldenHour_Sun")
sun.set_actor_rotation(unreal.Rotator(-24.0, 42.0, 0.0), False)
sun.light_component.set_intensity(10.0)
sun.light_component.set_atmosphere_sun_light(True)

sky_atmo = editor_actor_sub.spawn_actor_from_class(unreal.SkyAtmosphere, unreal.Vector(0, 0, 0))
sky_atmo.set_actor_label("ArchPlan_SkyAtmosphere")

skylight = editor_actor_sub.spawn_actor_from_class(unreal.SkyLight, unreal.Vector(0, 0, 800))
skylight.set_actor_label("ArchPlan_LumenSkyLight")
skylight.light_component.set_real_time_capture(True)

# 3. 9:16 Vertical CineCameraActor for Reel Render
cine_cam = editor_actor_sub.spawn_actor_from_class(
    unreal.CineCameraActor,
    unreal.Vector(${Math.round(bwCm * 1.55)}, -${Math.round(bdCm * 1.35)}, 220)
)
cine_cam.set_actor_label("ArchPlan_Reel_CineCamera_9x16")
cine_cam.set_actor_rotation(unreal.Rotator(-8.0, 138.0, 0.0), False)
cine_cam.camera_component.filmback.sensor_width = 20.25
cine_cam.camera_component.filmback.sensor_height = 36.0
cine_cam.camera_component.current_focal_length = 28.0

unreal.log("ArchPlan Monolith UE5 Lumen scene & 9:16 CineCamera created!")
`;
}

export function generateFreeCadScript(request: PlanRequest, projectId: string): string {
  const g = parseArchitecturalGeometry(request);
  const wMm = Math.round(g.widthM * 680);
  const dMm = Math.round(g.depthM * 620);
  const hMm = Math.round(g.floorHeightM * 1000);

  return `"""
ArchPlan Monolith — FreeCAD BIM Workbench Parametric Macro
Project ID: ${projectId}
Style: ${request.style} | Plot: ${request.plotSize}
Open-Source Contact: https://www.instagram.com/amormagics/

How to run in FreeCAD (100% Free & Open-Source CAD/BIM):
1. Open FreeCAD -> Macro -> Macros -> Create -> Paste this script -> Execute
2. Export directly to IFC, STEP, DXF, or STL for architectural drafting!
"""

import FreeCAD
import Arch
import Draft

doc = FreeCAD.newDocument("ArchPlan_${projectId.replace(/[^A-Za-z0-9_]/g, "_")}")

# Ground Slab (mm)
slab_rect = Draft.makeRectangle(length=${wMm}, height=${dMm})
slab = Arch.makeStructure(slab_rect)
slab.Height = 300
slab.Label = "Ground_Foundation_Slab"

# Perimeter Architectural Walls
p1 = FreeCAD.Vector(0, 0, 300)
p2 = FreeCAD.Vector(${wMm}, 0, 300)
p3 = FreeCAD.Vector(${wMm}, ${dMm}, 300)
p4 = FreeCAD.Vector(0, ${dMm}, 300)

wall_wire = Draft.makeWire([p1, p2, p3, p4], closed=True)
walls = Arch.makeWall(wall_wire, width=250, height=${hMm})
walls.Label = "Exterior_Envelope_Walls"

# Roof Canopy Overhang
roof_rect = Draft.makeRectangle(length=${wMm + 1800}, height=${dMm + 1800})
roof_rect.Placement.Base = FreeCAD.Vector(-900, -900, ${hMm + 300})
roof_slab = Arch.makeStructure(roof_rect)
roof_slab.Height = 320
roof_slab.Label = "Overhanging_Roof_Canopy"

doc.recompute()
if FreeCAD.GuiUp:
    FreeCADGui.SendMsgToActiveView("ViewFit")
`;
}
