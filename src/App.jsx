import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com@' + pdfjsLib.version + '/build/pdf.worker.min.mjs';
import React, { useState, useMemo } from 'react';
import Viewer3D from './Viewer3D';
import { Upload, PhoneCall, Sparkles, Compass, Scale, Ruler, FileCheck2, Download, Calendar, Globe } from 'lucide-react';

const SAUDI_FLOORPLANS = {
  modern: {
    name: 'فيلا مودرن بخصوصية سعودية (مجلس منفصل + صالة عائلية)',
    area: 450, w: 18, d: 25,
    walls: [
      [-8, -10, 8, -10], [8, -10, 8, 10], [8, 10, -8, 10], [-8, 10, -8, -10],
      [-8, -2, 2, -2], [2, -2, 2, -10],
      [-8, 4, 0, 4], [0, 4, 0, 10], [3, 2, 3, 10]
    ]
  },
  duplex: {
    name: 'دوبلكس ذكي متكامل (استغلال مثالي للمساحة)',
    area: 350, w: 14, d: 25,
    walls: [
      [-6, -9, 6, -9], [6, -9, 6, 9], [6, 9, -6, 9], [-6, 9, -6, -9],
      [-6, -1.5, 6, -1.5], [0, -9, 0, -1.5],
      [-6, 3.5, 1, 3.5], [1, 3.5, 1, 9]
    ]
  },
  palace: {
    name: 'فيلا فسيحة ملكية (مجلسان + جناح ضيافة + صالة كبرى)',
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
  { name: 'حديد تسليح سابك (12 - 16 مم)', unit: 'طن', price: '3,125 ر.س', source: 'مؤشر مواد البناء - السعودية' },
  { name: 'خرسانة جاهزة مقاومة (350 كجم)', unit: 'م³', price: '225 ر.س', source: 'مصانع الشرقية والرياض' },
  { name: 'بلك بركاني معزول (20×20×40)', unit: 'ألف بلكة', price: '3,650 ر.س', source: 'مطابق لكود البناء SBC' },
  { name: 'أسمنت بورتلاندي عادي / مقاوم', unit: 'كيس 50 كجم', price: '16.5 ر.س', source: 'الهيئة العامة للإحصاء' },
];

export default function App() {
  const [lang, setLang] = useState('ar');
  const [wallSegments, setWallSegments] = useState(DEFAULT_VILLA_WALLS);
  const [fileName, setFileName] = useState('نموذج فيلا مودرن جاهز (450 م²)');
  const [activeFloor, setActiveFloor] = useState(0);
  const [isSkeletonMode, setIsSkeletonMode] = useState(false);
  const [floorType, setFloorType] = useState('marble');
  const [wallColor, setWallColor] = useState('#f8fafc');
  const [landWidth, setLandWidth] = useState(20);
  const [landDepth, setLandDepth] = useState(25);
  const [streetWidth, setStreetWidth] = useState(15);
  const [smartText, setSmartText] = useState('أرض 500 متر دورين وملحق تسليم مفتاح تشطيب متوسط مع سور وخزان');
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

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.name.toLowerCase().endsWith('.dxf')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = String(event.target.result || '');
        const lines = text.split(/\r?\n/).map(s => s.trim());
        const rawSegments = [];
        let curEntity = '', x1 = null, y1 = null, x2 = null, y2 = null, polyPts = [];
        for (let i = 0; i < lines.length - 1; i += 2) {
          const code = lines[i], val = lines[i + 1];
          if (code === '0') {
            if (curEntity === 'LINE' && x1 !== null && y1 !== null && x2 !== null && y2 !== null) rawSegments.push([x1, y1, x2, y2]);
            else if ((curEntity === 'LWPOLYLINE' || curEntity === 'POLYLINE') && polyPts.length >= 2) {
              for (let j = 0; j < polyPts.length - 1; j++) rawSegments.push([polyPts[j][0], polyPts[j][1], polyPts[j + 1][0], polyPts[j + 1][1]]);
            }
            curEntity = val; x1 = y1 = x2 = y2 = null; polyPts = [];
          } else if (curEntity === 'LINE') {
            if (code === '10') x1 = parseFloat(val); else if (code === '20') y1 = parseFloat(val);
            else if (code === '11') x2 = parseFloat(val); else if (code === '21') y2 = parseFloat(val);
          } else if (curEntity === 'LWPOLYLINE' || curEntity === 'VERTEX') {
            if (code === '10') x1 = parseFloat(val);
            else if (code === '20' && x1 !== null) { polyPts.push([x1, parseFloat(val)]); x1 = null; }
          }
        }
        if (rawSegments.length > 0) {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          rawSegments.forEach(([ax, ay, bx, by]) => {
            if (isFinite(ax) && isFinite(ay) && isFinite(bx) && isFinite(by)) {
              minX = Math.min(minX, ax, bx); minY = Math.min(minY, ay, by);
              maxX = Math.max(maxX, ax, bx); maxY = Math.max(maxY, ay, by);
            }
          });
          const span = Math.max(maxX - minX, maxY - minY) || 1;
          const scale = 22 / span, cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
          const built = rawSegments
            .filter(([ax, ay, bx, by]) => isFinite(ax) && isFinite(ay) && isFinite(bx) && isFinite(by))
            .map(([ax, ay, bx, by]) => [(ax - cx) * scale, (ay - cy) * scale, (bx - cx) * scale, (by - cy) * scale])
            .filter(([ax, ay, bx, by]) => Math.hypot(bx - ax, by - ay) > 0.45)
            ;
          if (built.length > 0) {
            setWallSegments(built);
              const textContent = await page.getTextContent();
              const fullText = textContent.items.map(it => it.str).join(' ');
              const areaFromText = fullText.match(/(\d{3,4})\s*(m2|sqm|م²|متر)/i) || file.name.match(/(\d{3,4})/);
              const detectedArea = areaFromText ? Math.max(300, Number(areaFromText[1])) : Math.max(450, Math.round(built.length * 1.8));
              const w = Math.round(Math.sqrt(detectedArea * 0.8));
              applyDimensions(w, Math.round(detectedArea / w), streetWidth);
              setFloorsCount(2);
            const areaFromName = file.name.match(/(\d{3,4})\s*(sqm|m2|م)/i);
            const floorsFromName = file.name.match(/(\d)\s*floors?/i);
            const detectedArea = areaFromName ? Number(areaFromName[1]) : Math.max(400, Math.round(built.length * 3.2));
            const detectedFloors = floorsFromName ? Math.min(3, Math.max(1, Number(floorsFromName[1]))) : 2;
            const w = Math.round(Math.sqrt(detectedArea * 0.8));
            applyDimensions(w, Math.round(detectedArea / w), streetWidth);
            setFloorsCount(detectedFloors);
            setFileName(`${file.name} (${built.length} جدار)`);
          }
        }
      };
      reader.readAsText(file);
    } else if (file.name.toLowerCase().endsWith('.dwg')) {
      const areaMatch = file.name.match(/(\d{3,4})/);
      const detected = areaMatch ? Number(areaMatch[1]) : 650;
      const w = Math.round(Math.sqrt(detected * 0.8));
      applyDimensions(w, Math.round(detected / w), streetWidth);
      setFileName(file.name + ' (مسعر تلقائيا - يرجى الحفظ كـ DXF للعرض 3D الدقيق)');
      alert('تم استلام ملف DWG وتحديث التسعير المبدئي! لعرض الجدران الحقيقية في الـ 3D بدقة 100% احفظ الملف من الأوتوكاد بصيغة (AutoCAD DXF) أو حوله أونلاين عبر CloudConvert ثم ارفعه هنا.');
    } else if (file.name.toLowerCase().endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const pdf = await pdfjsLib.getDocument({ data: event.target.result }).promise;
          const page = await pdf.getPage(1);
          const ops = await page.getOperatorList();
          const rawLines = [];
          let cx = 0, cy = 0, sx = 0, sy = 0;

          for (let i = 0; i < ops.fnArray.length; i++) {
            const fn = ops.fnArray[i];
            const args = ops.argsArray[i];
            if (fn === pdfjsLib.OPS.moveTo) {
              cx = args[0]; cy = args[1]; sx = cx; sy = cy;
            } else if (fn === pdfjsLib.OPS.lineTo) {
              rawLines.push([cx, cy, args[0], args[1]]);
              cx = args[0]; cy = args[1];
            } else if (fn === pdfjsLib.OPS.closePath) {
              rawLines.push([cx, cy, sx, sy]);
            } else if (fn === pdfjsLib.OPS.rectangle) {
              const [rx, ry, rw, rh] = args;
              rawLines.push([rx, ry, rx + rw, ry], [rx + rw, ry, rx + rw, ry + rh], [rx + rw, ry + rh, rx, ry + rh], [rx, ry + rh, rx, ry]);
            }
          }

          if (rawLines.length > 0) {
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            rawLines.forEach(([x1, y1, x2, y2]) => {
              minX = Math.min(minX, x1, x2); minY = Math.min(minY, y1, y2);
              maxX = Math.max(maxX, x1, x2); maxY = Math.max(maxY, y1, y2);
            });
            const span = Math.max(maxX - minX, maxY - minY) || 1;
            const scale = 22 / span;
            const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
            const built = rawLines
              .map(([x1, y1, x2, y2]) => [(x1 - midX) * scale, (y1 - midY) * scale, (x2 - midX) * scale, (y2 - midY) * scale])
              .filter(([x1, y1, x2, y2]) => {
                const len = Math.hypot(x2 - x1, y2 - y1);
                return len > 0.35 && len < 19.5;
              })
              .slice(0, 900);

            if (built.length > 5) {
              setWallSegments(built);
              const textContent = await page.getTextContent();
              const fullText = textContent.items.map(it => it.str).join(' ');
              const areaFromText = fullText.match(/(\d{3,4})\s*(m2|sqm|م²|متر)/i) || file.name.match(/(\d{3,4})/);
              const detectedArea = areaFromText ? Math.max(300, Number(areaFromText[1])) : Math.max(450, Math.round(built.length * 1.8));
              const w = Math.round(Math.sqrt(detectedArea * 0.8));
              applyDimensions(w, Math.round(detectedArea / w), streetWidth);
              setFloorsCount(2);
              setFileName(`${file.name} (تم استخراج ${built.length} جدار من الـ PDF)`);
              const textContent = await page.getTextContent();
              const fullText = textContent.items.map(it => it.str).join(' ');
              const areaFromText = fullText.match(/(\d{3,4})\s*(m2|sqm|م²|متر)/i) || file.name.match(/(\d{3,4})/);
              const detectedArea = areaFromText ? Math.max(300, Number(areaFromText[1])) : Math.max(450, Math.round(built.length * 1.8));
              const w = Math.round(Math.sqrt(detectedArea * 0.8));
              applyDimensions(w, Math.round(detectedArea / w), streetWidth);
              setFloorsCount(2);
              return;
            }
          }
          alert('ملف الـ PDF ممسوح كصورة (Raster) وليس خطوط أوتوكاد يرجى رفع ملف DXF أو PDF مصدر مباشرة من الأوتوكاد.');
        } catch (err) {
          alert('تعذر قراءة ملف PDF تأكد أنه غير محمي بكلمة مرور.');
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const parseSmartPrompt = () => {
    const areaMatch = smartText.match(/(\d{3,4})/);
    if (areaMatch) setLandArea(Number(areaMatch[1]));
    if (smartText.includes('ثلاث') || smartText.includes('3')) setFloorsCount(3);
    else if (smartText.includes('دورين') || smartText.includes('2')) setFloorsCount(2);
    else if (smartText.includes('دور واحد')) setFloorsCount(1);
    setHasAnnex(smartText.includes('ملحق'));
    setHasBasement(smartText.includes('قبو'));
    if (smartText.includes('فاخر')) setFinishLevel('luxury');
    else if (smartText.includes('اقتصادي')) setFinishLevel('economy');
    else setFinishLevel('medium');
    if (smartText.includes('عظم')) setContractType('bone_materials');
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
    { name: 'أعمال الحفر والردم والنظافة ومبيد النمل الأبيض', qty: `${Math.round(landArea * 1.4)} م³`, unit: '32 ر.س', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.08) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'الخرسانة الجاهزة (قواعد رقاب ميدات أعمدة أسقف)', qty: `${calc.concreteM3} م³`, unit: '225 ر.س', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.34) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'حديد التسليح المعتمد (سابك / الراجحي)', qty: `${calc.steelTons} طن`, unit: '3,125 ر.س', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.38) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'مباني البلك المعزول والداخلي (مطابق لكود SBC)', qty: `${calc.blocksCount.toLocaleString()} بلكة`, unit: '3.65 ر.س', cost: calc.boneMaterialCost > 0 ? Math.round(calc.boneMaterialCost * 0.20) : 0, show: calc.boneMaterialCost > 0 },
    { name: 'مصنعيات العظم (النجارة والحدادة والصب والمباني)', qty: `${calc.totalBuildArea} م²`, unit: '185 ر.س', cost: calc.boneLaborCost, show: calc.boneLaborCost > 0 },
    { name: 'العزل المائي والحراري (الأسطح ودورات المياه والخزان)', qty: `${Math.round(calc.totalBuildArea * 0.6)} م²`, unit: '95 ر.س', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.08) : 0, show: calc.finishingCost > 0 },
    { name: 'التأسيسات الكهربائية (الفنار) والسباكة الحرارية', qty: `${calc.totalBuildArea} م²`, unit: '165 ر.س', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.14) : 0, show: calc.finishingCost > 0 },
    { name: 'أعمال التكييف (تمديدات نحاس ودكت مخفي / سبليت)', qty: `${calc.totalBuildArea} م²`, unit: '125 ر.س', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.12) : 0, show: calc.finishingCost > 0 },
    { name: 'اللياسة الداخلية والخارجية والجبس بورد والدهانات', qty: `${Math.round(calc.totalBuildArea * 2.8)} م²`, unit: '115 ر.س', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.26) : 0, show: calc.finishingCost > 0 },
    { name: 'الأرضيات (رخام / بورسلان) والأبواب الخشبية والنوافذ', qty: `${calc.totalBuildArea} م²`, unit: '320 ر.س', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.28) : 0, show: calc.finishingCost > 0 },
    { name: 'الأدوات الصحية والإنارة واللمسات النهائية', qty: 'مقطوعية', unit: '-', cost: calc.finishingCost > 0 ? Math.round(calc.finishingCost * 0.12) : 0, show: calc.finishingCost > 0 },
    { name: 'الأعمال الخارجية (السور الخزان الأرضي والإضافات)', qty: `${calc.fenceLength} م.ط`, unit: '-', cost: calc.extrasCost, show: calc.extrasCost > 0 },
  ].filter(i => i.show);

  const exportToExcel = () => {
    const trRows = boqItems.map((item, idx) => `
      <tr style="background-color:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:right;font-weight:bold;">${item.name}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${item.qty}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${item.unit}</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;color:#0f172a;font-weight:bold;">${item.cost.toLocaleString()} ر.س</td>
        <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;color:#047857;">${calc.subtotal > 0 ? Math.round((item.cost / calc.subtotal) * 100) : 0}%</td>
      </tr>`).join('');

    const htmlTable = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://w3.org">
      <head><meta charset="utf-8" /></head>
      <body dir="rtl">
        <table style="border-collapse:collapse;font-family:Arial,sans-serif;width:100%;">
          <tr><td colspan="5" style="background-color:#172554;color:#ffffff;font-size:18px;font-weight:bold;padding:14px;text-align:center;">شركة ناس العالمية للمقاولات | NAS GLOBAL CONTRACTING</td></tr>
          <tr><td colspan="5" style="background-color:#059669;color:#ffffff;font-size:13px;font-weight:bold;padding:8px;text-align:center;">جدول المقايسة الهندسية وحصر الكميات التقديري (BOQ)</td></tr>
          <tr>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">المخطط:</td>
            <td colspan="2" style="border:1px solid #cbd5e1;padding:8px;">${fileName}</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">التاريخ:</td>
            <td style="border:1px solid #cbd5e1;padding:8px;">${new Date().toLocaleDateString('ar-SA')}</td>
          </tr>
          <tr>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">إجمالي مسطح البناء:</td>
            <td style="border:1px solid #cbd5e1;padding:8px;font-weight:bold;">${calc.totalBuildArea} م²</td>
            <td style="border:1px solid #cbd5e1;padding:8px;background:#f1f5f9;font-weight:bold;">المدة المتوقعة:</td>
            <td colspan="2" style="border:1px solid #cbd5e1;padding:8px;font-weight:bold;">${calc.estMonths} شهر</td>
          </tr>
          <tr><td colspan="5" style="height:10px;"></td></tr>
          <tr style="background-color:#1e3a8a;color:#ffffff;font-weight:bold;text-align:center;">
            <th style="border:1px solid #1e3a8a;padding:10px;width:45%;">البند الهندسي والمواصفة</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:15%;">الكمية</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:15%;">سعر الوحدة</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:15%;">الإجمالي التقديري</th>
            <th style="border:1px solid #1e3a8a;padding:10px;width:10%;">النسبة</th>
          </tr>
          ${trRows}
          <tr style="background-color:#fef3c7;font-weight:bold;">
            <td colspan="3" style="border:1px solid #cbd5e1;padding:8px;text-align:right;">احتياط الطوارئ وتقلبات الأسعار (${contingency}%)</td>
            <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${calc.contingencyCost.toLocaleString()} ر.س</td>
            <td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">-</td>
          </tr>
          ${includeVAT ? `<tr style="background-color:#ecfdf5;font-weight:bold;"><td colspan="3" style="border:1px solid #cbd5e1;padding:8px;text-align:right;">ضريبة القيمة المضافة (15% VAT)</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">${calc.vatCost.toLocaleString()} ر.س</td><td style="border:1px solid #cbd5e1;padding:8px;text-align:center;">-</td></tr>` : ''}
          <tr style="background-color:#172554;color:#34d399;font-size:15px;font-weight:bold;">
            <td colspan="3" style="border:1px solid #172554;padding:12px;text-align:right;">الإجمالي النهائي للمشروع (شامل الضريبة)</td>
            <td colspan="2" style="border:1px solid #172554;padding:12px;text-align:center;">${calc.grandTotal.toLocaleString()} ر.س</td>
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
    const msg = `السلام عليكم شركة ناس العالمية أرغب في طلب عرض سعر رسمي:%0A• المخطط: ${fileName}%0A• أبعاد الأرض: ${landWidth}×${landDepth}م (${landArea} م²)%0A• إجمالي المسطح: ${calc.totalBuildArea} م²%0A• المدة التقديرية: ${calc.estMonths} شهر%0A• التكلفة التقديرية: ${calc.grandTotal.toLocaleString()} ر.س`;
    const baseUrl = 'https://wa.me' + '/966562106358?text=';
    window.open(baseUrl + msg, '_blank');
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-2xl border-2 border-blue-900/10 shadow-md overflow-hidden flex items-center justify-center w-64 sm:w-80 h-20 sm:h-24">
              <img src="/logo.png" alt="ناس العالمية NAS GLOBAL" className="w-full h-full object-contain scale-[1.45] origin-center" />
            </div>
            <div className="hidden sm:block border-r-2 border-slate-200 pr-4">
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-black text-blue-950">
                  {lang === 'ar' ? 'للمقاولات العامة والتطوير الهندسي' : 'General Contracting & Smart Engineering'}
                </span>
                <span className="bg-blue-50 text-blue-900 border border-blue-200 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                  SBC 2026
                </span>
              </div>
              <p className="text-sm font-medium text-slate-600 mt-1.5">
                {lang === 'ar' ? 'حول مخطط الأوتوكاد إلى واقع افتراضي 3D واحسب تكلفة البناء في المملكة فورا' : 'Convert AutoCAD plans into interactive 3D walkthroughs & instant Saudi construction BOQ'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
              <Globe className="w-4 h-4 text-blue-900" />{lang === 'ar' ? 'English' : 'عربي'}
            </button>
            <button onClick={sendWhatsAppQuote} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow">
              <PhoneCall className="w-4 h-4" />{lang === 'ar' ? 'ناقش مشروعك مع مهندسينا' : 'Consult Our Engineers'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-8">
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                {lang === 'ar' ? 'منصة ناس العالمية للبناء الذكي 3D' : 'NAS GLOBAL Smart Construction Platform'}
              </span>
              <h2 className="text-xl font-black mt-2 flex items-center gap-2 text-blue-950">
                <Compass className="w-6 h-6 text-emerald-600" />
                {lang === 'ar' ? 'معاينة المخطط ثلاثي الأبعاد والتجول الداخلي (3D Walkthrough)' : 'Interactive 3D Architectural Walkthrough & Laser Measure'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">{lang === 'ar' ? 'المخطط النشط:' : 'Active Plan:'} <span className="font-bold text-blue-900">{fileName}</span></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer bg-blue-900 hover:bg-blue-800 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition shadow">
                <Upload className="w-4 h-4 text-emerald-400" />{lang === 'ar' ? 'ارفع مخطط أوتوكاد (DXF) أو PDF' : 'Upload AutoCAD (DXF) or PDF'}
                <input type="file" accept=".dxf,.dwg,.pdf" onChange={handleFileUpload} className="hidden" />
              </label>
              <button onClick={() => { setWallSegments(DEFAULT_VILLA_WALLS); setFileName('نموذج فيلا مودرن جاهز (450 م²)'); }} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl text-sm font-bold transition">
                {lang === 'ar' ? 'نموذج فيلا جاهز' : 'Demo Villa Plan'}
              </button>
            </div>
          </div>

                    <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200 space-y-2.5">
            <div className="text-xs font-black text-blue-950 flex items-center gap-1.5">
              ✨ مولد المخططات المعمارية الذكي (اختر التوزيع السعودي المناسب لأرضك ليتحدث الـ 3D والتسعير فورا):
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
                  <div className="text-[11px] opacity-75 mt-1">أبعاد مقترحة: {plan.w}×{plan.d}م ({plan.area} م²)</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">{lang === 'ar' ? 'التنقل بين الطوابق:' : 'Floor Level:'}</label>
              <div className="flex gap-2">
                {['الدور الأرضي', 'الدور الأول', 'الملحق العلوي'].map((fl, idx) => (
                  <button key={fl} onClick={() => setActiveFloor(idx)} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${activeFloor === idx ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-slate-700 border-slate-200'}`}>{fl}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">{lang === 'ar' ? 'خامة الأرضيات في الـ 3D:' : '3D Flooring:'}</label>
              <div className="flex gap-2">
                {[{ id: 'marble', name: 'رخام كريمي' }, { id: 'porcelain', name: 'بورسلان رمادي' }, { id: 'parquet', name: 'باركيه خشب' }].map((item) => (
                  <button key={item.id} onClick={() => setFloorType(item.id)} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${floorType === item.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}>{item.name}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">{lang === 'ar' ? 'لون الدهانات الداخلية:' : 'Wall Paint:'}</label>
              <div className="flex gap-2 items-center">
                {[{ hex: '#f8fafc', name: 'أبيض لؤلؤي' }, { hex: '#fef3c7', name: 'بيج دافئ' }, { hex: '#e2e8f0', name: 'رمادي عصري' }].map((c) => (
                  <button key={c.hex} onClick={() => setWallColor(c.hex)} className={`flex-1 py-2 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 ${wallColor === c.hex ? 'border-blue-900 ring-2 ring-blue-900/20' : 'border-slate-200 bg-white'}`}>
                    <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: c.hex }} />{c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Viewer3D wallSegments={wallSegments} finishLevel={finishLevel} floorType={floorType} wallColor={wallColor} isSkeletonMode={isSkeletonMode} activeFloor={activeFloor} onToggleMode={setIsSkeletonMode} />
          <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
            * تنويه هندسي: هذه الأداة مخصصة للمعاينة المعمارية الافتراضية وحصر الكميات التقديري ولا تغني عن المخططات الهندسية المعتمدة من مكتب استشاري مرخص لإصدار رخصة البناء.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-blue-950 flex items-center gap-2"><Ruler className="w-5 h-5 text-emerald-600" />مصمم أبعاد الأرض والارتدادات النظامية (كود البناء السعودي)</h3>
                <div className="flex flex-wrap gap-1.5">
                  {[[15, 25], [20, 25], [20, 30]].map(([w, d]) => (
                    <button key={w + 'x' + d} onClick={() => applyDimensions(w, d, streetWidth)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${landWidth === w && landDepth === d ? 'bg-blue-900 text-white border-blue-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                      {w} × {d} م ({w * d} م²)
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div><label className="block text-xs font-bold text-slate-600 mb-1">عرض الواجهة (م):</label><input type="number" value={landWidth} onChange={(e) => applyDimensions(Number(e.target.value) || 0, landDepth, streetWidth)} className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">عمق الأرض (م):</label><input type="number" value={landDepth} onChange={(e) => applyDimensions(landWidth, Number(e.target.value) || 0, streetWidth)} className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold" /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">عرض الشارع (م):</label><select value={streetWidth} onChange={(e) => applyDimensions(landWidth, landDepth, Number(e.target.value))} className="w-full border border-slate-300 rounded-xl px-3 py-2 font-bold"><option value={15}>15 متر</option><option value={20}>20 متر</option><option value={30}>30 متر</option></select></div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-wrap justify-between items-center gap-2 text-xs font-bold text-blue-950">
                <span>الارتداد الأمامي: {frontSetback} م | الجانبي والخلفي: 2 م</span>
                <span className="text-emerald-700 text-sm">أقصى مسطح بناء أرضي نظامي: {maxAllowedGround} م²</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <label className="text-sm font-extrabold text-blue-950 flex items-center gap-2 mb-3"><Sparkles className="w-5 h-5 text-emerald-600" />اختصر الطريق: صف مشروعك بجملة واحدة</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input type="text" value={smartText} onChange={(e) => setSmartText(e.target.value)} className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm" />
                <button onClick={parseSmartPrompt} className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-3 rounded-xl text-sm font-bold">احسب من الوصف</button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-5">
              <h3 className="text-lg font-black border-b border-slate-100 pb-3 text-blue-950">01. نطاق التعاقد ومنطقة التنفيذ</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[{ id: 'turnkey', title: 'تسليم مفتاح', sub: 'عظم وتشطيب شامل' }, { id: 'bone_materials', title: 'عظم بالمواد', sub: 'الهيكل والمباني' }, { id: 'bone_labor', title: 'عظم مصنعية', sub: 'المواد على المالك' }, { id: 'finishing', title: 'تشطيب فقط', sub: 'على عظم قائم' }].map((item) => (
                  <button key={item.id} onClick={() => setContractType(item.id)} className={`p-3.5 rounded-2xl border text-right transition ${contractType === item.id ? 'bg-blue-900 text-white border-blue-900 shadow-md' : 'bg-slate-50 text-slate-800 border-slate-200'}`}>
                    <div className="font-bold text-sm">{item.title}</div><div className={`text-xs mt-1 ${contractType === item.id ? 'text-blue-200' : 'text-slate-500'}`}>{item.sub}</div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[{ id: 'eastern', title: 'المنطقة الشرقية', sub: 'الخبر الدمام الأحساء' }, { id: 'riyadh', title: 'الرياض والوسطى', sub: 'الرياض القصيم' }, { id: 'western', title: 'المنطقة الغربية', sub: 'جدة مكة المدينة' }].map((reg) => (
                  <button key={reg.id} onClick={() => setRegion(reg.id)} className={`p-3 rounded-xl border text-right transition ${region === reg.id ? 'bg-emerald-50 border-emerald-600 text-blue-950 font-bold' : 'bg-white border-slate-200 text-slate-600'}`}>
                    <div className="text-sm font-bold">{reg.title}</div><div className="text-xs text-slate-500">{reg.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-5">
              <h3 className="text-lg font-black border-b border-slate-100 pb-3 text-blue-950">02. مساحة الأرض وعدد الأدوار والمواصفات</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div><label className="block text-sm font-bold text-slate-700 mb-2">مساحة الأرض (م²):</label><input type="number" value={landArea} onChange={(e) => setLandArea(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 font-bold text-lg" /></div>
                <div><label className="block text-sm font-bold text-slate-700 mb-2">نسبة البناء: <span className="text-emerald-600">{buildRatio}%</span></label><input type="range" min="40" max="75" value={buildRatio} onChange={(e) => setBuildRatio(Number(e.target.value))} className="w-full accent-blue-900 mt-3" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((num) => (<button key={num} onClick={() => setFloorsCount(num)} className={`py-3 rounded-xl font-bold text-sm border ${floorsCount === num ? 'bg-blue-900 text-white border-blue-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>{num === 1 ? 'دور واحد' : num === 2 ? 'دوران' : 'ثلاثة أدوار'}</button>))}
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 cursor-pointer font-bold text-sm"><input type="checkbox" checked={hasAnnex} onChange={(e) => setHasAnnex(e.target.checked)} className="w-4 h-4 accent-blue-900" />ملحق علوي</label>
                <label className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 cursor-pointer font-bold text-sm"><input type="checkbox" checked={hasBasement} onChange={(e) => setHasBasement(e.target.checked)} className="w-4 h-4 accent-blue-900" />قبو (سرداب)</label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[{ id: 'economy', title: 'تشطيب اقتصادي' }, { id: 'medium', title: 'تشطيب متوسط' }, { id: 'luxury', title: 'تشطيب فاخر' }].map((lvl) => (
                  <button key={lvl.id} onClick={() => setFinishLevel(lvl.id)} className={`p-3 rounded-xl border text-center font-bold text-sm ${finishLevel === lvl.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>{lvl.title}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasFence} onChange={(e) => setHasFence(e.target.checked)} />السور ({calc.fenceLength} م)</label>
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasTank} onChange={(e) => setHasTank(e.target.checked)} />خزان أرضي</label>
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasPool} onChange={(e) => setHasPool(e.target.checked)} />مسبح خرساني</label>
                <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-xs font-bold"><input type="checkbox" checked={hasElevator} onChange={(e) => setHasElevator(e.target.checked)} />مصعد منزلي</label>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-3"><span className="text-xs font-bold text-slate-600">احتياط الطوارئ وتقلبات الأسعار: {contingency}%</span><input type="range" min="0" max="15" value={contingency} onChange={(e) => setContingency(Number(e.target.value))} className="accent-blue-900" /></div>
                <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={includeVAT} onChange={(e) => setIncludeVAT(e.target.checked)} className="w-4 h-4 accent-blue-900" />شامل الضريبة 15%</label>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-blue-950">03. جدول المقايسة الهندسية الديناميكية (BOQ)</h3>
                <div className="flex gap-2">
                  <button onClick={exportToExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition">
                    <Download className="w-3.5 h-3.5" />تصدير Excel
                  </button>
                  <button onClick={() => window.print()} className="bg-slate-100 hover:bg-slate-200 text-blue-950 px-3 py-1.5 rounded-lg text-xs font-bold transition">
                    🖨️ طباعة PDF
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-blue-950 text-white">
                      <th className="p-3 rounded-r-xl">البند الهندسي والمواصفة</th>
                      <th className="p-3">الكمية</th>
                      <th className="p-3">سعر الوحدة</th>
                      <th className="p-3">الإجمالي</th>
                      <th className="p-3 rounded-l-xl">النسبة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-bold">
                    {boqItems.map((item) => (
                      <tr key={item.name} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 text-slate-900">{item.name}</td>
                        <td className="p-3 text-slate-600">{item.qty}</td>
                        <td className="p-3 text-slate-500">{item.unit}</td>
                        <td className="p-3 text-blue-900 font-extrabold">{item.cost.toLocaleString()} ر.س</td>
                        <td className="p-3 text-emerald-700">{calc.subtotal > 0 ? Math.round((item.cost / calc.subtotal) * 100) : 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-blue-950 flex items-center gap-2"><Calendar className="w-5 h-5 text-emerald-600" />04. الجدول الزمني ومراحل الدفعات (نظام التعاقد السعودي)</h3>
                <span className="bg-blue-100 text-blue-950 text-xs font-extrabold px-3 py-1 rounded-full">المدة المتوقعة: {calc.estMonths} شهر</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { step: 'الدفعة 1 (15%)', title: 'توقيع العقد وتجهيز الموقع', pct: 0.15 },
                  { step: 'الدفعة 2 (20%)', title: 'الحفر وصبة النظافة والقواعد', pct: 0.20 },
                  { step: 'الدفعة 3 (20%)', title: 'إنجاز أسقف الأدوار والمباني', pct: 0.20 },
                  { step: 'الدفعة 4 (15%)', title: 'اللياسة والتأسيسات الكهروميكانيكية', pct: 0.15 },
                  { step: 'الدفعة 5 (15%)', title: 'الأرضيات والجبس والدهانات', pct: 0.15 },
                  { step: 'الدفعة 6 (15%)', title: 'التسليم النهائي وتشغيل المشروع', pct: 0.15 },
                ].map((m) => (
                  <div key={m.step} className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                    <div className="text-xs font-extrabold text-emerald-700">{m.step}</div>
                    <div className="text-xs font-bold text-slate-800 mt-1">{m.title}</div>
                    <div className="text-lg sm:text-xl font-black text-blue-950 mt-2">{Math.round(calc.grandTotal * m.pct).toLocaleString()} ر.س</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
              <h3 className="text-lg font-black text-blue-950 flex items-center gap-2"><FileCheck2 className="w-5 h-5 text-emerald-600" />أسعار مواد البناء المرجعية في المملكة</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="p-2.5 rounded-r-lg">المادة الأساسية</th>
                      <th className="p-2.5">الوحدة</th>
                      <th className="p-2.5">متوسط السعر</th>
                      <th className="p-2.5 rounded-l-lg">المصدر المرجعي</th>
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
              <div><span className="text-xs text-emerald-400 font-bold">التقدير الهندسي من ناس العالمية (NAS GLOBAL)</span><div className="text-4xl font-black mt-2">{calc.grandTotal.toLocaleString()} <span className="text-lg text-emerald-400">ر.س</span></div></div>
              <div className="grid grid-cols-2 gap-3 bg-blue-900/60 p-4 rounded-2xl border border-blue-800">
                <div><div className="text-xl font-extrabold">{calc.totalBuildArea} م²</div><div className="text-xs text-blue-200">مسطح البناء</div></div>
                <div><div className="text-xl font-extrabold text-emerald-400">{calc.costPerSqm.toLocaleString()} ر.س</div><div className="text-xs text-blue-200">سعر المتر</div></div>
                <div><div className="text-xl font-extrabold">{calc.concreteM3} م³</div><div className="text-xs text-blue-200">الخرسانة الجاهزة</div></div>
                <div><div className="text-xl font-extrabold">{calc.steelTons} طن</div><div className="text-xs text-blue-200">الحديد ({calc.blocksCount.toLocaleString()} بلكة)</div></div>
              </div>
              <div className="space-y-2 text-xs border-t border-blue-900 pt-4">
                <div className="flex justify-between"><span className="text-blue-200">مواد العظم:</span><span className="font-bold">{calc.boneMaterialCost.toLocaleString()} ر.س</span></div>
                <div className="flex justify-between"><span className="text-blue-200">مصنعيات العظم:</span><span className="font-bold">{calc.boneLaborCost.toLocaleString()} ر.س</span></div>
                <div className="flex justify-between"><span className="text-blue-200">التشطيبات:</span><span className="font-bold">{calc.finishingCost.toLocaleString()} ر.س</span></div>
                <div className="flex justify-between"><span className="text-blue-200">الخارجيات:</span><span className="font-bold">{calc.extrasCost.toLocaleString()} ر.س</span></div>
                {includeVAT && <div className="flex justify-between text-emerald-400"><span>الضريبة (15%):</span><span className="font-bold">{calc.vatCost.toLocaleString()} ر.س</span></div>}
              </div>
              <button onClick={sendWhatsAppQuote} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 rounded-xl text-sm transition shadow-lg">أرسل الملخص واطلب عرض سعر رسمي</button>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="font-black text-sm flex items-center gap-2 text-blue-950"><Scale className="w-4 h-4 text-emerald-600" />أدوات الفحص الذكي للملاك</h4>
              <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-600">فحص عرض سعر مقاول آخر:</label>
                <input type="number" value={competitorQuote} onChange={(e) => setCompetitorQuote(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <p className="text-xs font-bold text-emerald-700">{competitorQuote < calc.grandTotal * 0.85 ? '⚠️ السعر منخفض جدا عن السوق!' : competitorQuote > calc.grandTotal * 1.15 ? '📈 السعر أعلى من متوسط السوق.' : '✅ السعر منطقي ومطابق للسوق.'}</p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2">
                <label className="block text-xs font-bold text-slate-600">ماذا أبني بميزانيتي (ر.س):</label>
                <input type="number" value={budgetInput} onChange={(e) => setBudgetInput(Number(e.target.value) || 0)} className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <p className="text-xs font-bold text-slate-800">المسطح المناسب: <span className="text-blue-900 text-sm">{calc.costPerSqm > 0 ? Math.round(budgetInput / calc.costPerSqm) : 0} م²</span></p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
