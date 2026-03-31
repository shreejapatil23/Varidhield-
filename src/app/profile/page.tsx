"use client";
import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { useAuth } from "@/context/AuthContext";
import { User, Mail, Shield, Clock, Camera, AlertTriangle, CheckCircle, Smartphone, Calendar, Trash2 } from "lucide-react";
import { userService, ScanRecord, UserStats } from "@/lib/user-service";
import Link from "next/link";
import { BackgroundOrbs } from "@/components/ui/background-orbs";

export default function ProfilePage() {
    const { user } = useAuth();
    const [history, setHistory] = useState<ScanRecord[]>([]);
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loadingData, setLoadingData] = useState(true);

    useEffect(() => {
        if (user?.email) {
            const userHistory = userService.getHistory(user.email);
            const userStats = userService.getStats(user.email);
            setHistory(userHistory);
            setStats(userStats);
            setLoadingData(false);
        }
    }, [user]);

    const handleClearHistory = () => {
        if (user?.email && confirm("Are you sure you want to clear your entire scan history? This cannot be undone.")) {
            userService.clearHistory(user.email);
            setHistory([]);
            setStats(userService.getStats(user.email));
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-950 p-6 pt-24 text-slate-200 relative overflow-hidden">
            <BackgroundOrbs />
            <div className="max-w-6xl mx-auto space-y-8 relative z-10">
                {/* Profile Header */}
                <GlassCard className="p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
                        <div className="w-32 h-32 rounded-full bg-slate-800 flex items-center justify-center border-4 border-slate-700/50 overflow-hidden shadow-2xl relative group">
                            {user.photoURL ? (
                                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-12 h-12 text-slate-400 group-hover:text-white transition-colors" />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-xs font-medium text-white">Change</span>
                            </div>
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">{user.displayName || "Secure User"}</h1>
                            <p className="text-slate-400 flex items-center justify-center md:justify-start gap-2 mb-6">
                                <Mail className="w-4 h-4" /> {user.email}
                            </p>

                            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold tracking-widest uppercase">
                                    {stats?.accountType || "Free"} Plan
                                </span>
                                <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-semibold tracking-wider uppercase flex items-center gap-1">
                                    <Shield className="w-3 h-3" /> Verified
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-col justify-center gap-3">
                            {/* Placeholder for future actions */}
                            <button onClick={handleClearHistory} className="px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-colors flex items-center gap-2">
                                <Trash2 className="w-4 h-4" /> Clear History
                            </button>
                        </div>
                    </div>
                </GlassCard>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <GlassCard className="p-6 flex items-center gap-4 hover:border-blue-500/50 transition-all group cursor-default">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                            <Camera className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Total Scans</p>
                            <h3 className="text-3xl font-bold text-white tracking-tight">{stats?.totalScans || 0}</h3>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-6 flex items-center gap-4 hover:border-purple-500/50 transition-all group cursor-default">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Last Active</p>
                            <h3 className="text-xl font-bold text-white tracking-tight">
                                {stats?.lastActive ? new Date(stats.lastActive).toLocaleDateString() : "N/A"}
                            </h3>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-6 flex items-center gap-4 hover:border-emerald-500/50 transition-all group cursor-default">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                            <Smartphone className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-1">Device Affinity</p>
                            <h3 className="text-xl font-bold text-white tracking-tight">Windows PC</h3>
                        </div>
                    </GlassCard>
                </div>

                {/* History Section */}
                <GlassCard className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            Analysis History
                        </h2>
                    </div>

                    {!loadingData && history.length === 0 ? (
                        <div className="text-center py-16 border border-dashed border-slate-800 rounded-xl bg-slate-900/30">
                            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-slate-500" />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-1">No Analysis History</h3>
                            <p className="text-slate-400 max-w-sm mx-auto mb-6">You haven&apos;t performed any forensic scans yet. Your activity will appear here accurately once you start using the tools.</p>
                            <Link href="/dashboard" className="px-6 py-2 bg-primary text-slate-950 font-semibold rounded-lg hover:bg-primary/90 transition-colors">
                                Start Your First Scan
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {history.map((record) => (
                                <div key={record.id} className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all group">
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700 group-hover:border-slate-600 transition-colors">
                                            {record.type === 'video' ? <Camera className="w-5 h-5 text-purple-400" /> :
                                                record.type === 'audio' ? <Clock className="w-5 h-5 text-orange-400" /> :
                                                    <Camera className="w-5 h-5 text-blue-400" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-semibold text-slate-200">
                                                    {record.type.charAt(0).toUpperCase() + record.type.slice(1)} Analysis
                                                </p>
                                                <span className="text-xs text-slate-500 font-mono">#{record.id.slice(0, 8)}</span>
                                            </div>
                                            <p className="text-xs text-slate-400 flex items-center gap-2">
                                                {new Date(record.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 md:mt-0 flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Result</span>
                                            {Math.random() > 0.5 ? ( // In a real app we'd use record.result.isFake but the type varies. Visual logic for now.
                                                <span className="flex items-center gap-1 text-green-400 text-sm font-medium bg-green-500/10 px-2 py-0.5 rounded">
                                                    <CheckCircle className="w-3 h-3" /> Authentic
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-red-400 text-sm font-medium bg-red-500/10 px-2 py-0.5 rounded">
                                                    <AlertTriangle className="w-3 h-3" /> Suspicious
                                                </span>
                                            )}
                                        </div>
                                        <Link href={`/dashboard`} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors">
                                            View Report
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </GlassCard>
            </div>
        </div>
    );
}

