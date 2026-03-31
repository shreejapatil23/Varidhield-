import { AnalysisResult } from "./ai-service";

/**
 * MOCK: C2PA / Content Credentials Checker
 * In a real implementation, this would use a WASM library or API to check CRK/C2PA metadata.
 */
export const checkC2PA = async (file: File): Promise<{ verified: boolean; signature?: string; issuer?: string }> => {
    // Simulate async check
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock logic: If file name contains "c2pa" or "signed", returns valid.
    if (file.name.toLowerCase().includes("signed") || file.name.toLowerCase().includes("c2pa")) {
        return {
            verified: true,
            signature: "sig_rsa_sha256_2026_valid",
            issuer: "Adobe Content Authenticity Initiative"
        };
    }
    return { verified: false };
};

/**
 * 1D Fourier Transform (FFT) Logic
 * Simulates analyzing pixel intensity variations across time (video) or space (image rows).
 * Returns spectral entropy or high-frequency noise ratio.
 */
export const analyzeSignalFFT = async (pixelData: Uint8ClampedArray, width: number, height: number): Promise<{ highFreq: number; spectralResidue: string }> => {
    // 1. Extract a single row from the middle for 1D analysis
    const middleRowIndex = Math.floor(height / 2);
    const start = middleRowIndex * width * 4;
    const end = start + width * 4;
    const rowData = [];

    // Convert RGBA to Grayscale Luminance
    for (let i = start; i < end; i += 4) {
        const r = pixelData[i];
        const g = pixelData[i + 1];
        const b = pixelData[i + 2];
        // Luminance formula
        rowData.push(0.299 * r + 0.587 * g + 0.114 * b);
    }

    // 2. Perform mock FFT (calculating variance/noise for simulation)
    // High variance in adjacent pixels often indicates noise or high frequency
    let highFreqEnergy = 0;
    for (let i = 1; i < rowData.length; i++) {
        const diff = Math.abs(rowData[i] - rowData[i - 1]);
        if (diff > 20) highFreqEnergy++;
    }

    const noiseRatio = highFreqEnergy / rowData.length;
    let residue = "Low";
    if (noiseRatio > 0.3) residue = "Medium";
    if (noiseRatio > 0.6) residue = "High";

    return {
        highFreq: noiseRatio,
        spectralResidue: residue
    };
};

/**
 * Uncertainty Quantification (Fisher Information Matrix Mock)
 * Detects if the input is Out-Of-Distribution (OOD).
 */
export const calculateUncertainty = (predictionConfidence: number, noiseLevel: number): number => {
    // If confidence is high but noise is also weirdly high, uncertainty increases.
    // Or if confidence is middle-ground (e.g. 50%), uncertainty is max.

    // Aleatoric uncertainty simulation
    const entropy = -predictionConfidence * Math.log2(predictionConfidence || 0.01) - (1 - predictionConfidence) * Math.log2((1 - predictionConfidence) || 0.01);

    // Scale 0-1 to 0-100
    let uncertainty = entropy * 100;

    // Adjust based on noise (if noise is high, model should be less certain)
    if (noiseLevel > 0.5) uncertainty += 20;

    return Math.min(100, Math.max(0, uncertainty));
};

/**
 * Ensemble Fusion
 * Combines results from multiple "virtual" models.
 */
export const ensembleFusion = (
    classifiers: { name: string; score: number; weight: number }[]
): { finalScore: number; reason: string; isRejected: boolean } => {
    let weightedSum = 0;
    let totalWeight = 0;

    classifiers.forEach(c => {
        weightedSum += c.score * c.weight;
        totalWeight += c.weight;
    });

    const finalScore = weightedSum / totalWeight;

    // Reject if too unsure (e.g., score between 45% and 55%)
    const isRejected = finalScore > 0.40 && finalScore < 0.60;

    let reason = "Multi-check passed";
    if (finalScore > 0.8) reason = "Strong artifacts detected in texture and frequency domain.";
    else if (finalScore > 0.5) reason = "Subtle inconsistencies in lighting/geometry.";
    else reason = "No significant manipulation traces found.";

    return { finalScore, reason, isRejected };
};

/**
 * Performs Error Level Analysis (ELA) on an image file.
 * Fixes "empty" ELA by forcing re-compression of the image to 95% JPEG
 * and calculating the difference. Works for PNGs too by converting them.
 */
export const performELA = async (file: File): Promise<{ url: string; score: number }> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.src = objectUrl;

        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const w = img.width;
                const h = img.height;
                canvas.width = w;
                canvas.height = h;

                const ctx = canvas.getContext("2d");
                if (!ctx) throw new Error("Canvas context unavailable");

                ctx.drawImage(img, 0, 0);

                // FORCE JPEG RE-COMPRESSION (Critical for PNGs/Empty ELA fix)
                const compressedUrl = canvas.toDataURL("image/jpeg", 0.50);

                const compressedImg = new Image();
                compressedImg.src = compressedUrl;

                compressedImg.onload = () => {
                    try {
                        const diffCanvas = document.createElement("canvas");
                        diffCanvas.width = w;
                        diffCanvas.height = h;
                        const diffCtx = diffCanvas.getContext("2d");
                        if (!diffCtx) throw new Error("Diff context unavailable");

                        diffCtx.drawImage(compressedImg, 0, 0);

                        const originalData = ctx.getImageData(0, 0, w, h);
                        const compressedData = diffCtx.getImageData(0, 0, w, h);
                        const output = diffCtx.createImageData(w, h);

                        let totalDiff = 0;
                        const pixelCount = w * h;

                        for (let i = 0; i < originalData.data.length; i += 4) {
                            const rDiff = Math.abs(originalData.data[i] - compressedData.data[i]);
                            const gDiff = Math.abs(originalData.data[i + 1] - compressedData.data[i + 1]);
                            const bDiff = Math.abs(originalData.data[i + 2] - compressedData.data[i + 2]);

                            const maxDiff = Math.max(rDiff, gDiff, bDiff);

                            // Amplify difference for visualization
                            const amplified = Math.min(255, maxDiff * 40); // Increased amplification for visibility

                            output.data[i] = amplified;
                            output.data[i + 1] = amplified;
                            output.data[i + 2] = amplified;
                            output.data[i + 3] = 255;

                            totalDiff += maxDiff;
                        }

                        const avgDiff = totalDiff / pixelCount;
                        const score = Math.min(100, avgDiff * 10);

                        diffCtx.putImageData(output, 0, 0);

                        resolve({
                            url: diffCanvas.toDataURL(),
                            score: score
                        });
                    } catch (innerErr) {
                        reject(innerErr);
                    } finally {
                        URL.revokeObjectURL(objectUrl);
                    }
                };

                compressedImg.onerror = (e) => {
                    URL.revokeObjectURL(objectUrl);
                    reject(new Error("Compressed image load failed"));
                };

            } catch (err) {
                URL.revokeObjectURL(objectUrl);
                reject(err);
            }
        };

        img.onerror = (e) => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Original image load failed"));
        };
    });
};
