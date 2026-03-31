"use client";
import React from "react";
import { FileUpload } from "@/components/landing/file-upload";
import { ShieldCheck, Activity, ShieldQuestion, FileSearch } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export default function Home() {
    return (
        <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0a192f] to-slate-950 text-slate-200">
            <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 flex flex-col items-center text-center">
                
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/50 border border-primary/30 mb-8 mx-auto">
                    <span className="text-xs font-semibold tracking-widest text-primary uppercase">Court-Admissible AI Forensics</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6">
                    The Truth is in the Pixels.
                </h1>

                <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-16 leading-relaxed">
                    Professional-grade detection for AI-generated media. Generate forensic reports and legal documentation in seconds.
                </p>

                <div className="w-full max-w-3xl mx-auto">
                    <FileUpload />
                </div>
            </div>

            {/* Features Hex Grid */}
            <div id="features" className="w-full max-w-7xl mx-auto px-6 py-32 relative z-20">
                <div className="mb-16 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 lowercase tracking-tight">Capabilities.</h2>
                    <p className="text-slate-400 max-w-xl mx-auto">Enterprise-grade tools for digital verification and immutable record keeping.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <GlassCard className="p-8 hover:-translate-y-2 transition-transform duration-500 cursor-default group border-white/5 bg-slate-900/50 backdrop-blur-sm">
                        <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Activity className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Deepfake Detection</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">Advanced spectral analysis and Grad-CAM heatmaps to identify manipulated regions in photos and videos.</p>
                    </GlassCard>

                    <GlassCard className="p-8 hover:-translate-y-2 transition-transform duration-500 cursor-default group border-white/5 bg-slate-900/50 backdrop-blur-sm">
                        <div className="w-12 h-12 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(248,113,113,0.1)] group-hover:scale-110 transition-transform">
                            <ShieldQuestion className="w-6 h-6 text-destructive" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Forensic Integrity</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">SHA256 hashing and immutable audit trails ensure your evidence stands up in court proceedings.</p>
                    </GlassCard>

                    <GlassCard className="p-8 hover:-translate-y-2 transition-transform duration-500 cursor-default group border-white/5 bg-slate-900/50 backdrop-blur-sm">
                        <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(56,189,248,0.1)] group-hover:scale-110 transition-transform">
                            <FileSearch className="w-6 h-6 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Legal Remediation</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">Auto-draft DMCA notices and Cease & Desist letters compliant with international copyright laws.</p>
                    </GlassCard>
                </div>
            </div>

            <div className="w-full text-center py-20 text-white/30 text-xs font-mono tracking-widest uppercase">
                Veridex Sentinel \ AFU-01 ONLINE
            </div>
        </main>
    );
}
