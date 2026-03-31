import React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    hoverEffect?: boolean;
    className?: string;
}

export const GlassCard = ({ children, className, hoverEffect = false, ...props }: GlassCardProps) => {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/40 backdrop-blur-xl transition-all duration-300 p-6 shadow-2xl",
                hoverEffect && "hover:border-primary/50 hover:shadow-[0_0_30px_-10px_rgba(56,189,248,0.3)] hover:-translate-y-1 group",
                className
            )}
            {...props}
        >
            {/* Light Catcher Gradient Border Effect */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/10 to-transparent opacity-50 pointer-events-none" />

            <div className="relative z-10">{children}</div>
        </div>
    );
};