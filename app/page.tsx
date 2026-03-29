"use client";

import React, { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Download, FileText, ImagePlus, Plus, Save, Trash2, Upload } from "lucide-react";

type PhotoItem = {
  id: string;
  name: string;
  dataUrl: string;
  caption: string;
};

type SystemType = "water" | "stormwater" | "sewer" | "charged";
type TestType = "cctv" | "jetting" | "flow" | "hydrostatic" | "leak" | "site_conditions";

type TestModule = {
  id: string;
  type: TestType;
  title: string;
  entryPoint: string;
  direction: string;
  outlet: string;
  duration: string;
  visibility: "clear" | "restricted" | "not_accessible";
  notes: string;
  findings: string[];
  photos: PhotoItem[];
  result: string;
  dropRate: string;
  isolationMethod: string;
  excavationConfirmed: boolean;
  recommendation: string;
};

type JobData = {
  reportTitle: string;
  client: string;
  clientRef: string;
  siteAddress: string;
  reportDate: string;
  inspectionDate: string;
  btpsRef: string;
  inspectors: string;
  purpose: string;
  directionsReference: string;
  ownerDirected: boolean;
  ownerNotes: string;
  includeWaterService: boolean;
  waterServiceDescription: string;
  waterServiceResult: string;
  selectedSystems: SystemType[];
  stormwaterDescription: string;
  sewerDescription: string;
  chargedDescription: string;
  articulationStormwater: string;
  articulationSewer: string;
  articulationWater: string;
  modules: TestModule[];
  finalConclusion: string;
  finalRecommendation: string;
  mudMap: PhotoItem | null;
};

const uid = () => Math.random().toString(36).slice(2, 10);

const defaultModule = (type: TestType = "cctv"): TestModule => ({
  id: uid(),
  type,
  title:
    type === "cctv"
      ? "CCTV Inspection"
      : type === "jetting"
      ? "Jetting / Cleaning"
      : type === "flow"
      ? "Flow / Performance Testing"
      : type === "hydrostatic"
      ? "Hydrostatic Testing"
      : type === "leak"
      ? "Leak Detection / Isolation"
      : "Site Conditions / Modifications",
  entryPoint: "",
  direction: "",
  outlet: "",
  duration: "",
  visibility: "clear",
  notes: "",
  findings: [],
  photos: [],
  result: "",
  dropRate: "",
  isolationMethod: "",
  excavationConfirmed: false,
  recommendation: "",
});

const defaultJob: JobData = {
  reportTitle: "BTPS – Inspection Report",
  client: "",
  clientRef: "",
  siteAddress: "",
  reportDate: new Date().toISOString().slice(0, 10),
  inspectionDate: new Date().toISOString().slice(0, 10),
  btpsRef: "",
  inspectors: "",
  purpose: "We were asked to carry out a plumbing and drainage test at the above property. Below are our results.",
  directionsReference: "All directions will be referenced as when viewing the property from the street.",
  ownerDirected: false,
  ownerNotes: "",
  includeWaterService: true,
  waterServiceDescription: "The water service consists of a 25mm poly pipe line from the meter to the inlet to the house.",
  waterServiceResult: "The underground water service was tested to mains pressure and passed with no evidence of leaks at the time of inspection.",
  selectedSystems: ["stormwater", "sewer"],
  stormwaterDescription: "The stormwater service consists of 100mm main and branch lines with 90mm connections to the downpipes.",
  sewerDescription: "The sewer pipework consists of a 100mm DWV with 40 and 50mm DWV connections to floor waste gullies.",
  chargedDescription: "The charged lines were observed and tested as part of this inspection.",
  articulationStormwater: "Articulation was noted in the form of expansion couplings installed at the base of each downpipe.",
  articulationSewer: "Articulation was noted in the form of swivel and expansion couplings.",
  articulationWater: "",
  modules: [defaultModule("cctv"), defaultModule("hydrostatic")],
  finalConclusion: "",
  finalRecommendation: "",
  mudMap: null,
};

const CCTV_FINDINGS = [
  "No defects noted",
  "Break",
  "Crushed pipe",
  "Snapped junction",
  "Blockage",
  "Ponding water",
  "Backfall",
  "Holding water full depth",
  "Sediment in line",
  "Restricted visibility",
  "Incorrect junction direction",
  "Covered yard gully",
  "Altered pipework",
  "Additional yard gully installed",
];

const FLOW_FINDINGS = [
  "Discharges effectively",
  "Does not discharge effectively",
  "Surcharging noted",
  "Overflow at gullies",
  "Water not reaching outlet",
  "Single hose acceptable",
  "Second hose caused surcharge",
  "Air locking suspected",
];

const HYDRO_FINDINGS = [
  "Pass",
  "Fail",
  "Unable to fill line",
  "Small leak on riser",
  "Break confirmed",
  "No other leaks noted",
];

const SITE_FINDINGS = [
  "Buried yard gully",
  "Pipe altered from original position",
  "Branch line reduced in size",
  "Rainwater tank overflow not connected",
  "Pit relocated",
  "Landscaping works altered stormwater",
  "Fence / post interference",
];

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(value + "T00:00:00");
  return date.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function buildSystemParagraph(job: JobData, system: SystemType) {
  const modules = job.modules.filter((m) => {
    if (system === "stormwater") return ["cctv", "jetting", "flow", "leak", "site_conditions"].includes(m.type);
    if (system === "sewer") return ["cctv", "hydrostatic", "leak"].includes(m.type);
    if (system === "charged") return ["cctv", "flow", "leak"].includes(m.type);
    return false;
  });

  const findings = modules.flatMap((m) => m.findings);
  const notes = modules.map((m) => m.notes).filter(Boolean);

  if (system === "stormwater") {
    const paragraphs: string[] = [job.stormwaterDescription];

    const cctv = modules.filter((m) => m.type === "cctv");
    if (cctv.length) {
      const lines = cctv
        .map((m) => {
          const parts = [
            m.entryPoint ? `A CCTV inspection was undertaken through ${m.entryPoint}` : "A CCTV inspection was undertaken",
            m.direction ? `${m.direction}` : "",
            m.outlet ? `tracing the line to ${m.outlet}` : "",
          ].filter(Boolean);
          return parts.join(" ").replace(/\s+/g, " ").trim() + ".";
        })
        .join(" ");
      paragraphs.push(lines);
    }

    if (findings.length) {
      const severe = findings.filter((f) => ["Break", "Crushed pipe", "Snapped junction", "Blockage"].includes(f));
      const moderate = findings.filter((f) => !severe.includes(f) && f !== "No defects noted");
      if (severe.length) {
        paragraphs.push(`During the inspection, the following issues were identified: ${severe.join(", ")}.`);
      }
      if (moderate.length) {
        paragraphs.push(`Additional observations included ${moderate.join(", ")}.`);
      }
      if (findings.every((f) => f === "No defects noted")) {
        paragraphs.push("No other issues with the stormwater installation were noted during the inspection.");
      }
    }

    const flow = modules.filter((m) => m.type === "flow");
    if (flow.length) {
      flow.forEach((m) => {
        const bits = [
          "Flow testing was carried out",
          m.duration ? `for ${m.duration}` : "",
          m.findings.length ? `and ${m.findings.join(", ").toLowerCase()} was noted` : "",
        ].filter(Boolean);
        paragraphs.push(bits.join(" ").replace(/\s+/g, " ").trim() + ".");
      });
    }

    const jetting = modules.filter((m) => m.type === "jetting");
    if (jetting.length) {
      jetting.forEach((m) => {
        const bits = [
          "High-pressure jet cleaning was carried out",
          m.duration ? `for ${m.duration}` : "",
          m.result ? `and ${m.result}` : "",
        ].filter(Boolean);
        paragraphs.push(bits.join(" ").replace(/\s+/g, " ").trim() + ".");
      });
    }

    if (notes.length) paragraphs.push(...notes);
    if (job.articulationStormwater) paragraphs.push(job.articulationStormwater);
    return paragraphs.join("\n\n");
  }

  if (system === "sewer") {
    const paragraphs: string[] = [job.sewerDescription];
    const hasCctv = modules.some((m) => m.type === "cctv");
    const hasHydro = modules.some((m) => m.type === "hydrostatic");

    if (hasCctv && hasHydro) {
      paragraphs.push("A CCTV inspection was carried out down the main line and a hydrostatic test was conducted.");
    } else if (hasCctv) {
      paragraphs.push("A CCTV inspection was carried out down the main line.");
    } else if (hasHydro) {
      paragraphs.push("A hydrostatic test was carried out on the sewer line.");
    }

    const keyFindings = findings.filter((f) => f !== "No defects noted");
    if (!keyFindings.length || findings.includes("Pass")) {
      paragraphs.push("The testing found no issues with the sewer installation at the time of inspection.");
    } else {
      paragraphs.push(`The following issues were identified during testing: ${keyFindings.join(", ")}.`);
    }

    const leak = modules.filter((m) => m.type === "leak");
    leak.forEach((m) => {
      const pieces = [
        "Further leak isolation was carried out",
        m.isolationMethod ? `using ${m.isolationMethod}` : "",
        m.dropRate ? `with a measured drop rate of ${m.dropRate}` : "",
      ].filter(Boolean);
      paragraphs.push(pieces.join(" ").replace(/\s+/g, " ").trim() + ".");
      if (m.excavationConfirmed) {
        paragraphs.push("Excavation was undertaken to confirm the location of the leak.");
      }
    });

    if (notes.length) paragraphs.push(...notes);
    if (job.articulationSewer) paragraphs.push(job.articulationSewer);
    return paragraphs.join("\n\n");
  }

  if (system === "charged") {
    const paragraphs = [job.chargedDescription];
    const leak = modules.filter((m) => m.type === "leak");
    const flow = modules.filter((m) => m.type === "flow");
    if (flow.length) {
      paragraphs.push("The charged system was filled and monitored during the inspection.");
    }
    leak.forEach((m) => {
      const txt = [
        "A leak was monitored within the charged line",
        m.dropRate ? `with the level dropping at approximately ${m.dropRate}` : "",
      ].filter(Boolean);
      paragraphs.push(txt.join(" ").replace(/\s+/g, " ").trim() + ".");
    });
    if (notes.length) paragraphs.push(...notes);
    return paragraphs.join("\n\n");
  }

  return `${job.waterServiceDescription} ${job.waterServiceResult}`;
}

function inferConclusion(job: JobData) {
  if (job.finalConclusion.trim()) return job.finalConclusion.trim();

  const findings = job.modules.flatMap((m) => m.findings);

  if (findings.some((f) => ["Crushed pipe", "Break", "Snapped junction", "Blockage"].includes(f))) {
    return "Based on the above, the system contains a physical defect which is likely to restrict flow and/or allow leakage at the identified location.";
  }
  if (findings.includes("Does not discharge effectively") || findings.includes("Surcharging noted")) {
    return "Based on the above, the system is not discharging effectively and may surcharge during rainfall or use.";
  }
  if (findings.includes("Holding water full depth") || findings.includes("Backfall") || findings.includes("Ponding water")) {
    return "Based on the above, sections of the line are holding water and the system may be affected by grade-related issues in the areas noted.";
  }
  if (findings.includes("Pass") || findings.includes("No defects noted")) {
    return "Based on the above, the system tested appears to be performing as intended at the time of inspection.";
  }
  return "Based on the above, the observations noted during our inspection should be reviewed together with any rectification works required to the areas identified.";
}

function inferRecommendation(job: JobData) {
  if (job.finalRecommendation.trim()) return job.finalRecommendation.trim();
  const findings = job.modules.flatMap((m) => m.findings);

  if (findings.some((f) => ["Crushed pipe", "Break", "Snapped junction"].includes(f))) {
    return "We would recommend that the damaged section of pipework be exposed and repaired, and that the line then be re-checked by CCTV to confirm no further issues are present.";
  }
  if (findings.includes("Blockage")) {
    return "We would recommend that the line be cleared and then re-inspected to confirm whether any further issues are present behind the blockage.";
  }
  if (findings.includes("Holding water full depth") || findings.includes("Backfall")) {
    return "We would recommend further review of the line levels and configuration in the affected area to determine whether sections of the line require re-grading or re-running.";
  }
  return "No further recommendation is made beyond normal maintenance of the system unless further symptoms are observed.";
}

export default function APaRCDrainageReportGenerator() {
  const [job, setJob] = useState<JobData>(defaultJob);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const setField = <K extends keyof JobData>(key: K, value: JobData[K]) => {
    setJob((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSystem = (system: SystemType) => {
    setJob((prev) => ({
      ...prev,
      selectedSystems: prev.selectedSystems.includes(system)
        ? prev.selectedSystems.filter((s) => s !== system)
        : [...prev.selectedSystems, system],
    }));
  };

  const updateModule = (id: string, patch: Partial<TestModule>) => {
    setJob((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const addModule = (type: TestType) => {
    setJob((prev) => ({ ...prev, modules: [...prev.modules, defaultModule(type)] }));
  };

  const removeModule = (id: string) => {
    setJob((prev) => ({ ...prev, modules: prev.modules.filter((m) => m.id !== id) }));
  };

  const toggleFinding = (moduleId: string, finding: string) => {
    setJob((prev) => ({
      ...prev,
      modules: prev.modules.map((m) =>
        m.id !== moduleId
          ? m
          : {
              ...m,
              findings: m.findings.includes(finding)
                ? m.findings.filter((f) => f !== finding)
                : [...m.findings, finding],
            }
      ),
    }));
  };

  const readFiles = async (files: FileList | null) => {
    if (!files?.length) return [] as PhotoItem[];
    const loaded = await Promise.all(
      Array.from(files).map(
        (file) =>
          new Promise<PhotoItem>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: uid(),
                name: file.name,
                dataUrl: String(reader.result),
                caption: "",
              });
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
      )
    );
    return loaded;
  };

  const handleModulePhotos = async (moduleId: string, files: FileList | null) => {
    const loaded = await readFiles(files);
    setJob((prev) => ({
      ...prev,
      modules: prev.modules.map((m) =>
        m.id === moduleId ? { ...m, photos: [...m.photos, ...loaded] } : m
      ),
    }));
  };

  const handleMudMap = async (files: FileList | null) => {
    const loaded = await readFiles(files);
    if (loaded[0]) setField("mudMap", loaded[0]);
  };

  const reportText = useMemo(() => {
    const lines: string[] = [];
    lines.push(job.reportTitle || "BTPS – Inspection Report");
    lines.push(`Date of Report: ${formatDate(job.reportDate)}`);
    lines.push(`Date of Inspection: ${formatDate(job.inspectionDate)}`);
    if (job.btpsRef) lines.push(`BTPS REF: ${job.btpsRef}`);
    if (job.client) lines.push(`CLIENT: ${job.client}`);
    if (job.clientRef) lines.push(`CLIENT REF#: ${job.clientRef}`);
    if (job.siteAddress) lines.push(`SITE ADDRESS: ${job.siteAddress}`);
    if (job.inspectors) lines.push(`INSPECTORS: ${job.inspectors}`);

    lines.push("");
    lines.push(job.purpose);
    if (job.directionsReference) lines.push(job.directionsReference);
    if (job.ownerDirected && job.ownerNotes.trim()) {
      lines.push(`The owner directed us to the area of concern and noted that ${job.ownerNotes.trim()}`);
    }

    if (job.includeWaterService) {
      lines.push("");
      lines.push("WATER SERVICE");
      lines.push(buildSystemParagraph(job, "water"));
    }

    if (job.selectedSystems.includes("stormwater")) {
      lines.push("");
      lines.push("STORMWATER");
      lines.push(buildSystemParagraph(job, "stormwater"));
    }

    if (job.selectedSystems.includes("charged")) {
      lines.push("");
      lines.push("CHARGED SYSTEM");
      lines.push(buildSystemParagraph(job, "charged"));
    }

    if (job.selectedSystems.includes("sewer")) {
      lines.push("");
      lines.push("SEWER");
      lines.push(buildSystemParagraph(job, "sewer"));
    }

    lines.push("");
    lines.push(inferConclusion(job));
    lines.push("");
    lines.push(inferRecommendation(job));
    lines.push("");
    lines.push("END OF REPORT.");

    return lines.join("\n");
  }, [job]);

  const saveJson = () => {
    const blob = new Blob([JSON.stringify(job, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${job.siteAddress || "drainage-report"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadJson = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    const parsed = JSON.parse(text) as JobData;
    setJob(parsed);
  };

  const exportWord = () => {
    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${job.reportTitle}</title>
          <style>
            body { font-family: Aptos, Arial, sans-serif; font-size: 11pt; margin: 32px; color: #111; }
            h1 { font-size: 18pt; margin-bottom: 8px; }
            h2 { font-size: 12pt; background: #123a74; color: white; padding: 6px 10px; margin-top: 20px; }
            .meta p { margin: 2px 0; }
            .para { white-space: pre-wrap; line-height: 1.45; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 12px; }
            .photo img { width: 100%; max-height: 240px; object-fit: contain; border: 1px solid #ccc; }
            .cap { font-size: 10pt; margin-top: 4px; }
            .mud img { width: 100%; max-height: 500px; object-fit: contain; border: 1px solid #ccc; }
          </style>
        </head>
        <body>
          <h1>${job.reportTitle}</h1>
          <div class="meta">
            <p><strong>Date of Report:</strong> ${formatDate(job.reportDate)}</p>
            <p><strong>Date of Inspection:</strong> ${formatDate(job.inspectionDate)}</p>
            ${job.btpsRef ? `<p><strong>BTPS REF:</strong> ${job.btpsRef}</p>` : ""}
            ${job.client ? `<p><strong>CLIENT:</strong> ${job.client}</p>` : ""}
            ${job.clientRef ? `<p><strong>CLIENT REF#:</strong> ${job.clientRef}</p>` : ""}
            ${job.siteAddress ? `<p><strong>SITE ADDRESS:</strong> ${job.siteAddress}</p>` : ""}
          </div>
          <div class="para">${reportText.replace(/\n/g, "<br />")}</div>
          ${job.modules.some((m) => m.photos.length) ? `<h2>PHOTOS</h2>` : ""}
          ${job.modules
            .filter((m) => m.photos.length)
            .map(
              (m) => `
              <h3>${m.title}</h3>
              <div class="grid">
                ${m.photos
                  .map(
                    (p) => `
                    <div class="photo">
                      <img src="${p.dataUrl}" />
                      <div class="cap">${p.caption || p.name}</div>
                    </div>`
                  )
                  .join("")}
              </div>`
            )
            .join("")}
          ${job.mudMap ? `<h2>MUD MAP</h2><div class="mud"><img src="${job.mudMap.dataUrl}" /></div>` : ""}
        </body>
      </html>`;

    const blob = new Blob([html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${job.siteAddress || "drainage-report"}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printPdf = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>${job.reportTitle}</title>
      <style>
      body { font-family: Aptos, Arial, sans-serif; margin: 32px; font-size: 11pt; }
      pre { white-space: pre-wrap; font-family: Aptos, Arial, sans-serif; line-height: 1.45; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      img { width: 100%; max-height: 260px; object-fit: contain; border: 1px solid #ccc; }
      h2 { background:#123a74; color:#fff; padding:6px 10px; }
      </style></head><body>
      <h1>${job.reportTitle}</h1>
      <pre>${reportText}</pre>
      ${job.modules
        .filter((m) => m.photos.length)
        .map(
          (m) => `<h2>${m.title}</h2><div class="grid">${m.photos
            .map((p) => `<div><img src="${p.dataUrl}" /><div>${p.caption || p.name}</div></div>`)
            .join("")}</div>`
        )
        .join("")}
      ${job.mudMap ? `<h2>MUD MAP</h2><img src="${job.mudMap.dataUrl}" />` : ""}
      </body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 500);
  };

  const findingsForType = (type: TestType) => {
    if (type === "cctv") return CCTV_FINDINGS;
    if (type === "flow") return FLOW_FINDINGS;
    if (type === "hydrostatic") return HYDRO_FINDINGS;
    if (type === "site_conditions") return SITE_FINDINGS;
    if (type === "jetting") return ["Large quantity of muddy water discharged", "Water did not clear", "Line cleared sufficiently for further inspection", "No obvious blockage identified"];
    return ["Leak confirmed", "Leak not visible on CCTV", "Excavation confirmed issue", "Joint unsealed", "Slow loss observed"];
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-blue-900 p-6 text-white shadow-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">APaRC / BTPS Drainage Report Generator</h1>
              <p className="mt-2 text-sm text-slate-200">Separate drainage testing app for CCTV, hydrostatic, charged-system and stormwater investigations.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className="rounded-2xl" onClick={saveJson}><Save className="mr-2 h-4 w-4" />Save Job</Button>
              <label className="inline-flex cursor-pointer items-center rounded-2xl bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow">
                <Upload className="mr-2 h-4 w-4" />Load Job
                <input type="file" accept="application/json" className="hidden" onChange={(e) => loadJson(e.target.files?.[0] || null)} />
              </label>
              <Button variant="secondary" className="rounded-2xl" onClick={exportWord}><FileText className="mr-2 h-4 w-4" />Word</Button>
              <Button variant="secondary" className="rounded-2xl" onClick={printPdf}><Download className="mr-2 h-4 w-4" />PDF</Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="builder" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 rounded-2xl">
            <TabsTrigger value="builder" className="rounded-2xl">Builder</TabsTrigger>
            <TabsTrigger value="preview" className="rounded-2xl">Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="builder" className="space-y-6">
            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Report Title", "reportTitle"],
                  ["Client", "client"],
                  ["Client Ref / Job #", "clientRef"],
                  ["Site Address", "siteAddress"],
                  ["BTPS Ref", "btpsRef"],
                  ["Inspectors", "inspectors"],
                ].map(([label, key]) => (
                  <div key={key} className="space-y-2">
                    <Label>{label}</Label>
                    <Input value={String(job[key as keyof JobData] ?? "")} onChange={(e) => setField(key as keyof JobData, e.target.value as never)} />
                  </div>
                ))}
                <div className="space-y-2">
                  <Label>Date of Report</Label>
                  <Input type="date" value={job.reportDate} onChange={(e) => setField("reportDate", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Date of Inspection</Label>
                  <Input type="date" value={job.inspectionDate} onChange={(e) => setField("inspectionDate", e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle>Instruction and Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Purpose / Opening Paragraph</Label>
                  <Textarea value={job.purpose} onChange={(e) => setField("purpose", e.target.value)} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Directions Reference</Label>
                  <Input value={job.directionsReference} onChange={(e) => setField("directionsReference", e.target.value)} />
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox checked={job.ownerDirected} onCheckedChange={(v) => setField("ownerDirected", Boolean(v))} />
                  <Label>Include owner-directed notes</Label>
                </div>
                {job.ownerDirected && (
                  <div className="space-y-2">
                    <Label>Owner Notes</Label>
                    <Textarea value={job.ownerNotes} onChange={(e) => setField("ownerNotes", e.target.value)} rows={3} />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle>Systems Included</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  {([
                    ["stormwater", "Stormwater"],
                    ["sewer", "Sewer"],
                    ["charged", "Charged System"],
                  ] as [SystemType, string][]).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => toggleSystem(value)}
                      className={`rounded-2xl border px-4 py-2 text-sm transition ${job.selectedSystems.includes(value) ? "border-blue-700 bg-blue-50 text-blue-900" : "border-slate-300 bg-white text-slate-700"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <Separator />
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Water Service Description</Label>
                    <Textarea value={job.waterServiceDescription} onChange={(e) => setField("waterServiceDescription", e.target.value)} rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Water Service Result</Label>
                    <Textarea value={job.waterServiceResult} onChange={(e) => setField("waterServiceResult", e.target.value)} rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Stormwater Description</Label>
                    <Textarea value={job.stormwaterDescription} onChange={(e) => setField("stormwaterDescription", e.target.value)} rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Sewer Description</Label>
                    <Textarea value={job.sewerDescription} onChange={(e) => setField("sewerDescription", e.target.value)} rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Charged System Description</Label>
                    <Textarea value={job.chargedDescription} onChange={(e) => setField("chargedDescription", e.target.value)} rows={3} />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Stormwater Articulation</Label>
                    <Textarea value={job.articulationStormwater} onChange={(e) => setField("articulationStormwater", e.target.value)} rows={2} />
                  </div>
                  <div className="space-y-2">
                    <Label>Sewer Articulation</Label>
                    <Textarea value={job.articulationSewer} onChange={(e) => setField("articulationSewer", e.target.value)} rows={2} />
                  </div>
                  <div className="space-y-2">
                    <Label>Water Service Articulation / Notes</Label>
                    <Textarea value={job.articulationWater} onChange={(e) => setField("articulationWater", e.target.value)} rows={2} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-2">
              {([
                ["cctv", "Add CCTV"],
                ["jetting", "Add Jetting"],
                ["flow", "Add Flow Test"],
                ["hydrostatic", "Add Hydrostatic"],
                ["leak", "Add Leak Isolation"],
                ["site_conditions", "Add Site Conditions"],
              ] as [TestType, string][]).map(([type, label]) => (
                <Button key={type} variant="outline" className="rounded-2xl" onClick={() => addModule(type)}>
                  <Plus className="mr-2 h-4 w-4" />{label}
                </Button>
              ))}
            </div>

            <div className="grid gap-6">
              {job.modules.map((module, index) => (
                <Card key={module.id} className="rounded-3xl shadow-sm">
                  <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <div>
                      <CardTitle>{index + 1}. {module.title}</CardTitle>
                      <p className="mt-1 text-sm text-slate-500">Configure the testing method, findings, photos and notes.</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeModule(module.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                      <div className="space-y-2">
                        <Label>Test Type</Label>
                        <Select value={module.type} onValueChange={(v: TestType) => updateModule(module.id, { type: v, title: defaultModule(v).title })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cctv">CCTV</SelectItem>
                            <SelectItem value="jetting">Jetting</SelectItem>
                            <SelectItem value="flow">Flow</SelectItem>
                            <SelectItem value="hydrostatic">Hydrostatic</SelectItem>
                            <SelectItem value="leak">Leak Detection</SelectItem>
                            <SelectItem value="site_conditions">Site Conditions</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Entry Point</Label>
                        <Input value={module.entryPoint} onChange={(e) => updateModule(module.id, { entryPoint: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Direction</Label>
                        <Input value={module.direction} onChange={(e) => updateModule(module.id, { direction: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Outlet / End Point</Label>
                        <Input value={module.outlet} onChange={(e) => updateModule(module.id, { outlet: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Duration</Label>
                        <Input value={module.duration} onChange={(e) => updateModule(module.id, { duration: e.target.value })} placeholder="e.g. 10 minutes / 1 hour" />
                      </div>
                    </div>

                    {module.type !== "site_conditions" && (
                      <div className="space-y-2">
                        <Label>Visibility</Label>
                        <Select value={module.visibility} onValueChange={(v: TestModule["visibility"]) => updateModule(module.id, { visibility: v })}>
                          <SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="clear">Clear</SelectItem>
                            <SelectItem value="restricted">Restricted</SelectItem>
                            <SelectItem value="not_accessible">Not accessible</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-3">
                      <Label>Findings</Label>
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        {findingsForType(module.type).map((finding) => (
                          <label key={finding} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 text-sm">
                            <Checkbox checked={module.findings.includes(finding)} onCheckedChange={() => toggleFinding(module.id, finding)} />
                            <span>{finding}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {module.type === "jetting" && (
                      <div className="space-y-2">
                        <Label>Jetting Result</Label>
                        <Textarea value={module.result} onChange={(e) => updateModule(module.id, { result: e.target.value })} rows={2} />
                      </div>
                    )}

                    {module.type === "leak" && (
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                          <Label>Drop Rate / Leak Rate</Label>
                          <Input value={module.dropRate} onChange={(e) => updateModule(module.id, { dropRate: e.target.value })} placeholder="e.g. 5mm every 5 minutes" />
                        </div>
                        <div className="space-y-2">
                          <Label>Isolation Method</Label>
                          <Input value={module.isolationMethod} onChange={(e) => updateModule(module.id, { isolationMethod: e.target.value })} placeholder="e.g. isolated branch line" />
                        </div>
                        <div className="flex items-center gap-3 self-end rounded-2xl border border-slate-200 p-3">
                          <Checkbox checked={module.excavationConfirmed} onCheckedChange={(v) => updateModule(module.id, { excavationConfirmed: Boolean(v) })} />
                          <Label>Excavation confirmed location</Label>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Notes</Label>
                      <Textarea value={module.notes} onChange={(e) => updateModule(module.id, { notes: e.target.value })} rows={4} />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Photos</Label>
                        <label className="inline-flex cursor-pointer items-center rounded-2xl border border-slate-300 px-4 py-2 text-sm font-medium">
                          <ImagePlus className="mr-2 h-4 w-4" />Add Photos
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            className="hidden"
                            ref={(el) => {
                              fileInputRefs.current[module.id] = el;
                            }}
                            onChange={(e) => handleModulePhotos(module.id, e.target.files)}
                          />
                        </label>
                      </div>
                      {!!module.photos.length && (
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                          {module.photos.map((photo) => (
                            <div key={photo.id} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                              <img src={photo.dataUrl} alt={photo.name} className="h-40 w-full rounded-xl object-cover" />
                              <Input
                                className="mt-3"
                                placeholder="Photo caption"
                                value={photo.caption}
                                onChange={(e) =>
                                  updateModule(module.id, {
                                    photos: module.photos.map((p) => (p.id === photo.id ? { ...p, caption: e.target.value } : p)),
                                  })
                                }
                              />
                              <Button
                                variant="ghost"
                                className="mt-2 w-full"
                                onClick={() =>
                                  updateModule(module.id, { photos: module.photos.filter((p) => p.id !== photo.id) })
                                }
                              >
                                Remove
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="rounded-3xl shadow-sm">
              <CardHeader>
                <CardTitle>Conclusion, Recommendation and Mud Map</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Final Conclusion (optional override)</Label>
                  <Textarea value={job.finalConclusion} onChange={(e) => setField("finalConclusion", e.target.value)} rows={3} placeholder="Leave blank to let the app infer the conclusion from findings." />
                </div>
                <div className="space-y-2">
                  <Label>Final Recommendation (optional override)</Label>
                  <Textarea value={job.finalRecommendation} onChange={(e) => setField("finalRecommendation", e.target.value)} rows={3} placeholder="Leave blank to let the app infer the recommendation from findings." />
                </div>
                <div className="space-y-3">
                  <Label>Mud Map / Site Plan</Label>
                  <label className="inline-flex cursor-pointer items-center rounded-2xl border border-slate-300 px-4 py-2 text-sm font-medium">
                    <Upload className="mr-2 h-4 w-4" />Upload Mud Map
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMudMap(e.target.files)} />
                  </label>
                  {job.mudMap && (
                    <div className="max-w-xl rounded-2xl border border-slate-200 p-3">
                      <img src={job.mudMap.dataUrl} alt={job.mudMap.name} className="w-full rounded-xl object-contain" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preview">
            <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
              <Card className="rounded-3xl shadow-sm">
                <CardHeader>
                  <CardTitle>Report Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-800">{reportText}</pre>
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="rounded-3xl shadow-sm">
                  <CardHeader>
                    <CardTitle>Detected Logic</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs uppercase text-slate-500">Auto Conclusion</Label>
                      <p className="mt-1 text-sm text-slate-800">{inferConclusion(job)}</p>
                    </div>
                    <div>
                      <Label className="text-xs uppercase text-slate-500">Auto Recommendation</Label>
                      <p className="mt-1 text-sm text-slate-800">{inferRecommendation(job)}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl shadow-sm">
                  <CardHeader>
                    <CardTitle>Findings Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {Array.from(new Set(job.modules.flatMap((m) => m.findings))).length ? (
                      Array.from(new Set(job.modules.flatMap((m) => m.findings))).map((f) => (
                        <Badge key={f} variant="secondary" className="rounded-xl px-3 py-1">{f}</Badge>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No findings selected yet.</p>
                    )}
                  </CardContent>
                </Card>

                <Card className="rounded-3xl shadow-sm">
                  <CardHeader>
                    <CardTitle>Photos Loaded</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-700">{job.modules.reduce((acc, m) => acc + m.photos.length, 0)} test photos loaded</p>
                    <p className="text-sm text-slate-700">Mud map: {job.mudMap ? "attached" : "not attached"}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
