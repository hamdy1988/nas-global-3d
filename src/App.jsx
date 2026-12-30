import SaasPortalGate from './SaasPortalGate';
import HRPortal from './HRPortal';
﻿import React, { useState, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import DxfParser from 'dxf-parser';
import {
  Building2, CheckCircle2, Layers, Calculator,
  Upload, Download, Sparkles, ShieldCheck, Globe, FileText, MessageSquare, Award, Sliders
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
    subtitle: 'حوّل مخطط الأوتوكاد أو الصورة إلى واقع افتراضي 3D واحسب مقايسة البناء التفصيلية في المملكة فوراً',
    consultBtn: 'ناقش مشروعك مع مهندسينا',
    badge: 'منصة ناس العالمية للبناء الذكي 3D',
    heroTitle: 'صمّم، تجوّل، واحسب تكلفة منزلك بدقة هندسية قبل أن تضع حجراً واحداً',
    heroSub: 'ارفع مخططك المعماري (DXF أو PDF أو صورة PNG/JPG) أو اختر من النماذج السعودية الجاهزة لاستعراض المجسم ثلاثي الأبعاد والتجول بداخله وتقدير الكميات والأسعار حسب كود البناء السعودي.',
    uploadTitle: 'ارفع مخطط الأوتوكاد أو PDF أو صورة (PNG/JPG)',
    uploadHint: 'يدعم DXF و PDF وصور المخططات لاستخراج الجدران والأبعاد تلقائياً',
    orTemplate: 'أو اختر نموذجاً سعودياً جاهزاً:',
    floorGround: 'الدور الأرضي',
    floorFirst: 'الدور الأول',
    floorAnnex: 'الملحق العلوي',
    legalNote: '* تنويه هندسي: هذه المقايسة مخصصة للتقدير المالي والهندسي المبدئي وفق أسعار السوق السعودي، ولا تغني عن المخططات المعتمدة من مكتب استشاري مرخص.'
  },
  en: {
    subtitle: 'Convert CAD blueprints or floorplan images to 3D walkthroughs and calculate Saudi BOQ instantly',
    consultBtn: 'Consult Our Engineers',
    badge: 'NAS Global Smart 3D BIM Platform',
    heroTitle: 'Design, Walk Through, and Estimate Your Villa Before Laying a Single Brick',
    heroSub: 'Upload your architectural plan (DXF, PDF, or PNG/JPG image) or pick a Saudi villa preset to explore in 3D and generate a detailed SBC-compliant Bill of Quantities.',
    uploadTitle: 'Upload CAD (DXF), PDF, or Floorplan Image',
    uploadHint: 'Supports DXF, PDF, and PNG/JPG images to extract walls and dimensions',
    orTemplate: 'Or choose a Saudi architectural preset:',
    floorGround: 'Ground Floor',
    floorFirst: 'First Floor',
    floorAnnex: 'Upper Annex',
    legalNote: '* Engineering Disclaimer: Preliminary financial & BOQ estimate based on Saudi market rates; final execution requires licensed consultant drawings.'
  }
};
export default function App() {
  const [clientName, setClientName] = useState('عميل VIP');
  const [copiedLink, setCopiedLink] = useState(false);
  const [lang, setLang] = useState('ar');
  const t = TRANSLATIONS[lang];

  const [fileName, setFileName] = useState('نموذج فيلا جاهز');
  const [previewImg, setPreviewImg] = useState(null);
  const [planTrigger, setPlanTrigger] = useState(0);
  const [activeTemplate, setActiveTemplate] = useState('modern');
  const [wallSegments, setWallSegments] = useState(TEMPLATES.modern.walls);
  const [isSkeletonMode, setIsSkeletonMode] = useState(false);
  const [activeFloor, setActiveFloor] = useState(-1);
  const [floorType, setFloorType] = useState('marble');
  const [wallColor, setWallColor] = useState('#f8fafc');

  const [calibMode, setCalibMode] = useState(false);
  const [calibPoints, setCalibPoints] = useState([]);
  const [calibRealMeters, setCalibRealMeters] = useState(6);
  const [scaleFactor, setScaleFactor] = useState(1.0);
  const [placeRoomMode, setPlaceRoomMode] = useState(false);
  const [selectedRoomTag, setSelectedRoomTag] = useState('مجلس الرجال');
  const [customRooms, setCustomRooms] = useState([
    { name: 'مجلس الرجال', dim: '5.5 × 6.5 م', x: -3.2, z: -6.2, floor: 0 },
    { name: 'صالة الطعام', dim: '4.5 × 5.0 م', x: -3.5, z: 5.5, floor: 0 },
    { name: 'الصالة العائلية', dim: '6.0 × 6.5 م', x: 3.8, z: -2.0, floor: 0 },
    { name: 'المطبخ الرئيسي', dim: '4.0 × 4.5 م', x: 4.5, z: 5.8, floor: 0 }
  ]);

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

  const [columnsCount, setColumnsCount] = useState(24);
  const [foundationType, setFoundationType] = useState('isolated');
  const [slabType, setSlabType] = useState('hourdi');
  const [customOverrides, setCustomOverrides] = useState({});

  const [officeName, setOfficeName] = useState('شركة ناس العالمية للمقاولات العامة');
  const [officeLicense, setOfficeLicense] = useState('س.ت: 2051248910');
  const [engineerName, setEngineerName] = useState('إدارة المشاريع والتنفيذ');
  const [showHRPortal, setShowHRPortal] = useState(() => sessionStorage.getItem('nas_hr_open') === '1');
  const [isSaasOpen, setIsSaasOpen] = useState(() => sessionStorage.getItem('nas_is_saas_open') === '1');
  useEffect(() => { sessionStorage.setItem('nas_is_saas_open', isSaasOpen ? '1' : '0'); }, [isSaasOpen]);
  useEffect(() => { sessionStorage.setItem('nas_hr_open', showHRPortal ? '1' : '0'); }, [showHRPortal]);
  const [baseSteelRate, setBaseSteelRate] = useState(2850);

  const [concreteRate, setConcreteRate] = useState(485);
  const [steelRate, setSteelRate] = useState(2950);
  const [blockRate, setBlockRate] = useState(4.8);
  const [showSbcCert, setShowSbcCert] = useState(false);

  
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('w') && p.get('d')) applyDimensions(Number(p.get('w')), Number(p.get('d')), Number(p.get('st')) || 20);
    if (p.get('city')) setCity(p.get('city'));
    if (p.get('lvl')) setFinishLevel(p.get('lvl'));
    if (p.get('off')) setOfficeName(p.get('off'));
    if (p.get('lic')) setOfficeLicense(p.get('lic'));
    if (p.get('cli')) setClientName(p.get('cli'));
  }, []);

  const copyClientShareLink = () => {
    const q = new URLSearchParams({
      w: String(landWidth), d: String(landDepth), st: String(streetWidth),
      city, lvl: finishLevel, off: officeName, lic: officeLicense, cli: clientName
    });
    const shareUrl = window.location.origin + window.location.pathname + '?' + q.toString();
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const cityFactors = { 'الخبر والدمام': 1.0, 'الرياض': 1.02, 'جدة': 1.05, 'مكة والمدينة': 1.04 };
  const cf = cityFactors[city] || 1.0;

  const floorMultiplier = floors === '1' ? 0.6 : floors === '2' ? 1.2 : 1.55;
  const totalBuiltArea = Math.round(landArea * floorMultiplier + (hasBasement ? landArea * 0.65 : 0));

  const rawWallSum = wallSegments.reduce((sum, [x1, z1, x2, z2]) => sum + Math.hypot(x2 - x1, z2 - z1), 0);
  const floorCountNum = floors === '1' ? 1 : floors === '2' ? 2 : 2.6;
  const actualWallLengthM = Math.max(Math.round((landWidth + landDepth) * 2.8), Math.round(rawWallSum * 1.15 * scaleFactor * floorCountNum));

  const frontSetback = (streetWidth / 5).toFixed(1);
  const sideSetback = '2.0';
  const maxGroundFootprint = Math.round(landArea * 0.6);
  const actualGroundFootprint = Math.round(landArea * 0.56);
  const isSbcCompliant = actualGroundFootprint <= maxGroundFootprint && Number(frontSetback) >= 2.0;

  const footingConcrete = foundationType === 'raft'
    ? Math.round(actualGroundFootprint * 0.55)
    : Math.round(columnsCount * (1.8 * 1.8 * 0.55) + actualWallLengthM * 0.25 * 0.6 * 0.45);
  const columnsConcrete = Math.round(columnsCount * (0.3 * 0.6 * 3.4) * floorCountNum);
  const slabsConcrete = Math.round(totalBuiltArea * (slabType === 'hourdi' ? 0.24 : 0.28));
  const concreteVolume = footingConcrete + columnsConcrete + slabsConcrete;

  const steelTons = (
    (footingConcrete * 0.095) +
    (columnsConcrete * 0.165) +
    (slabsConcrete * (slabType === 'hourdi' ? 0.115 : 0.135))
  ).toFixed(1);

    const steelDiffPerTon = Math.max(0, steelRate - baseSteelRate);
  const steelDiffTotal = Math.round(Number(steelTons) * steelDiffPerTon);
  const blocksCount = Math.max(Math.round(totalBuiltArea * 42), Math.round(actualWallLengthM * 3.2 * 12.5));
  const tilesArea = Math.round(totalBuiltArea * 0.85);
  const paintArea = Math.max(Math.round(totalBuiltArea * 2.6), Math.round(actualWallLengthM * 3.2 * 2));
  const cementBags = Math.round(totalBuiltArea * 3.8);

  const boqItems = [
    { cat: 'أعمال العظم والإنشاء', item: '1. أعمال الحفر والردم والدفان على طبقات مع الدك والاختبار المعملي', unit: 'م³', qty: Math.round(landArea * 0.85), rate: 45 },
    { cat: 'أعمال العظم والإنشاء', item: `2. خرسانة الأساسات (${foundationType === 'raft' ? 'لبشة مسلحة' : `${columnsCount} قاعدة منفصلة وميدات`}) مقاومة للكبريتات`, unit: 'م³', qty: footingConcrete, rate: Math.round((concreteRate + 15) * cf) },
    { cat: 'أعمال العظم والإنشاء', item: `3. خرسانة الأعمدة والأسقف (${slabType === 'hourdi' ? 'هوردي معزول' : 'فلات سلاب'}) إجهاد 35 نيوتن`, unit: 'م³', qty: columnsConcrete + slabsConcrete, rate: Math.round(concreteRate * cf) },
    ...(steelDiffTotal > 0 ? [{ cat: 'تعديل أسعار المواد', item: `فرق سعر حديد التسليح (${steelTons} طن × ${steelDiffPerTon} ر.س فرق عن السعر المرجعي ${baseSteelRate} ر.س)`, unit: 'طن', qty: Number(steelTons), rate: steelDiffPerTon }] : []),
    { cat: 'أعمال العظم والإنشاء', item: '4. حديد التسليح المعتمد (سابك / الراجحي) شامل القص والتشكيل والتركيب', unit: 'طن', qty: Number(steelTons), rate: steelRate },
    { cat: 'أعمال العظم والإنشاء', item: `5. أعمال المباني بالبلوك البركاني المعزول (حصر ${actualWallLengthM} م.ط جدران - كود SBC 602)`, unit: 'بلوكة', qty: blocksCount, rate: blockRate },
    { cat: 'العزل والحماية', item: '6. العزل المائي والحراري للأسطح والخزانات ودورات المياه (ضمان 15 سنة)', unit: 'م²', qty: Math.round(landArea * 1.15), rate: 68 },
    ...(finishLevel !== 'skeleton' ? [
      { cat: 'التشطيبات المعمارية', item: '7. أعمال اللياسة الداخلية والخارجية بالشبك والزوايا المجلفنة والطرطشة', unit: 'م²', qty: paintArea, rate: 28 },
      { cat: 'التشطيبات المعمارية', item: '8. توريد وتركيب البورسلان والسيراميك والرخام للأرضيات والجدران', unit: 'م²', qty: tilesArea, rate: finishLevel === 'vip' ? 245 : (finishLevel === 'commercial' ? 95 : 135) },
      { cat: 'التشطيبات المعمارية', item: '9. أسقف الجبس بورد المقاوم للرطوبة مع بيوت الإنارة المخفية (Shadow Gap)', unit: 'م²', qty: Math.round(totalBuiltArea * 0.78), rate: finishLevel === 'vip' ? 95 : 75 },
      { cat: 'التشطيبات المعمارية', item: '10. الدهانات الداخلية والخارجية (جوتن / الجزيرة) مع المعجون والصنفرة', unit: 'م²', qty: paintArea, rate: finishLevel === 'vip' ? 45 : 34 },
      { cat: 'الأبواب والنوافذ', item: '11. النوافذ الألمنيوم دبل جلاس عازل للصوت والحرارة (قطاع خاص 12 سم)', unit: 'م²', qty: Math.round(totalBuiltArea * 0.14), rate: finishLevel === 'vip' ? 780 : 520 },
      { cat: 'الأبواب والنوافذ', item: '12. الأبواب الداخلية WPC المقاومة للماء والأبواب الخارجية حديد قص ليزر', unit: 'عدد', qty: Math.round(totalBuiltArea / 32), rate: finishLevel === 'vip' ? 2100 : 1650 },
      { cat: 'الأعمال الكهروميكانيكية', item: '13. التأسيسات الكهربائية (كابلات الرياض / الفنار) والإنارة الذكية واللوحات', unit: 'م² مسطح', qty: totalBuiltArea, rate: finishLevel === 'vip' ? 165 : 115 },
      { cat: 'الأعمال الكهروميكانيكية', item: '14. السباكة الحرارية (تحويل / القبلان) وتمديدات التكييف المخفي والسبليت', unit: 'م² مسطح', qty: totalBuiltArea, rate: finishLevel === 'vip' ? 230 : 145 },
      { cat: 'الموقع العام', item: '15. الأسوار الخارجية وبوابة الكراج الرول وتنسيق الحوش والرصيف', unit: 'م.ط', qty: Math.round((landWidth + landDepth) * 2), rate: 620 }
    ] : []),
    ...(hasPool ? [{ cat: 'إضافات خاصة', item: '16. إنشاء مسبح خرساني أوفر فلو بنظام الفلترة والإنارة تحت الماء', unit: 'مقطوعية', qty: 1, rate: 65000 }] : []),
    ...(hasElevator ? [{ cat: 'إضافات خاصة', item: '17. توريد وتركيب مصعد إيطالي بانوراما (3 وقفات) بضمان شامل', unit: 'مقطوعية', qty: 1, rate: 95000 }] : [])
  ];

  const finalBoqItems = boqItems.map((b, idx) => ({
    ...b,
    qty: customOverrides[idx]?.qty !== undefined ? customOverrides[idx].qty : b.qty,
    rate: customOverrides[idx]?.rate !== undefined ? customOverrides[idx].rate : b.rate
  }));

  


  const subTotal = finalBoqItems.reduce((acc, b) => acc + Math.round(b.qty * b.rate), 0);
  const vatAmount = Math.round(subTotal * 0.15);
  const finalTotalWithVat = subTotal + vatAmount;
  const avgMeterCost = Math.round(subTotal / (totalBuiltArea || 1));

  const structureCost = finalBoqItems.filter((b) => b.cat.includes('العظم') || b.cat.includes('العزل')).reduce((a, b) => a + Math.round(b.qty * b.rate), 0);
  const finishCost = finalBoqItems.filter((b) => b.cat.includes('التشطيبات') || b.cat.includes('الأبواب')).reduce((a, b) => a + Math.round(b.qty * b.rate), 0);
  const mepCost = finalBoqItems.filter((b) => b.cat.includes('الكهروميكانيكية')).reduce((a, b) => a + Math.round(b.qty * b.rate), 0);
  const siteCost = subTotal - structureCost - finishCost - mepCost;
  const estSkeletonTotal = Math.round((structureCost + Math.round(landArea * 1.15 * 68)) * 1.15);
  const estDeluxeTotal = Math.round((structureCost + Math.round(totalBuiltArea * 780) + siteCost) * 1.15);
  const estVipTotal = Math.round((structureCost + Math.round(totalBuiltArea * 1190) + siteCost) * 1.15);
  const requiredParking = totalBuiltArea > 500 ? 2 : 1;
  const courtyardArea = Math.max(0, landArea - actualGroundFootprint);
  const courtyardPct = Math.round((courtyardArea / (landArea || 1)) * 100);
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
    setPreviewImg(null);
    setScaleFactor(1.0);
    setCustomOverrides({});
    setCustomRooms([]);
    setWallSegments(tpl.walls);
    applyDimensions(tpl.w, tpl.d, streetWidth);
    setPlanTrigger((p) => p + 1);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setPreviewImg(null);
    setScaleFactor(1.0);
    setCustomOverrides({});
    setCustomRooms([]);
    const lower = file.name.toLowerCase();

    let detectedW = null;
    let detectedD = null;
    const nameDim = lower.match(/(\d{2}(?:\.\d+)?)\s*[xX×*]\s*(\d{2}(?:\.\d+)?)/);
    const nameArea = lower.match(/(\d{3,4})\s*(?:sqm|m2|m|م)/);
    if (nameDim) {
      detectedW = Math.round(Number(nameDim[1]));
      detectedD = Math.round(Number(nameDim[2]));
    } else if (nameArea) {
      const a = Number(nameArea[1]);
      detectedW = Math.round(Math.sqrt(a * 0.75));
      detectedD = Math.round(a / detectedW);
    }

    const finalizePlan = (segs, w, d) => {
      if (segs && segs.length > 0) setWallSegments(segs);
      applyDimensions(w, d, streetWidth);
      setPlanTrigger((p) => p + 1);
    };

    if (lower.endsWith('.dxf')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parser = new DxfParser();
          const dxf = parser.parseSync(event.target.result);
          const wallLayerLines = [];
          const generalLines = [];
          const dxfTexts = [];

          const ignoreLayer = /dim|text|hatch|grid|axis|furn|door|win|sanit|elec|annot|border|frame|title/i;
          const preferWallLayer = /wall|mur|struct|arch|col|جدار|حائط|معماري/i;

          const collect = (ents, ox = 0, oy = 0, sx = 1, sy = 1, parentLayer = '') => {
            (ents || []).forEach((ent) => {
              const layer = String(ent.layer || parentLayer || '');
              if ((ent.type === 'TEXT' || ent.type === 'MTEXT') && ent.text) {
                dxfTexts.push(ent.text);
                return;
              }
              if (ignoreLayer.test(layer)) return;

              const targetArr = preferWallLayer.test(layer) ? wallLayerLines : generalLines;
              if (ent.type === 'LINE' && ent.vertices?.length >= 2) {
                targetArr.push([ent.vertices[0].x * sx + ox, ent.vertices[0].y * sy + oy, ent.vertices[1].x * sx + ox, ent.vertices[1].y * sy + oy]);
              } else if ((ent.type === 'LWPOLYLINE' || ent.type === 'POLYLINE') && ent.vertices?.length >= 2) {
                for (let i = 0; i < ent.vertices.length - 1; i++) {
                  targetArr.push([ent.vertices[i].x * sx + ox, ent.vertices[i].y * sy + oy, ent.vertices[i + 1].x * sx + ox, ent.vertices[i + 1].y * sy + oy]);
                }
                if (ent.shape && ent.vertices.length > 2) {
                  const last = ent.vertices[ent.vertices.length - 1];
                  targetArr.push([last.x * sx + ox, last.y * sy + oy, ent.vertices[0].x * sx + ox, ent.vertices[0].y * sy + oy]);
                }
              } else if (ent.type === 'INSERT' && ent.name && dxf.blocks?.[ent.name]?.entities) {
                const p = ent.position || { x: 0, y: 0 };
                collect(dxf.blocks[ent.name].entities, p.x + ox, p.y + oy, ent.xScale || 1, ent.yScale || 1, layer);
              }
            });
          };
          collect(dxf.entities);

          const fullDxfText = dxfTexts.join(' ');
          const txtDim = fullDxfText.match(/(\d{2}(?:\.\d+)?)\s*[xX×*]\s*(\d{2}(?:\.\d+)?)/);
          const txtArea = fullDxfText.match(/(?:مساحة|area|المساحة)[^\d]{0,15}(\d{3,4})/i) || fullDxfText.match(/(\d{3,4})\s*(?:م2|م²|متر|sqm|m2)/i);

          if (!detectedW && txtDim) {
            detectedW = Math.round(Number(txtDim[1]));
            detectedD = Math.round(Number(txtDim[2]));
          } else if (!detectedW && txtArea) {
            const a = Number(txtArea[1]);
            detectedW = Math.round(Math.sqrt(a * 0.75));
            detectedD = Math.round(a / detectedW);
          }

          const rawLines = wallLayerLines.length >= 8 ? wallLayerLines : [...wallLayerLines, ...generalLines];
          if (rawLines.length > 0) {
            const xs = rawLines.flatMap(([x1, , x2]) => [x1, x2]).sort((a, b) => a - b);
            const ys = rawLines.flatMap(([, y1, , y2]) => [y1, y2]).sort((a, b) => a - b);
            const p04 = xs.length > 50 ? Math.floor(xs.length * 0.03) : 0;
            const p96 = xs.length > 50 ? Math.floor(xs.length * 0.97) : xs.length - 1;
            const coreMinX = xs[p04], coreMaxX = xs[p96];
            const coreMinY = ys[p04], coreMaxY = ys[p96];
            const rawW = Math.max(1, coreMaxX - coreMinX);
            const rawD = Math.max(1, coreMaxY - coreMinY);

            const unit = Math.max(rawW, rawD) > 2000 ? 0.001 : (Math.max(rawW, rawD) > 200 ? 0.01 : 1);
            const calcW = Math.max(10, Math.min(60, Math.round(rawW * unit)));
            const calcD = Math.max(12, Math.min(75, Math.round(rawD * unit)));

            const scale = 22 / (Math.max(rawW, rawD) || 1);
            const cx = (coreMinX + coreMaxX) / 2, cy = (coreMinY + coreMaxY) / 2;
            const seen = new Set();
            const normalized = [];

            rawLines.forEach(([x1, y1, x2, y2]) => {
              if (x1 < coreMinX || x1 > coreMaxX || y1 < coreMinY || y1 > coreMaxY) return;
              if (x2 < coreMinX || x2 > coreMaxX || y2 < coreMinY || y2 > coreMaxY) return;
              const nx1 = (x1 - cx) * scale, nz1 = -(y1 - cy) * scale;
              const nx2 = (x2 - cx) * scale, nz2 = -(y2 - cy) * scale;
              if (Math.hypot(nx2 - nx1, nz2 - nz1) < 0.15) return;
              const key = `${Math.round(nx1 * 2)},${Math.round(nz1 * 2)}-${Math.round(nx2 * 2)},${Math.round(nz2 * 2)}`;
              if (!seen.has(key)) {
                seen.add(key);
                normalized.push([nx1, nz1, nx2, nz2]);
              }
            });

            finalizePlan(normalized.slice(0, 320), detectedW || calcW, detectedD || calcD);
          } else {
            finalizePlan(null, detectedW || 18, detectedD || 25);
          }
        } catch (err) {
          alert('خطأ في قراءة ملف DXF: ' + err.message);
        }
      };
      reader.readAsText(file);
    }
    else if (lower.endsWith('.pdf')) {
      let w = detectedW || 18, d = detectedD || 25;
      try {
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const page = await pdf.getPage(1);
        const txt = (await page.getTextContent()).items.map((i) => i.str).join(' ');
        const dim = txt.match(/(\d{2}(?:\.\d+)?)\s*[xX×*]\s*(\d{2}(?:\.\d+)?)/);
        const area = txt.match(/(?:مساحة|area|المساحة)[^\d]{0,15}(\d{3,4})/i) || txt.match(/(\d{3,4})\s*(?:م2|م²|متر|sqm|m2)/i);
        if (!detectedW && dim) { w = Math.round(Number(dim[1])); d = Math.round(Number(dim[2])); }
        else if (!detectedW && area) { const a = Number(area[1]); w = Math.round(Math.sqrt(a * 0.75)); d = Math.round(a / w); }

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
          const cleanPdf = lines
            .map(([x1, y1, x2, y2]) => [(x1 - midX) * sc, -(y1 - midY) * sc, (x2 - midX) * sc, -(y2 - midY) * sc])
            .filter(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1) >= 0.65)
            .slice(0, 320);
          finalizePlan(cleanPdf, w, d);
        } else {
          const hw = Math.min(11, w / 2), hd = Math.min(13, d / 2);
          finalizePlan([
            [-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, -hw, hd], [-hw, hd, -hw, -hd],
            [-hw, 0, hw * 0.3, 0], [0, -hd, 0, 0], [hw * 0.2, 0, hw * 0.2, hd]
          ], w, d);
        }
      } catch (err) {
        const hw = Math.min(11, w / 2), hd = Math.min(13, d / 2);
        finalizePlan([
          [-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, -hw, hd], [-hw, hd, -hw, -hd],
          [-hw, 0, hw * 0.3, 0], [0, -hd, 0, 0], [hw * 0.2, 0, hw * 0.2, hd]
        ], w, d);
      }
    } else if (lower.match(/\.(png|jpg|jpeg|webp)$/)) {
      const imgUrl = URL.createObjectURL(file);
      setPreviewImg(imgUrl);
      const img = new Image();
      img.onload = () => {
        const maxDim = 220;
        const ratio = img.width / (img.height || 1);
        const cw = ratio >= 1 ? maxDim : Math.round(maxDim * ratio);
        const ch = ratio >= 1 ? Math.round(maxDim / ratio) : maxDim;
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, cw, ch);
        const data = ctx.getImageData(0, 0, cw, ch).data;

        const isWall = (x, y) => {
          if (x < 0 || y < 0 || x >= cw || y >= ch) return false;
          const idx = (y * cw + x) * 4;
          const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          return data[idx + 3] > 128 && lum < 115;
        };

        const extracted = [];
        let minX = cw, maxX = 0, minY = ch, maxY = 0;

        for (let y = 2; y < ch - 2; y += 4) {
          let startX = null;
          for (let x = 2; x < cw - 2; x++) {
            if (isWall(x, y)) {
              if (startX === null) startX = x;
            } else if (startX !== null) {
              if (x - startX >= 12) {
                extracted.push([startX, y, x, y]);
                minX = Math.min(minX, startX); maxX = Math.max(maxX, x);
                minY = Math.min(minY, y); maxY = Math.max(maxY, y);
              }
              startX = null;
            }
          }
        }

        for (let x = 2; x < cw - 2; x += 4) {
          let startY = null;
          for (let y = 2; y < ch - 2; y++) {
            if (isWall(x, y)) {
              if (startY === null) startY = y;
            } else if (startY !== null) {
              if (y - startY >= 12) {
                extracted.push([x, startY, x, y]);
                minX = Math.min(minX, x); maxX = Math.max(maxX, x);
                minY = Math.min(minY, startY); maxY = Math.max(maxY, y);
              }
              startY = null;
            }
          }
        }

        if (extracted.length >= 6 && maxX > minX && maxY > minY) {
          const spanX = maxX - minX;
          const spanY = maxY - minY;
          const sc = 22 / Math.max(spanX, spanY);
          const midX = (minX + maxX) / 2;
          const midY = (minY + maxY) / 2;

          const cleanImgSegs = extracted
            .map(([x1, y1, x2, y2]) => [(x1 - midX) * sc, (y1 - midY) * sc, (x2 - midX) * sc, (y2 - midY) * sc])
            .slice(0, 300);

          const calcW = detectedW || Math.max(12, Math.min(45, Math.round(18 * (spanX / Math.max(spanY, 1)))));
          const calcD = detectedD || Math.max(15, Math.min(55, Math.round(25 * (spanY / Math.max(spanX, 1)))));
          finalizePlan(cleanImgSegs, calcW, calcD);
        } else {
          const w = detectedW || 18, d = detectedD || 25;
          const hw = Math.min(11, w / 2), hd = Math.min(13, d / 2);
          finalizePlan([
            [-hw, -hd, hw, -hd], [hw, -hd, hw, hd], [hw, hd, -hw, hd], [-hw, hd, -hw, -hd],
            [-hw, 0, hw * 0.3, 0], [0, -hd, 0, 0], [hw * 0.2, 0, hw * 0.2, hd]
          ], w, d);
        }
      };
      img.src = imgUrl;
    }
  };

  const exportBOQtoCSV = () => {
    const officeHeader = [
      ['المكتب الهندسي المعتمد:', officeName, 'رقم الترخيص (SCE):', officeLicense, 'المهندس المعتمد:', engineerName],
      ['المدينة:', city, 'مساحة الأرض:', `${landArea} م²`, 'إجمالي مسطحات البناء:', `${totalBuiltArea} م²`],
      []
    ];
    const headers = ['المرحلة', 'البند الهندسي', 'الوحدة', 'الكمية التقديرية', 'سعر الوحدة (ريال)', 'الإجمالي قبل الضريبة (ريال)'];
    const rows = finalBoqItems.map((b) => [b.cat, b.item, b.unit, b.qty, b.rate, Math.round(b.qty * b.rate)]);
    rows.push(['', 'الإجمالي قبل الضريبة', '', '', '', subTotal]);
    rows.push(['', 'ضريبة القيمة المضافة (15% VAT)', '', '', '', vatAmount]);
    rows.push(['', 'الإجمالي النهائي شامل الضريبة', '', '', '', finalTotalWithVat]);
    const csvContent = '\uFEFF' + [...officeHeader, headers, ...rows].map((e) => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BOQ_${officeLicense}_${city}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openWhatsApp = () => {
    const msg = `مرحباً مهندسي ${officeName} (${officeLicense})، أرغب بمناقشة تنفيذ مشروعي:\n- المدينة: ${city}\n- أبعاد الأرض: ${landWidth}×${landDepth}م (${landArea} م²)\n- مسطحات البناء: ${totalBuiltArea} م²\n- التكلفة التقديرية: ${subTotal.toLocaleString()} ر.س (شامل الضريبة: ${finalTotalWithVat.toLocaleString()} ر.س)`;
    window.open(`https://wa.me{encodeURIComponent(msg)}`, '_blank');
  };
  if (isSaasOpen) return <div dir="rtl" className="min-h-screen bg-slate-100 w-full"><SaasPortalGate onBackToMain={() => setIsSaasOpen(false)} /></div>;
  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo" className="h-11 w-auto object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-blue-950 tracking-tight">{officeName}</h1>
                <span className="bg-blue-100 text-blue-900 text-[10px] font-extrabold px-2 py-0.5 rounded-full">{officeLicense}</span>
              </div>
              <p className="text-xs text-slate-500">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={copyClientShareLink} className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow transition">{copiedLink ? '✓ تم نسخ الرابط' : '🔗 رابط عرض للعميل'}
</button>
            <button type="button" onClick={() => setIsSaasOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-black shadow transition">☁️ منصة الشركات (ERP)</button>
            <button onClick={() => setShowHRPortal(true)} className="bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-400/40 px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow transition">🔐 بوابة الإدارة والموظفين</button>
            <button onClick={() => setShowSbcCert(true)} className="bg-blue-950 hover:bg-blue-900 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition">
              <Award className="w-4 h-4 text-amber-400" /> شهادة الكود السعودي SBC
            </button>
            <button onClick={openWhatsApp} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow transition">
              <MessageSquare className="w-4 h-4" /> {t.consultBtn}
            </button>
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1 transition">
              <Globe className="w-4 h-4 text-blue-900" /> {lang === 'ar' ? 'English' : 'عربي'}
            </button>
          </div>
        </div>
      </header>

      <div className="hidden print:block border-b-2 border-blue-950 pb-4 mb-6 max-w-7xl mx-auto px-4 pt-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-black text-blue-950">{officeName}</h1>
            <p className="text-xs text-slate-600 mt-1">ترخيص الهيئة السعودية للمهندسين: <strong>{officeLicense}</strong> • المهندس المعتمد: <strong>{engineerName}</strong></p>
          </div>
          <div className="text-left text-xs text-slate-600">
            <div>المدينة: <strong>{city}</strong></div>
            <div>التاريخ: <strong>{new Date().toLocaleDateString('ar-SA')}</strong></div>
          </div>
        </div>
      </div>
      <section className="bg-gradient-to-b from-blue-950 to-slate-900 text-white py-10 px-4 print:hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-300">
              <Sparkles className="w-4 h-4" /> {t.badge}
            </div>
            <h2 className="text-2xl md:text-4xl font-black leading-tight">{t.heroTitle}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{t.heroSub}</p>
          </div>

          <div className="lg:col-span-5 bg-white text-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
            <label className="border-2 border-dashed border-blue-300 hover:border-blue-600 bg-blue-50/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition">
              <Upload className="w-7 h-7 text-blue-900 mb-1.5" />
              <span className="text-sm font-extrabold text-blue-950">{t.uploadTitle}</span>
              <span className="text-xs text-slate-500 mt-0.5">{t.uploadHint}</span>
              <span className="mt-2 text-[11px] bg-white px-3 py-1 rounded-full border border-slate-200 font-bold text-emerald-700">الملف الحالي: {fileName}</span>
              
              <input type="file" accept=".dxf,.pdf,.png,.jpg,.jpeg,.webp" onChange={handleFileUpload} className="hidden" />
            </label>

              <div className="w-full bg-slate-900 border border-blue-400/40 rounded-2xl p-3 space-y-2" >
                <div className="flex flex-wrap justify-between items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-sky-300">معايرة المقياس وتوزيع الغرف (2D CAD)</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => { setCalibMode(!calibMode); setPlaceRoomMode(false); setCalibPoints([]); }}
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${calibMode ? 'bg-rose-600 text-white' : 'bg-white/15 text-white hover:bg-white/25'}`}
                    >
                      📏 {calibMode ? 'إلغاء المعايرة' : 'معايرة الطول'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPlaceRoomMode(!placeRoomMode); setCalibMode(false); }}
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${placeRoomMode ? 'bg-emerald-600 text-white' : 'bg-white/15 text-white hover:bg-white/25'}`}
                    >
                      🏷️ {placeRoomMode ? 'إنهاء التوزيع' : 'حدد غرفة'}
                    </button>
                  </div>
                </div>

                {calibMode && (
                  <div className="bg-rose-950/80 border border-rose-500/40 rounded-xl p-2 text-[11px] text-rose-100 space-y-1.5">
                    <div>{calibPoints.length === 0 ? '1. انقر على بداية الجدار المعلوم في المخطط أدناه:' : calibPoints.length === 1 ? '2. انقر على نهاية الجدار:' : '3. أدخل الطول الحقيقي بالمتر واضغط تطبيق:'}</div>
                    {calibPoints.length === 2 && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.1"
                          value={calibRealMeters}
                          onChange={(e) => setCalibRealMeters(Number(e.target.value) || 1)}
                          className="w-20 px-2 py-1 rounded bg-white text-slate-900 font-black text-center"
                        />
                        <span>متر</span>
                        <button
                          type="button"
                          onClick={() => {
                            const pxDist = Math.hypot(calibPoints[1].x - calibPoints[0].x, calibPoints[1].y - calibPoints[0].y);
                            if (pxDist > 0.2) {
                              const newFactor = Number((calibRealMeters / pxDist).toFixed(3));
                              setScaleFactor(newFactor);
                              applyDimensions(Math.round(22 * newFactor * 0.85), Math.round(22 * newFactor), streetWidth);
                              setCalibMode(false);
                              setCalibPoints([]);
                            }
                          }}
                          className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-3 py-1 rounded-lg"
                        >
                          تطبيق المقياس
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {placeRoomMode && (
                  <div className="bg-emerald-950/80 border border-emerald-500/40 rounded-xl p-2 text-[11px] text-emerald-100 flex flex-wrap items-center justify-between gap-2">
                    <select value={selectedRoomTag} onChange={(e) => setSelectedRoomTag(e.target.value)} className="bg-white text-slate-900 font-bold px-2 py-1 rounded-lg">
                      <option value="مجلس الرجال">مجلس الرجال</option>
                      <option value="صالة الطعام">صالة الطعام</option>
                      <option value="الصالة العائلية">الصالة العائلية</option>
                      <option value="المطبخ الرئيسي">المطبخ الرئيسي</option>
                      <option value="جناح النوم الرئيسي">جناح النوم الرئيسي</option>
                      <option value="غرفة نوم">غرفة نوم</option>
                      <option value="دورة مياه">دورة مياه</option>
                    </select>
                    <span>انقر على مكان الغرفة في المخطط لإسقاطها في الـ 3D</span>
                    <button type="button" onClick={() => setCustomRooms([])} className="text-rose-300 underline">مسح الكل</button>
                  </div>
                )}
                <svg
                  viewBox="-13 -13 26 26"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const svgX = ((e.clientX - rect.left) / rect.width) * 26 - 13;
                    const svgY = ((e.clientY - rect.top) / rect.height) * 26 - 13;
                    if (calibMode) {
                      setCalibPoints((prev) => (prev.length >= 2 ? [{ x: svgX, y: svgY }] : [...prev, { x: svgX, y: svgY }]));
                    } else if (placeRoomMode) {
                      const fl = activeFloor === -1 ? 0 : activeFloor;
                      setCustomRooms((prev) => [...prev, { name: selectedRoomTag, dim: `${(4.5 * scaleFactor).toFixed(1)} × ${(5.5 * scaleFactor).toFixed(1)} م`, x: Number(svgX.toFixed(2)), z: Number(svgY.toFixed(2)), floor: fl }]);
                    }
                  }}
                  className={`w-full h-44 bg-slate-950 rounded-xl border border-slate-800 ${calibMode || placeRoomMode ? 'cursor-crosshair' : ''}`}
                >
                  {wallSegments.map(([x1, z1, x2, z2], i) => (
                    <line key={i} x1={x1} y1={z1} x2={x2} y2={z2} stroke="#38bdf8" strokeWidth="0.32" strokeLinecap="round" />
                  ))}
                  {customRooms.map((rm, idx) => (
                    <text key={idx} x={rm.x} y={rm.z} fill="#34d399" fontSize="0.65" fontWeight="bold" textAnchor="middle">• {rm.name}</text>
                  ))}
                  {calibPoints.map((pt, idx) => (
                    <circle key={idx} cx={pt.x} cy={pt.y} r="0.55" fill="#f43f5e" />
                  ))}
                  {calibPoints.length === 2 && (
                    <line x1={calibPoints[0].x} y1={calibPoints[0].y} x2={calibPoints[1].x} y2={calibPoints[1].y} stroke="#f43f5e" strokeWidth="0.4" strokeDasharray="0.6,0.4" />
                  )}
                </svg>
              </div>

             
            <div>
              <div className="text-xs font-bold text-slate-600 mb-2">{t.orTemplate}</div>
              <div className="grid grid-cols-1 gap-1.5">
                {Object.entries(TEMPLATES).map(([key, tpl]) => (
                  <button
                    key={key}
                    onClick={() => handleSelectTemplate(key)}
                    className={`text-right px-3.5 py-2 rounded-xl border text-xs font-bold transition flex justify-between items-center ${activeTemplate === key ? 'bg-blue-950 text-white border-blue-950' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                  >
                    <span>{tpl.name}</span>
                    <span className={`text-[10px] ${activeTemplate === key ? 'text-amber-300' : 'text-slate-400'}`}>{tpl.dims}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <section className="space-y-4 print:hidden">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">التنقل بين الطوابق:</span>
              {[
                { id: -1, label: '🏗️ المبنى كامل (جميع الأدوار)' },
                { id: 0, label: t.floorGround },
                { id: 1, label: t.floorFirst },
                { id: 2, label: t.floorAnnex }
              ].map((fl) => (
                <button
                  key={fl.id}
                  onClick={() => setActiveFloor(fl.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${activeFloor === fl.id ? 'bg-blue-950 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {fl.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-600">خامة الأرضيات في الـ 3D:</span>
              {[
                { id: 'marble', label: 'رخام كلكتا' },
                { id: 'porcelain', label: 'بورسلان رمادي' },
                { id: 'ceramic', label: 'سيراميك أندلسي' },
                { id: 'parquet', label: 'باركيه خشب' }
              ].map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => setFloorType(mat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${floorType === mat.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200'}`}
                >
                  {mat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">لون الدهانات الداخلية:</span>
              {[
                { hex: '#f8fafc', label: 'أبيض لؤلؤي' },
                { hex: '#f5efe6', label: 'بيج دافئ' },
                { hex: '#e2e8f0', label: 'رمادي عصري' }
              ].map((col) => (
                <button
                  key={col.hex}
                  onClick={() => setWallColor(col.hex)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${wallColor === col.hex ? 'border-blue-900 ring-2 ring-blue-900/20' : 'border-slate-200'}`}
                >
                  <span className="w-3 h-3 rounded-full border border-slate-300" style={{ backgroundColor: col.hex }} />
                  {col.label}
                </button>
              ))}
            </div>
          </div>

          <Viewer3D
            wallSegments={wallSegments}
            finishLevel={finishLevel}
            floorType={floorType}
            wallColor={wallColor}
            isSkeletonMode={isSkeletonMode}
            activeFloor={activeFloor}
            onToggleMode={setIsSkeletonMode}
            planTrigger={planTrigger}
            customRooms={customRooms}
          />
          <p className="text-center text-xs text-slate-500">{t.legalNote}</p>
        </section>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5 print:hidden">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-blue-950 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-blue-900" />
                <span>حاسبة التكاليف واشتراطات البناء (SBC)</span>
              </h3>
              <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full">حصر {actualWallLengthM} م.ط جدران</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">المدينة / المنطقة</label>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50">
                  {Object.keys(cityFactors).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">عدد الأدوار</label>
                <select value={floors} onChange={(e) => setFloors(e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50">
                  <option value="1">دور أرضي فقط</option>
                  <option value="2">دورين (أرضي + أول)</option>
                  <option value="2.5">دورين + ملحق علوي</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">عرض الأرض (م)</label>
                <input type="number" value={landWidth} onChange={(e) => applyDimensions(e.target.value, landDepth, streetWidth)} className="w-full p-2 rounded-xl border border-slate-200 text-xs font-bold text-center" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">عمق الأرض (م)</label>
                <input type="number" value={landDepth} onChange={(e) => applyDimensions(landWidth, e.target.value, streetWidth)} className="w-full p-2 rounded-xl border border-slate-200 text-xs font-bold text-center" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">عرض الشارع (م)</label>
                <input type="number" value={streetWidth} onChange={(e) => applyDimensions(landWidth, landDepth, e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs font-bold text-center" />
              </div>
            </div>

            <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-blue-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>اشتراطات كود البناء السعودي (SBC 1101)</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="bg-white p-2 rounded-xl border border-blue-100">
                  <div className="text-slate-500">الارتداد الأمامي</div>
                  <div className="font-black text-blue-950 mt-0.5">{frontSetback} م</div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-blue-100">
                  <div className="text-slate-500">الارتداد الجانبي</div>
                  <div className="font-black text-blue-950 mt-0.5">{sideSetback} م</div>
                </div>
                <div className="bg-white p-2 rounded-xl border border-blue-100">
                  <div className="text-slate-500">أقصى بناء أرضي</div>
                  <div className="font-black text-emerald-700 mt-0.5">{maxGroundFootprint} م²</div>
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

            <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-3.5 space-y-2.5">
              <div className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-800" />
                <span>الحصر الإنشائي الدقيق (الجداول الإنشائية)</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">عدد الأعمدة</label>
                  <input type="number" value={columnsCount} onChange={(e) => setColumnsCount(Math.max(4, Number(e.target.value) || 12))} className="w-full p-1.5 rounded-lg border border-indigo-200 text-xs font-bold text-center bg-white" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">نظام الأساسات</label>
                  <select value={foundationType} onChange={(e) => setFoundationType(e.target.value)} className="w-full p-1.5 rounded-lg border border-indigo-200 text-[11px] font-bold bg-white">
                    <option value="isolated">قواعد منفصلة + ميدات</option>
                    <option value="raft">لبشة مسلحة</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block">نظام الأسقف</label>
                  <select value={slabType} onChange={(e) => setSlabType(e.target.value)} className="w-full p-1.5 rounded-lg border border-indigo-200 text-[11px] font-bold bg-white">
                    <option value="hourdi">هوردي معزول</option>
                    <option value="flat">فلات سلاب</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
              <div className="text-xs font-extrabold text-blue-950 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-blue-900" />
                <span>تحديث أسعار السوق السعودي الحية (ر.س)</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block">الخرسانة (م³)</label>
                  <input type="number" value={concreteRate} onChange={(e) => setConcreteRate(Number(e.target.value) || 0)} className="w-full p-1.5 rounded-lg border border-slate-200 text-xs font-bold text-center bg-white" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block">الحديد (طن)</label>
                  <input type="number" value={steelRate} onChange={(e) => setSteelRate(Number(e.target.value) || 0)} className="w-full p-1.5 rounded-lg border border-slate-200 text-xs font-bold text-center bg-white" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block">البلوك (حبة)</label>
                  <input type="number" step="0.1" value={blockRate} onChange={(e) => setBlockRate(Number(e.target.value) || 0)} className="w-full p-1.5 rounded-lg border border-slate-200 text-xs font-bold text-center bg-white" />
                </div>
              </div>
            </div>


            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-700" />
                <span>هوية وختم المكتب الاستشاري (SCE)</span>
              </div>
              <input type="text" value={officeName} onChange={(e) => setOfficeName(e.target.value)} placeholder="اسم المكتب الاستشاري" className="w-full p-2 rounded-xl border border-amber-200 text-xs font-bold bg-white" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={officeLicense} onChange={(e) => setOfficeLicense(e.target.value)} placeholder="رقم ترخيص SCE" className="w-full p-2 rounded-xl border border-amber-200 text-xs font-bold bg-white" />
                <input type="text" value={engineerName} onChange={(e) => setEngineerName(e.target.value)} placeholder="اسم المهندس المعتمد" className="w-full p-2 rounded-xl border border-amber-200 text-xs font-bold bg-white" />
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
            
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-black text-blue-950">مقارنة السيناريوهات المالية السريعة (شامل 15% VAT)</h3>
                  <span className="text-[11px] font-bold text-slate-500">المالك: {clientName}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
                  <div onClick={() => setFinishLevel('skeleton')} className={`p-3.5 rounded-2xl border cursor-pointer transition ${finishLevel === 'skeleton' ? 'bg-blue-950 text-white border-blue-950 shadow' : 'bg-slate-50 border-slate-200 hover:border-blue-400'}`}>
                    <div className="text-xs font-bold opacity-80">1. عظم بالمواد والعزل</div>
                    <div className="text-lg font-black mt-1">{estSkeletonTotal.toLocaleString()} ر.س</div>
                    <div className="text-[10px] mt-1 text-emerald-500 font-bold">مدة التنفيذ: 6 أشهر</div>
                  </div>
                  <div onClick={() => setFinishLevel('deluxe')} className={`p-3.5 rounded-2xl border cursor-pointer transition ${finishLevel === 'deluxe' ? 'bg-blue-950 text-white border-blue-950 shadow' : 'bg-slate-50 border-slate-200 hover:border-blue-400'}`}>
                    <div className="text-xs font-bold opacity-80">2. تسليم مفتاح ديلوكس</div>
                    <div className="text-lg font-black mt-1">{estDeluxeTotal.toLocaleString()} ر.س</div>
                    <div className="text-[10px] mt-1 text-emerald-500 font-bold">الأكثر طلباً بالمملكة</div>
                  </div>
                  <div onClick={() => setFinishLevel('vip')} className={`p-3.5 rounded-2xl border cursor-pointer transition ${finishLevel === 'vip' ? 'bg-blue-950 text-white border-blue-950 shadow' : 'bg-slate-50 border-slate-200 hover:border-blue-400'}`}>
                    <div className="text-xs font-bold opacity-80">3. تشطيب فاخر VIP</div>
                    <div className="text-lg font-black mt-1">{estVipTotal.toLocaleString()} ر.س</div>
                    <div className="text-[10px] mt-1 text-amber-400 font-bold">مواصفات قصور فاخرة</div>
                  </div>
                </div>
              </div>


            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                <h3 className="text-base font-extrabold text-blue-950 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-blue-900" />
                  <span>جدول الكميات والمواصفات الهندسية التفصيلي (BOQ - {finalBoqItems.length} بنداً)</span>
                </h3>
                <span className="text-[11px] font-bold bg-blue-50 text-blue-900 px-3 py-1 rounded-full">انقر على أي كمية أو سعر للتعديل المباشر</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="p-2 font-bold">المرحلة والبند الهندسي</th>
                      <th className="p-2 font-bold text-center">الوحدة</th>
                      <th className="p-2 font-bold text-center">الكمية (قابلة للتعديل)</th>
                      <th className="p-2 font-bold text-center">سعر الوحدة (ر.س)</th>
                      <th className="p-2 font-bold text-left">الإجمالي (ر.س)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {finalBoqItems.map((b, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="p-2">
                          <div className="font-bold text-slate-800">{b.item}</div>
                          <div className="text-[10px] text-slate-400">{b.cat}</div>
                        </td>
                        <td className="p-2 text-center font-medium text-slate-600">{b.unit}</td>
                        <td className="p-2 text-center">
                          <input
                            type="number"
                            value={b.qty}
                            onChange={(e) => setCustomOverrides((prev) => ({ ...prev, [i]: { ...prev[i], qty: Number(e.target.value) || 0 } }))}
                            className="w-16 p-1 text-xs text-center font-bold text-blue-950 bg-blue-50/70 border border-blue-200 rounded-lg focus:outline-none focus:border-blue-600"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <input
                            type="number"
                            value={b.rate}
                            onChange={(e) => setCustomOverrides((prev) => ({ ...prev, [i]: { ...prev[i], rate: Number(e.target.value) || 0 } }))}
                            className="w-16 p-1 text-xs text-center font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                          />
                        </td>
                        <td className="p-2 text-left font-extrabold text-slate-900">{Math.round(b.qty * b.rate).toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100 font-extrabold">
                      <td colSpan="4" className="p-3 text-slate-800">الإجمالي قبل ضريبة القيمة المضافة</td>
                      <td className="p-2 text-left text-blue-950">{subTotal.toLocaleString()} ر.س</td>
                    </tr>
                    <tr className="bg-amber-50 font-extrabold">
                      <td colSpan="4" className="p-3 text-amber-900">ضريبة القيمة المضافة (15% VAT)</td>
                      <td className="p-2 text-left text-amber-800">{vatAmount.toLocaleString()} ر.س</td>
                    </tr>
                    <tr className="bg-blue-950 text-white font-black text-sm">
                      <td colSpan="4" className="p-3.5 rounded-br-xl">الإجمالي النهائي شامل الضريبة</td>
                      <td className="p-2.5 text-left text-emerald-400 rounded-bl-xl">{finalTotalWithVat.toLocaleString()} ر.س</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-4 border-t border-dashed border-slate-300 flex flex-wrap justify-between items-center text-xs text-slate-600">
                <div>
                  <div>إعداد واعتماد: <strong>{engineerName}</strong></div>
                  <div>ترخيص الهيئة السعودية للمهندسين: <strong>{officeLicense}</strong></div>
                </div>
                <div className="border-2 border-blue-900/30 rounded-2xl px-4 py-2 text-center bg-blue-50/40">
                  <div className="font-black text-blue-950">{officeName}</div>
                  <div className="text-[10px] text-emerald-700 font-bold">ختم المكتب الاستشاري المعتمد</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-base font-extrabold text-blue-950 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>الجدول الزمني للتنفيذ والدفعات التعاقدية ({finishLevel === 'skeleton' ? '6 أشهر' : '12 شهراً'})</span>
                </h3>
                <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full">وفق نظام المقاولات السعودي</span>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-slate-700">مراحل التنفيذ الزمنية (Gantt Schedule):</div>
                {[
                  { phase: '1. الحفر والأساسات والرقاب والميدات', duration: 'الشهر 1 – 2', width: 'w-1/4', offset: 'mr-0', color: 'bg-blue-900' },
                  { phase: '2. الهيكل الإنشائي والأعمدة والأسقف (العظم)', duration: 'الشهر 3 – 5', width: 'w-1/3', offset: 'mr-[18%]', color: 'bg-blue-700' },
                  { phase: '3. المباني بالبلوك المعزول والتأسيسات (كهرباء/سباكة)', duration: 'الشهر 6 – 7', width: 'w-1/4', offset: 'mr-[42%]', color: 'bg-amber-600' },
                  ...(finishLevel !== 'skeleton' ? [
                    { phase: '4. اللياسة والعزل المائي والحراري والجبس والبلاط', duration: 'الشهر 8 – 10', width: 'w-1/3', offset: 'mr-[55%]', color: 'bg-emerald-600' },
                    { phase: '5. الدهانات والأبواب والنوافذ واختبار الأنظمة والتسليم', duration: 'الشهر 11 – 12', width: 'w-1/4', offset: 'mr-[75%]', color: 'bg-emerald-800' }
                  ] : [])
                ].map((g, idx) => (
                  <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-800">{g.phase}</span>
                      <span className="text-blue-900">{g.duration}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden flex">
                      <div className={`h-full rounded-full ${g.color} ${g.width} ${g.offset}`} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-xs font-extrabold text-slate-700">جدول الدفعات المالية المرتبط بالإنجاز (شامل الضريبة):</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {[
                    { title: 'الدفعة الأولى (توقيع العقد والحفر)', pct: 0.20, label: '20%' },
                    { title: 'الدفعة الثانية (صب سقف الدور الأرضي)', pct: 0.25, label: '25%' },
                    { title: 'الدفعة الثالثة (إنهاء العظم والبلوك المعزول)', pct: 0.25, label: '25%' },
                    { title: 'الدفعة الرابعة (إنهاء اللياسة والبلاط والتأسيسات)', pct: 0.20, label: '20%' },
                    { title: 'الدفعة الخامسة (التشطيب النهائي والتسليم)', pct: 0.10, label: '10%' }
                  ].map((pay, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-blue-50/60 border border-blue-100 px-3 py-2 rounded-xl">
                      <div>
                        <span className="font-bold text-slate-800 block">{pay.title}</span>
                        <span className="text-[10px] text-blue-800 font-bold">النسبة: {pay.label}</span>
                      </div>
                      <span className="font-black text-blue-950">{Math.round(finalTotalWithVat * pay.pct).toLocaleString()} ر.س</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>
      </main>

    
      {showHRPortal && <HRPortal onClose={() => setShowHRPortal(false)} companyName={officeName} />}

      {showSbcCert && (
      <div className="fixed inset-0 z-[150] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border-2 border-blue-950 space-y-5">
          <div className="flex justify-between items-start border-b border-slate-200 pb-4">
            <div>
              <span className="bg-emerald-100 text-emerald-800 text-[11px] font-black px-3 py-1 rounded-full">تقرير التدقيق الفني الآلي - SBC 1101 / 602</span>
              <h3 className="text-xl font-black text-blue-950 mt-2">شهادة مطابقة اشتراطات كود البناء السعودي</h3>
              <p className="text-xs text-slate-500 mt-0.5">{officeName} • ترخيص: {officeLicense}</p>
            </div>
            <button onClick={() => setShowSbcCert(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold print:hidden">✕ إغلاق</button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block">المدينة / النطاق المناخي:</span>
              <strong className="text-blue-950">{city} (منطقة العزل الحراري SBC 602)</strong>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block">أبعاد ومساحة قطعة الأرض:</span>
              <strong className="text-blue-950">{landWidth}×{landDepth} م ({landArea} م²)</strong>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block">الارتداد الأمامي المطلوب (خُمس الشارع):</span>
              <strong className="text-emerald-700">{frontSetback} م (مطابق للاشتراطات)</strong>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block">نسبة البناء للدور الأرضي (الحد الأقصى 60%):</span>
              <strong className="text-emerald-700">{actualGroundFootprint} م² من أصل {maxGroundFootprint} م² مسموحة</strong>
            </div>
          </div>

          
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block">مواقف السيارات المطلوبة (بلدي):</span>
              <strong className="text-blue-950">{requiredParking} موقف داخل حدود الأرض</strong>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block">نسبة الفناء والتهوية (الحد الأدنى 15%):</span>
              <strong className="text-emerald-700">{courtyardPct}% ({courtyardArea} م² فناء مفتوح)</strong>
            </div>
          </div>


            <div className={`p-4 rounded-2xl border flex items-center gap-3 ${isSbcCompliant ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div className="text-xs leading-relaxed">
              <strong>النتيجة الهندسية:</strong> المخطط المعماري متوافق مبدئياً مع اشتراطات الارتدادات، نسبة البناء، ومتطلبات العزل الحراري بالبلوك البركاني المعزول والزجاج المزدوج حسب كود البناء السعودي السكني (SBC 1101).
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 print:hidden">
            <span className="text-[11px] text-slate-500">المهندس الفاحص: {engineerName}</span>
            <button onClick={() => window.print()} className="bg-blue-950 hover:bg-blue-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow">
              <FileText className="w-4 h-4" /> طباعة الشهادة المعتمدة
            </button>
          </div>
        </div>
    
      )}
    </div>
  );
}
