"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, User, LogOut, Settings, LayoutDashboard, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export const Navbar = () => {
    const { user, loading, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <nav className="w-full max-w-7xl mx-auto p-6 flex justify-between items-center z-50">
            <div className="flex items-center space-x-2">
                <ShieldCheck className="w-8 h-8 text-primary" />
                <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-white">
                    VeriShield
                </span>
            </div>
            <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
                <Link href="/dashboard" className="hover:text-primary transition-colors">Forensics</Link>
                <Link href="/legal" className="hover:text-primary transition-colors">Legal Tools</Link>
                <Link href="#" className="hover:text-primary transition-colors">Enterprise</Link>

                {loading ? (
                    <div className="w-20 h-8 bg-slate-800/50 rounded-full animate-pulse" />
                ) : user ? (
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-full border border-slate-700 bg-slate-900/50 hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border border-primary/30">
                                {user.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-4 h-4 text-primary" />
                                )}
                            </div>
                            <span className="text-slate-200 text-sm font-medium pl-1 pr-1 hidden sm:block">
                                {user.displayName?.split(' ')[0] || "User"}
                            </span>
                            <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
                        </button>

                        {/* Dropdown Menu */}
                        {isDropdownOpen && (
                            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-700 bg-slate-900/95 backdrop-blur-xl shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                                <div className="px-4 py-3 border-b border-slate-800 mb-1">
                                    <p className="text-sm font-medium text-white truncate">{user.displayName || "User"}</p>
                                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                                </div>

                                <div className="p-1 space-y-0.5">
                                    <Link
                                        href="/"
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-primary/10 rounded-lg transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Dashboard
                                    </Link>
                                    <Link
                                        href="/profile"
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-primary/10 rounded-lg transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <User className="w-4 h-4" />
                                        My Profile
                                    </Link>
                                    <Link
                                        href="/settings"
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-primary/10 rounded-lg transition-colors"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <Settings className="w-4 h-4" />
                                        Settings
                                    </Link>
                                </div>

                                <div className="mt-1 border-t border-slate-800 p-1">
                                    <button
                                        onClick={() => {
                                            logout();
                                            setIsDropdownOpen(false);
                                        }}
                                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <Link href="/login" className="px-4 py-2 rounded-full border border-slate-700 bg-slate-900/50 hover:bg-slate-800 transition-colors">
                        Sign In
                    </Link>
                )}
            </div>
        </nav>
    );
};
