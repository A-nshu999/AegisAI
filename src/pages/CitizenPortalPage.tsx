import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  MapPin,
  Navigation,
  PhoneCall,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { DISASTER_CATEGORY_LIST, type DisasterCategory, type SeverityLevel } from '@/config/disasterStyles';
import { ALL_INDIA_REGION, INDIAN_REGIONS } from '@/config/regions';
import { useAegis } from '@/context/AegisContext';
import { useAuth } from '@/context/AuthContext';
import { APPROVED_GUIDANCE_KB } from '@/services/ragKnowledgeBase';
import { IndiaDisasterMap } from '@/components/map/IndiaDisasterMap';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { AegisLogo } from '@/components/brand/AegisLogo';
import { DataClassBadge, SeverityTag } from '@/components/ui/InstrumentPrimitives';
import { formatTimestampCompact } from '@/lib/utils';

export const CitizenPortalPage: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const {
    region,
    setRegionId,
    resetToAllIndia,
    alerts,
    facilities,
    sosRequests,
    filteredEvents,
    submitCitizenSos,
  } = useAegis();
  const navigate = useNavigate();

  const [callerLabel, setCallerLabel] = useState('');
  const [category, setCategory] = useState<DisasterCategory>('flood');
  const [severity, setSeverity] = useState<SeverityLevel>('HIGH');
  const [lat, setLat] = useState(region.centroid[0].toFixed(4));
  const [lon, setLon] = useState(region.centroid[1].toFixed(4));
  const [locationName, setLocationName] = useState('');
  const [peopleCount, setPeopleCount] = useState('2');
  const [description, setDescription] = useState('');
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);

  const handleRequestGps = () => {
    if (!navigator.geolocation) {
      setGpsNotice('Location services unavailable in this browser.');
      return;
    }
    setGpsNotice('Requesting permission for your GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLon(pos.coords.longitude.toFixed(5));
        setGpsNotice(`GPS location attached (±${Math.round(pos.coords.accuracy)} m).`);
      },
      (err) => {
        setGpsNotice(`Permission declined or unavailable: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleConfirmSos = () => {
    setConfirmOpen(false);
    const res = submitCitizenSos({
      callerLabel,
      category,
      severity,
      lat: Number(lat),
      lon: Number(lon),
      locationName,
      peopleCount: Number(peopleCount) || undefined,
      description,
    });
    if (res.ok && res.sos) {
      setReceipt(
        `Request ${res.sos.id} recorded in local prototype queue. IMPORTANT: Official 112 dispatch is NOT connected — call 112 for real emergencies.`
      );
      setCallerLabel('');
      setLocationName('');
      setDescription('');
    } else {
      setReceipt(res.error || 'Could not submit SOS request.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FDF4] text-[#1F2937]">
      {/* Top Citizen Glass Header */}
      <header className="sticky top-0 z-[1400] border-b border-[#DCFCE7] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCFCE7] bg-[#F0FDF4] px-2.5 py-1.5 text-[12px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <div className="flex items-center gap-2">
              <AegisLogo size={26} tone="light" className="shrink-0" />
              <span className="font-display text-[17px] font-bold text-[#1F2937]">
                AegisAI Citizen Safety Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select your State or Union Territory"
              value={region.id}
              onChange={(e) => {
                setRegionId(e.target.value);
              }}
              className="h-9 rounded-lg border border-[#BBF7D0] bg-white px-3 text-[12px] font-medium text-[#1F2937]"
            >
              <option value={ALL_INDIA_REGION.id}>All India (IND)</option>
              {INDIAN_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.code})
                </option>
              ))}
            </select>
            <Link
              to="/command"
              className="hidden sm:inline-flex items-center rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#1769AA] hover:border-[#1769AA]"
            >
              Authority Portal
            </Link>
            {isAuthenticated && user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-1.5 text-[12px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                title={`Signed in as ${user.email}`}
              >
                <span className="max-w-[110px] truncate">{user.fullName}</span>
                <span className="text-[10px] text-[#64748B]">· Out</span>
              </button>
            ) : (
              <Link
                to="/auth/citizen/login"
                className="inline-flex items-center rounded-lg bg-[#20343B] px-3 py-1.5 text-[12px] font-semibold text-[#F3F0E8] hover:bg-[#101B24]"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {/* Mandatory Emergency Disclaimer Banner (Section 21) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-[13px] text-[#7F1D1D]">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-[#DC2626] mt-0.5" />
            <div>
              <strong>Prototype Safety Notice:</strong> AegisAI is a decision-support prototype and
              is <strong>not a replacement for official emergency services</strong>. In any real
              emergency in India, immediately call <strong className="underline">112</strong> (ERSS)
              or <strong className="underline">1078</strong> (NDMA).
            </div>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#B91C1C]"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Call 112</span>
          </a>
        </div>

        {/* Welcome & Quick Actions */}
        <section className="rounded-2xl border border-[#DCFCE7] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-[24px] font-bold text-[#1F2937]">
                Public Safety &amp; Assistance — {region.name}
              </h1>
              <p className="mt-1 text-[14px] text-[#64748B]">
                Check regional advisories, locate nearby shelters, plan candidate evacuation routes,
                or submit a prototype SOS request.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/routes?mode=CITIZEN')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Navigation className="h-4 w-4" />
                <span>Find Evacuation Route</span>
              </button>
              <a
                href="#citizen-sos-form"
                className="btn-citizen-primary inline-flex items-center gap-2 px-4 py-2.5 text-[13px]"
              >
                <Radio className="h-4 w-4" />
                <span>Submit SOS Request</span>
              </a>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Submit SOS + Request Tracking */}
          <div className="space-y-6 lg:col-span-6">
            <section
              id="citizen-sos-form"
              className="rounded-2xl border border-[#DCFCE7] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[18px] font-semibold text-[#1F2937]">
                  Submit Citizen SOS (Demo Queue)
                </h2>
                <DataClassBadge dataClass="DEMO" />
              </div>
              <p className="mt-1 text-[12px] text-[#64748B]">
                Location access is requested only when you click below, so responders can see your
                coordinates in the prototype queue.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConfirmOpen(true);
                }}
                className="mt-4 space-y-3 text-[13px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCFCE7] bg-[#F0FDF4] p-2.5">
                  <button
                    type="button"
                    onClick={handleRequestGps}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#15803D] hover:bg-[#DCFCE7]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Attach My GPS Location</span>
                  </button>
                  <span className="text-[11px] text-[#64748B]">
                    {gpsNotice || 'Optional: enter or attach GPS'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[12px] font-medium text-[#1F2937]">Your Name / Group *</label>
                    <input
                      type="text"
                      required
                      value={callerLabel}
                      onChange={(e) => setCallerLabel(e.target.value)}
                      placeholder="e.g., Sharma Family (4 persons)"
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[#1F2937]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#1F2937]">People Affected</label>
                    <input
                      type="number"
                      min={1}
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[#1F2937]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#1F2937]">Emergency Type</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as DisasterCategory)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[#1F2937]"
                    >
                      {DISASTER_CATEGORY_LIST.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#1F2937]">Urgency</label>
                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[#1F2937]"
                    >
                      <option value="CRITICAL">Critical — Immediate danger</option>
                      <option value="HIGH">High — Urgent assistance</option>
                      <option value="MODERATE">Moderate — Needs support</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#1F2937]">Latitude *</label>
                    <input
                      type="text"
                      required
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 font-mono-tabular text-[#1F2937]"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-[#1F2937]">Longitude *</label>
                    <input
                      type="text"
                      required
                      value={lon}
                      onChange={(e) => setLon(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 font-mono-tabular text-[#1F2937]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[12px] font-medium text-[#1F2937]">Location / Landmark *</label>
                    <input
                      type="text"
                      required
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      placeholder="Town, ward, highway milestone"
                      className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[#1F2937]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[12px] font-medium text-[#1F2937]">Situation Details *</label>
                    <textarea
                      rows={3}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe immediate need (medical aid, shelter transport, road blockage)..."
                      className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-[#1F2937]"
                    />
                  </div>
                </div>

                {receipt && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-[12px] text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{receipt}</span>
                  </div>
                )}

                <button type="submit" className="btn-citizen-primary w-full py-2.5 text-[14px]">
                  Review &amp; Submit Prototype SOS
                </button>
              </form>
            </section>

            {/* Request Tracking */}
            <section className="rounded-2xl border border-[#DCFCE7] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[17px] font-semibold text-[#1F2937]">
                  SOS Request Tracking ({sosRequests.length})
                </h2>
                <DataClassBadge dataClass="DEMO" />
              </div>
              <div className="mt-3 space-y-2.5">
                {sosRequests.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[12px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular font-semibold text-[#2563EB]">{s.id}</span>
                      <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[11px] text-[#15803D]">
                        {s.status}
                      </span>
                    </div>
                    <div className="mt-1 font-semibold text-[#1F2937]">{s.locationName}</div>
                    <div className="mt-0.5 text-[#64748B]">{formatTimestampCompact(s.reportedAt)}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Alerts, Shelters, Map & Guidance */}
          <div className="space-y-6 lg:col-span-6">
            <IndiaDisasterMap
              region={region}
              events={filteredEvents}
              facilities={facilities}
              sosRequests={sosRequests}
              onResetRegion={resetToAllIndia}
              heightClass="h-[340px]"
            />

            {/* Regional Alerts */}
            <section className="rounded-2xl border border-[#DCFCE7] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[17px] font-semibold text-[#1F2937]">
                  Current Regional Alerts ({alerts.length})
                </h2>
                <DataClassBadge dataClass="DEMO" />
              </div>
              <div className="mt-3 space-y-2.5">
                {alerts.length === 0 ? (
                  <p className="text-[13px] text-[#64748B]">
                    No active demonstration advisories in {region.name}.
                  </p>
                ) : (
                  alerts.map((a) => (
                    <div key={a.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1F2937] text-[13px]">{a.title}</span>
                        <SeverityTag severity={a.severity} compact />
                      </div>
                      <p className="mt-1 text-[12px] text-[#64748B]">{a.instructions}</p>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Nearby Shelters & Hospitals */}
            <section className="rounded-2xl border border-[#DCFCE7] bg-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4.5 w-4.5 text-[#15803D]" />
                  <h2 className="font-display text-[17px] font-semibold text-[#1F2937]">
                    Nearby Shelters &amp; Hospitals ({facilities.length})
                  </h2>
                </div>
                <DataClassBadge dataClass="DEMO" />
              </div>
              <div className="mt-3 space-y-2">
                {facilities.slice(0, 5).map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[12px]"
                  >
                    <div>
                      <div className="font-semibold text-[#1F2937]">{f.name}</div>
                      <div className="text-[#64748B]">
                        {f.type} · {f.regionCode} · Est. Cap: {f.capacity ?? 'Unavailable'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/routes?mode=CITIZEN')}
                      className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:bg-[#DBEAFE]"
                    >
                      Route
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Verified Helplines & Safety Guidance */}
            <section className="rounded-2xl border border-[#DCFCE7] bg-white p-6">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4.5 w-4.5 text-[#2563EB]" />
                <h2 className="font-display text-[17px] font-semibold text-[#1F2937]">
                  Official Helplines &amp; Safety Guidance
                </h2>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                  <div className="font-mono-tabular font-bold text-[#DC2626]">112</div>
                  <div className="text-[#64748B]">National Emergency (ERSS)</div>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                  <div className="font-mono-tabular font-bold text-[#15803D]">1078 / 1077</div>
                  <div className="text-[#64748B]">NDMA / District EOC</div>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {APPROVED_GUIDANCE_KB.slice(0, 2).map((g) => (
                  <div key={g.id} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[12px]">
                    <div className="font-semibold text-[#1F2937]">{g.title}</div>
                    <p className="mt-1 text-[#64748B]">{g.actions[0]}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Prototype SOS Submission"
        description="This submits your request to the local AegisAI demonstration queue only. It will NOT alert official ERSS 112 dispatch centers. Confirm to log your request."
        confirmLabel="Log Prototype SOS"
        onConfirm={handleConfirmSos}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
