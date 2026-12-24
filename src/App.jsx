import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com@' + pdfjsLib.version + '/build/pdf.worker.min.mjs';
import React, { useState, useMemo } from 'react';
import Viewer3D from './Viewer3D';
import { Upload, PhoneCall, Sparkles, Compass, Scale, Ruler, FileCheck2, Download, Calendar, Globe } from 'lucide-react';

const SAUDI_FLOORPLANS = {
  modern: {
    name: 'ظپظٹظ„ط§ ظ…ظˆط¯ط±ظ† ط¨ط®طµظˆطµظٹط© ط³ط¹ظˆط¯ظٹط© (ظ…ط¬ظ„ط³ ظ…ظ†ظپطµظ„ + طµط§ظ„ط© ط¹ط§ط¦ظ„ظٹط©)',
    area: 450, w: 18, d: 25,
    walls: [
      [-8, -10, 8, -10], [8, -10, 8, 10], [8, 10, -8, 10], [-8, 10, -8, -10],
      [-8, -2, 2, -2], [2, -2, 2, -10],
      [-8, 4, 0, 4], [0, 4, 0, 10], [3, 2, 3, 10]
    ]
  },
  duplex: {
    name: 'ط¯ظˆط¨ظ„ظƒط³ ط°ظƒظٹ ظ…طھظƒط§ظ…ظ„ (ط§ط³طھط؛ظ„ط§ظ„ ظ…ط«ط§ظ„ظٹ ظ„ظ„ظ…ط³ط§ط­ط©)',
    area: 350, w: 14, d: 25,
    walls: [
      [-6, -9, 6, -9], [6, -9, 6, 9], [6, 9, -6, 9], [-6, 9, -6, -9],
      [-6, -1.5, 6, -1.5], [0, -9, 0, -1.5],
      [-6, 3.5, 1, 3.5], [1, 3.5, 1, 9]
    ]
  },
  palace: {
    name: 'ظپظٹظ„ط§ ظپط³ظٹط­ط© ظ…ظ„ظƒظٹط© (ظ…ط¬ظ„ط³ط§ظ† + ط¬ظ†ط§ط­ ط¶ظٹط§ظپط© + طµط§ظ„ط© ظƒط¨ط±ظ‰)',
    area: 750, w: 25, d: 30,
    walls: [
      [-10.5, -12, 10.5, -12], [10.5, -12, 10.5, 12], [10.5, 12, -10.5, 12], [-10.5, 12, -10.5, -12],
      [-10.5, -3, 3, -3], [3, -3, 3, -12], [-2, -3, -2, -12],
      [-10.5, 4.5, 2, 4.5], [2, 4.5, 2, 12], [4.5, 2, 10.5, 2], [4.5, 2, 4.5, 12]
    ]
  }
};
const DEFAULT_VILLA_WALLS = [
  [-8, -10, 8, -10], [8, -10, 8, 10], [8, 10, -8, 10], [-8, 10, -8, -10],
  [-8, -2, 2, -2], [2, -2, 2, -10],
  [-8, 4, 0, 4], [0, 4, 0, 10], [3, 2, 3, 10]
];

const SAUDI_PRICES_REF = [
  { name: 'ط­ط¯ظٹط¯ طھط³ظ„ظٹط­ ط³ط§ط¨ظƒ (12 - 16 ظ…ظ…)', unit: 'ط·ظ†', price: '3,125 ط±.ط³', source: 'ظ…ط¤ط´ط± ظ…ظˆط§ط¯ ط§ظ„ط¨ظ†ط§ط، - ط§ظ„ط³ط¹ظˆط¯ظٹط©' },
  { name: 'ط®ط±ط³ط§ظ†ط© ط¬ط§ظ‡ط²ط© ظ…ظ‚ط§ظˆظ…ط© (350 ظƒط¬ظ…)', unit: 'ظ…آ³', price: '225 ط±.ط³', source: 'ظ…طµط§ظ†ط¹ ط§ظ„ط´ط±ظ‚ظٹط© ظˆط§ظ„ط±ظٹط§ط¶' },
  { name: 'ط¨ظ„ظƒ ط¨ط±ظƒط§ظ†ظٹ ظ…ط¹ط²ظˆظ„ (20أ—20أ—40)', unit: 'ط£ظ„ظپ ط¨ظ„ظƒط©', price: '3,650 ط±.ط³', source: 'ظ…ط·ط§ط¨ظ‚ ظ„ظƒظˆط¯ ط§ظ„ط¨ظ†ط§ط، SBC' },
  { name: 'ط£ط³ظ…ظ†طھ ط¨ظˆط±طھظ„ط§ظ†ط¯ظٹ ط¹ط§ط¯ظٹ / ظ…ظ‚ط§ظˆظ…', unit: 'ظƒظٹط³ 50 ظƒط¬ظ…', price: '16.5 ط±.ط³', source: 'ط§ظ„ظ‡ظٹط¦ط© ط§ظ„ط¹ط§ظ…ط© ظ„ظ„ط¥ط­طµط§ط،' },
];

export default function App() {
  const [lang, setLang] = useState('ar');
  const [wallSegments, setWallSegments] = useState(DEFAULT_VILLA_WALLS);
  const [fileName, setFileName] = useState('ظ†ظ…ظˆط°ط¬ ظپظٹظ„ط§ ظ…ظˆط¯ط±ظ† ط¬ط§ظ‡ط² (450 ظ…آ²)');
  const [activeFloor, setActiveFloor] = useState(0);
  const [isSkeletonMode, setIsSkeletonMode] = useState(false);
  const [floorType, setFloorType] = useState('marble');
  const [wallColor, setWallColor] = useState('#f8fafc');
  const [landWidth, setLandWidth] = useState(20);
  const [landDepth, setLandDepth] = useState(25);
  const [streetWidth, setStreetWidth] = useState(15);
  const [smartText, setSmartText] = useState('ط£ط±ط¶ 500 ظ…طھط± ط¯ظˆط±ظٹظ† ظˆظ…ظ„ط­ظ‚ طھط³ظ„ظٹظ… ظ…ظپطھط§ط­ طھط´ط·ظٹط¨ ظ…طھظˆط³ط· ظ…ط¹ ط³ظˆط± ظˆط®ط²ط§ظ†');
  const [contractType, setContractType] = useState('turnkey');
  const [region, setRegion] = useState('eastern');
  const [landArea, setLandArea] = useState(500);
  const [buildRatio, setBuildRatio] = useState(60);
  const [floorsCount, setFloorsCount] = useState(2);
  const [hasAnnex, setHasAnnex] = useState(true);
  const [hasBasement, setHasBasement] = useState(false);
  const [finishLevel, setFinishLevel] = useState('medium');
  const [hasFence, setHasFence] = useState(true);
  const [hasTank, setHasTank] = useState(true);
  const [hasPool, setHasPool] = useState(false);
  const [hasElevator, setHasElevator] = useState(false);
  const [includeVAT, setIncludeVAT] = useState(true);
  const [contingency, setContingency] = useState(7);
  const [competitorQuote, setCompetitorQuote] = useState(2500000);
  const [budgetInput, setBudgetInput] = useState(1200000);

  const applyDimensions = (w, d, st) => {
    setLandWidth(w); setLandDepth(d); setStreetWidth(st);
    const total = Math.round(w * d);
    setLandArea(total);
    const frontSetback = Math.max(3, st / 5);
    const maxGround = Math.max(0, w - 4) * Math.max(0, d - frontSetback - 2);
    const ratio = total > 0 ? Math.min(75, Math.max(40, Math.round((maxGround / total) * 100))) : 60;
    setBuildRatio(ratio);
  };

  const frontSetback = Math.max(3, streetWidth / 5);
  const maxAllowedGround = Math.round(Math.max(0, landWidth - 4) * Math.max(0, landDepth - frontSetback - 2));

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const lower = file.name.toLowerCase();

    if (lower.endsWith('.dxf')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parser = new DxfParser();
          const dxf = parser.parseSync(event.target.result);
          const rawLines = [];

          const collectEntities = (entities, offsetX = 0, offsetY = 0, scaleX = 1, scaleY = 1) => {
            (entities || []).forEach((ent) => {
              if (ent.type === 'LINE' && ent.vertices?.length >= 2) {
                const [v1, v2] = ent.vertices;
                rawLines.push([v1.x * scaleX + offsetX, v1.y * scaleY + offsetY, v2.x * scaleX + offsetX, v2.y * scaleY + offsetY]);
              } else if ((ent.type === 'LWPOLYLINE' || ent.type === 'POLYLINE') && ent.vertices?.length >= 2) {
                for (let i = 0; i < ent.vertices.length - 1; i++) {
                  const v1 = ent.vertices[i], v2 = ent.vertices[i + 1];
                  rawLines.push([v1.x * scaleX + offsetX, v1.y * scaleY + offsetY, v2.x * scaleX + offsetX, v2.y * scaleY + offsetY]);
                }
                if (ent.shape && ent.vertices.length > 2) {
                  const v1 = ent.vertices[ent.vertices.length - 1], v2 = ent.vertices[0];
                  rawLines.push([v1.x * scaleX + offsetX, v1.y * scaleY + offsetY, v2.x * scaleX + offsetX, v2.y * scaleY + offsetY]);
                }
              } else if (ent.type === 'INSERT' && ent.name && dxf.blocks?.[ent.name]?.entities) {
                const pos = ent.position || { x: 0, y: 0 };
                collectEntities(dxf.blocks[ent.name].entities, pos.x + offsetX, pos.y + offsetY, ent.xScale || 1, ent.yScale || 1);
              }
            });
          };

          collectEntities(dxf.entities);

          if (rawLines.length > 0) {
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            rawLines.forEach(([x1, y1, x2, y2]) => {
              minX = Math.min(minX, x1, x2); minY = Math.min(minY, y1, y2);
              maxX = Math.max(maxX, x1, x2); maxY = Math.max(maxY, y1, y2);
            });
            const rawW = Math.max(1, maxX - minX);
            const rawD = Math.max(1, maxY - minY);
            // تحويل وحدات الرسم (مم أو سم أو متر) إلى أمتار واقعية
            let unitFactor = 1;
            if (Math.max(rawW, rawD) > 2000) unitFactor = 0.001;
            else if (Math.max(rawW, rawD) > 200) unitFactor = 0.01;

            const realW = Math.max(10, Math.min(80, Math.round(rawW * unitFactor)));
            const realD = Math.max(12, Math.min(100, Math.round(rawD * unitFactor)));

            const span = Math.max(rawW, rawD) || 1;
            const scale = 22 / span;
            const cx = (minX + maxX) / 2;
            const cy = (minY + maxY) / 2;
            const normalized = rawLines
              .map(([x1, y1, x2, y2]) => [(x1 - cx) * scale, (y1 - cy) * scale, (x2 - cx) * scale, (y2 - cy) * scale])
              .filter(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1) > 0.2)
              .slice(0, 800);

            if (normalized.length > 0) {
              setWallSegments(normalized);
              applyDimensions(realW, realD, streetWidth);
              return;
            }
          }
          alert('تم قراءة الملف ولكن لم يتم العثور على جدران. تأكد من حفظ الملف بصيغة AutoCAD 2013 DXF.');
        } catch (err) {
          alert('خطأ في قراءة ملف DXF: ' + err.message);
        }
      };
      reader.readAsText(file);
    } else if (lower.endsWith('.pdf')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(1);
        const textContent = await page.getTextContent();
        const fullText = textContent.items.map((it) => it.str).join(' ');

        // استخراج المساحة أو الأبعاد من نص الـ PDF تلقائيا
        const dimMatch = fullText.match(/(\d{2}(?:\.\d+)?)\s*[xX×*]\s*(\d{2}(?:\.\d+)?)/);
        const areaMatch = fullText.match(/(\d{3,4})\s*(?:م2|م²|متر|sqm|m2)/i);

        let detectedW = 20, detectedD = 25;
        if (dimMatch) {
          detectedW = Math.round(Number(dimMatch[1]));
          detectedD = Math.round(Number(dimMatch[2]));
        } else if (areaMatch) {
          const area = Number(areaMatch[1]);
          detectedW = Math.round(Math.sqrt(area * 0.8));
          detectedD = Math.round(area / detectedW);
        }

        // استخراج الخطوط الهندسية المتجهة من صفحة الـ PDF
        const opList = await page.getOperatorList();
        const pdfLines = [];
        let curX = 0, curY = 0;
        for (let i = 0; i < opList.fnArray.length; i++) {
          const fn = opList.fnArray[i];
          const args = opList.argsArray[i];
          if (fn === pdfjsLib.OPS.moveTo) {
            curX = args[0]; curY = args[1];
          } else if (fn === pdfjsLib.OPS.lineTo) {
            pdfLines.push([curX, curY, args[0], args[1]]);
            curX = args[0]; curY = args[1];
          } else if (fn === pdfjsLib.OPS.rectangle) {
            const [x, y, w, h] = args;
            pdfLines.push([x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]);
          }
        }

        if (pdfLines.length >= 6) {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          pdfLines.forEach(([x1, y1, x2, y2]) => {
            minX = Math.min(minX, x1, x2); minY = Math.min(minY, y1, y2);
            maxX = Math.max(maxX, x1, x2); maxY = Math.max(maxY, y1, y2);
          });
          const span = Math.max(maxX - minX, maxY - minY) || 1;
          const scale = 22 / span;
          const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
          const normalized = pdfLines
            .map(([x1, y1, x2, y2]) => [(x1 - cx) * scale, -(y1 - cy) * scale, (x2 - cx) * scale, -(y2 - cy) * scale])
            .filter(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1) > 0.3)
            .slice(0, 700);
          if (normalized.length > 0) setWallSegments(normalized);
        }
        applyDimensions(detectedW, detectedD, streetWidth);
      } catch (err) {
        alert('تعذر تحليل ملف PDF تأكد أنه مخطط هندسي غير محمي.');
      }
    }
  };

  const parseSmartPrompt = () => {
    const areaMatch = smartText.match(/(\d{3,4})/);
    if (areaMatch) setLandArea(Number(areaMatch[1]));
    if (smartText.includes('ط«ظ„ط§ط«') || smartText.includes('3')) setFloorsCount(3);
    else if (smartText.includes('ط¯ظˆط±ظٹظ†') || smartText.includes('2')) setFloorsCount(2);
    else if (smartText.includes('ط¯ظˆط± ظˆط§ط­ط¯')) setFloorsCount(1);
    setHasAnnex(smartText.includes('ظ…ظ„ط­ظ‚'));
    setHasBasement(smartText.includes('ظ‚ط¨ظˆ'));
    if (smartText.includes('ظپط§ط®ط±')) setFinishLevel('luxury');
    else if (smartText.includes('ط§ظ‚طھطµط§ط¯ظٹ')) setFinishLevel('economy');
    else setFinishLevel('medium');
    if (smartText.includes('ط¹ط¸ظ…')) setContractType('bone_materials');
    else setContractType('turnkey');
  };

  const calc = useMemo(() => {
    const groundArea = landArea * (buildRatio / 100);
    const upperArea = floorsCount >= 2 ? groundArea : 0;
    const thirdArea = floorsCount >= 3 ? groundArea : 0;
    const annexArea = hasAnnex ? groundArea * 0.4 : 0;
    const basementArea = hasBasement ? groundArea : 0;
    const totalBuildArea = Math.round(groundArea + upperArea + thirdArea + annexArea + basementArea);
    const effectiveBoneArea = groundArea + upperArea + thirdArea + annexArea + (basementArea * 2.5);
    const concreteM3 = Math.round(effectiveBoneArea * 0.46);
    const steelTons = Number((effectiveBoneArea * 0.045).toFixed(1));
    const blocksCount = Math.round(effectiveBoneArea * 40);
    const regionFactor = region === 'riyadh' ? 1.04 : region === 'western' ? 1.02 : 1.0;
    let boneMaterialCost = Math.round(effectiveBoneArea * 510 * regionFactor);
    let boneLaborCost = Math.round(effectiveBoneArea * 185 * regionFactor);
    const finishRateMap = { economy: 850, medium: 1250, luxury: 1950 };
    let finishingCost = Math.round(totalBuildArea * finishRateMap[finishLevel] * regionFactor);
    if (contractType === 'bone_labor') { boneMaterialCost = 0; finishingCost = 0; }
    if (contractType === 'bone_materials') { finishingCost = 0; }
    if (contractType === 'finishing') { boneMaterialCost = 0; boneLaborCost = 0; }
    const fenceLength = Math.round((landWidth + landDepth) * 2);
    const extrasCost = (hasFence ? fenceLength * 750 : 0) + (hasTank ? 16500 : 0) + (hasPool ? 65000 : 0) + (hasElevator ? 95000 : 0);
    const subtotal = boneMaterialCost + boneLaborCost + finishingCost + extrasCost;
    const contingencyCost = Math.round(subtotal * (contingency / 100));
    const beforeVat = subtotal + contingencyCost;
    const vatCost = includeVAT ? Math.round(beforeVat * 0.15) : 0;
    const grandTotal = beforeVat + vatCost;
    const costPerSqm = totalBuildArea > 0 ? Math.round(grandTotal / totalBuildArea) : 0;
    const estMonths = Math.max(4, Math.round(totalBuildArea / (contractType === 'turnkey' ? 55 : 95)));
    return { totalBuildArea, concreteM3, steelTons, blocksCount, boneMaterialCost, boneLaborCost, finishingCost, extrasCost, fenceLength, subtotal, contingencyCost, vatCost, grandTotal, costPerSqm, estMonths };
  }, [landArea, landWidth, landDepth, buildRatio, floorsCount, hasAnnex, hasBasement, finishLevel, contractType, region, hasFence, hasTank, hasPool, hasElevator, includeVAT, contingency]);

  const boqItems = [
    { name: 'ط£ط¹ظ…ط§ظ„ ط§ظ„ط­ظپط± ظˆط§ظ„ط±ط¯ظ… ظˆط§ظ„ظ†ط¸ط§ظپط© ظˆظ…ط¨ظٹط¯ ط§ظ„ظ†ظ…ظ„ ط§ظ„ط£ط¨ظٹط¶', qty: `${Math.round(landArea * 1.4)} ظ…آ³`, unit: '32 ط±.ط³', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.08) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'ط§ظ„ط®ط±ط³ط§ظ†ط© ط§ظ„ط¬ط§ظ‡ط²ط© (ظ‚ظˆط§ط¹ط¯ ط±ظ‚ط§ط¨ ظ…ظٹط¯ط§طھ ط£ط¹ظ…ط¯ط© ط£ط³ظ‚ظپ)', qty: `${calc.concreteM3} ظ…آ³`, unit: '225 ط±.ط³', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.34) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'ط­ط¯ظٹط¯ ط§ظ„طھط³ظ„ظٹط­ ط§ظ„ظ…ط¹طھظ…ط¯ (ط³ط§ط¨ظƒ / ط§ظ„ط±ط§ط¬ط­ظٹ)', qty: `${calc.steelTons} ط·ظ†`, unit: '3,125 ط±.ط³', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.38) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'ظ…ط¨ط§ظ†ظٹ ط§ظ„ط¨ظ„ظƒ ط§ظ„ظ…ط¹ط²ظˆظ„ ظˆط§ظ„ط¯ط§ط®ظ„ظٹ (ظ…ط·ط§ط¨ظ‚ ظ„ظƒظˆط¯ SBC)', qty: `${calc.blocksCount.toLocaleString()} ط¨ظ„ظƒط©`, unit: '3.65 ط±.ط³', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.20) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'ظ…طµظ†ط¹ظٹط§طھ ط§ظ„ط¹ط¸ظ… (ط§ظ„ظ†ط¬ط§ط±ط© ظˆط§ظ„ط­ط¯ط§ط¯ط© ظˆط§ظ„طµط¨ ظˆط§ظ„ظ…ط¨ط§ظ†ظٹ)', qty: `${calc.totalBuildArea} ظ…آ²`, unit: '185 ط±.ط³', cost: calc.boneLaborCost, show: calc.boneLaborCost > 0 },
    { name: 'ط§ظ„ط¹ط²ظ„ ط§ظ„ظ…ط§ط¦ظٹ ظˆط§ظ„ط­ط±ط§ط±ظٹ (ط§ظ„ط£ط³ط·ط­ ظˆط¯ظˆط±ط§طھ ط§ظ„ظ…ظٹط§ظ‡ ظˆط§ظ„ط®ط²ط§ظ†)', qty: `${Math.round(calc.totalBuildArea * 0.6)} ظ…آ²`, unit: '95 ط±.ط³', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.08) : 0, show: calc.finishingCost > 0 },
    { name: 'ط§ظ„طھط£ط³ظٹط³ط§طھ ط§ظ„ظƒظ‡ط±ط¨ط§ط¦ظٹط© (ط§ظ„ظپظ†ط§ط±) ظˆط§ظ„ط³ط¨ط§ظƒط© ط§ظ„ط­ط±ط§ط±ظٹط©', qty: `${calc.totalBuildArea} ظ…آ²`, unit: '165 ط±.ط³', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.14) : 0, show: calc.finishingCost > 0 },
    { name: 'ط£ط¹ظ…ط§ظ„ ط§ظ„طھظƒظٹظٹظپ (طھظ…ط¯ظٹط¯ط§طھ ظ†ط­ط§ط³ ظˆط¯ظƒطھ ظ…ط®ظپظٹ / ط³ط¨ظ„ظٹطھ)', qty: `${calc.totalBuildArea} ظ…آ²`, unit: '125 ط±.ط³', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.12) : 0, show: calc.finishingCost > 0 },
    { name: 'ط§ظ„ظ„ظٹط§ط³ط© ط§ظ„ط¯ط§ط®ظ„ظٹط© ظˆط§ظ„ط®ط§ط±ط¬ظٹط© ظˆط§ظ„ط¬ط¨ط³ ط¨ظˆط±ط¯ ظˆط§ظ„ط¯ظ‡ط§ظ†ط§طھ', qty: `${Math.round(calc.totalBuildArea * 2.8)} ظ…آ²`, unit: '115 ط±.ط³', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.26) : 0, show: calc.finishingCost > 0 },
    { name: 'ط§ظ„ط£ط±ط¶ظٹط§طھ (ط±ط®ط§ظ… / ط¨ظˆط±ط³ظ„ط§ظ†) ظˆط§ظ„ط£ط¨ظˆط§ط¨ ط§ظ„ط®ط´ط¨ظٹط© ظˆط§ظ„ظ†ظˆط§ظپط°', qty: `${calc.totalBuildArea} ظ…آ²`, unit: '320 ط±.ط³', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.28) : 0, show: calc.finishingCost > 0 },
    { name: 'ط§ظ„ط£ط¯ظˆط§طھ ط§ظ„طµط­ظٹط© ظˆط§ظ„ط¥ظ†ط§ط±ط© ظˆط§ظ„ظ„ظ…ط³ط§طھ ط§ظ„ظ†ظ‡ط§ط¦ظٹط©', qty: 'ظ…ظ‚ط·ظˆط¹ظٹط©', unit: '-', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.12) : 0, show: calc.finishingCost > 0 },
    { name: 'ط§ظ„ط£ط¹ظ…ط§ظ„ ط§ظ„ط®ط§ط±ط¬ظٹط© (ط§ظ„ط³ظˆط± ط§ظ„ط®ط²ط§ظ† ط§ظ„ط£ط±ط¶ظٹ ظˆط§ظ„ط¥ط¶ط§ظپط§طھ)', qty: `${calc.fenceLength} ظ….ط·`, unit: '-', cost: calc.extrasCost, show: calc.extrasCost > 0 },
  ].filter(i => i.show);

  const exportToExcel = () => {
    const trRows = boqItems.map((item, idx) => `
      <tr style="background-color:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:right;font-weight:bold;">${item.name}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${item.qty}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${item.unit}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;color:#0f172a;font-weight:bold;">${item.cost.toLocaleString()} ط±.ط³</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;color:#047857;">${calc.subtotal > 0 ? Math.round((item.cost / calc.subtotal) * 100) : 0}%</td>
      </tr>`).join('');

    const htmlTable = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://w3.org">
      <head><meta charset="utf-8" /></head>
      <body dir="rtl">
        <table style="border-collapse:collapse;font-family:Arial,sans-serif;width:100%;">
          <tr><td colspan="5" style="background-color:#172554;color:#ffffff;font-size:18px;font-weight:bold;padding:14px;text-align:center;">ط´ط±ظƒط© ظ†ط§ط³ ط§ظ„ط¹ط§ظ„ظ…ظٹط© ظ„ظ„ظ…ظ‚ط§ظˆظ„ط§طھ | NAS GLOBAL CONTRACTING</td></tr>
          <tr><td colspan="5" style="background-color:#059669;color:#ffffff;font-size:13px;font-weight:bold;padding:8px;text-align:center;">ط¬ط¯ظˆظ„ ط§ظ„ظ…ظ‚ط§ظٹط³ط© ط§ظ„ظ‡ظ†ط¯ط³ظٹط© ظˆط­طµط± ط§ظ„ظƒظ…ظٹط§طھ ط§ظ„طھظ‚ط¯ظٹط±ظٹ (BOQ)</td></tr>
          <tr>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">ط§ظ„ظ…ط®ط·ط·:</td>
            <td colspan="2" style="border:1px solid #cbd5e1;padding:8px;">${fileName}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">ط§ظ„طھط§ط±ظٹط®:</td>
            <td style="border:1px solid #cbd5e1;padding:8px;">${new Date().toLocaleDateString('ar-SA')}</td>
          </tr>
          <tr>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">ط¥ط¬ظ…ط§ظ„ظٹ ظ…ط³ط·ط­ ط§ظ„ط¨ظ†ط§ط،:</td>
            <td style="border:1px solid #cbd5e1;padding:8px;font-weight:bold;">${calc.totalBuildArea} ظ…آ²</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">ط§ظ„ظ…ط¯ط© ط§ظ„ظ…طھظˆظ‚ط¹ط©:</td>
            <td colspan="2" style="border:1px solid #cbd5e1;padding:8px;font-weight:bold;">${calc.estMonths} ط´ظ‡ط±</td>
          </tr>
          <tr><td colspan="5" style="height:10px;"></td></tr>
          <tr style="background-color:#1e3a8a;color:#ffffff;font-weight:bold;text-align:center;">
            <th style="border:1px solid #1e3a8a;padding:10px;width:45%;">ط§ظ„ط¨ظ†ط¯ ط§ظ„ظ‡ظ†ط¯ط³ظٹ ظˆط§ظ„ظ…ظˆط§طµظپط©</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:15%;">ط§ظ„ظƒظ…ظٹط©</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:15%;">ط³ط¹ط± ط§ظ„ظˆط­ط¯ط©</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:15%;">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„طھظ‚ط¯ظٹط±ظٹ</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:10%;">ط§ظ„ظ†ط³ط¨ط©</th>
          </tr>
          ${trRows}
          <tr style="background-color:#fef3c7;font-weight:bold;">
            <td colspan="3" style="border:1px solid #cbd5e1;padding:8px;text-align:right;">ط§ط­طھظٹط§ط· ط§ظ„ط·ظˆط§ط±ط¦ ظˆطھظ‚ظ„ط¨ط§طھ ط§ظ„ط£ط³ط¹ط§ط± (${contingency}%)</td>
            <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${calc.contingencyCost.toLocaleString()} ط±.ط³</td>
            <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">-</td>
          </tr>
          ${includeVAT ? `<tr style="background-color:#ecfdf5;font-weight:bold;"><td colspan="3" style="border:1px solid #cbd5e1;padding:8px;text-align:right;">ط¶ط±ظٹط¨ط© ط§ظ„ظ‚ظٹظ…ط© ط§ظ„ظ…ط¶ط§ظپط© (15% VAT)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${calc.vatCost.toLocaleString()} ط±.ط³</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">-</td></tr>` : ''}
          <tr style="background-color:#172554;color:#34d399;font-size:15px;font-weight:bold;">
            <td colspan="3" style="border:1px solid #172554;padding:12px;text-align:right;">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ†ظ‡ط§ط¦ظٹ ظ„ظ„ظ…ط´ط±ظˆط¹ (ط´ط§ظ…ظ„ ط§ظ„ط¶ط±ظٹط¨ط©)</td>
            <td colspan="2" style="border:1px solid #172554;padding:12px;text-align:center;">${calc.grandTotal.toLocaleString()} ط±.ط³</td>
          </tr>
        </table>
      </body>
      </html>`;

    const blob = new Blob(['\uFEFF' + htmlTable], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'NAS_GLOBAL_BOQ_Official.xls';
    link.click();
  };

  const sendWhatsAppQuote = () => {
    const msg = `ط§ظ„ط³ظ„ط§ظ… ط¹ظ„ظٹظƒظ… ط´ط±ظƒط© ظ†ط§ط³ ط§ظ„ط¹ط§ظ„ظ…ظٹط© ط£ط±ط؛ط¨ ظپظٹ ط·ظ„ط¨ ط¹ط±ط¶ ط³ط¹ط± ط±ط³ظ…ظٹ:%0Aâ€¢ ط§ظ„ظ…ط®ط·ط·: ${fileName}%0Aâ€¢ ط£ط¨ط¹ط§ط¯ ط§ظ„ط£ط±ط¶: ${landWidth}أ—${landDepth}ظ… (${landArea} ظ…آ²)%0Aâ€¢ ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط³ط·ط­: ${calc.totalBuildArea} ظ…آ²%0Aâ€¢ ط§ظ„ظ…ط¯ط© ط§ظ„طھظ‚ط¯ظٹط±ظٹط©: ${calc.estMonths} ط´ظ‡ط±%0Aâ€¢ ط§ظ„طھظƒظ„ظپط© ط§ظ„طھظ‚ط¯ظٹط±ظٹط©: ${calc.grandTotal.toLocaleString()} ط±.ط³`;
    const baseUrl = 'https://wa.me' + '/966562106358?text=';
    window.open(baseUrl + msg, '_blank');
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-2xl border-2 border-blue-900/10 shadow-md overflow-hidden flex items-center justify-center w-64 sm:w-80 h-20 sm:h-24">
              <img src="/logo.png" alt="ظ†ط§ط³ ط§ظ„ط¹ط§ظ„ظ…ظٹط© NAS GLOBAL" className="w-full h-full object-contain scale-[1.45] origin-center" />
            </div>
            <div className="hidden sm:block border-r-2 border-slate-200 pr-4">
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-black text-blue-950">
                  {lang === 'ar' ? 'ظ„ظ„ظ…ظ‚ط§ظˆظ„ط§طھ ط§ظ„ط¹ط§ظ…ط© ظˆط§ظ„طھط·ظˆظٹط± ط§ظ„ظ‡ظ†ط¯ط³ظٹ' : 'General Contracting & Smart Engineering'}
                </span>
                <span className="bg-blue-50 text-blue-900 border border-blue-200 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                  SBC 2026
                </span>
              </div>
              <p className="text-sm font-medium text-slate-600 mt-1.5">
                {lang === 'ar' ? 'ط­ظˆظ„ ظ…ط®ط·ط· ط§ظ„ط£ظˆطھظˆظƒط§ط¯ ط¥ظ„ظ‰ ظˆط§ظ‚ط¹ ط§ظپطھط±ط§ط¶ظٹ 3D ظˆط§ط­ط³ط¨ طھظƒظ„ظپط© ط§ظ„ط¨ظ†ط§ط، ظپظٹ ط§ظ„ظ…ظ…ظ„ظƒط© ظپظˆط±ط§' : 'Convert AutoCAD plans into interactive 3D walkthroughs & instant Saudi construction BOQ'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
              <Globe className="w-4 h-4 text-blue-900" />{lang === 'ar' ? 'English' : 'ط¹ط±ط¨ظٹ'}
            </button>
            <button onClick={sendWhatsAppQuote} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow">
              <PhoneCall className="w-4 h-4" />{lang === 'ar' ? 'ظ†ط§ظ‚ط´ ظ…ط´ط±ظˆط¹ظƒ ظ…ط¹ ظ…ظ‡ظ†ط¯ط³ظٹظ†ط§' : 'Consult Our Engineers'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-8">
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                {lang === 'ar' ? 'ظ…ظ†طµط© ظ†ط§ط³ ط§ظ„ط¹ط§ظ„ظ…ظٹط© ظ„ظ„ط¨ظ†ط§ط، ط§ظ„ط°ظƒظٹ 3D' : 'NAS GLOBAL Smart Construction Platform'}
              </span>
              <h2 className="text-xl font-black mt-2 flex items-center gap-2 text-blue-950">
                <Compass className="w-6 h-6 text-emerald-600" />
                {lang === 'ar' ? 'ظ…ط¹ط§ظٹظ†ط© ط§ظ„ظ…ط®ط·ط· ط«ظ„ط§ط«ظٹ ط§ظ„ط£ط¨ط¹ط§ط¯ ظˆط§ظ„طھط¬ظˆظ„ ط§ظ„ط¯ط§ط®ظ„ظٹ (3D Walkthrough)' : 'Interactive 3D Architectural Walkthrough & Laser Measure'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">{lang === 'ar' ? 'ط§ظ„ظ…ط®ط·ط· ط§ظ„ظ†ط´ط·:' : 'Active Plan:'} <span className="font-bold text-blue-900">{fileName}</span></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer bg-blue-900 hover:bg-blue-800 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow">
                <Upload className="w-4 h-4 text-emerald-400" />{lang === 'ar' ? 'ط§ط±ظپط¹ ظ…ط®ط·ط· ط£ظˆطھظˆظƒط§ط¯ (DXF) ط£ظˆ PDF' : 'Upload AutoCAD (DXF) or PDF'}
                <input type="file" accept=".dxf,.dwg,.pdf" onChange={handleFileUpload} className="hidden" />
              </label>
              <button onClick={() => { setWallSegments(DEFAULT_VILLA_WALLS); setFileName('ظ†ظ…ظˆط°ط¬ ظپظٹظ„ط§ ظ…ظˆط¯ط±ظ† ط¬ط§ظ‡ط² (450 ظ…آ²)'); }} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl text-sm font-bold transition">
                {lang === 'ar' ? 'ظ†ظ…ظˆط°ط¬ ظپظٹظ„ط§ ط¬ط§ظ‡ط²' : 'Demo Villa Plan'}
              </button>
            </div>
          </div>

                    <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200 space-y-2.5">
            <div className="text-xs font-black text-blue-950 flex items-center gap-1.5">
              âœ¨ ظ…ظˆظ„ط¯ ط§ظ„ظ…ط®ط·ط·ط§طھ ط§ظ„ظ…ط¹ظ…ط§ط±ظٹط© ط§ظ„ط°ظƒظٹ (ط§ط®طھط± ط§ظ„طھظˆط²ظٹط¹ ط§ظ„ط³ط¹ظˆط¯ظٹ ط§ظ„ظ…ظ†ط§ط³ط¨ ظ„ط£ط±ط¶ظƒ ظ„ظٹطھط­ط¯ط« ط§ظ„ظ€ 3D ظˆط§ظ„طھط³ط¹ظٹط± ظپظˆط±ط§):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {Object.entries(SAUDI_FLOORPLANS).map(([key, plan]) => (
                <button
                  key={key}
                  onClick={() => {
                    setWallSegments(plan.walls);
                    setFileName(plan.name);
                    applyDimensions(plan.w, plan.d, streetWidth);
                  }}
                  className="bg-white hover:bg-blue-900 hover:text-white text-blue-950 border border-blue-200 p-3 rounded-xl text-right text-xs font-bold transition shadow-sm"
                >
                  <div>{plan.name}</div>
                  <div className="text-[11px] opacity-75 mt-1">ط£ط¨ط¹ط§ط¯ ظ…ظ‚طھط±ط­ط©: {plan.w}أ—{plan.d}ظ… ({plan.area} ظ…آ²)</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">{lang === 'ar' ? 'ط§ظ„طھظ†ظ‚ظ„ ط¨ظٹظ† ط§ظ„ط·ظˆط§ط¨ظ‚:' : 'Floor Level:'}</label>
              <div className="flex gap-2">
                {['ط§ظ„ط¯ظˆط± ط§ظ„ط£ط±ط¶ظٹ', 'ط§ظ„ط¯ظˆط± ط§ظ„ط£ظˆظ„', 'ط§ظ„ظ…ظ„ط­ظ‚ ط§ظ„ط¹ظ„ظˆظٹ'].map((fl, idx) => (
                  <button key={fl} onClick={() => setActiveFloor(idx)} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${activeFloor === idx ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-slate-700 border-slate-200'}`}>{fl}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">{lang === 'ar' ? 'ط®ط§ظ…ط© ط§ظ„ط£ط±ط¶ظٹط§طھ ظپظٹ ط§ظ„ظ€ 3D:' : '3D Flooring:'}</label>
              <div className="flex gap-2">
                {[{ id: 'marble', name: 'ط±ط®ط§ظ… ظƒط±ظٹظ…ظٹ' }, { id: 'porcelain', name: 'ط¨ظˆط±ط³ظ„ط§ظ† ط±ظ…ط§ط¯ظٹ' }, { id: 'parquet', name: 'ط¨ط§ط±ظƒظٹظ‡ ط®ط´ط¨' }].map((item) => (
                  <button key={item.id} onClick={() => setFloorType(item.id)} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${floorType === item.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}>{item.name}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">{lang === 'ar' ? 'ظ„ظˆظ† ط§ظ„ط¯ظ‡ط§ظ†ط§طھ ط§ظ„ط¯ط§ط®ظ„ظٹط©:' : 'Wall Paint:'}</label>
              <div className="flex gap-2 items-center">
                {[{ hex: '#f8fafc', name: 'ط£ط¨ظٹط¶ ظ„ط¤ظ„ط¤ظٹ' }, { hex: '#fef3c7', name: 'ط¨ظٹط¬ ط¯ط§ظپط¦' }, { hex: '#e2e8f0', name: 'ط±ظ…ط§ط¯ظٹ ط¹طµط±ظٹ' }].map((c) => (
                  <button key={c.hex} onClick={() => setWallColor(c.hex)} className={`flex-1 py-2 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 ${wallColor === c.hex ? 'border-blue-900 ring-2 ring-blue-900/20' : 'border-slate-200 bg-white'}`}>
                    <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: c.hex }} />{c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Viewer3D wallSegments={wallSegments} finishLevel={finishLevel} floorType={floorType} wallColor={wallColor} isSkeletonMode={isSkeletonMode} activeFloor={activeFloor} onToggleMode={setIsSkeletonMode} />
          <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
            * طھظ†ظˆظٹظ‡ ظ‡ظ†ط¯ط³ظٹ: ظ‡ط°ظ‡ ط§ظ„ط£ط¯ط§ط© ظ…ط®طµطµط© ظ„ظ„ظ…ط¹ط§ظٹظ†ط© ط§ظ„ظ…ط¹ظ…ط§ط±ظٹط© ط§ظ„ط§ظپطھط±ط§ط¶ظٹط© ظˆط­طµط± ط§ظ„ظƒظ…ظٹط§طھ ط§ظ„طھظ‚ط¯ظٹط±ظٹ ظˆظ„ط§ طھط؛ظ†ظٹ ط¹ظ† ط§ظ„ظ…ط®ط·ط·ط§طھ ط§ظ„ظ‡ظ†ط¯ط³ظٹط© ط§ظ„ظ…ط¹طھظ…ط¯ط© ظ…ظ† ظ…ظƒطھط¨ ط§ط³طھط´ط§ط±ظٹ ظ…ط±ط®طµ ظ„ط¥طµط¯ط§ط± ط±ط®طµط© ط§ظ„ط¨ظ†ط§ط،.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-blue-950 flex items-center gap-2"><Ruler className="w-5 h-5 text-emerald-600" />ظ…طµظ…ظ… ط£ط¨ط¹ط§ط¯ ط§ظ„ط£ط±ط¶ ظˆط§ظ„ط§ط±طھط¯ط§ط¯ط§طھ ط§ظ„ظ†ط¸ط§ظ…ظٹط© (ظƒظˆط¯ ط§ظ„ط¨ظ†ط§ط، ط§ظ„ط³ط¹ظˆط¯ظٹ)</h3>
                <div className="flex flex-wrap gap-1.5">
                  {[[15, 25], [20, 25], [20, 30]].map(([w, d]) => (
                    <button key={w + 'x' + d} onClick={() => applyDimensions(w, d, streetWidth)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${landWidth === w && landDepth === d ? 'bg-blue-900 text-white border-blue-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                      {w} أ— {d} ظ… ({w * d} ظ…آ²)
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">ط¹ط±ط¶ ط§ظ„ظˆط§ط¬ظ‡ط© (ظ…):</label><input type="number" value={landWidth} onChange={(e) => applyDimensions(Number(e.target.value) || 0, landDepth, streetWidth)} className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">ط¹ظ…ظ‚ ط§ظ„ط£ط±ط¶ (ظ…):</label><input type="number" value={landDepth} onChange={(e) => applyDimensions(landWidth, Number(e.target.value) || 0, streetWidth)} className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">ط¹ط±ط¶ ط§ظ„ط´ط§ط±ط¹ (ظ…):</label><select value={streetWidth} onChange={(e) => applyDimensions(landWidth, landDepth, Number(e.target.value))} className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"><option value={15}>15 ظ…طھط±</option><option value={20}>20 ظ…طھط±</option><option value={30}>30 ظ…طھط±</option></select></div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-wrap justify-between items-center gap-2 text-xs font-bold text-blue-950">
                <span>ط§ظ„ط§ط±طھط¯ط§ط¯ ط§ظ„ط£ظ…ط§ظ…ظٹ: {frontSetback} ظ… | ط§ظ„ط¬ط§ظ†ط¨ظٹ ظˆط§ظ„ط®ظ„ظپظٹ: 2 ظ…</span>
                <span className="text-emerald-700 text-sm">ط£ظ‚طµظ‰ ظ…ط³ط·ط­ ط¨ظ†ط§ط، ط£ط±ط¶ظٹ ظ†ط¸ط§ظ…ظٹ: {maxAllowedGround} ظ…آ²</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <label className="text-sm font-extrabold text-blue-950 flex items-center gap-2 mb-3"><Sparkles className="w-5 h-5 text-emerald-600" />ط§ط®طھطµط± ط§ظ„ط·ط±ظٹظ‚: طµظپ ظ…ط´ط±ظˆط¹ظƒ ط¨ط¬ظ…ظ„ط© ظˆط§ط­ط¯ط©</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input type="text" value={smartText} onChange={(e) => setSmartText(e.target.value)} className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm" />
                <button onClick={parseSmartPrompt} className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-3 rounded-xl text-sm font-bold">ط§ط­ط³ط¨ ظ…ظ† ط§ظ„ظˆطµظپ</button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-5">
              <h3 className="text-lg font-black border-b border-slate-100 pb-3 text-blue-950">01. ظ†ط·ط§ظ‚ ط§ظ„طھط¹ط§ظ‚ط¯ ظˆظ…ظ†ط·ظ‚ط© ط§ظ„طھظ†ظپظٹط°</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[{ id: 'turnkey', title: 'طھط³ظ„ظٹظ… ظ…ظپطھط§ط­', sub: 'ط¹ط¸ظ… ظˆطھط´ط·ظٹط¨ ط´ط§ظ…ظ„' }, { id: 'bone_materials', title: 'ط¹ط¸ظ… ط¨ط§ظ„ظ…ظˆط§ط¯', sub: 'ط§ظ„ظ‡ظٹظƒظ„ ظˆط§ظ„ظ…ط¨ط§ظ†ظٹ' }, { id: 'bone_labor', title: 'ط¹ط¸ظ… ظ…طµظ†ط¹ظٹط©', sub: 'ط§ظ„ظ…ظˆط§ط¯ ط¹ظ„ظ‰ ط§ظ„ظ…ط§ظ„ظƒ' }, { id: 'finishing', title: 'طھط´ط·ظٹط¨ ظپظ‚ط·', sub: 'ط¹ظ„ظ‰ ط¹ط¸ظ… ظ‚ط§ط¦ظ…' }].map((item) => (
                  <button key={item.id} onClick={() => setContractType(item.id)} className={`p-3.5 rounded-2xl border text-right transition ${contractType === item.id ? 'bg-blue-900 text-white border-blue-900 shadow-md' : 'bg-slate-50 text-slate-800 border-slate-200'}`}>
                    <div className="font-bold text-sm">{item.title}</div><div className={`text-xs mt-1 ${contractType === item.id ? 'text-blue-200' : 'text-slate-500'}`}>{item.sub}</div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[{ id: 'eastern', title: 'ط§ظ„ظ…ظ†ط·ظ‚ط© ط§ظ„ط´ط±ظ‚ظٹط©', sub: 'ط§ظ„ط®ط¨ط± ط§ظ„ط¯ظ…ط§ظ… ط§ظ„ط£ط­ط³ط§ط،' }, { id: 'riyadh', title: 'ط§ظ„ط±ظٹط§ط¶ ظˆط§ظ„ظˆط³ط·ظ‰', sub: 'ط§ظ„ط±ظٹط§ط¶ ط§ظ„ظ‚طµظٹظ…' }, { id: 'western', title: 'ط§ظ„ظ…ظ†ط·ظ‚ط© ط§ظ„ط؛ط±ط¨ظٹط©', sub: 'ط¬ط¯ط© ظ…ظƒط© ط§ظ„ظ…ط¯ظٹظ†ط©' }].map((reg) => (
                  <button key={reg.id} onClick={() => setRegion(reg.id)} className={`p-3 rounded-xl border text-right transition ${region === reg.id ? 'bg-emerald-50 border-emerald-600 text-blue-950 font-bold' : 'bg-white border-slate-200 text-slate-600'}`}>
                    <div className="text-sm font-bold">{reg.title}</div><div className="text-xs text-slate-500">{reg.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-5">
              <h3 className="text-lg font-black border-b border-slate-100 pb-3 text-blue-950">02. ظ…ط³ط§ط­ط© ط§ظ„ط£ط±ط¶ ظˆط¹ط¯ط¯ ط§ظ„ط£ط¯ظˆط§ط± ظˆط§ظ„ظ…ظˆط§طµظپط§طھ</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div><label className="block text-sm font-bold text-slate-700 mb-2">ظ…ط³ط§ط­ط© ط§ظ„ط£ط±ط¶ (ظ…آ²):</label><input type="number" value={landArea} onChange={(e) => setLandArea(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 font-bold text-lg" /></div>
                <div><label className="block text-sm font-bold text-slate-700 mb-2">ظ†ط³ط¨ط© ط§ظ„ط¨ظ†ط§ط،: <span className="text-emerald-600">{buildRatio}%</span></label><input type="range" min="40" max="75" value={buildRatio} onChange={(e) => setBuildRatio(Number(e.target.value))} className="w-full accent-blue-900 mt-3" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((num) => (<button key={num} onClick={() => setFloorsCount(num)} className={`py-3 rounded-xl font-bold text-sm border ${floorsCount === num ? 'bg-blue-900 text-white border-blue-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>{num === 1 ? 'ط¯ظˆط± ظˆط§ط­ط¯' : num === 2 ? 'ط¯ظˆط±ط§ظ†' : 'ط«ظ„ط§ط«ط© ط£ط¯ظˆط§ط±'}</button>))}
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 cursor-pointer font-bold text-sm"><input type="checkbox" checked={hasAnnex} onChange={(e) => setHasAnnex(e.target.checked)} className="w-4 h-4 accent-blue-900" />ظ…ظ„ط­ظ‚ ط¹ظ„ظˆظٹ</label>
                <label className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 cursor-pointer font-bold text-sm"><input type="checkbox" checked={hasBasement} onChange={(e) => setHasBasement(e.target.checked)} className="w-4 h-4 accent-blue-900" />ظ‚ط¨ظˆ (ط³ط±ط¯ط§ط¨)</label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[{ id: 'economy', title: 'طھط´ط·ظٹط¨ ط§ظ‚طھطµط§ط¯ظٹ' }, { id: 'medium', title: 'طھط´ط·ظٹط¨ ظ…طھظˆط³ط·' }, { id: 'luxury', title: 'طھط´ط·ظٹط¨ ظپط§ط®ط±' }].map((lvl) => (
                  <button key={lvl.id} onClick={() => setFinishLevel(lvl.id)} className={`p-3 rounded-xl border text-center font-bold text-sm ${finishLevel === lvl.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>{lvl.title}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasFence} onChange={(e) => setHasFence(e.target.checked)} />ط§ظ„ط³ظˆط± ({calc.fenceLength} ظ…)</label>
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasTank} onChange={(e) => setHasTank(e.target.checked)} />ط®ط²ط§ظ† ط£ط±ط¶ظٹ</label>
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasPool} onChange={(e) => setHasPool(e.target.checked)} />ظ…ط³ط¨ط­ ط®ط±ط³ط§ظ†ظٹ</label>
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasElevator} onChange={(e) => setHasElevator(e.target.checked)} />ظ…طµط¹ط¯ ظ…ظ†ط²ظ„ظٹ</label>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-3"><span className="text-xs font-bold text-slate-600">ط§ط­طھظٹط§ط· ط§ظ„ط·ظˆط§ط±ط¦ ظˆطھظ‚ظ„ط¨ط§طھ ط§ظ„ط£ط³ط¹ط§ط±: {contingency}%</span><input type="range" min="0" max="15" value={contingency} onChange={(e) => setContingency(Number(e.target.value))} className="accent-blue-900" /></div>
                <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={includeVAT} onChange={(e) => setIncludeVAT(e.target.checked)} className="w-4 h-4 accent-blue-900" />ط´ط§ظ…ظ„ ط§ظ„ط¶ط±ظٹط¨ط© 15%</label>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-blue-950">03. ط¬ط¯ظˆظ„ ط§ظ„ظ…ظ‚ط§ظٹط³ط© ط§ظ„ظ‡ظ†ط¯ط³ظٹط© ط§ظ„ط¯ظٹظ†ط§ظ…ظٹظƒظٹط© (BOQ)</h3>
                <div className="flex gap-2">
                  <button onClick={exportToExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition">
                    <Download className="w-3.5 h-3.5" />طھطµط¯ظٹط± Excel
                  </button>
                  <button onClick={() => window.print()} className="bg-slate-100 hover:bg-slate-200 text-blue-950 px-3 py-1.5 rounded-lg text-xs font-bold transition">
                    ًں–¨ï¸ڈ ط·ط¨ط§ط¹ط© PDF
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-blue-950 text-white">
                      <th className="p-3 rounded-r-xl">ط§ظ„ط¨ظ†ط¯ ط§ظ„ظ‡ظ†ط¯ط³ظٹ ظˆط§ظ„ظ…ظˆط§طµظپط©</th>
                      <th className="p-3">ط§ظ„ظƒظ…ظٹط©</th>
                      <th className="p-3">ط³ط¹ط± ط§ظ„ظˆط­ط¯ط©</th>
                      <th className="p-3">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</th>
                      <th className="p-3 rounded-l-xl">ط§ظ„ظ†ط³ط¨ط©</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bold">
                    {boqItems.map((item) => (
                      <tr key={item.name} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 text-slate-900">{item.name}</td>
                        <td className="p-3 text-slate-600">{item.qty}</td>
                        <td className="p-3 text-slate-500">{item.unit}</td>
                        <td className="p-3 text-blue-900 font-extrabold">{item.cost.toLocaleString()} ط±.ط³</td>
                        <td className="p-3 text-emerald-700">{calc.subtotal > 0 ? Math.round((item.cost / calc.subtotal) * 100) : 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-blue-950 flex items-center gap-2"><Calendar className="w-5 h-5 text-emerald-600" />04. ط§ظ„ط¬ط¯ظˆظ„ ط§ظ„ط²ظ…ظ†ظٹ ظˆظ…ط±ط§ط­ظ„ ط§ظ„ط¯ظپط¹ط§طھ (ظ†ط¸ط§ظ… ط§ظ„طھط¹ط§ظ‚ط¯ ط§ظ„ط³ط¹ظˆط¯ظٹ)</h3>
                <span className="bg-blue-100 text-blue-950 text-xs font-extrabold px-3 py-1 rounded-full">ط§ظ„ظ…ط¯ط© ط§ظ„ظ…طھظˆظ‚ط¹ط©: {calc.estMonths} ط´ظ‡ط±</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { step: 'ط§ظ„ط¯ظپط¹ط© 1 (15%)', title: 'طھظˆظ‚ظٹط¹ ط§ظ„ط¹ظ‚ط¯ ظˆطھط¬ظ‡ظٹط² ط§ظ„ظ…ظˆظ‚ط¹', pct: 0.15 },
                  { step: 'ط§ظ„ط¯ظپط¹ط© 2 (20%)', title: 'ط§ظ„ط­ظپط± ظˆطµط¨ط© ط§ظ„ظ†ط¸ط§ظپط© ظˆط§ظ„ظ‚ظˆط§ط¹ط¯', pct: 0.20 },
                  { step: 'ط§ظ„ط¯ظپط¹ط© 3 (20%)', title: 'ط¥ظ†ط¬ط§ط² ط£ط³ظ‚ظپ ط§ظ„ط£ط¯ظˆط§ط± ظˆط§ظ„ظ…ط¨ط§ظ†ظٹ', pct: 0.20 },
                  { step: 'ط§ظ„ط¯ظپط¹ط© 4 (15%)', title: 'ط§ظ„ظ„ظٹط§ط³ط© ظˆط§ظ„طھط£ط³ظٹط³ط§طھ ط§ظ„ظƒظ‡ط±ظˆظ…ظٹظƒط§ظ†ظٹظƒظٹط©', pct: 0.15 },
                  { step: 'ط§ظ„ط¯ظپط¹ط© 5 (15%)', title: 'ط§ظ„ط£ط±ط¶ظٹط§طھ ظˆط§ظ„ط¬ط¨ط³ ظˆط§ظ„ط¯ظ‡ط§ظ†ط§طھ', pct: 0.15 },
                  { step: 'ط§ظ„ط¯ظپط¹ط© 6 (15%)', title: 'ط§ظ„طھط³ظ„ظٹظ… ط§ظ„ظ†ظ‡ط§ط¦ظٹ ظˆطھط´ط؛ظٹظ„ ط§ظ„ظ…ط´ط±ظˆط¹', pct: 0.15 },
                ].map((m) => (
                  <div key={m.step} className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                    <div className="text-xs font-extrabold text-emerald-700">{m.step}</div>
                    <div className="text-xs font-bold text-slate-800 mt-1">{m.title}</div>
                    <div className="text-lg sm:text-xl font-black text-blue-950 mt-2">{Math.round(calc.grandTotal * m.pct).toLocaleString()} ط±.ط³</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <h3 className="text-lg font-black text-blue-950 flex items-center gap-2"><FileCheck2 className="w-5 h-5 text-emerald-600" />ط£ط³ط¹ط§ط± ظ…ظˆط§ط¯ ط§ظ„ط¨ظ†ط§ط، ط§ظ„ظ…ط±ط¬ط¹ظٹط© ظپظٹ ط§ظ„ظ…ظ…ظ„ظƒط©</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="p-2.5 rounded-r-lg">ط§ظ„ظ…ط§ط¯ط© ط§ظ„ط£ط³ط§ط³ظٹط©</th>
                      <th className="p-2.5">ط§ظ„ظˆط­ط¯ط©</th>
                      <th className="p-2.5">ظ…طھظˆط³ط· ط§ظ„ط³ط¹ط±</th>
                      <th className="p-2.5 rounded-l-lg">ط§ظ„ظ…طµط¯ط± ط§ظ„ظ…ط±ط¬ط¹ظٹ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAUDI_PRICES_REF.map((row) => (
                      <tr key={row.name} className="border-b border-slate-100">
                        <td className="p-2.5 font-bold text-slate-800">{row.name}</td>
                        <td className="p-2.5 text-slate-600">{row.unit}</td>
                        <td className="p-2.5 font-black text-emerald-700">{row.price}</td>
                        <td className="p-2.5 text-slate-500">{row.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-blue-950 text-white rounded-3xl p-6 shadow-2xl border border-blue-900 space-y-6">
              <div><span className="text-xs text-emerald-400 font-bold">ط§ظ„طھظ‚ط¯ظٹط± ط§ظ„ظ‡ظ†ط¯ط³ظٹ ظ…ظ† ظ†ط§ط³ ط§ظ„ط¹ط§ظ„ظ…ظٹط© (NAS GLOBAL)</span><div className="text-4xl font-black mt-2">{calc.grandTotal.toLocaleString()} <span className="text-lg text-emerald-400">ط±.ط³</span></div></div>
              <div className="grid grid-cols-2 gap-3 bg-blue-900/60 p-4 rounded-2xl border border-blue-800">
                <div><div className="text-xl font-extrabold">{calc.totalBuildArea} ظ…آ²</div><div className="text-xs text-blue-200">ظ…ط³ط·ط­ ط§ظ„ط¨ظ†ط§ط،</div></div>
                <div><div className="text-xl font-extrabold text-emerald-400">{calc.costPerSqm.toLocaleString()} ط±.ط³</div><div className="text-xs text-blue-200">ط³ط¹ط± ط§ظ„ظ…طھط±</div></div>
                <div><div className="text-xl font-extrabold">{calc.concreteM3} ظ…آ³</div><div className="text-xs text-blue-200">ط§ظ„ط®ط±ط³ط§ظ†ط© ط§ظ„ط¬ط§ظ‡ط²ط©</div></div>
                <div><div className="text-xl font-extrabold">{calc.steelTons} ط·ظ†</div><div className="text-xs text-blue-200">ط§ظ„ط­ط¯ظٹط¯ ({calc.blocksCount.toLocaleString()} ط¨ظ„ظƒط©)</div></div>
              </div>
              <div className="space-y-2 text-xs border-t border-blue-900 pt-4">
                <div className="flex justify-between"><span className="text-blue-200">ظ…ظˆط§ط¯ ط§ظ„ط¹ط¸ظ…:</span><span className="font-bold">{calc.boneMaterialCost.toLocaleString()} ط±.ط³</span></div>
                <div className="flex justify-between"><span className="text-blue-200">ظ…طµظ†ط¹ظٹط§طھ ط§ظ„ط¹ط¸ظ…:</span><span className="font-bold">{calc.boneLaborCost.toLocaleString()} ط±.ط³</span></div>
                <div className="flex justify-between"><span className="text-blue-200">ط§ظ„طھط´ط·ظٹط¨ط§طھ:</span><span className="font-bold">{calc.finishingCost.toLocaleString()} ط±.ط³</span></div>
                <div className="flex justify-between"><span className="text-blue-200">ط§ظ„ط®ط§ط±ط¬ظٹط§طھ:</span><span className="font-bold">{calc.extrasCost.toLocaleString()} ط±.ط³</span></div>
                {includeVAT && <div className="flex justify-between text-emerald-400"><span>ط§ظ„ط¶ط±ظٹط¨ط© (15%):</span><span className="font-bold">{calc.vatCost.toLocaleString()} ط±.ط³</span></div>}
              </div>
              <button onClick={sendWhatsAppQuote} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 rounded-xl text-sm transition shadow-lg">ط£ط±ط³ظ„ ط§ظ„ظ…ظ„ط®طµ ظˆط§ط·ظ„ط¨ ط¹ط±ط¶ ط³ط¹ط± ط±ط³ظ…ظٹ</button>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-black text-sm flex items-center gap-2 text-blue-950"><Scale className="w-4 h-4 text-emerald-600" />ط£ط¯ظˆط§طھ ط§ظ„ظپط­طµ ط§ظ„ط°ظƒظٹ ظ„ظ„ظ…ظ„ط§ظƒ</h4>
              <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-600">ظپط­طµ ط¹ط±ط¶ ط³ط¹ط± ظ…ظ‚ط§ظˆظ„ ط¢ط®ط±:</label>
                <input type="number" value={competitorQuote} onChange={(e) => setCompetitorQuote(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <p className="text-xs font-bold text-emerald-700">{competitorQuote < calc.grandTotal * 0.85 ? 'âڑ ï¸ڈ ط§ظ„ط³ط¹ط± ظ…ظ†ط®ظپط¶ ط¬ط¯ط§ ط¹ظ† ط§ظ„ط³ظˆظ‚!' : competitorQuote > calc.grandTotal * 1.15 ? 'ًں“ˆ ط§ظ„ط³ط¹ط± ط£ط¹ظ„ظ‰ ظ…ظ† ظ…طھظˆط³ط· ط§ظ„ط³ظˆظ‚.' : 'âœ… ط§ظ„ط³ط¹ط± ظ…ظ†ط·ظ‚ظٹ ظˆظ…ط·ط§ط¨ظ‚ ظ„ظ„ط³ظˆظ‚.'}</p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-600">ظ…ط§ط°ط§ ط£ط¨ظ†ظٹ ط¨ظ…ظٹط²ط§ظ†ظٹطھظٹ (ط±.ط³):</label>
                <input type="number" value={budgetInput} onChange={(e) => setBudgetInput(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <p className="text-xs font-bold text-slate-800">ط§ظ„ظ…ط³ط·ط­ ط§ظ„ظ…ظ†ط§ط³ط¨: <span className="text-blue-900 text-sm">{calc.costPerSqm > 0 ? Math.round(budgetInput / calc.costPerSqm) : 0} ظ…آ²</span></p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

