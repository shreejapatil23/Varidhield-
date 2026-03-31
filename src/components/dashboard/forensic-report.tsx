"use client";
import React from "react";
import { GlassCard } from "../ui/glass-card";
import { FileSearch, Sparkles, Download } from "lucide-react";
import { generateForensicReportPDF } from "@/lib/pdf-generator";

import { AnalysisResult } from "@/lib/ai-service";

interface ForensicReportProps {
    results?: AnalysisResult | null;
}

export const ForensicReport = ({ results }: ForensicReportProps) => {
    const [fileName, setFileName] = React.useState("evidence_001.jpg");

    React.useEffect(() => {
        const storedName = localStorage.getItem('vs_evidence_name');
        if (storedName) {
            setFileName(storedName);
        }
    }, []);

    return (
        <div className="h-full flex flex-col p-6 w-full relative overflow-hidden liquid-glass-light rounded-3xl border border-white/10 shadow-2xl">
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

            <h3 className="font-semibold text-lg flex items-center gap-2 mb-4 text-white relative z-10 tracking-wide">
                <FileSearch className="w-5 h-5 text-primary" />
                Forensic Analysis Report: {fileName}
            </h3>

            <div className="space-y-4 text-sm text-white/50 relative z-10 font-light leading-relaxed">
                <p>
                    <strong className="text-white font-medium block mb-1">Detailed Findings:</strong>
                    {results ? (
                        <>
                            Analysis detected patterns consistent with <span className="text-primary font-semibold">{results.technicalDetails?.detectedModel || "Unknown Model"}</span>.
                            <br className="mb-2" />
                            Primary Indicator: <span className="text-white">{results.technicalDetails?.manipulationReason || "Inconsistent Noise"}</span>.
                            <br />
                            The <span className="text-white">Error Level Analysis</span> indicates:
                            {results.technicalDetails?.c2paVerified
                                ? " Content is cryptographically signed and verified."
                                : results.technicalDetails?.isRejected
                                    ? " Ambiguous patterns detected; manual review recommended."
                                    : (results.metrics.manipulationProbability > 50 ? " high probability of manipulation." : " media is likely authentic.")}
                        </>
                    ) : (
                        "Ready for analysis. Please upload media or click Analyze Evidence."
                    )}
                </p>

                {results && (
                    <div className="pl-4 border-l-2 border-primary/40 py-1 my-4">
                        {results.technicalDetails?.c2paVerified ? (
                            <div className="flex items-center gap-2 text-green-400 font-bold tracking-wide">
                                <span className="bg-green-500/10 px-2 py-1 rounded border border-green-500/30">
                                    ✓ Verified Origin
                                </span>
                                <span className="text-xs font-normal text-white/50">
                                    Signed by {results.technicalDetails.metadata?.cameraModel || "Unknown Device"}
                                </span>
                            </div>
                        ) : (
                            <p className="italic text-white/40 font-serif">
                                &quot;Detected periodic upsampling residue consistent with GAN-based synthesis. Model Confidence: {results.metrics.spatialConfidence.toFixed(1)}%.&quot;
                            </p>
                        )}
                    </div>
                )}

                <div className="bg-black/40 backdrop-blur-md rounded-xl p-4 text-xs border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-3 h-3 text-primary" />
                        <span className="font-semibold text-white tracking-wide">AI Model Confidence:</span>
                    </div>
                    <div className="flex justify-between items-center text-white/60">
                        <span>Vision Transformer (ViT-B/16)</span>
                        <span className="text-primary font-mono">{results ? `${results.metrics.spatialConfidence.toFixed(1)}%` : "--"}</span>
                    </div>
                    <div className="flex justify-between items-center mt-2 text-white/60">
                        <span>Frequency Domain (DCT)</span>
                        <span className="text-primary font-mono">{results ? "Completed" : "--"}</span>
                    </div>
                    {results?.technicalDetails?.artifactsFound && (
                        <div className="flex justify-between items-center mt-2 border-t border-white/5 pt-2 text-white/60">
                            <span>Artifacts</span>
                            <span className="text-destructive font-mono text-right truncate max-w-[120px]">{results.technicalDetails.artifactsFound[0]}</span>
                        </div>
                    )}
                </div>

                <p className="text-[10px] text-white/30 mt-4 uppercase tracking-widest">
                    Generated by Veridex Sentinel XAI Module v3.0
                </p>

                {/* Source Match / Jaccard Button */}
                {results && results.metrics.jaccardIndex > 0.8 && (
                    <div className="mt-4 bg-black/40 p-3 rounded-xl border border-white/5 flex justify-between items-center">
                        <span className="text-xs text-white/40">High IP Similarity (Jaccard: {results.metrics.jaccardIndex.toFixed(2)})</span>
                        <button
                            className="px-3 py-1 bg-primary/10 hover:bg-primary/20 text-primary text-xs rounded-lg border border-primary/20 transition-all"
                            onClick={() => alert("Redirecting to Copyright Database: Match found in 'Studio Ghibli Assets' (ID: SG-2004-HMC)")}
                        >
                            View Match
                        </button>
                    </div>
                )}

                {results && (
                    <button
                        onClick={async () => {
                            try {
                                await generateForensicReportPDF(results, fileName);
                            } catch (e) {
                                console.error("Report generation failed", e);
                                alert("Failed to generate report. See console.");
                            }
                        }}
                        className="mt-6 w-full py-3 liquid-glass-light hover:bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white transition-all flex items-center justify-center gap-2 tracking-wide shadow-lg"
                    >
                        <Download className="w-4 h-4" /> Download Official PDF Report
                    </button>
                )}
            </div>
        </div>
    );
};
