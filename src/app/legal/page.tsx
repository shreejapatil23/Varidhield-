"use client"; // Needs client for event handlers
import React from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { ArrowLeft, Download, FileCheck, Scale, Send, ShieldAlert, Sparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { generateLegalPDF, createLegalPDFDoc } from "@/lib/pdf-generator";
import { userService, ScanRecord } from "@/lib/user-service";
import { useAuth } from "@/context/AuthContext";
import { BackgroundOrbs } from "@/components/ui/background-orbs";

export default function LegalCenter() {
    return (
        <React.Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading...</div>}>
            <LegalCenterContent />
        </React.Suspense>
    );
}

function LegalCenterContent() {
    const [isGoodFaith, setIsGoodFaith] = React.useState(false);
    const [isPerjury, setIsPerjury] = React.useState(false);
    const [attachForensics, setAttachForensics] = React.useState(true); // Default to true if results exist
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
    const [forensicData, setForensicData] = React.useState<ScanRecord | null>(null);

    const { user } = useAuth();
    const searchParams = useSearchParams();
    const scanId = searchParams.get("scanId");

    React.useEffect(() => {
        if (scanId && user?.email) {
            const history = userService.getHistory(user.email);
            const scan = history.find(s => s.id === scanId);
            if (scan) {
                setForensicData(scan);
                setAttachForensics(true);
            }
        }
    }, [scanId, user]);

    const getFormData = (form: HTMLFormElement) => {
        const formData = new FormData(form);
        return {
            url: formData.get("url") as string,
            date: formData.get("date") as string,
            description: formData.get("desc") as string,
            type: formData.get("type") as string,
            attachForensics: attachForensics,
            complainant: {
                name: formData.get("comp_name") as string,
                address: formData.get("comp_addr") as string,
                phone: formData.get("comp_phone") as string,
                signature: formData.get("comp_sig") as string
            },
            forensics: attachForensics ? forensicData?.result : undefined
        };
    };

    const handlePreview = (e: React.FormEvent) => {
        e.preventDefault();
        const form = (e.target as Element).closest('form') as HTMLFormElement;
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        setIsSubmitting(true);
        setTimeout(() => {
            const details = getFormData(form);
            const doc = createLegalPDFDoc(details);
            const blob = doc.output("bloburl");
            setPreviewUrl(blob.toString()); // Explicit string cast for type safety
            setIsSubmitting(false);
        }, 500);
    };

    const handleDownload = (e: React.FormEvent) => {
        e.preventDefault();
        const form = (e.target as Element).closest('form') as HTMLFormElement;
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        setIsSubmitting(true);
        setTimeout(() => {
            const details = getFormData(form);
            generateLegalPDF(details);
            setIsSubmitting(false);
        }, 500);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-primary/30 relative overflow-hidden">
            <BackgroundOrbs />

            <header className="border-b border-slate-800/50 bg-slate-950/70 backdrop-blur-xl sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="text-slate-400 hover:text-white transition-all hover:scale-110">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="font-bold text-lg flex items-center gap-2">
                            <Scale className="w-5 h-5 text-primary" />
                            <span className="bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Legal Remediation Center</span>
                        </h1>
                    </div>
                    {forensicData && (
                        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary animate-pulse uppercase tracking-widest">
                            <Sparkles className="w-3 h-3" /> EVIDENCE_LOADED
                        </div>
                    )}
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
                {/* Form Side */}
                <div className="space-y-6">
                    <GlassCard className="border-slate-800/40 bg-slate-900/40 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">Case Details</h2>
                            {forensicData?.result.technicalDetails.isRejected && (
                                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-yellow-500/20 border border-yellow-500/40 text-[10px] font-bold text-yellow-500 uppercase">
                                    <ShieldAlert className="w-3 h-3" /> Manual Review Overide
                                </span>
                            )}
                        </div>
                        <form className="space-y-4">
                            {/* Standard Fields */}
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase">Legal Action Type</label>
                                <select name="type" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none">
                                    <option>DMCA Takedown Notice (Section 512)</option>
                                    <option>Indian Copyright Act (Section 51)</option>
                                    <option>Cease & Desist Letter</option>
                                    <option>Right to be Forgotten Request (GDPR)</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase">Infringing URL</label>
                                    <input
                                        name="url"
                                        type="text"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                                        placeholder="https://..."
                                        required
                                        defaultValue={forensicData ? "Simulated URL from Analysis" : ""}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-semibold text-slate-400 uppercase">Date Detected</label>
                                    <input name="date" type="date" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" required defaultValue={new Date().toISOString().split('T')[0]} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-400 uppercase">Description & Evidence</label>
                                <textarea
                                    name="desc"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm h-24 focus:ring-2 focus:ring-primary focus:outline-none resize-none"
                                    placeholder="Describe the unauthorized use..."
                                    required
                                    defaultValue={forensicData ? `Evidence analyzed by VeriShield on ${new Date(forensicData.timestamp).toLocaleDateString()}. Verdict: ${forensicData.result.technicalDetails.manipulationReason}` : ""}
                                />
                            </div>

                            {/* Forensic Toggle */}
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-950/20 border border-indigo-500/30">
                                <input
                                    type="checkbox"
                                    id="forensics"
                                    checked={attachForensics}
                                    onChange={(e) => setAttachForensics(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-primary focus:ring-primary"
                                    disabled={!forensicData}
                                />
                                <label htmlFor="forensics" className={`text-sm font-medium cursor-pointer ${forensicData ? 'text-indigo-300' : 'text-slate-500'}`}>
                                    {forensicData
                                        ? `Attach Forensic Findings (SHA-256: ${forensicData.result.technicalDetails.hashValue.substring(0, 8)}...)`
                                        : "No Forensic Data Available (Run analysis first)"}
                                </label>
                            </div>

                            {/* Complainant Details */}
                            <div className="pt-4 border-t border-slate-800">
                                <h3 className="text-sm font-bold mb-3 text-slate-300">Complainant Verification</h3>
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <input name="comp_name" type="text" placeholder="Full Legal Name" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm" required />
                                    <input name="comp_phone" type="text" placeholder="Phone Number" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm" required />
                                </div>
                                <input name="comp_addr" type="text" placeholder="Full Mailing Address" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm mb-4" required />
                                <input name="comp_sig" type="text" placeholder="Type Full Name (Digital Signature)" className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm font-script" required />
                            </div>

                            {/* Affirmations */}
                            <div className="space-y-3 pt-2">
                                <label className="flex items-start gap-2 text-xs text-slate-400 cursor-pointer">
                                    <input type="checkbox" checked={isGoodFaith} onChange={e => setIsGoodFaith(e.target.checked)} className="mt-1" />
                                    <span>I have a good faith belief that the use of the material is not authorized by the copyright owner.</span>
                                </label>
                                <label className="flex items-start gap-2 text-xs text-slate-400 cursor-pointer">
                                    <input type="checkbox" checked={isPerjury} onChange={e => setIsPerjury(e.target.checked)} className="mt-1" />
                                    <span>I declare under penalty of perjury that this information is accurate.</span>
                                </label>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-4 mt-6">
                                <button
                                    onClick={handlePreview}
                                    disabled={!isGoodFaith || !isPerjury || isSubmitting}
                                    className="w-full py-3 rounded-lg bg-slate-800 text-white font-bold hover:bg-slate-700 transition-colors border border-slate-700 disabled:opacity-50 flex items-center justify-center gap-2">
                                    <FileCheck className="w-5 h-5" />
                                    Preview Document
                                </button>
                                <button
                                    onClick={handleDownload}
                                    disabled={!isGoodFaith || !isPerjury || isSubmitting}
                                    className="w-full py-3 rounded-lg bg-primary text-slate-900 font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50">
                                    <Download className="w-5 h-5" />
                                    Download PDF
                                </button>
                            </div>
                        </form>
                    </GlassCard>
                </div>

                {/* Preview Side */}
                <div className="h-[800px] bg-slate-900 rounded-lg shadow-2xl overflow-hidden relative group border border-slate-800">
                    <div className="absolute top-0 w-full bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between z-10">
                        <span className="text-xs font-mono text-slate-400 tracking-wider">
                            {previewUrl ? "DOC PREVIEW ACTIVE" : "WAITING FOR INPUT"}
                        </span>
                        <div className="flex gap-2">
                            <Download className="w-4 h-4 text-slate-500" />
                        </div>
                    </div>

                    {/* Iframe or Placeholder */}
                    <div className="w-full h-full pt-10">
                        {previewUrl ? (
                            <iframe
                                src={previewUrl}
                                className="w-full h-full border-none"
                                title="Legal Notice Preview"
                            />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-10">
                                <FileCheck className="w-16 h-16 mb-6 opacity-20" />
                                <p className="text-sm font-medium">Document Preview Area</p>
                                <p className="text-xs mt-2 opacity-60 max-w-xs">
                                    Fill out the form and click &quot;Preview&quot; to see the court-ready PDF generated in real-time.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
