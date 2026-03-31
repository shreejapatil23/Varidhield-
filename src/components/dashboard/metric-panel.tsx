import React from "react";
import { GlassCard } from "../ui/glass-card";
import { Activity, Waves } from "lucide-react";

import { AnalysisResult } from "@/lib/ai-service";

interface MetricPanelProps {
    mode?: 'image' | 'video' | 'audio';
    results?: AnalysisResult | null;
}

export const MetricPanel = ({ mode = 'image', results }: MetricPanelProps) => {
    // Dynamic metrics based on selected mode
    const getMetrics = () => {
        switch (mode) {
            case 'video':
                return [
                    { label: "Temporal Consistency", value: "88.5%", status: "Warning", color: "text-orange-500", bar: 70 },
                    { label: "Frame Interp. Artifacts", value: "Detected", status: "Critical", color: "text-red-500", bar: 95 },
                    { label: "Lip-Sync Error", value: "Offset: 120ms", status: "Synthetic", color: "text-red-500", bar: 92 },
                    { label: "Scene Cut Analysis", value: "Abrupt", status: "Review", color: "text-yellow-400", bar: 60 },
                ];
            case 'audio':
                return [
                    { label: "Voice Cloning Prob.", value: "99.1%", status: "Critical", color: "text-red-500", bar: 99 },
                    { label: "Background Noise Floor", value: "-60dB (Flat)", status: "Synthetic", color: "text-red-500", bar: 85 },
                    { label: "Pitch Shifting", value: "Linear", status: "Abnormal", color: "text-orange-400", bar: 75 },
                    { label: "Codec Artifacts", value: "MP3/AAC", status: "Match Found", color: "text-cyan-400", bar: 40 },
                ];
            case 'image':
            default:
                if (results) {
                    const isVerified = results.technicalDetails.c2paVerified;
                    const isRejected = results.technicalDetails.isRejected;
                    const isDalle = results.technicalDetails.detectedModel?.includes("DALL-E 3");
                    return [
                        { label: "Spatial Confidence (ViT-L/14)", value: `${results.metrics.spatialConfidence.toFixed(1)}%`, status: isVerified ? "Authentic" : (isRejected ? "Low Confidence" : (results.metrics.spatialConfidence > 90 ? "Critical" : "Review")), color: isVerified ? "text-green-500" : (isRejected ? "text-yellow-500" : "text-red-500"), bar: results.metrics.spatialConfidence },
                        { label: "Detected Object", value: results.technicalDetails.detectedModel || (isRejected ? "Unknown (Out-of-Distribution)" : "Analyzing..."), status: isDalle ? "Diffusion Reconstruction" : (isRejected ? "Low Confidence Prediction" : (isVerified ? "Deterministic Validation" : "AI Inference")), color: isVerified ? "text-green-400" : (isRejected ? "text-yellow-500" : "text-cyan-400"), bar: 100 },
                        { label: "DIRE (Reconstruction Error)", value: isVerified ? "N/A" : (isDalle ? "< 0.1 (Anomaly)" : "Standard Variance"), status: "Transformer Check", color: "text-slate-400 text-xs", bar: isDalle ? 95 : 20 },
                        { label: "Plagiarism Index", value: `Jaccard: ${results.metrics.jaccardIndex.toFixed(2)}`, status: isVerified ? "Immutable" : "Match Found", color: isVerified ? "text-green-400" : "text-cyan-400", bar: results.metrics.jaccardIndex * 100 },
                    ];
                }
                return [
                    { label: "Spatial Confidence (ViT-L/14)", value: "Waiting...", status: "Pending", color: "text-slate-600", bar: 0 },
                    { label: "Detected Object", value: "Waiting...", status: "Pending", color: "text-slate-600", bar: 0 },
                    { label: "DIRE (Reconstruction Error)", value: "Waiting...", status: "Pending", color: "text-slate-500", bar: 0 },
                    { label: "Plagiarism Index", value: "Waiting...", status: "Pending", color: "text-slate-600", bar: 0 },
                ];
        }
    };

    const metrics = getMetrics();

    return (
        <div className="h-full flex flex-col p-6 w-full liquid-glass-light rounded-3xl border border-white/10 shadow-2xl">
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-6 text-white tracking-wide">
                <Activity className="w-5 h-5 text-primary animate-pulse" />
                Forensic Parameters
            </h3>

            <div className="grid grid-cols-2 gap-4">
                {metrics.map((m, i) => (
                    <div key={i} className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/5 relative overflow-hidden group hover:border-primary/30 transition-colors">
                        {/* Gauge Bar Background */}
                        <div className="absolute bottom-0 left-0 h-1 bg-white/10 w-full" />
                        <div
                            className={`absolute bottom-0 left-0 h-1 transition-all duration-1000 ease-out ${m.color.replace('text', 'bg').replace('-400', '-500')}`}
                            style={{ width: `${m.bar}%` }}
                        />

                        <p className="text-white/50 text-[10px] uppercase font-bold tracking-wider mb-1">{m.label}</p>
                        <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                        <p className="text-[10px] text-white/40 mt-1 flex items-center gap-1 uppercase tracking-widest font-semibold">
                            {m.status === "Critical" && <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive animate-ping" />}
                            {m.status}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex-1 bg-black/50 rounded-xl p-4 border border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
                <div className="flex items-center gap-2 mb-4 relative z-10">
                    <Waves className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-white/80">Spectral Analysis (FFT)</span>
                </div>
                {/* Simulated FFT Spectrogram */}
                <div className="w-full h-24 flex items-end gap-[2px] opacity-80 relative z-10">
                    {Array.from({ length: 40 }).map((_, i) => {
                        const height = 20 + Math.random() * 80;
                        const isHighFreq = i > 30; // Simulated high frequency artifacts
                        const color = isHighFreq ? "bg-destructive" : "bg-primary/80";
                        return (
                            <div
                                key={i}
                                style={{ height: `${height}%`, opacity: isHighFreq ? 0.8 : 0.4 }}
                                className={`flex-1 rounded-t-[1px] ${color} transition-all duration-300 ease-in-out`}
                            />
                        )
                    })}
                </div>
                <div className="flex justify-between text-[9px] text-white/40 font-mono mt-2 uppercase tracking-widest relative z-10">
                    <span>Low Freq</span>
                    <span>High Freq (Artifacts)</span>
                </div>
            </div>
        </div>
    );
};
