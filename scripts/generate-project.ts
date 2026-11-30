import fs from "node:fs";
import path from "node:path";
import {
  generateBlenderPythonScript,
  generateFreeCadScript,
  generateFreeOpenSourcePlan,
  generateUnrealEngine5Script,
  generateWavefrontObj,
} from "../shared/opensourceArch";
import type { PlanRequest } from "../src/types/architecture";

const args = process.argv.slice(2);
const promptArg = args.join(" ").trim();

const request: PlanRequest = {
  prompt:
    promptArg ||
    "Cantilevered monolithic concrete & timber courtyard villa with passive cross-ventilation and golden-hour reflection pool.",
  plotSize: "50x80 ft (4,000 sq.ft)",
  facing: "North Facing",
  style: "Tropical Modernism",
  bedrooms: "4 BHK",
  budget: "Premium (Luxury Finishes & Amenities)",
  features: "Double-height living room, courtyard reflection pool, operable timber louvers",
};

const plan = generateFreeOpenSourcePlan(request);
const outDir = path.join(process.cwd(), "exports", plan.projectId);
fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(path.join(outDir, "InDepth_Architecture_Plan.md"), plan.text, "utf8");
fs.writeFileSync(
  path.join(outDir, "archplan_blender.py"),
  generateBlenderPythonScript(request, plan.projectId),
  "utf8"
);
fs.writeFileSync(
  path.join(outDir, "archplan_ue5.py"),
  generateUnrealEngine5Script(request, plan.projectId),
  "utf8"
);
fs.writeFileSync(
  path.join(outDir, "archplan_freecad.py"),
  generateFreeCadScript(request, plan.projectId),
  "utf8"
);
fs.writeFileSync(path.join(outDir, "archplan_model.obj"), generateWavefrontObj(request), "utf8");

const captionMatch = plan.text.match(/# Instagram Caption\s*([\s\S]*)$/i);
if (captionMatch?.[1]) {
  fs.writeFileSync(path.join(outDir, "Instagram_Caption.txt"), captionMatch[1].trim(), "utf8");
}

console.log(`\nGenerated Free Open-Source Architecture Project: ${plan.projectId}`);
console.log(`Output folder: ${outDir}`);
console.log("Files created:");
console.log("  - InDepth_Architecture_Plan.md");
console.log("  - archplan_blender.py   (run: blender -b -P archplan_blender.py -a)");
console.log("  - archplan_ue5.py       (Unreal Engine 5 Python Editor Script)");
console.log("  - archplan_freecad.py   (FreeCAD BIM Macro)");
console.log("  - archplan_model.obj    (Universal 3D Mesh)");
console.log("  - Instagram_Caption.txt\n");
