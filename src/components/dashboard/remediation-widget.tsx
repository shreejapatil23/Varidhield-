import React from "react";
import { GlassCard } from "../ui/glass-card";
import { Gavel, FileCheck, ShieldX, Download } from "lucide-react";
import Link from "next/link";

interface RemediationWidgetProps {
    scanId?: string | null;
}

export const RemediationWidget = ({ scanId }: RemediationWidgetProps) => {
    const legalLink = scanId ? `/legal?scanId=${scanId}` : "/legal";

    return (
        <GlassCard className="h-full flex flex-col p-4 w-full">
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-4 text-slate-100">
                <Gavel className="w-5 h-5 text-primary" />
                Legal Recourse
            </h3>

            <div className="space-y-3">
                <Link href={legalLink} className="block group">
                    <div className="p-4 bg-slate-900/50 border border-slate-700 rounded-xl hover:border-red-500/50 cursor-pointer transition-all group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-red-500 group-hover:bg-red-400 transition-colors" />
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-slate-200 group-hover:text-white transition-colors">DMCA Takedown</h4>
                                <p className="text-xs text-slate-500 mt-1">Section 512(c) Notice</p>
                            </div>
                            <ShieldX className="w-5 h-5 text-slate-600 group-hover:text-red-400 transition-colors" />
                        </div>
                    </div>
                </Link>

                <Link href={legalLink} className="block group">
                    <div className="p-4 bg-slate-900/50 border border-slate-700 rounded-xl hover:border-orange-500/50 cursor-pointer transition-all group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-orange-500 group-hover:bg-orange-400 transition-colors" />
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-bold text-slate-200 group-hover:text-white transition-colors">Cease & Desist</h4>
                                <p className="text-xs text-slate-500 mt-1">Formal Legal Warning</p>
                            </div>
                            <FileCheck className="w-5 h-5 text-slate-600 group-hover:text-orange-400 transition-colors" />
                        </div>
                    </div>
                </Link>

                {/* Auto-fill Preview */}
                <Link href={legalLink} className="block mt-4 pt-4 border-t border-slate-800">
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Live Document Preview</p>
                        <div className="bg-white p-3 rounded h-20 overflow-hidden relative opacity-90 hover:opacity-100 transition-opacity cursor-zoom-in">
                            <p className="text-[6px] text-slate-800 font-serif leading-tight">
                                <strong>NOTICE OF INFRINGEMENT</strong><br /><br />
                                To whom it may concern,<br />
                                This letter is to formally notify you that the material located at [URL] infringes on the rights of...
                            </p>
                            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                            <div className="absolute bottom-2 right-2 p-1 bg-slate-900 rounded-full text-white">
                                <Download className="w-3 h-3" />
                            </div>
                        </div>
                    </div>
                </Link>
            </div>
        </GlassCard>
    );
};
