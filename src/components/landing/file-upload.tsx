"use client";
import React, { useState } from "react";
import { Upload, File, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { EvidenceDB } from "@/lib/db";

export const FileUpload = () => {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div
                className={cn(
                    "relative group cursor-pointer flex flex-col items-center justify-center w-full h-64 rounded-3xl border-2 border-dashed transition-all duration-300 bg-slate-900/50 backdrop-blur-sm",
                    isDragging
                        ? "border-primary bg-primary/10 scale-[1.02]"
                        : "border-slate-700 hover:border-slate-500 hover:bg-slate-800/50",
                    file && "border-primary/50 bg-slate-900/80"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {!file && (
                    <input
                        type="file"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                        onChange={handleFileChange}
                        accept="image/*,video/*"
                    />
                )}

                {file ? (
                    <div className="flex flex-col items-center z-10 animate-in fade-in zoom-in duration-300">
                        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 text-primary">
                            <File className="w-8 h-8" />
                        </div>
                        <p className="text-lg font-medium text-slate-200">{file.name}</p>
                        <p className="text-sm text-slate-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>

                        <div className="relative flex gap-3 mt-6 z-30">
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setFile(null);
                                }}
                                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-sm font-medium transition-colors"
                            >
                                Remove
                            </button>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();

                                    if (file.size > 50 * 1024 * 1024) {
                                        alert("File is too large (max 50MB). Please use a smaller file.");
                                        return;
                                    }

                                    const reader = new FileReader();
                                    reader.onload = async (e) => {
                                        try {
                                            if (e.target?.result) {
                                                await EvidenceDB.setItem('vs_evidence_data', e.target.result as string);
                                                await EvidenceDB.setItem('vs_evidence_name', file.name);
                                                window.location.href = '/dashboard';
                                            }
                                        } catch (err) {
                                            console.error("Storage failed", err);
                                            alert("Failed to save image to database. Please check browser storage permissions.");
                                        }
                                    };
                                    reader.readAsDataURL(file);
                                }}
                                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-slate-900 text-sm font-bold shadow-[0_0_20px_-5px_rgba(56,189,248,0.5)] transition-all hover:scale-105"
                            >
                                Analyze Evidence
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center z-10">
                        <div className={cn(
                            "w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mb-6 shadow-xl transition-transform duration-300",
                            isDragging ? "scale-110 bg-primary/20 text-primary" : "text-slate-400 group-hover:text-primary group-hover:scale-105"
                        )}>
                            <Upload className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-200 mb-2">Upload Evidence</h3>
                        <p className="text-slate-400 text-center max-w-xs">
                            Drag & drop MP4, JPEG, or PNG files here, or click to browse.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};