import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import DxfParser from 'dxf-parser';
import {
  Building2, Compass, CheckCircle2, Layers, Calculator,
  Upload, Download, Sparkles, Phone, ShieldCheck, Globe, FileText, MapPin, MessageSquare
} from 'lucide-react';
import Viewer3D from './Viewer3D';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const TEMPLATES = {
  modern: {
    name: 'فيلا مودرن بخصوصية سعودية (مجلس منفصل + صالة عائلية)',
    dims: 'أبعاد مقترحة: 18×25م (450 م²)',
    w: 18, d: 25,
    walls: [
      [-8, -10, 8, -10], [8, -10, 8, 10], [8, 10, -8, 10], [-8, 10, -8, -10],
      [-8, -3.5, 1.5, -3.5], [1.5, -10, 1.5, -3.5], [-8, 2.5, 3, 2.5], [3, 2.5, 3, 10]
    ]
  },
  duplex: {
    name: 'دوبلكس ذكي متكامل (استغلال مثالي للمساحة)',
    dims: 'أبعاد مقترحة: 14×25م (350 م²)',
    w: 14, d: 25,
    walls: [
      [-6.5, -10, 6.5, -10], [6.5, -10, 6.5, 10], [6.5, 10, -6.5, 10], [-6.5, 10, -6.5, -10],
      [-6.5, -3, 6.5, -3], [-6.5, 3.5, 1, 3.5], [1, 3.5, 1, 10]
    ]
  },
  palace: {
    name: 'فيلا فسيحة ملكية (مجلسان + جناح ضيافة + صالة كبرى)',
    dims: 'أبعاد مقترحة: 30×25م (750 م²)',
    w: 30, d: 25,
    walls: [
      [-10.5, -11, 10.5, -11], [10.5, -11, 10.5, 11], [10.5, 11, -10.5, 11], [-10.5, 11, -10.5, -11],
      [-10.5, -4, 0, -4], [0, -11, 0, -4], [2, -11, 2, -4], [-10.5, 3.5, 4, 3.5], [4, 3.5, 4, 11]
    ]
  }
};

const TRANSLATIONS = {
  ar: {
    tagline: 'للمقاولات العامة والتطوير الهندسي',
    subTagline: 'حوّل مخطط الأوتوكاد إلى واقع افتراضي 3D واحسب مقايسة البناء التفصيلية في المملكة فوراً',
    contactBtn: 'ناقش مشروعك مع مهندسينا',
    badge: 'منصة ناس العالمية للبناء الذكي 3D',
    viewerTitle: 'معاينة المخطط ثلاثي الأبعاد والتجول الداخلي (3D Walkthrough)',
    activePlan: 'المخطط النشط:',
    uploadBtn: 'ارفع مخطط أوتوكاد (DXF) أو PDF',
    templateTitle: 'مولد المخططات المعمارية الذكي (اختر التوزيع السعودي المناسب لأرضك ليتحدث الـ 3D وتُسعر فوراً):',
    floorNav: 'التنقل بين الطوابق:',
    groundFloor: 'الدور الأرضي',
    firstFloor: 'الدور الأول',
    roofFloor: 'الملحق العلوي',
    floorMat: 'خامة الأرضيات في الـ 3D:',
    marble: 'رخام كلكتا',
    porcelain: 'بورسلان رمادي',
    ceramic: 'سيراميك أندلسي',
    parquet: 'باركيه خشب',
    wallColor: 'لون الدهانات الداخلية:',
    whitePearl: 'أبيض لؤلؤي',
    warmBeige: 'بيج دافئ',
    modernGray: 'رمادي عصري',
    legalNote: '* تنويه هندسي: هذه المقايسة مخصصة للتقدير المالي والهندسي المبدئي وفق أسعار السوق السعودي، ولا تغني عن المخططات المعتمدة من مكتب استشاري مرخص.'
  },
  en: {
    tagline: 'General Contracting & Engineering Development',
    subTagline: 'Convert AutoCAD plans into 3D walkthroughs & generate detailed Saudi BOQ estimates instantly',
    contactBtn: 'Discuss Project with Engineers',
    badge: 'NAS GLOBAL Smart 3D Construction Platform',
    viewerTitle: '3D Plan Preview & Virtual Walkthrough',
    activePlan: 'Active Plan:',
    uploadBtn: 'Upload AutoCAD (DXF) or PDF Plan',
    templateTitle: 'Smart Architectural Generator (Choose a Saudi layout to update 3D & BOQ instantly):',
    floorNav: 'Floor Navigation:',
    groundFloor: 'Ground Floor',
    firstFloor: 'First Floor',
    roofFloor: 'Roof Annex',
    floorMat: '3D Flooring Material:',
    marble: 'Calacatta Marble',
    porcelain: 'Gray Porcelain',
    ceramic: 'Andalusian Ceramic',
    parquet: 'Wood Parquet',
    wallColor: 'Interior Wall Paint:',
    whitePearl: 'Pearl White',
    warmBeige: 'Warm Beige',
    modernGray: 'Modern Gray',
    legalNote: '* Engineering Disclaimer: This BOQ is for preliminary estimation based on Saudi market rates and does not replace stamped blueprints from a licensed engineering office.'
  }
};
export default function App() {
  const [lang, setLang] = useState('ar');
  const t = TRANSLATIONS[lang];

  const [fileName, setFileName] = useState('نموذج فيلا جاهز');
  const [activeTemplate, setActiveTemplate] = useState('modern');
  const [wallSegments, setWallSegments] = useState(TEMPLATES.modern.walls);
  const [isSkeletonMode, setIsSkeletonMode] = useState(false);
  const [activeFloor, setActiveFloor] = useState(0);
  const [floorType, setFloorType] = useState('marble');
  const [wallColor, setWallColor] = useState('#f8fafc');

  const [city, setCity] = useState('الخبر والدمام');
  const [finishLevel, setFinishLevel] = useState('deluxe');
  const [floors, setFloors] = useState('2.5');
  const [landWidth, setLandWidth] = useState(18);
  const [landDepth, setLandDepth] = useState(25);
  const [streetWidth, setStreetWidth] = useState(20);
  const [landArea, setLandArea] = useState(450);
  const [hasBasement, setHasBasement] = useState(false);
  const [hasPool, setHasPool] = useState(true);
  const [hasElevator, setHasElevator] = useState(false);
  const [officeName, setOfficeName] = useState('مكتب ناس العالمية للاستشارات الهندسية');
  const [officeLicense, setOfficeLicense] = useState('SCE-2026-88410');
  const [engineerName, setEngineerName] = useState('م. استشاري معتمد');

  const cityFactors = { 'الخبر والدمام': 1.0, 'الرياض': 1.02, 'جدة': 1.05, 'مكة والمدينة': 1.04 };
  const cf = cityFactors[city] || 1.0;

  const floorMultiplier = floors === '1' ? 0.6 : floors === '2' ? 1.2 : 1.55;
  const totalBuiltArea = Math.round(landArea * floorMultiplier + (hasBasement ? landArea * 0.65 : 0));

  const concreteVolume = Math.round(totalBuiltArea * 0.42);
  const steelTons = (totalBuiltArea * 0.055).toFixed(1);
  const blocksCount = Math.round(totalBuiltArea * 42);
  const tilesArea = Math.round(totalBuiltArea * 0.85);
  const paintArea = Math.round(totalBuiltArea * 2.6);
  const cementBags = Math.round(totalBuiltArea * 3.8);

  const frontSetback = (streetWidth / 5).toFixed(1);
  const sideSetback = '2.0';
  const maxGroundFootprint = Math.round(landArea * 0.6);

  const boqItems = [
    { cat: 'أعمال العظم والإنشاء', item: '1. أعمال الحفر والردم والدفان على طبقات مع الدك والاختبار المعملي', unit: 'م³', qty: Math.round(landArea * 0.85), rate: 45 },
    { cat: 'أعمال العظم والإنشاء', item: '2. الخرسانة المسلحة للأساسات والأعمدة والأسقف (مقاوم + عادي)', unit: 'م³', qty: concreteVolume, rate: Math.round(485 * cf) },
    { cat: 'أعمال العظم والإنشاء', item: '3. حديد التسليح المعتمد (سابك / الراجحي) شامل القص والتشكيل والتركيب', unit: 'طن', qty: Number(steelTons), rate: 2950 },
    { cat: 'أعمال العظم والإنشاء', item: '4. أعمال المباني بالبلوك البركاني المعزول (مطابق لكود العزل SBC 602)', unit: 'بلوكة', qty: blocksCount, rate: 4.8 },
    { cat: 'العزل والحماية', item: '5. العزل المائي والحراري للأسطح والخزانات ودورات المياه (ضمان 15 سنة)', unit: 'م²', qty: Math.round(landArea * 1.15), rate: 68 },
    ...(finishLevel !== 'skeleton' ? [
      { cat: 'التشطيبات المعمارية', item: '6. أعمال اللياسة الداخلية والخارجية بالشبك والزوايا المجلفنة والطرطشة', unit: 'م²', qty: paintArea, rate: 28 },
      { cat: 'التشطيبات المعمارية', item: '7. توريد وتركيب البورسلان والسيراميك والرخام للأرضيات والجدران', unit: 'م²', qty: tilesArea, rate: finishLevel === 'vip' ? 245 : (finishLevel === 'commercial' ? 95 : 135) },
      { cat: 'التشطيبات المعمارية', item: '8. أسقف الجبس بورد المقاوم للرطوبة مع بيوت الإنارة المخفية (Shadow Gap)', unit: 'م²', qty: Math.round(totalBuiltArea * 0.78), rate: finishLevel === 'vip' ? 95 : 75 },
      { cat: 'التشطيبات المعمارية', item: '9. الدهانات الداخلية والخارجية (جوتن / الجزيرة) مع المعجون والصنفرة', unit: 'م²', qty: paintArea, rate: finishLevel === 'vip' ? 45 : 34 },
      { cat: 'الأبواب والنوافذ', item: '10. النوافذ الألمنيوم دبل جلاس عازل للصوت والحرارة (قطاع خاص 12 سم)', unit: 'م²', qty: Math.round(totalBuiltArea * 0.14), rate: finishLevel === 'vip' ? 780 : 520 },
      { cat: 'الأبواب والنوافذ', item: '11. الأبواب الداخلية WPC المقاومة للماء والأبواب الخارجية حديد قص ليزر', unit: 'عدد', qty: Math.round(totalBuiltArea / 32), rate: finishLevel === 'vip' ? 2100 : 1650 },
      { cat: 'الأعمال الكهروميكانيكية', item: '12. التأسيسات الكهربائية (كابلات الرياض / الفنار) والإنارة الذكية واللوحات', unit: 'م² مسطح', qty: totalBuiltArea, rate: finishLevel === 'vip' ? 165 : 115 },
      { cat: 'الأعمال الكهروميكانيكية', item: '13. السباكة الحرارية (تحويل / القبلان) وتمديدات التكييف المخفي والسبليت', unit: 'م² مسطح', qty: totalBuiltArea, rate: finishLevel === 'vip' ? 230 : 145 },
      { cat: 'الموقع العام', item: '14. الأسوار الخارجية وبوابة الكراج الرول وتنسيق الحوش والرصيف', unit: 'م.ط', qty: Math.round((landWidth + landDepth) * 2), rate: 620 }
    ] : []),
    ...(hasPool ? [{ cat: 'إضافات خاصة', item: '15. إنشاء مسبح خرساني أوفر فلو بنظام الفلترة والإنارة تحت الماء', unit: 'مقطوعية', qty: 1, rate: 65000 }] : []),
    ...(hasElevator ? [{ cat: 'إضافات خاصة', item: '16. توريد وتركيب مصعد إيطالي بانوراما (3 وقفات) بضمان شامل', unit: 'مقطوعية', qty: 1, rate: 95000 }] : [])
  ];

  const subTotal = boqItems.reduce((acc, b) => acc + Math.round(b.qty * b.rate), 0);
  const vatAmount = Math.round(subTotal * 0.15);
  const finalTotalWithVat = subTotal + vatAmount;
  const avgMeterCost = Math.round(subTotal / (totalBuiltArea || 1));

  const structureCost = boqItems.filter((b) => b.cat.includes('العظم') || b.cat.includes('العزل')).reduce((a, b) => a + Math.round(b.qty * b.rate), 0);
  const finishCost = boqItems.filter((b) => b.cat.includes('التشطيبات') || b.cat.includes('الأبواب')).reduce((a, b) => a + Math.round(b.qty * b.rate), 0);
  const mepCost = boqItems.filter((b) => b.cat.includes('الكهروميكانيكية')).reduce((a, b) => a + Math.round(b.qty * b.rate), 0);
  const siteCost = subTotal - structureCost - finishCost - mepCost;
  const applyDimensions = (w, d, st) => {
    const validW = Math.max(10, Number(w) || 18);
    const validD = Math.max(12, Number(d) || 25);
    setLandWidth(validW);
    setLandDepth(validD);
    setStreetWidth(Number(st) || 20);
    setLandArea(Math.round(validW * validD));
  };

  const handleSelectTemplate = (key) => {
    const tpl = TEMPLATES[key];
    setActiveTemplate(key);
    setFileName(tpl.name);
    setWallSegments(tpl.walls);
    applyDimensions(tpl.w, tpl.d, streetWidth);
  };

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
          const collect = (ents, ox = 0, oy = 0, sx = 1, sy = 1) => {
            (ents || []).forEach((ent) => {
              if (ent.type === 'LINE' && ent.vertices?.length >= 2) {
                rawLines.push([ent.vertices[0].x * sx + ox, ent.vertices[0].y * sy + oy, ent.vertices[1].x * sx + ox, ent.vertices[1].y * sy + oy]);
              } else if ((ent.type === 'LWPOLYLINE' || ent.type === 'POLYLINE') && ent.vertices?.length >= 2) {
                for (let i = 0; i < ent.vertices.length - 1; i++) {
                  rawLines.push([ent.vertices[i].x * sx + ox, ent.vertices[i].y * sy + oy, ent.vertices[i + 1].x * sx + ox, ent.vertices[i + 1].y * sy + oy]);
                }
              } else if (ent.type === 'INSERT' && ent.name && dxf.blocks?.[ent.name]?.entities) {
                const p = ent.position || { x: 0, y: 0 };
                collect(dxf.blocks[ent.name].entities, p.x + ox, p.y + oy, ent.xScale || 1, ent.yScale || 1);
              }
            });
          };
          collect(dxf.entities);

          if (rawLines.length > 0) {
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            rawLines.forEach(([x1, y1, x2, y2]) => {
              minX = Math.min(minX, x1, x2); minY = Math.min(minY, y1, y2);
              maxX = Math.max(maxX, x1, x2); maxY = Math.max(maxY, y1, y2);
            });
            const rawW = Math.max(1, maxX - minX), rawD = Math.max(1, maxY - minY);
            const unit = Math.max(rawW, rawD) > 2000 ? 0.001 : (Math.max(rawW, rawD) > 200 ? 0.01 : 1);
            const realW = Math.max(10, Math.min(80, Math.round(rawW * unit)));
            const realD = Math.max(12, Math.min(100, Math.round(rawD * unit)));
            const scale = 22 / (Math.max(rawW, rawD) || 1);
            const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
            const normalized = rawLines
              .map(([x1, y1, x2, y2]) => [(x1 - cx) * scale, (y1 - cy) * scale, (x2 - cx) * scale, (y2 - cy) * scale])
              .filter(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1) > 0.2)
              .slice(0, 800);
            if (normalized.length > 0) {
              setWallSegments(normalized);
              applyDimensions(realW, realD, streetWidth);
            }
          }
        } catch (err) {
          alert('خطأ في قراءة ملف DXF: ' + err.message);
        }
      };
      reader.readAsText(file);
    } else if (lower.endsWith('.pdf')) {
      let w = 20, d = 25;
      const nameDim = lower.match(/(\d{2})\s*[xX×*]\s*(\d{2})/);
      const nameArea = lower.match(/(\d{3,4})\s*(?:sqm|m2|م)/);
      if (nameDim) { w = Number(nameDim[1]); d = Number(nameDim[2]); }
      else if (nameArea) { const a = Number(nameArea[1]); w = Math.round(Math.sqrt(a * 0.8)); d = Math.round(a / w); }

      try {
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const page = await pdf.getPage(1);
        const txt = (await page.getTextContent()).items.map((i) => i.str).join(' ');
        const dim = txt.match(/(\d{2}(?:\.\d+)?)\s*[xX×*]\s*(\d{2}(?:\.\d+)?)/);
        const area = txt.match(/(\d{3,4})\s*(?:م2|م²|متر|sqm|m2)/i);
        if (dim) { w = Math.round(Number(dim[1])); d = Math.round(Number(dim[2])); }
        else if (area) { const a = Number(area[1]); w = Math.round(Math.sqrt(a * 0.8)); d = Math.round(a / w); }

        const ops = await page.getOperatorList();
        const lines = [];
        let cx = 0, cy = 0;
        for (let i = 0; i < ops.fnArray.length; i++) {
          const fn = ops.fnArray[i], a = ops.argsArray[i];
          if (fn === pdfjsLib.OPS.moveTo) { cx = a[0]; cy = a[1]; }
          else if (fn === pdfjsLib.OPS.lineTo) { lines.push([cx, cy, a[0], a[1]]); cx = a[0]; cy = a[1]; }
          else if (fn === pdfjsLib.OPS.rectangle) { lines.push([a[0], a[1], a[0] + a[2], a[1]], [a[0] + a[2], a[1], a[0] + a[2], a[1] + a[3]], [a[0] + a[2], a[1] + a[3], a[0], a[1] + a[3]], [a[0], a[1] + a[3], a[0], a[1]]); }
        }
        if (lines.length >= 6) {
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          lines.forEach(([x1, y1, x2, y2]) => { minX = Math.min(minX, x1, x2); minY = Math.min(minY, y1, y2); maxX = Math.max(maxX, x1, x2); maxY = Math.max(maxY, y1, y2); });
          const sc = 22 / (Math.max(maxX - minX, maxY - minY) || 1);
          const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
          setWallSegments(lines.map(([x1, y1, x2, y2]) => [(x1 - midX) * sc, -(y1 - midY) * sc, (x2 - midX) * sc, -(y2 - midY) * sc]).slice(0, 700));
        } else {
          const hw = Math.min(11, w / 2), hd = Math.min(13, d / 2);
          setWallSegments([
            [-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, -hw, hd], [-hw, hd, -hw, -hd],
            [-hw, 0, hw * 0.3, 0], [0, -hd, 0, 0], [hw * 0.2, 0, hw * 0.2, hd]
          ]);
        }
      } catch (err) {
        const hw = Math.min(11, w / 2), hd = Math.min(13, d / 2);
        setWallSegments([
          [-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, -hw, hd], [-hw, hd, -hw, -hd],
          [-hw, 0, hw * 0.3, 0], [0, -hd, 0, 0], [hw * 0.2, 0, hw * 0.2, hd]
        ]);
      }
      applyDimensions(w, d, streetWidth);
    }
  };

  const exportBOQtoCSV = () => {
    const headers = ['المرحلة', 'البند الهندسي', 'الوحدة', 'الكمية التقديرية', 'سعر الوحدة (ريال)', 'الإجمالي قبل الضريبة (ريال)'];
    const rows = boqItems.map((b) => [b.cat, b.item, b.unit, b.qty, b.rate, Math.round(b.qty * b.rate)]);
    rows.push(['', 'الإجمالي قبل الضريبة', '', '', '', subTotal]);
    rows.push(['', 'ضريبة القيمة المضافة (15% VAT)', '', '', '', vatAmount]);
    rows.push(['', 'الإجمالي النهائي شامل الضريبة', '', '', '', finalTotalWithVat]);
    const csvContent = '\uFEFF' + [headers, ...rows].map((e) => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `مقايسة_كميات_ناس_العالمية_${city}.csv`;
    link.click();
  };

  const shareOnWhatsApp = () => {
    const msg = `مرحباً مهندسي ناس العالمية، أرغب بمناقشة تنفيذ مشروعي:\n- المدينة: ${city}\n- أبعاد الأرض: ${landWidth}×${landDepth}م (${landArea} م²)\n- مسطحات البناء: ${totalBuiltArea} م²\n- التكلفة التقديرية: ${subTotal.toLocaleString()} ر.س (شامل الضريبة: ${finalTotalWithVat.toLocaleString()} ر.س)`;
    window.open(`https://wa.me{encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <img src="/logo.png" alt="ناس العالمية" className="h-14 w-auto object-contain" />
            <div className="hidden md:block border-r border-slate-200 pr-4">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-blue-950">{t.tagline}</h1>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-2 py-0.5 rounded-full">SBC 2026</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{t.subTagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-xl text-xs font-bold transition">
              <Globe className="w-4 h-4 text-blue-900" /> {lang === 'ar' ? 'English' : 'عربي'}
            </button>
            <button onClick={shareOnWhatsApp} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-sm">
              <MessageSquare className="w-4 h-4" /> {t.contactBtn}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5 print:hidden">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full mb-2">
                <Sparkles className="w-3.5 h-3.5" /> {t.badge}
              </span>
              <h2 className="text-xl font-extrabold text-blue-950 flex items-center gap-2">
                <Compass className="w-6 h-6 text-emerald-600" /> {t.viewerTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-1">{t.activePlan} <span className="font-bold text-blue-900">{fileName}</span></p>
            </div>
            <label className="cursor-pointer bg-blue-950 hover:bg-blue-900 text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-md transition">
              <Upload className="w-4 h-4" /> {t.uploadBtn}
              <input type="file" accept=".dxf,.pdf" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <p className="text-xs font-bold text-slate-700 mb-3 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-900" /> {t.templateTitle}
            </p>
            <div className="grid md:grid-cols-3 gap-3">
              {Object.entries(TEMPLATES).map(([key, tpl]) => (
                <button key={key} onClick={() => handleSelectTemplate(key)} className={`p-3.5 rounded-xl border text-right transition ${activeTemplate === key ? 'bg-blue-950 text-white border-blue-950 shadow-md' : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'}`}>
                  <div className="font-bold text-xs">{tpl.name}</div>
                  <div className={`text-[11px] mt-1 ${activeTemplate === key ? 'text-sky-200' : 'text-slate-500'}`}>{tpl.dims}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">{t.floorNav}</span>
              <div className="flex gap-1.5">
                {[{ id: 0, label: t.groundFloor }, { id: 1, label: t.firstFloor }, { id: 2, label: t.roofFloor }].map((f) => (
                  <button key={f.id} onClick={() => setActiveFloor(f.id)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${activeFloor === f.id ? 'bg-blue-900 text-white shadow' : 'bg-white text-slate-700 border border-slate-200'}`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">{t.floorMat}</span>
              <div className="flex flex-wrap gap-1">
                {[{ id: 'marble', label: t.marble }, { id: 'porcelain', label: t.porcelain }, { id: 'ceramic', label: t.ceramic }, { id: 'parquet', label: t.parquet }].map((m) => (
                  <button key={m.id} onClick={() => setFloorType(m.id)} className={`flex-1 py-2 px-1.5 rounded-lg text-[11px] font-bold transition ${floorType === m.id ? 'bg-emerald-600 text-white shadow' : 'bg-white text-slate-700 border border-slate-200'}`}>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">{t.wallColor}</span>
              <div className="flex gap-1.5">
                {[{ hex: '#f8fafc', name: t.whitePearl }, { hex: '#f5f5dc', name: t.warmBeige }, { hex: '#e2e8f0', name: t.modernGray }].map((col) => (
                  <button key={col.hex} onClick={() => setWallColor(col.hex)} className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 ${wallColor === col.hex ? 'border-blue-900 ring-2 ring-blue-900/20 bg-white' : 'border-slate-200 bg-white'}`}>
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-300" style={{ backgroundColor: col.hex }} />
                    {col.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Viewer3D wallSegments={wallSegments} finishLevel={finishLevel} floorType={floorType} wallColor={wallColor} isSkeletonMode={isSkeletonMode} activeFloor={activeFloor} onToggleMode={(val) => setIsSkeletonMode(val)} />
          <p className="text-xs text-slate-500 text-center pt-1">{t.legalNote}</p>
        </section>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5 print:hidden">
            <h2 className="text-lg font-extrabold text-blue-950 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-600" /> حاسبة التكاليف واشتراطات البناء (SBC)
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">المدينة / المنطقة</label>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-bold bg-slate-50">
                  {Object.keys(cityFactors).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">عدد الأدوار</label>
                <select value={floors} onChange={(e) => setFloors(e.target.value)} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-bold bg-slate-50">
                  <option value="1">دور أرضي فقط</option>
                  <option value="2">دورين (أرضي + أول)</option>
                  <option value="2.5">دورين + ملحق علوي</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">عرض الأرض (م)</label>
                <input type="number" value={landWidth} onChange={(e) => applyDimensions(e.target.value, landDepth, streetWidth)} className="w-full border border-slate-300 rounded-lg p-2 text-sm font-bold text-center bg-white" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">عمق الأرض (م)</label>
                <input type="number" value={landDepth} onChange={(e) => applyDimensions(landWidth, e.target.value, streetWidth)} className="w-full border border-slate-300 rounded-lg p-2 text-sm font-bold text-center bg-white" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">عرض الشارع (م)</label>
                <input type="number" value={streetWidth} onChange={(e) => applyDimensions(landWidth, landDepth, e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-sm font-bold text-center bg-white" />
              </div>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> تدقيق الارتدادات ونسبة البناء (كود SBC)
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="bg-white p-2 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">الارتداد الأمامي</div>
                  <div className="font-extrabold text-sm text-blue-950">{frontSetback} م</div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">الارتداد الجانبي</div>
                  <div className="font-extrabold text-sm text-blue-950">{sideSetback} م</div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-emerald-100">
                  <div className="text-[10px] text-slate-500">أقصى دور أرضي</div>
                  <div className="font-extrabold text-sm text-emerald-700">{maxGroundFootprint} م²</div>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">مستوى البناء والتشطيب</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'skeleton', label: 'عظم بالمواد والعزل', desc: 'حسب جدول الكميات' },
                  { id: 'commercial', label: 'تسليم مفتاح اقتصادي', desc: 'تشطيب قياسي معتمد' },
                  { id: 'deluxe', label: 'تسليم مفتاح ديلوكس', desc: 'الأكثر طلباً في المملكة' },
                  { id: 'vip', label: 'تشطيب فاخر VIP', desc: 'مواصفات قصور فاخرة' }
                ].map((lvl) => (
                  <button key={lvl.id} onClick={() => setFinishLevel(lvl.id)} className={`p-3 rounded-xl border text-right transition ${finishLevel === lvl.id ? 'bg-blue-950 text-white border-blue-950 shadow' : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'}`}>
                    <div className="text-xs font-bold">{lvl.label}</div>
                    <div className={`text-[11px] mt-0.5 ${finishLevel === lvl.id ? 'text-emerald-300' : 'text-slate-500'}`}>{lvl.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <input type="checkbox" checked={hasBasement} onChange={(e) => setHasBasement(e.target.checked)} className="accent-blue-900" /> قبو (سرداب)
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <input type="checkbox" checked={hasPool} onChange={(e) => setHasPool(e.target.checked)} className="accent-blue-900" /> مسبح خارجي
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <input type="checkbox" checked={hasElevator} onChange={(e) => setHasElevator(e.target.checked)} className="accent-blue-900" /> مصعد إيطالي
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white rounded-3xl p-6 shadow-lg">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div>
                  <span className="text-xs text-sky-200 font-bold">التكلفة التقديرية الشاملة للتنفيذ ({city})</span>
                  <div className="text-3xl md:text-4xl font-black mt-1 tracking-tight">
                    {subTotal.toLocaleString()} <span className="text-base font-bold text-emerald-400">ريال سعودي</span>
                  </div>
                  <p className="text-xs text-amber-300 font-bold mt-1">
                    ضريبة القيمة المضافة (15% VAT): {vatAmount.toLocaleString()} ر.س • الإجمالي شامل الضريبة: {finalTotalWithVat.toLocaleString()} ر.س
                  </p>
                  <p className="text-xs text-slate-300 mt-1">مساحة الأرض: {landArea} م² • إجمالي مسطحات البناء: {totalBuiltArea} م² • متوسط المتر: {avgMeterCost.toLocaleString()} ر.س/م²</p>
                </div>
                <div className="flex gap-2 print:hidden">
                  <button onClick={exportBOQtoCSV} className="bg-white/15 hover:bg-white/25 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
                    <Download className="w-4 h-4" /> تصدير Excel
                  </button>
                  <button onClick={() => window.print()} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition">
                    <FileText className="w-4 h-4" /> طباعة عرض السعر
                  </button>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15">
                <div className="text-[11px] font-bold text-sky-200 mb-2">توزيع ميزانية المشروع حسب المراحل الهندسية:</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                  <div className="bg-white/10 rounded-xl p-2">
                    <div className="text-[10px] text-slate-300">العظم والعزل</div>
                    <div className="font-extrabold text-xs text-white mt-0.5">{structureCost.toLocaleString()} ر.س</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-2">
                    <div className="text-[10px] text-slate-300">التشطيب والأبواب</div>
                    <div className="font-extrabold text-xs text-emerald-300 mt-0.5">{finishCost.toLocaleString()} ر.س</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-2">
                    <div className="text-[10px] text-slate-300">الكهرباء والتكييف</div>
                    <div className="font-extrabold text-xs text-amber-300 mt-0.5">{mepCost.toLocaleString()} ر.س</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-2">
                    <div className="text-[10px] text-slate-300">الموقع والإضافات</div>
                    <div className="font-extrabold text-xs text-sky-300 mt-0.5">{siteCost.toLocaleString()} ر.س</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mt-4 pt-4 border-t border-white/15 text-center">
                <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-[10px] text-sky-200">خرسانة</div>
                  <div className="font-extrabold text-xs mt-0.5">{concreteVolume} م³</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-[10px] text-sky-200">حديد تسليح</div>
                  <div className="font-extrabold text-xs mt-0.5">{steelTons} طن</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-[10px] text-sky-200">بلوك معزول</div>
                  <div className="font-extrabold text-xs mt-0.5">{blocksCount.toLocaleString()}</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-[10px] text-sky-200">أسمنت</div>
                  <div className="font-extrabold text-xs mt-0.5">{cementBags} كيس</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-[10px] text-sky-200">بلاط ورخام</div>
                  <div className="font-extrabold text-xs mt-0.5">{tilesArea} م²</div>
                </div>
                <div className="bg-white/10 rounded-xl p-2">
                  <div className="text-[10px] text-sky-200">دهانات</div>
                  <div className="font-extrabold text-xs mt-0.5">{paintArea} م²</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                <h3 className="text-base font-extrabold text-blue-950 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-900" /> جدول الكميات والمواصفات الهندسية التفصيلي (BOQ - {boqItems.length} بنداً)
                </h3>
                <span className="text-[11px] font-bold bg-blue-50 text-blue-900 px-3 py-1 rounded-full">أسعار استرشادية شاملة المواد والمصنعية</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="p-3 font-bold">المرحلة والبند الهندسي</th>
                      <th className="p-3 font-bold text-center">الوحدة</th>
                      <th className="p-3 font-bold text-center">الكمية</th>
                      <th className="p-3 font-bold text-center">سعر الوحدة</th>
                      <th className="p-3 font-bold text-left">الإجمالي (ر.س)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {boqItems.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3">
                          <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mb-1">{row.cat}</span>
                          <div className="font-bold text-slate-800">{row.item}</div>
                        </td>
                        <td className="p-3 text-center text-slate-500">{row.unit}</td>
                        <td className="p-3 text-center font-bold text-blue-900">{row.qty.toLocaleString()}</td>
                        <td className="p-3 text-center text-slate-600">{row.rate.toLocaleString()}</td>
                        <td className="p-3 text-left font-extrabold text-blue-950">{Math.round(row.qty * row.rate).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 border-t-2 border-slate-200 font-bold">
                      <td colSpan="4" className="p-3 text-slate-700">الإجمالي قبل ضريبة القيمة المضافة</td>
                      <td className="p-3 text-left text-blue-950">{subTotal.toLocaleString()} ر.س</td>
                    </tr>
                    <tr className="bg-amber-50/60 font-bold">
                      <td colSpan="4" className="p-3 text-amber-900">ضريبة القيمة المضافة (15% VAT)</td>
                      <td className="p-3 text-left text-amber-800">{vatAmount.toLocaleString()} ر.س</td>
                    </tr>
                    <tr className="bg-blue-950 text-white font-black text-sm">
                      <td colSpan="4" className="p-3.5 rounded-br-xl">الإجمالي النهائي شامل الضريبة</td>
                      <td className="p-3.5 text-left text-emerald-400 rounded-bl-xl">{finalTotalWithVat.toLocaleString()} ر.س</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
        <section className="bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 md:p-8 shadow-lg print:hidden">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold px-3 py-1 rounded-full">حلول B2B للمكاتب الاستشارية والمقاولين</span>
            <h3 className="text-2xl font-black mt-2">باقات اشتراك المكاتب الهندسية وشركات المقاولات</h3>
            <p className="text-xs text-slate-300 mt-1">اختصر ساعات النمذجة والتسعير والتدقيق إلى دقائق وقدم لعملائك تجربة 3D وتقارير معتمدة باسم مكتبك</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-right">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-sky-300">باقة المهندس المستقل</div>
                <div className="text-3xl font-black mt-1">299 <span className="text-xs font-normal text-slate-300">ر.س / شهريا</span></div>
                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  <li>✓ تحويل غير محدود لملفات الأوتوكاد DXF و PDF</li>
                  <li>✓ عارض 3D وتجول داخلي 4K لعرضه للعملاء</li>
                  <li>✓ حصر كميات وتسعير آلي محدث بالسوق السعودي</li>
                </ul>
              </div>
              <a href="https://wa.me" target="_blank" rel="noreferrer" className="mt-5 block text-center bg-white/15 hover:bg-white/25 text-white font-bold py-2.5 rounded-xl text-xs transition">اشترك الآن</a>
            </div>
            <div className="bg-emerald-600/25 border-2 border-emerald-400 rounded-2xl p-5 flex flex-col justify-between relative">
              <span className="absolute -top-3 left-4 bg-emerald-500 text-white text-[10px] font-black px-3 py-0.5 rounded-full">الأكثر طلبا للمكاتب</span>
              <div>
                <div className="text-xs font-bold text-emerald-300">باقة المكتب الهندسي المعتمد</div>
                <div className="text-3xl font-black mt-1">799 <span className="text-xs font-normal text-slate-200">ر.س / شهريا</span></div>
                <ul className="mt-4 space-y-2 text-xs text-white">
                  <li>✓ كل مزايا باقة المهندس + 5 مقاعد للمهندسين</li>
                  <li>✓ مدقق الكود السعودي SBC 1101/602 واشتراطات بلدي</li>
                  <li>✓ طباعة وتصدير التقارير والمقايسات بشعار وختم المكتب</li>
                  <li>✓ روابط معاينة 3D خاصة لمشاركتها مع عملاء المكتب</li>
                </ul>
              </div>
              <a href="https://wa.me" target="_blank" rel="noreferrer" className="mt-5 block text-center bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold py-2.5 rounded-xl text-xs transition shadow">ابدأ اشتراك مكتبك الآن</a>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-amber-300">باقة شركات المقاولات والمطورين</div>
                <div className="text-3xl font-black mt-1">1,999 <span className="text-xs font-normal text-slate-300">ر.س / شهريا</span></div>
                <ul className="mt-4 space-y-2 text-xs text-slate-200">
                  <li>✓ تخصيص قائمة أسعار المواد والمصنعيات الخاصة بشركتك</li>
                  <li>✓ عدد غير محدود من المهندسين والمشاريع</li>
                  <li>✓ دعم فني وهندسي مباشر وتدريب فريق العمل</li>
                </ul>
              </div>
              <a href="https://wa.me" target="_blank" rel="noreferrer" className="mt-5 block text-center bg-white/15 hover:bg-white/25 text-white font-bold py-2.5 rounded-xl text-xs transition">تواصل للمبيعات المؤسسية</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-blue-950 text-slate-300 text-xs py-6 px-4 mt-12 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>المملكة العربية السعودية • شركة ناس العالمية للمقاولات والتطوير الهندسي</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> مطابق لكود البناء السعودي SBC</span>
            <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-sky-400" /> خدمة العملاء الهندسية</span>
          </div>
        </div>
      </footer>
    </div>
  );
}




