"use client";
import React, { useState, useEffect } from "react";
import { ImageViewer } from "@/components/dashboard/image-viewer";
import { MetricPanel } from "@/components/dashboard/metric-panel";
import { ForensicReport } from "@/components/dashboard/forensic-report";
import { RemediationWidget } from "@/components/dashboard/remediation-widget";
import { Share2, ShieldAlert, Image as ImageIcon, Video, Mic, Loader2, FileCheck } from "lucide-react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/glass-card";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

import { analyzeMedia, AnalysisResult } from "@/lib/ai-service";
import { userService } from "@/lib/user-service";
import { dataURLtoFile } from "@/lib/utils";

export default function Dashboard() {
    const [analysisMode, setAnalysisMode] = useState<'image' | 'video' | 'audio'>('image');
    const [aiResults, setAiResults] = useState<AnalysisResult | null>(null);
    const [currentScanId, setCurrentScanId] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login"); // Fixed: Was causing loop if loading state wasn't handled
        }
    }, [user, loading, router]);

    const handleRunAnalysis = async (input: string | File) => {
        setIsAnalyzing(true);
        try {
            let fileToAnalyze: File;

            if (typeof input === 'string') {
                // Convert Data URL to File
                fileToAnalyze = dataURLtoFile(input, "evidence_scan.png");
            } else {
                fileToAnalyze = input;
            }

            const results = await analyzeMedia(fileToAnalyze);
            setAiResults(results);

            if (user?.email) {
                const savedScan = userService.saveScan(user.email, {
                    type: analysisMode,
                    result: results,
                    status: 'completed'
                });
                if (savedScan) {
                    setCurrentScanId(savedScan.id);
                }
            }
        } catch (error) {
            console.error("Analysis failed:", error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            </div>
        );
    }

    if (!user) {
        return null; // Will redirect via useEffect
    }

    return (
        <div className="min-h-screen bg-black text-slate-200 pb-20">
            {/* Top Bar */}
            <header className="border-b border-white/10 liquid-glass-strong sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {aiResults?.technicalDetails?.isRejected ? (
                            <ShieldAlert className="w-6 h-6 text-yellow-500 animate-pulse" />
                        ) : aiResults?.technicalDetails?.c2paVerified ? (
                            <FileCheck className="w-6 h-6 text-primary drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                        ) : aiResults?.metrics.manipulationProbability && aiResults.metrics.manipulationProbability > 50 ? (
                            <ShieldAlert className="w-6 h-6 text-destructive animate-pulse" />
                        ) : aiResults ? (
                            <FileCheck className="w-6 h-6 text-green-500" />
                        ) : (
                            <ImageIcon className="w-6 h-6 text-white/40" />
                        )}
                        <h1 className="font-serif italic font-medium text-xl text-white tracking-wide">
                            {aiResults?.technicalDetails?.isRejected
                                ? "Analysis Inconclusive: High Uncertainty"
                                : aiResults?.technicalDetails?.c2paVerified
                                    ? "Authentic (Verified Origin)"
                                    : aiResults?.metrics.manipulationProbability && aiResults.metrics.manipulationProbability > 50
                                        ? "Case #8821-X: Visual Anomaly Detected"
                                        : aiResults
                                            ? "Asset Integrity Verified"
                                            : "Forensic Analysis Terminal"}
                        </h1>
                    </div>

                    {/* Mode Switcher */}
                    <div className="hidden md:flex liquid-glass-light p-1 rounded-xl">
                        <button
                            onClick={() => setAnalysisMode('image')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${analysisMode === 'image' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-white/60 hover:text-white'}`}
                        >
                            <ImageIcon className="w-4 h-4" /> Image
                        </button>
                        <button
                            onClick={() => setAnalysisMode('video')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${analysisMode === 'video' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-white/60 hover:text-white'}`}
                        >
                            <Video className="w-4 h-4" /> Video
                        </button>
                        <button
                            onClick={() => setAnalysisMode('audio')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${analysisMode === 'audio' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-white/60 hover:text-white'}`}
                        >
                            <Mic className="w-4 h-4" /> Audio
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
                            <Share2 className="w-4 h-4" /> Share
                        </button>
                        <Link
                            href={currentScanId ? `/legal?scanId=${currentScanId}` : "/legal"}
                            className="liquid-glass-light hover:bg-white/10 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all border border-white/20 hover:shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)]"
                        >
                            Draft Legal Action
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {aiResults?.technicalDetails?.isRejected && (
                    <div className="mb-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-between shadow-[0_0_20px_rgba(234,179,8,0.05)]">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                                <ShieldAlert className="w-6 h-6 text-yellow-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-yellow-500">Uncertainty Rejection Triggered</h3>
                                <p className="text-sm text-yellow-500/70">The neural ensembled model detected out-of-distribution noise. Manual forensic verification is required for legal admissibility.</p>
                            </div>
                        </div>
                        <Link href="/legal" className="px-4 py-2 bg-yellow-500 text-slate-900 rounded-lg text-sm font-bold hover:bg-yellow-400 transition-colors">
                            Request Manual Review
                        </Link>
                    </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[850px] h-auto">
                    {/* Left Col: Visual Analysis & XAI Report (Takes up 2/3) */}
                    <div className="lg:col-span-2 h-full flex flex-col gap-6">
                        <div className="flex-[3]">
                            {analysisMode === 'audio' ? (
                                <GlassCard className="h-full flex items-center justify-center p-8">
                                    <div className="text-center">
                                        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                                            <Mic className="w-10 h-10 text-primary" />
                                        </div>
                                        <h3 className="text-xl font-bold text-white">Audio Spectrum Analysis</h3>
                                        <p className="text-slate-400 mt-2">Processing waveform for synthetic voice patterns...</p>
                                        <div className="mt-8 flex items-end gap-1 h-16 justify-center">
                                            {Array.from({ length: 20 }).map((_, i) => (
                                                <div key={i} className="w-2 bg-primary/50 rounded-t" style={{ height: `${Math.random() * 100}%` }} />
                                            ))}
                                        </div>
                                    </div>
                                </GlassCard>
                            ) : (
                                <ImageViewer
                                    onAnalyze={handleRunAnalysis}
                                    isAnalyzing={isAnalyzing}
                                    results={aiResults}
                                />
                            )}
                        </div>
                        <div className="flex-[2]">
                            <ForensicReport results={aiResults} />
                        </div>
                    </div>

                    {/* Right Col: Scientific Metrics & Remediation */}
                    <div className="h-full flex flex-col gap-6">
                        <div className="flex-[3]">
                            <MetricPanel mode={analysisMode} results={aiResults} />
                        </div>
                        <div className="flex-[2]">
                            <RemediationWidget scanId={currentScanId} />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
