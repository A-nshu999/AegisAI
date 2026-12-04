import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, FileText, Satellite, SlidersHorizontal, Upload } from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { fetchCopernicusImagery } from '@/services/api';
import { DEMO_DAMAGE_ASSESSMENTS } from '@/services/demoData';
import {
  DataClassBadge,
  InstrumentPanel,
  PanelHeader,
  RegionCodeChip,
} from '@/components/ui/InstrumentPrimitives';
import type { DamageAssessmentRecord } from '@/types/aegis';
import { cn, formatCoords, formatTimestampCompact } from '@/lib/utils';

export const DamageAssessmentPage: React.FC = () => {
  const { region, district } = useAegis();
  const navigate = useNavigate();
  const [records, setRecords] = useState<DamageAssessmentRecord[]>(DEMO_DAMAGE_ASSESSMENTS);
  const [selectedId, setSelectedId] = useState<string>(DEMO_DAMAGE_ASSESSMENTS[0].id);
  const [showOverlays, setShowOverlays] = useState(true);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [satMode, setSatMode] = useState<'TRUE_COLOR' | 'NDWI_FLOOD'>('TRUE_COLOR');
  const [fetchingSat, setFetchingSat] = useState(false);
  const [satError, setSatError] = useState<string | null>(null);
  const [compareSlider, setCompareSlider] = useState(55); // 0..100% Before/After comparison

  const selected = records.find((r) => r.id === selectedId) ?? records[0];

  const handleFetchCopernicus = async () => {
    setFetchingSat(true);
    setSatError(null);
    const lat = district?.lat ?? region.centroid[0];
    const lon = district?.lon ?? region.centroid[1];
    const res = await fetchCopernicusImagery({ lat, lon, mode: satMode });
    setFetchingSat(false);
    if (!res.ok || !res.imageDataUrl) {
      setSatError(res.error || 'Copernicus imagery retrieval failed.');
      return;
    }
    const satRec: DamageAssessmentRecord = {
      id: `CDSE-${region.code}-${Date.now().toString().slice(-4)}`,
      title: `Sentinel-2 L2A (${satMode === 'NDWI_FLOOD' ? 'NDWI Flood' : 'True Color'}) — ${district?.name || region.name}`,
      regionId: region.id,
      regionCode: region.code,
      locationName: `${district?.name || region.name} (${region.code})`,
      lat,
      lon,
      capturedAt: res.timeRange?.to || new Date().toISOString(),
      imageSource: res.source || 'Copernicus Data Space Sentinel-2 L2A',
      imageUrl: res.imageDataUrl,
      aiStatus: 'COMPLETED',
      verificationStatus: 'AI_ASSISTED_UNVERIFIED',
      modelDescriptor: 'Live Copernicus Sentinel-2 L2A Mosaic (No YOLO weights applied on raw raster)',
      detections: [],
      summaryNote: `Live 512×512 Sentinel-2 L2A raster retrieved for bbox [${res.bbox?.join(', ')}]. Visual analyst inspection required.`,
      dataClass: 'LIVE',
    };
    setRecords((prev) => [satRec, ...prev]);
    setSelectedId(satRec.id);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreviewUrl(url);
    const customRec: DamageAssessmentRecord = {
      id: `DMG-UPL-${Date.now().toString().slice(-4)}`,
      title: `Uploaded Frame: ${file.name}`,
      regionId: region.id,
      regionCode: region.code,
      locationName: `${region.name} (User Upload)`,
      lat: region.centroid[0],
      lon: region.centroid[1],
      capturedAt: new Date().toISOString(),
      imageSource: `Local File (${Math.round(file.size / 1024)} KB)`,
      imageUrl: url,
      aiStatus: 'COMPLETED',
      verificationStatus: 'AI_ASSISTED_UNVERIFIED',
      modelDescriptor: 'Prototype Client Overlay (Inference backend / YOLO weights not attached)',
      detections: [
        {
          id: 'U1',
          label: 'Candidate Structural Anomaly (Demo Box)',
          damageCategory: 'STRUCTURAL_COLLAPSE',
          confidence: 0.74,
          bbox: [24, 28, 32, 26],
        },
      ],
      summaryNote:
        'Local frame previewed with prototype bounding overlay. Real Ultralytics YOLO inference requires backend model deployment.',
      dataClass: 'DEMO',
    };
    setRecords((prev) => [customRec, ...prev]);
    setSelectedId(customRec.id);
  };

  const renderBaseSvg = (isPostDisaster: boolean) => (
    <svg viewBox="0 0 800 500" className="h-full w-full" aria-label={selected.title}>
      <rect width="800" height="500" fill={isPostDisaster ? '#102136' : '#142B3C'} />
      <path d="M0 320 Q 220 260 440 310 T 800 260" stroke="#334155" strokeWidth="26" fill="none" />
      <path d="M0 320 Q 220 260 440 310 T 800 260" stroke="#64748B" strokeWidth="2" strokeDasharray="10 8" fill="none" />
      <path d="M120 80 Q 360 150 660 110" stroke={isPostDisaster ? '#0EA5E9' : '#1E3A5F'} strokeWidth={isPostDisaster ? '68' : '40'} fill="none" opacity="0.65" />
      <rect x="455" y="150" width="120" height="80" fill={isPostDisaster ? '#475569' : '#334155'} stroke="#64748B" strokeWidth="2" />
      {isPostDisaster && (
        <rect x="140" y="230" width="240" height="90" rx="18" fill="#7C2D12" opacity="0.72" />
      )}
      <text x="18" y="28" fill="#E4EBF1" fontFamily="IBM Plex Mono" fontSize="13">
        {isPostDisaster ? 'POST-EVENT / ANALYSIS LAYER' : 'PRE-EVENT BASELINE'} · {selected.regionCode}
      </text>
    </svg>
  );

  return (
    <div className="flex flex-col gap-5 bg-[#F1F5F8] p-4 text-[#172B3D] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5E0E8] pb-4">
        <div>
          <div className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.1em] text-[#168A96]">
            IMAGERY &amp; STRUCTURAL ANALYSIS
          </div>
          <h1 className="font-display text-[22px] font-semibold tracking-tight text-[#172B3D]">
            Satellite &amp; Aerial Damage Assessment
          </h1>
          <p className="text-[12.5px] text-[#63778A]">
            Before/After comparison slider &amp; Copernicus Sentinel-2 L2A imagery · Separates AI-assisted findings from verified field assessments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Copernicus Sentinel-2 visualization mode"
            value={satMode}
            onChange={(e) => setSatMode(e.target.value as 'TRUE_COLOR' | 'NDWI_FLOOD')}
            className="h-9 rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[12px] text-[#172B3D] focus:border-[#168A96] focus:outline-none"
          >
            <option value="TRUE_COLOR">Sentinel-2 True Color</option>
            <option value="NDWI_FLOOD">Sentinel-2 NDWI Water/Flood</option>
          </select>

          <button
            type="button"
            disabled={fetchingSat}
            onClick={handleFetchCopernicus}
            className="aegis-btn-primary flex h-9 items-center gap-1.5 px-3 text-[12px]"
          >
            <Satellite className="h-3.5 w-3.5" />
            <span>{fetchingSat ? 'Fetching Sentinel-2...' : `Fetch Copernicus (${region.code})`}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOverlays((v) => !v)}
            className="aegis-btn-secondary flex h-9 items-center gap-1.5 px-3 text-[12px]"
          >
            {showOverlays ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showOverlays ? 'Hide Detections' : 'Show Detections'}</span>
          </button>

          <label className="aegis-btn-secondary flex h-9 cursor-pointer items-center gap-1.5 px-3 text-[12px]">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Frame</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      {satError && (
        <div className="rounded-[10px] border border-[#F1C6C8] bg-[#FCEBEC] px-3.5 py-2.5 font-mono-tabular text-[12px] font-medium text-[#D45C61]">
          COPERNICUS ERROR: {satError}
        </div>
      )}

      {/* Split Screen */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        {/* LEFT: Interactive Before / After Comparison Slider + Overlay */}
        <InstrumentPanel className="overflow-hidden p-0">
          <PanelHeader
            title={`Before / After Imagery Viewport · ${selected.id}`}
            accentColor="#7771B9"
            rightSlot={
              <div className="flex items-center gap-2">
                <DataClassBadge dataClass={selected.dataClass} />
              </div>
            }
          />
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#263B4A]">
            {/* Base (Before / Clean) Layer */}
            {selected.imageUrl.startsWith('synthetic://') ? (
              renderBaseSvg(false)
            ) : (
              <img
                src={uploadedPreviewUrl || selected.imageUrl}
                alt={`${selected.title} baseline`}
                className="h-full w-full object-contain opacity-65 grayscale"
              />
            )}

            {/* Clipped After / Post-Event Layer */}
            <div
              style={{ clipPath: `inset(0 ${100 - compareSlider}% 0 0)` }}
              className="absolute inset-0"
            >
              {selected.imageUrl.startsWith('synthetic://') ? (
                renderBaseSvg(true)
              ) : (
                <img
                  src={uploadedPreviewUrl || selected.imageUrl}
                  alt={selected.title}
                  className="h-full w-full object-contain"
                />
              )}

              {showOverlays &&
                selected.detections.map((det) => (
                  <div
                    key={det.id}
                    style={{
                      left: `${det.bbox[0]}%`,
                      top: `${det.bbox[1]}%`,
                      width: `${det.bbox[2]}%`,
                      height: `${det.bbox[3]}%`,
                    }}
                    className="pointer-events-none absolute border-2 border-[#D45C61] bg-[#D45C61]/15"
                  >
                    <div className="inline-block bg-[#D45C61] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white">
                      {det.label} ({Math.round(det.confidence * 100)}%)
                    </div>
                  </div>
                ))}
            </div>

            {/* Slider Divider Line */}
            <div
              style={{ left: `${compareSlider}%` }}
              className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-[#168A96]"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#E4EBF1] bg-[#EAF0F5]/65 px-4 py-2.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#63778A]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#168A96]" />
              <span>Before / After Comparison</span>
            </div>
            <input
              type="range"
              aria-label="Before and after imagery comparison slider"
              min={0}
              max={100}
              value={compareSlider}
              onChange={(e) => setCompareSlider(Number(e.target.value))}
              className="w-48 accent-[#168A96]"
            />
            <span className="font-mono-tabular text-[11px] font-semibold text-[#168A96]">{compareSlider}%</span>
          </div>
        </InstrumentPanel>

        {/* RIGHT: Metadata, Classification, Progress & History */}
        <div className="flex flex-col gap-4">
          <InstrumentPanel className="p-4 space-y-3 text-[12px]">
            <PanelHeader title="Analysis & Verification" accentColor="#7771B9" className="px-0 pt-0 pb-2" />

            <div
              className={cn(
                'rounded-[8px] border px-3 py-2 font-mono-tabular text-[11px] font-semibold',
                selected.verificationStatus === 'VERIFIED_FIELD_ASSESSMENT'
                  ? 'border-[#BCE2D3] bg-[#E8F4EF] text-[#329779]'
                  : 'border-[#EED6AA] bg-[#FBF3E5] text-[#D69A3B]'
              )}
            >
              {selected.verificationStatus === 'VERIFIED_FIELD_ASSESSMENT'
                ? 'VERIFIED FIELD ASSESSMENT — Ground-confirmed'
                : 'AI-ASSISTED FINDING — Pending ground verification'}
            </div>

            <div className="rounded-[10px] border border-[#D5E0E8] bg-[#F1F5F8] p-3 font-mono-tabular text-[11px] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#8293A3]">Location</span>
                <RegionCodeChip code={selected.regionCode} name={selected.locationName} />
              </div>
              <div className="flex justify-between">
                <span className="text-[#8293A3]">Coordinates</span>
                <span className="font-semibold text-[#3678B8]">{formatCoords(selected.lat, selected.lon)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8293A3]">Acquisition</span>
                <span className="text-[#172B3D]">{formatTimestampCompact(selected.capturedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8293A3]">Status</span>
                <span className="font-semibold text-[#329779]">{selected.aiStatus}</span>
              </div>
              <div className="pt-1 text-[#63778A]">Source: {selected.imageSource}</div>
              <div className="text-[#63778A]">Pipeline: {selected.modelDescriptor}</div>
            </div>

            <div>
              <div className="aegis-label mb-1.5">Detected Damage Regions ({selected.detections.length})</div>
              {selected.detections.length === 0 ? (
                <div className="rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] p-2.5 text-[11px] text-[#63778A]">
                  Raw satellite raster — no automated object detections applied without trained weights.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {selected.detections.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] px-3 py-2 text-[12px]"
                    >
                      <div>
                        <span className="font-mono-tabular font-semibold text-[#7771B9] mr-2">{d.id}</span>
                        <span className="font-semibold text-[#172B3D]">{d.label}</span>
                        <span className="ml-2 font-mono-tabular text-[10px] text-[#63778A]">
                          {d.damageCategory}
                        </span>
                      </div>
                      <span className="font-mono-tabular font-semibold text-[#D69A3B]">
                        {(d.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="text-[12px] text-[#63778A]">{selected.summaryNote}</p>

            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="aegis-btn-secondary flex w-full items-center justify-center gap-1.5 py-2 text-[12px]"
            >
              <FileText className="h-3.5 w-3.5 text-[#7771B9]" />
              <span>Compile Assessment Report</span>
            </button>
          </InstrumentPanel>

          <InstrumentPanel className="p-4">
            <PanelHeader title="Assessment Archive" count={records.length} accentColor="#3678B8" className="px-0 pt-0 pb-2 mb-2" />
            <div className="space-y-1.5">
              {records.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedId(rec.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-[8px] border px-3 py-2 text-left text-[12px] transition-colors',
                    rec.id === selected.id
                      ? 'border-[#168A96] bg-[#E8F3F4]'
                      : 'border-[#D5E0E8] bg-[#F1F5F8] hover:bg-[#EAF0F5]'
                  )}
                >
                  <span className="truncate font-semibold text-[#172B3D]">{rec.title}</span>
                  <span className="ml-2 font-mono-tabular text-[11px] font-semibold text-[#168A96]">{rec.regionCode}</span>
                </button>
              ))}
            </div>
          </InstrumentPanel>
        </div>
      </div>
    </div>
  );
};
