"use client";
import React, { useState, useRef } from "react";
import { GlassCard } from "../ui/glass-card";
import { Eye, UploadCloud } from "lucide-react";
import { EvidenceDB } from "@/lib/db";

import { AnalysisResult } from "@/lib/ai-service";

interface ImageViewerProps {
    imageUrl?: string;
    onAnalyze?: (input: string | File) => void;
    isAnalyzing?: boolean;
    results?: AnalysisResult | null;
}

export const ImageViewer = ({
    imageUrl,
    onAnalyze,
    isAnalyzing = false,
    results
}: ImageViewerProps) => {
    const [currentImage, setCurrentImage] = useState<string | undefined>(undefined);
    const [currentFile, setCurrentFile] = useState<File | null>(null);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [showGrid, setShowGrid] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleScanClick = () => {
        if (onAnalyze) {
            if (currentFile) {
                onAnalyze(currentFile);
            } else if (currentImage) {
                onAnalyze(currentImage);
            }
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setCurrentFile(file);
            const objectUrl = URL.createObjectURL(file);
            setCurrentImage(objectUrl);
            setIsImageLoaded(true);

            // Auto-analyze
            if (onAnalyze) {
                onAnalyze(file);
            }
        }
    };

    // Check for uploaded evidence (Legacy/Demo Mode)
    React.useEffect(() => {
        const loadStoredEvidence = async () => {
            try {
                const storedEvidence = await EvidenceDB.getItem<string>('vs_evidence_data');
                if (storedEvidence && !currentFile) {
                    setCurrentImage(storedEvidence);
                    // Auto-analyze on load if it's a new image
                    if (onAnalyze && !results) {
                        onAnalyze(storedEvidence);
                    }
                    setIsImageLoaded(true);
                } else if (imageUrl && !currentFile) {
                    setCurrentImage(imageUrl);
                    setIsImageLoaded(true);
                } else if (!currentFile && !imageUrl && !storedEvidence) {
                    setIsImageLoaded(true); // Nothing to load
                }
            } catch (err) {
                console.error("Failed to load evidence from DB", err);
                setIsImageLoaded(true);
            }
        };

        loadStoredEvidence();
    }, [imageUrl, currentFile]); // Added currentFile dependency to prevent overwrite

    return (
        <GlassCard className="h-full relative overflow-hidden flex flex-col p-4 w-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Eye className="w-5 h-5 text-primary" />
                    Visual Analysis
                    {results?.technicalDetails?.c2paSignature && results.technicalDetails.c2paSignature !== "INVALID" && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-xs border border-green-500/50 flex items-center gap-1">
                            ✓ Verified Origin
                        </span>
                    )}
                </h3>
                <div className="flex bg-slate-800/80 rounded-lg p-1 gap-1">
                    <button
                        onClick={handleScanClick}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${isAnalyzing ? "bg-primary text-slate-900 animate-pulse" : "text-slate-400 hover:text-white"}`}
                        disabled={isAnalyzing}
                    >
                        {isAnalyzing ? "Scanning..." : "Re-Scan"}
                    </button>
                    <button
                        onClick={() => setShowHeatmap(!showHeatmap)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${showHeatmap ? "bg-red-500 text-white" : "text-slate-400 hover:text-white"}`}
                    >
                        ELA Viewer
                    </button>
                    <button
                        onClick={() => setShowGrid(!showGrid)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${showGrid ? "bg-primary text-slate-900" : "text-slate-400 hover:text-white"}`}
                    >
                        Grid
                    </button>
                </div>
            </div>

            <div className="relative flex-1 w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center group">
                {/* Base Image or Empty State */}
                {isImageLoaded ? (
                    currentImage ? (
                        <img
                            src={currentImage}
                            alt="Analysis Target"
                            className="max-h-full max-w-full object-contain pointer-events-auto"
                        />
                    ) : (
                        <div
                            className="flex flex-col items-center justify-center h-full text-slate-400 p-6 text-center border-2 border-dashed border-slate-700 rounded-lg bg-slate-900/50 hover:bg-slate-900 transition-colors cursor-pointer relative z-10"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileSelect}
                            />
                            <UploadCloud className="w-12 h-12 text-slate-500 mb-4" />
                            <h4 className="text-lg font-medium text-slate-300">Click to Upload Evidence</h4>
                            <p className="text-sm mt-2 max-w-xs text-slate-500">
                                Supports JPG, PNG, WEBP.
                                <br />
                                <span className="text-xs text-primary">Hash & Metadata will be extracted locally.</span>
                            </p>
                        </div>
                    )
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                )}

                {/* Scanning Animation */}
                {isAnalyzing && (
                    <div className="absolute inset-0 animate-scan pointer-events-none" />
                )}

                {/* Heatmap Overlay */}
                {showHeatmap && results?.heatmapData && (
                    <>
                        {/* Real ELA Heatmap (from Analysis) */}
                        {results.technicalDetails.elaImage ? (
                            <img
                                src={results.technicalDetails.elaImage}
                                className="absolute inset-0 w-full h-full object-contain mix-blend-difference opacity-80"
                                alt="ELA Heatmap"
                            />
                        ) : (
                            /* Simulated Heatmap Fallback */
                            <div className="absolute inset-0 opacity-60 mix-blend-color-dodge pointer-events-none"
                                style={{
                                    background: `radial-gradient(circle at ${results?.heatmapData?.points?.[0]?.x || 50}% ${results?.heatmapData?.points?.[0]?.y || 50}%, #F87171 0%, transparent 40%), 
                                                radial-gradient(circle at ${results?.heatmapData?.points?.[1]?.x || 60}% ${results?.heatmapData?.points?.[1]?.y || 60}%, #F87171 0%, transparent 30%)`
                                }}
                            />
                        )}
                    </>
                )}

                {/* Grid Overlay */}
                {showGrid && (
                    <div className="absolute inset-0 z-10 pointer-events-none"
                        style={{
                            backgroundImage: "linear-gradient(rgba(56, 189, 248, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.1) 1px, transparent 1px)",
                            backgroundSize: "40px 40px"
                        }}
                    />
                )}

                {showHeatmap && (
                    <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur px-3 py-2 rounded text-xs text-red-300 font-mono border border-red-500/50 shadow-lg pointer-events-auto">
                        <p className="font-bold text-red-400 mb-1">
                            {results?.technicalDetails.elaImage ? "ERROR LEVEL ANALYSIS (ELA)" : "DETECTION ALERT"}
                        </p>
                        {results?.technicalDetails.elaImage
                            ? "High contrast = Manipulation"
                            : `High Manipulation Probability (${results?.metrics.manipulationProbability.toFixed(1)}%)`}
                    </div>
                )}
            </div>
        </GlassCard>
    );
};
