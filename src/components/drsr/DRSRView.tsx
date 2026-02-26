'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, Loader2, Eye, X, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import Loader from '../ui/Loader';
import toast from 'react-hot-toast';
import { Input } from '../ui/input';

interface DRSRViewProps { drsrId?: string; }

const STATUS_COLORS: Record<string, string> = {
  ESCALATED: 'bg-red-100 text-red-800 border-red-200',
  MONITORED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  OBSERVED: 'bg-green-100 text-green-800 border-green-200',
  DEFERRED: 'bg-gray-100 text-gray-700 border-gray-200',
};

function StatusBadge({ status }: { status: string }) {
  return <span className={`px-2 py-0.5 rounded text-xs font-bold border ${STATUS_COLORS[status] || 'bg-gray-100'}`}>{status}</span>;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function DRSRView({ drsrId: propId }: DRSRViewProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [drsr, setDrsr] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'section1' | 'section2' | 'section3'>('section1');
  const [expandedDomains, setExpandedDomains] = useState<Set<number>>(new Set([0]));

  // Section 3 append state
  const [showAddAction, setShowAddAction] = useState<number | null>(null);
  const [newAction, setNewAction] = useState({ date: '', actionType: 'Review', description: '', evidenceRef: '' });
  const [editingReasonableness, setEditingReasonableness] = useState<number | null>(null);
  const [reasonablenessText, setReasonablenessText] = useState('');
  const [savingReasonableness, setSavingReasonableness] = useState(false);
  const [showAddEvidence, setShowAddEvidence] = useState(false);
  const [newEvidence, setNewEvidence] = useState({ ref: '', description: '', date: '', locationCustodian: '' });

  const drsrId = propId;

  useEffect(() => {
    if (!drsrId) { router.push('/drsr'); return; }
    fetchDRSR();
  }, [drsrId]);

  const fetchDRSR = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`/api/drsr/${drsrId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const r = await res.json(); setDrsr(r.data); }
      else { toast.error('Failed to load DRSR'); router.push('/drsr'); }
    } catch { toast.error('Error loading DRSR'); router.push('/drsr'); }
    finally { setLoading(false); }
  };

  const recordId = drsr?.record_id || (() => {
    if (!drsr) return '';
    const y = new Date(drsr.created_at).getFullYear();
    return `DRSR-${y}-${drsr._id?.slice(-5).toUpperCase()}`;
  })();

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch(`/api/drsr/${drsrId}/download-pdf`);
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `${recordId}.pdf`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch (e: any) { toast.error(e.message); }
    finally { setDownloading(false); }
  };

  const handlePreview = async () => {
    setPreviewing(true);
    try {
      const res = await fetch(`/api/drsr/${drsrId}/download-pdf`);
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      setPreviewUrl(URL.createObjectURL(blob));
      setShowPreview(true);
    } catch (e: any) { toast.error(e.message); }
    finally { setPreviewing(false); }
  };

  const handleAddAction = async (domainIdx: number) => {
    if (!newAction.date || !newAction.description) { toast.error('Date and description are required'); return; }
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`/api/drsr/${drsrId}/section3`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'add_action', domainIndex: domainIdx, entry: newAction }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      toast.success('Action entry added');
      setNewAction({ date: '', actionType: 'Review', description: '', evidenceRef: '' });
      setShowAddAction(null);
      fetchDRSR();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleSaveReasonableness = async (domainIdx: number) => {
    if (!reasonablenessText.trim()) { toast.error('Statement text is required'); return; }
    setSavingReasonableness(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`/api/drsr/${drsrId}/section3`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'update_reasonableness', domainIndex: domainIdx, entry: { text: reasonablenessText } }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      toast.success('Reasonableness statement saved');
      setEditingReasonableness(null);
      setReasonablenessText('');
      fetchDRSR();
    } catch (e: any) { toast.error(e.message); }
    finally { setSavingReasonableness(false); }
  };

  const handleAddEvidence = async () => {
    if (!newEvidence.ref || !newEvidence.description) { toast.error('Ref and description are required'); return; }
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`/api/drsr/${drsrId}/section3`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: 'add_evidence', entry: newEvidence }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      toast.success('Evidence entry added');
      setNewEvidence({ ref: '', description: '', date: '', locationCustodian: '' });
      setShowAddEvidence(false);
      fetchDRSR();
    } catch (e: any) { toast.error(e.message); }
  };

  const toggleDomain = (idx: number) => {
    setExpandedDomains(prev => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader /></div>;
  if (!drsr) return null;

  const s1 = drsr.section1_content;
  const s2 = drsr.section2_content;
  const s3 = drsr.section3_content;
  const hasV2 = s1 && s2 && s3;

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-8 lg:px-4 py-[70px] lg:py-[3%]">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-900"><ArrowLeft className="w-5 h-5 mr-2" /> Back</button>
          <div className="flex items-center gap-3">
            <button onClick={handlePreview} disabled={previewing} className="flex items-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg text-sm font-medium">
              {previewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />} Preview PDF
            </button>
            <button onClick={handleDownload} disabled={downloading} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] px-4 py-2 rounded-lg text-sm font-medium">
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download PDF
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold text-gray-900">Digital Regulatory Supervision Record</h1>
          <span className="bg-gray-100 text-gray-700 text-sm font-mono px-3 py-1 rounded">{recordId}</span>
        </div>
        <p className="text-sm text-gray-500">{drsr.company_name} &middot; {fmtDate(drsr.record_date)} &middot; {drsr.sector_variant || 'multi'}</p>
      </div>

      {!hasV2 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">This is a legacy v1 record. Download the PDF for the full document.</p>
        </div>
      ) : (
        <>
          {/* Tab navigation */}
          <div className="flex border-b border-gray-200 mb-6">
            {([
              ['section1', 'Section 1: RAR', 'Regulatory Awareness Record'],
              ['section2', 'Section 2: SAA', 'Supervisory Applicability & Attestation'],
              ['section3', 'Section 3: SAR', 'Supervisory Action Register'],
            ] as const).map(([key, label]) => (
              <button key={key} onClick={() => setActiveTab(key)} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Section 1: RAR */}
          {activeTab === 'section1' && (
            <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Section 1: Regulatory Awareness Record (RAR)</h2>
                <p className="text-sm text-gray-500 italic">Immutable &middot; Point-in-time &middot; What was known</p>
              </div>

              {/* Posture at a Glance */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Supervisory Posture at a Glance</h3>
                <div className="space-y-2">
                  {s1.postureAtAGlance?.map((p: any, i: number) => (
                    <div key={i} className="flex items-start gap-3">
                      <StatusBadge status={p.status} />
                      <span className="text-sm text-gray-700">{p.summary}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Posture Matrix */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Supervisory Posture Matrix</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Domain</th><th className="text-left p-2 border">Status</th><th className="text-left p-2 border">Rationale</th></tr></thead>
                    <tbody>
                      {s1.postureMatrix?.map((row: any, i: number) => (
                        <tr key={i} className="border-b">
                          <td className="p-2 border font-medium">{row.displayLabel}</td>
                          <td className="p-2 border"><StatusBadge status={row.status} /></td>
                          <td className="p-2 border text-gray-600"><ul className="list-disc pl-4">{row.rationale?.map((r: string, j: number) => <li key={j}>{r}</li>)}</ul></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Enforcement Developments */}
              {s1.enforcementDevelopments?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Key Enforcement & Regulatory Developments</h3>
                  <div className="space-y-3">
                    {s1.enforcementDevelopments.map((e: any, i: number) => (
                      <div key={i} className="border-l-4 border-gray-300 pl-4">
                        <div className="flex items-center gap-2"><span className="font-medium">{e.title}</span><span className="text-gray-500 text-sm">({e.dateDisplay})</span><StatusBadge status={e.status} /></div>
                        <p className="text-sm text-gray-600 mt-1">{e.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              {s1.timeline?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Supervisory Awareness Timeline</h3>
                  <table className="w-full text-sm border-collapse">
                    <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Date</th><th className="text-left p-2 border">Event</th><th className="text-left p-2 border">Jurisdiction</th><th className="text-left p-2 border">Status</th></tr></thead>
                    <tbody>
                      {s1.timeline.map((t: any, i: number) => (
                        <tr key={i} className="border-b"><td className="p-2 border">{t.dateDisplay}</td><td className="p-2 border">{t.event}</td><td className="p-2 border">{t.jurisdiction}</td><td className="p-2 border"><StatusBadge status={t.status} /></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Section 2: SAA */}
          {activeTab === 'section2' && (
            <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Section 2: Supervisory Applicability & Attestation (SAA)</h2>
                <p className="text-sm text-gray-500 italic">Attested by supervisory owner &middot; How it applies</p>
              </div>

              {/* Services Matrix */}
              {[
                { title: 'Declared Services Matrix', data: s2.declaredServicesMatrix },
                { title: 'Declared AI Capabilities Matrix', data: s2.declaredAICapabilitiesMatrix },
                { title: 'Declared Digital Asset Activities Matrix', data: s2.declaredDigitalAssetActivitiesMatrix },
              ].map(({ title, data }) => data && (
                <div key={title}>
                  <h3 className="font-semibold text-gray-900 mb-3">{title}</h3>
                  <table className="w-full text-sm border-collapse">
                    <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Service</th><th className="text-center p-2 border w-20">Status</th><th className="text-left p-2 border">Regulatory Nexus</th></tr></thead>
                    <tbody>
                      {data.map((row: any, i: number) => (
                        <tr key={i} className="border-b"><td className="p-2 border">{row.service}</td><td className="p-2 border text-center">{row.performed ? '\u2611' : '\u2610'}</td><td className="p-2 border text-gray-600">{row.regulatoryNexus}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}

              {/* Partner Bank Linkage */}
              {s2.partnerBankLinkage?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Declared Partner Bank Linkage</h3>
                  <table className="w-full text-sm border-collapse">
                    <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Bank</th><th className="text-left p-2 border">Type</th><th className="text-left p-2 border">Services</th><th className="text-left p-2 border">Date</th></tr></thead>
                    <tbody>
                      {s2.partnerBankLinkage.map((b: any, i: number) => (
                        <tr key={i} className="border-b"><td className="p-2 border font-medium">{b.bankName}</td><td className="p-2 border">{b.relationshipType}</td><td className="p-2 border">{b.servicesEnabled}</td><td className="p-2 border">{b.effectiveDate}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  {s2.enforcementFlags?.length > 0 && (
                    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="font-bold text-red-800 text-sm mb-1">ENFORCEMENT FLAG</p>
                      {s2.enforcementFlags.map((f: string, i: number) => <p key={i} className="text-sm text-red-700">\u2611 {f}</p>)}
                    </div>
                  )}
                </div>
              )}

              {/* Attestation */}
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">Attestation & Certification</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                  <div><span className="font-medium">Signature:</span> /s/ {s2.attestation?.supervisoryOwnerName}</div>
                  <div><span className="font-medium">Title:</span> {s2.attestation?.supervisoryOwnerRole}</div>
                  <div><span className="font-medium">Date:</span> {s2.attestation?.attestationDate && fmtDate(s2.attestation.attestationDate)}</div>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: SAR */}
          {activeTab === 'section3' && (
            <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">Section 3: Supervisory Action Register (SAR)</h2>
                <p className="text-sm text-gray-500 italic">Append-only &middot; What was done</p>
              </div>

              {/* Per-domain sections */}
              {s3.domainSections?.map((ds: any, idx: number) => (
                <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => toggleDomain(idx)} className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <StatusBadge status={ds.status} />
                      <span className="font-semibold text-gray-900">{ds.displayLabel}</span>
                      <span className="text-sm text-gray-500">({ds.actions?.length || 0} actions)</span>
                    </div>
                    {expandedDomains.has(idx) ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>

                  {expandedDomains.has(idx) && (
                    <div className="p-4 space-y-4">
                      {/* Rationale */}
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Supervisory Rationale:</p>
                        <ul className="list-disc pl-5 text-sm text-gray-600">{ds.rationale?.map((r: string, i: number) => <li key={i}>{r}</li>)}</ul>
                      </div>

                      {/* Impacted Services */}
                      {ds.impactedServices?.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Impacted Services:</p>
                          <table className="w-full text-sm border-collapse">
                            <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Service</th><th className="text-left p-2 border">Scale</th><th className="text-left p-2 border">Applicability</th></tr></thead>
                            <tbody>
                              {ds.impactedServices.map((svc: any, i: number) => (
                                <tr key={i} className="border-b"><td className="p-2 border">{svc.service}</td><td className="p-2 border">{svc.operationalScale}</td><td className="p-2 border">{svc.applicability}</td></tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Actions Taken */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium text-gray-700">Actions Taken:</p>
                          <button onClick={() => setShowAddAction(showAddAction === idx ? null : idx)} className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
                            <Plus className="w-4 h-4" /> Add Action
                          </button>
                        </div>

                        {ds.actions?.length > 0 ? (
                          <table className="w-full text-sm border-collapse">
                            <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Date</th><th className="text-left p-2 border">Type</th><th className="text-left p-2 border">Description</th><th className="text-left p-2 border">Ref</th></tr></thead>
                            <tbody>
                              {ds.actions.map((a: any, i: number) => (
                                <tr key={i} className="border-b"><td className="p-2 border whitespace-nowrap">{a.date}</td><td className="p-2 border">{a.actionType}</td><td className="p-2 border">{a.description}</td><td className="p-2 border">{a.evidenceRef}</td></tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p className="text-sm text-gray-400 italic">No actions recorded yet</p>
                        )}

                        {/* Add action form */}
                        {showAddAction === idx && (
                          <div className="mt-3 border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
                            <p className="text-sm font-medium text-blue-900">New Action Entry</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div><label className="text-xs text-gray-600">Date</label><Input type="date" value={newAction.date} onChange={e => setNewAction(p => ({ ...p, date: e.target.value }))} className="w-full" /></div>
                              <div>
                                <label className="text-xs text-gray-600">Action Type</label>
                                <select value={newAction.actionType} onChange={e => setNewAction(p => ({ ...p, actionType: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                                  {['Escalation', 'Review', 'Update', 'No Action - Reviewed', 'Deferral', 'Training'].map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                              </div>
                            </div>
                            <div><label className="text-xs text-gray-600">Description</label><textarea value={newAction.description} onChange={e => setNewAction(p => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" rows={2} /></div>
                            <div><label className="text-xs text-gray-600">Evidence Ref</label><Input value={newAction.evidenceRef} onChange={e => setNewAction(p => ({ ...p, evidenceRef: e.target.value }))} placeholder="EV-XXX" className="w-full" /></div>
                            <div className="flex gap-2">
                              <button onClick={() => handleAddAction(idx)} className="px-4 py-1.5 bg-blue-600 text-[#FFFFFF] rounded text-sm hover:bg-blue-700">Add Entry</button>
                              <button onClick={() => setShowAddAction(null)} className="px-4 py-1.5 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300">Cancel</button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Reasonableness Statement */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium text-gray-700">Reasonableness Statement:</p>
                          {editingReasonableness !== idx && (
                            <button onClick={() => { setEditingReasonableness(idx); setReasonablenessText(ds.reasonablenessStatement || ''); }} className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                              {ds.reasonablenessStatement && !ds.reasonablenessStatement.includes('[To be completed') ? 'Edit' : 'Write Statement'}
                            </button>
                          )}
                        </div>
                        {editingReasonableness === idx ? (
                          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
                            <textarea value={reasonablenessText} onChange={e => setReasonablenessText(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm min-h-[120px]" placeholder="Document the supervisory judgment and rationale for actions taken (or not taken) in this domain. 200-500 words recommended." maxLength={3000} />
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">{reasonablenessText.length} / 3000 characters</span>
                              <div className="flex gap-2">
                                <button onClick={() => handleSaveReasonableness(idx)} disabled={savingReasonableness} className="px-4 py-1.5 bg-blue-600 text-[#FFFFFF] rounded text-sm hover:bg-blue-700 disabled:opacity-50">
                                  {savingReasonableness ? 'Saving...' : 'Save'}
                                </button>
                                <button onClick={() => { setEditingReasonableness(null); setReasonablenessText(''); }} className="px-4 py-1.5 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300">Cancel</button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className={`text-sm ${ds.reasonablenessStatement?.includes('[To be completed') ? 'text-gray-400 italic' : 'text-gray-700'}`}>
                            {ds.reasonablenessStatement || '[To be completed by Supervisory Owner]'}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Evidence Index */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">Evidence Index</h3>
                  <button onClick={() => setShowAddEvidence(!showAddEvidence)} className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium">
                    <Plus className="w-4 h-4" /> Add Evidence
                  </button>
                </div>
                {s3.evidenceIndex?.filter((ev: any) => ev.description).length > 0 ? (
                  <table className="w-full text-sm border-collapse">
                    <thead><tr className="bg-gray-50"><th className="text-left p-2 border">Ref</th><th className="text-left p-2 border">Description</th><th className="text-left p-2 border">Date</th><th className="text-left p-2 border">Custodian</th></tr></thead>
                    <tbody>
                      {s3.evidenceIndex.filter((ev: any) => ev.description).map((ev: any, i: number) => (
                        <tr key={i} className="border-b"><td className="p-2 border font-mono text-xs">{ev.ref}</td><td className="p-2 border">{ev.description}</td><td className="p-2 border">{ev.date}</td><td className="p-2 border">{ev.locationCustodian}</td></tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-gray-400 italic">No evidence entries recorded yet</p>
                )}
                {showAddEvidence && (
                  <div className="mt-3 border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
                    <p className="text-sm font-medium text-blue-900">New Evidence Entry</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="text-xs text-gray-600">Reference ID</label><Input value={newEvidence.ref} onChange={e => setNewEvidence(p => ({ ...p, ref: e.target.value }))} placeholder="EV-001" className="w-full" /></div>
                      <div><label className="text-xs text-gray-600">Date</label><Input type="date" value={newEvidence.date} onChange={e => setNewEvidence(p => ({ ...p, date: e.target.value }))} className="w-full" /></div>
                    </div>
                    <div><label className="text-xs text-gray-600">Document Description</label><Input value={newEvidence.description} onChange={e => setNewEvidence(p => ({ ...p, description: e.target.value }))} placeholder="e.g., Board Risk Committee Minutes" className="w-full" /></div>
                    <div><label className="text-xs text-gray-600">Location / Custodian</label><Input value={newEvidence.locationCustodian} onChange={e => setNewEvidence(p => ({ ...p, locationCustodian: e.target.value }))} placeholder="e.g., Board portal / Corporate Secretary" className="w-full" /></div>
                    <div className="flex gap-2">
                      <button onClick={handleAddEvidence} className="px-4 py-1.5 bg-blue-600 text-[#FFFFFF] rounded text-sm hover:bg-blue-700">Add Entry</button>
                      <button onClick={() => setShowAddEvidence(false)} className="px-4 py-1.5 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300">Cancel</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Register Integrity */}
              <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
                <p><span className="font-medium">Register Created:</span> {s3.registerIntegrity?.registerCreated && fmtDate(s3.registerIntegrity.registerCreated)}</p>
                <p><span className="font-medium">Last Entry Added:</span> {s3.registerIntegrity?.lastEntryAdded && fmtDate(s3.registerIntegrity.lastEntryAdded)}</p>
                <p><span className="font-medium">Register Owner:</span> {s3.registerIntegrity?.registerOwner}</p>
                <p className="text-gray-500 italic mt-2">This section is append-only. Existing entries cannot be modified or deleted.</p>
              </div>
            </div>
          )}
        </>
      )}

      {/* PDF Preview Modal */}
      {showPreview && previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative w-full h-full max-w-6xl max-h-[95vh] m-4 bg-white rounded-lg shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-lg font-semibold">{recordId} &mdash; PDF Preview</h3>
              <button onClick={() => { setShowPreview(false); if (previewUrl) URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-6 h-6" /></button>
            </div>
            <div className="flex-1 p-4 overflow-hidden">
              <iframe src={previewUrl} className="w-full h-full rounded border" title="PDF Preview" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
