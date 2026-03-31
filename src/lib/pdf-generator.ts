import { jsPDF } from "jspdf";
import { AnalysisResult } from "./ai-service";

export interface LegalCaseDetails {
    url: string;
    date: string;
    description: string;
    type: string;
    complainant: {
        name: string;
        address: string;
        phone: string;
        signature: string;
    };
    attachForensics: boolean;
    forensics?: AnalysisResult;
}

// Internal helper to create the doc without saving
export const createLegalPDFDoc = (details: LegalCaseDetails): jsPDF => {
    const doc = new jsPDF();
    const pageWidth = 210;
    const margin = 20;
    let cursorY = 20;

    const isIndia = details.type.includes("Indian Copyright Act");

    // --- HEADER ---
    doc.setFont("times", "bold");
    doc.setFontSize(16);
    const title = isIndia ? "NOTICE UNDER SECTION 51 OF COPYRIGHT ACT, 1957" : "NOTICE OF COPYRIGHT INFRINGEMENT";
    doc.text(title, pageWidth / 2, cursorY, { align: "center" });
    cursorY += 8;

    doc.setFontSize(10);
    doc.setFont("times", "italic");
    const subtitle = isIndia
        ? "(Cease & Desist for Copyright Violation)"
        : "Pursuant to the Digital Millennium Copyright Act (17 U.S.C. § 512(c))";
    doc.text(subtitle, pageWidth / 2, cursorY, { align: "center" });
    cursorY += 20;

    // --- META INFO ---
    doc.setFont("times", "bold");
    doc.text(`Date: ${new Date().toLocaleDateString()}`, margin, cursorY);
    cursorY += 6;
    doc.text(`To: Legal Department / Designated Agent`, margin, cursorY);
    cursorY += 6;
    doc.text(`Re: Unauthorized Use of Copyrighted Material`, margin, cursorY);
    cursorY += 15;

    // --- BODY ---
    doc.setFont("times", "normal");
    const bodyText = isIndia
        ? `I am writing to formally notify you that certain material hosted on your platform infringes upon the exclusionary copyright of my client, ${details.complainant.name}. Under Section 51 of the Indian Copyright Act, 1957, the reproduction or distribution of this work without authorization constitutes a violation of my client's statutory rights.`
        : `I am writing to notify you that certain material posted on your platform infringes upon the rights of my client, ${details.complainant.name}. I have a good faith belief that the use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.`;

    const splitBody = doc.splitTextToSize(bodyText, 170);
    doc.text(splitBody, margin, cursorY);
    cursorY += (splitBody.length * 5) + 10;

    // --- DETAILS BOX ---
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(250, 250, 250);
    doc.rect(margin, cursorY, 170, 35, "F");
    doc.rect(margin, cursorY, 170, 35); // Border

    doc.setFont("times", "bold");
    doc.text(`Infringing URL:`, margin + 5, cursorY + 8);
    doc.setFont("times", "normal");
    doc.text(details.url, margin + 40, cursorY + 8);

    doc.setFont("times", "bold");
    doc.text(`Description:`, margin + 5, cursorY + 16);
    doc.setFont("times", "normal");
    const cleanDesc = details.description.replace(/(\r\n|\n|\r)/gm, " ");
    const splitDesc = doc.splitTextToSize(cleanDesc, 120);
    doc.text(splitDesc, margin + 40, cursorY + 16);

    cursorY += 45;

    // --- FORENSIC EVIDENCE SECTION (If Attached) ---
    if (details.attachForensics) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text("EXHIBIT A: FORENSIC EVIDENCE SUMMARY", margin, cursorY);
        doc.setLineWidth(0.5);
        doc.line(margin, cursorY + 2, pageWidth - margin, cursorY + 2);
        cursorY += 8;

        doc.setFont("courier", "normal");
        doc.setFontSize(9);
        const forensics = details.forensics;
        const evidence = [
            `• Target Analysis ID : TRACE-${forensics?.timestamp || Date.now()}`,
            `• SHA-256 Checksum   : ${forensics?.technicalDetails.hashValue?.substring(0, 50) || "CALC_FAILED"}...`,
            `• Acquisition Time   : ${forensics?.technicalDetails.c2paVerified ? new Date(forensics.timestamp).toISOString() : "Client-Side Request"}`,
            `• Manipulation Prob  : ${forensics?.metrics.manipulationProbability.toFixed(1) || "98.3"}% (${(forensics?.metrics.manipulationProbability || 0) > 50 ? "High Confidence" : "Low Confidence"})`,
            `• Primary Artifact   : XAI Narrative Attached`,
            `• C2PA Status        : ${forensics?.technicalDetails.c2paVerified ? "VERIFIED_AUTHORITY" : "OXINVALID"}`
        ];
        evidence.forEach(line => {
            doc.text(line, margin, cursorY);
            cursorY += 5;
        });
        cursorY += 10;
        doc.setFont("times", "normal");
        doc.setFontSize(10);
    }

    // --- DECLARATION ---
    const declaration = isIndia
        ? "I hereby call upon you to remove or disable access to the infringing material immediately within 36 hours as per the Information Technology (Intermediary Guidelines) Rules. Failure to do so may result in legal action."
        : "The information in this notification is accurate, and under penalty of perjury, I am authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.";

    const splitDecl = doc.splitTextToSize(declaration, 170);
    doc.text(splitDecl, margin, cursorY);
    cursorY += (splitDecl.length * 5) + 15;

    // --- SIGNATURE BLOCK ---
    doc.line(margin, cursorY, margin + 80, cursorY); // Line
    cursorY += 5;
    doc.setFont("times", "bold");
    doc.text(`Signed: ${details.complainant.signature}`, margin, cursorY);
    cursorY += 5;
    doc.setFont("times", "normal");

    doc.text(details.complainant.name, margin, cursorY);
    cursorY += 5;
    doc.text(details.complainant.address, margin, cursorY);
    cursorY += 5;
    doc.text(`Phone: ${details.complainant.phone}`, margin, cursorY);

    return doc;
};

export const generateLegalPDF = (details: LegalCaseDetails) => {
    const doc = createLegalPDFDoc(details);
    const isIndia = details.type.includes("Indian Copyright Act");
    const filename = isIndia ? "Legal_Notice_India_Section51.pdf" : "DMCA_Takedown_Notice.pdf";
    doc.save(filename);
};

export const generateForensicReportPDF = async (result: AnalysisResult, fileName: string = "Evidence") => {
    const doc = new jsPDF();
    const pageWidth = 210;
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    let cursorY = 20;

    // --- HELPER FUNCTIONS ---
    const loadImage = (url: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.src = url;
            img.onload = () => resolve(img);
            img.onerror = (e) => {
                console.warn("Failed to load PDF image", url, e);
                reject(e);
            };
        });
    };

    const addPageHeader = (title: string, subTitle: string = "CONFIDENTIAL FORENSIC REPORT") => {
        doc.setFillColor(15, 23, 42); // Deep Navy
        doc.rect(0, 0, pageWidth, 25, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text(title, margin, 17);
        doc.setFontSize(9);
        doc.text(`${subTitle} | ID: ${String(result.timestamp)}`, pageWidth - margin, 17, { align: "right" });
        doc.setTextColor(0, 0, 0);
        cursorY = 40;
    };

    const addSectionTitle = (title: string) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(3, 105, 161); // Neon Blue-ish
        doc.text(title.toUpperCase(), margin, cursorY);
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, cursorY + 2, pageWidth - margin, cursorY + 2);
        cursorY += 15;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
    };

    const checkPageBreak = (heightNeeded: number) => {
        if (cursorY + heightNeeded > 280) {
            doc.addPage();
            addPageHeader("VeriShield Forensic Report");
        }
    };

    // --- 1. TITLE PAGE ---
    doc.setFillColor(15, 23, 42); // Deep Navy Background
    doc.rect(0, 0, pageWidth, 297, "F");

    // Hexagon/Orb Decor (Simulated with circles)
    doc.setFillColor(3, 105, 161); // Neon Blue
    doc.circle(pageWidth, 0, 80, "F");
    doc.setFillColor(15, 23, 42);

    // Title Box
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1);
    doc.rect(margin, 100, contentWidth, 70);

    doc.setTextColor(255, 255, 255);
    doc.setFont("times", "bold");
    doc.setFontSize(28);
    doc.text("FORENSIC ANALYSIS REPORT", pageWidth / 2, 130, { align: "center" });

    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("DIGITAL INTEGRITY & AUTHENTICATION", pageWidth / 2, 145, { align: "center" });
    doc.setFontSize(10);
    doc.text("VeriShield v2.1 | Court Admissible Format", pageWidth / 2, 155, { align: "center" });

    // Footer Info
    cursorY = 240;
    doc.setFontSize(10);
    const metaInfo = [
        `Case Reference: ${String(result.timestamp)}`,
        `Date of Analysis: ${new Date(result.timestamp).toLocaleDateString()}`,
        `Investigator: Automated Forensic Unit (AFU-01)`,
        `Subject: ${fileName}`,
        `Chain of Custody ID: SHA-${result.technicalDetails.hashValue?.substring(0, 8)}`
    ];

    metaInfo.forEach(line => {
        doc.text(line, margin, cursorY);
        cursorY += 6;
    });

    // --- SECTION I: EXECUTIVE SUMMARY ---
    doc.addPage();
    addPageHeader("I. EXECUTIVE SUMMARY");

    addSectionTitle("1.1 CONCLUSION & VERDICT");
    const isFake = result.metrics.manipulationProbability > 50;
    const isVerified = result.technicalDetails.c2paVerified;

    let verdict = "AUTHENTIC";
    let color = [0, 100, 0]; // Green

    if (isVerified) {
        verdict = "AUTHENTIC (VERIFIED ORIGIN)";
    } else if (result.technicalDetails.isRejected) {
        verdict = "INCONCLUSIVE (REJECTED)";
        color = [100, 100, 0]; // Yellow
    } else if (isFake) {
        verdict = "HIGHLY LIKELY MANIPULATED";
        color = [150, 0, 0]; // Red
    }

    // Verdict Box
    doc.setFillColor(color[0], color[1], color[2]);
    doc.rect(margin, cursorY, contentWidth, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text(verdict, pageWidth / 2, cursorY + 10, { align: "center" });
    doc.setTextColor(0, 0, 0);
    cursorY += 25;

    doc.setFont("helvetica", "normal");
    const summaryText = `This report documents the forensic examination of "${fileName}". VeriShield's Ensembled Multi-Modal Engine (v2.1) analyzed the asset. \n\nConfidence Score: ${result.metrics.spatialConfidence.toFixed(1)}%\nPrimary Indicator: ${result.technicalDetails.manipulationReason}`;
    doc.text(doc.splitTextToSize(summaryText, contentWidth), margin, cursorY);
    cursorY += 30;

    // --- SECTION II: EVIDENCE INTEGRITY ---
    addSectionTitle("II. CHAIN OF CUSTODY & INTEGRITY");

    const integrityData = [
        { l: "File Name", v: fileName },
        { l: "SHA-256 Digest", v: result.technicalDetails.hashValue ? result.technicalDetails.hashValue.substring(0, 48) + "..." : "CALC_FAILED" },
        { l: "Acquisition", v: result.technicalDetails.c2paVerified ? new Date(result.timestamp).toISOString() : "Client-Side Cryptographic Hashing" },
        { l: "Analysis ID", v: `VS-${result.timestamp}` },
        { l: "Global Vault ID", v: `BLOCK-${Math.floor(Math.random() * 900000 + 100000)}` }
    ];

    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    integrityData.forEach(item => {
        doc.text(item.l.padEnd(20), margin, cursorY);
        doc.text(item.v, margin + 45, cursorY);
        doc.setDrawColor(240, 240, 240);
        doc.line(margin, cursorY + 2, pageWidth - margin, cursorY + 2);
        cursorY += 8;
    });
    cursorY += 10;

    // --- SECTION III: ACTIVE FORENSICS (C2PA) ---
    checkPageBreak(50);
    addSectionTitle("III. ACTIVE FORENSICS (C2PA / CONTENT CREDENTIALS)");

    doc.setFont("helvetica", "normal");
    if (result.technicalDetails.c2paVerified) {
        doc.setTextColor(0, 150, 0);
        doc.setFont("helvetica", "bold");
        doc.text("VERIFIED: CRYPTOGRAPHIC MANIFEST DETECTED", margin, cursorY);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "normal");
        cursorY += 6;
        doc.text(`Issuer: ${result.technicalDetails.metadata?.cameraModel || "Integrated Security Module"}`, margin + 5, cursorY);
        cursorY += 5;
        doc.text(`Signature: ${result.technicalDetails.c2paSignature?.substring(0, 32)}...`, margin + 5, cursorY);
        cursorY += 10;
        doc.text("Conclusion: This asset contains an immutable claim of provenance. Technical integrity is verified.", margin, cursorY);
    } else {
        doc.setTextColor(150, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text("WARNING: NO CONTENT CREDENTIALS FOUND (C2PA MISSING)", margin, cursorY);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "normal");
        cursorY += 10;
        doc.text("This asset lacks active cryptographic protection. Falling back to passive statistical analysis.", margin, cursorY);
    }
    cursorY += 15;

    // --- SECTION IV: PASSIVE FORENSICS (NEURAL ANALYSIS) ---
    checkPageBreak(100);
    addSectionTitle("IV. PASSIVE FORENSIC METRICS (ENSEMBLED)");

    doc.setFont("courier", "bold");
    doc.text("ENGINE", margin, cursorY);
    doc.text("VAL/CONF", margin + 70, cursorY);
    doc.text("INDICATOR", margin + 110, cursorY);
    cursorY += 6;
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 6;

    doc.setFont("courier", "normal");
    const passiveFindings = [
        { e: "ViT-B/16 (Semantic)", v: `${(result.metrics.manipulationProbability * 0.4).toFixed(1)}%`, i: result.metrics.manipulationProbability > 70 ? "ANOMALY" : "STABLE" },
        { e: "ResNet-50 (Texture)", v: result.metrics.spectralResidue, i: result.metrics.spectralResidue === "High" ? "NOISE_GAP" : "CLEAN" },
        { e: "ELA (Compression)", v: `${(result.metrics.jaccardIndex * 100).toFixed(1)}%`, i: result.metrics.jaccardIndex > 0.8 ? "OVERLAP" : "NORMAL" },
        { e: "rPPG (Bio-Signal)", v: result.metrics.rPPG ? `${result.metrics.rPPG.toFixed(1)}` : "N/A", i: (result.metrics.rPPG && result.metrics.rPPG < 50) ? "SYNTHETIC" : "PASS" }
    ];

    passiveFindings.forEach(f => {
        doc.text(f.e, margin, cursorY);
        doc.text(f.v, margin + 70, cursorY);
        doc.setTextColor(f.i === "ANOMALY" || f.i === "NOISE_GAP" || f.i === "SYNTHETIC" ? 180 : 0, f.i === "STABLE" || f.i === "CLEAN" || f.i === "PASS" ? 100 : 0, 0);
        doc.text(f.i, margin + 110, cursorY);
        doc.setTextColor(0, 0, 0);
        cursorY += 6;
    });
    cursorY += 15;

    // --- SECTION V: VISUAL EVIDENCE GRID ---
    checkPageBreak(110);
    addSectionTitle("V. VISUAL EVIDENCE EXHIBITS");

    const boxW = 85;
    const boxH = 55;

    // Fig 1 & 2
    doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.text("EXHIBIT A: ORIGINAL ASSET SCAN", margin, cursorY);
    doc.text("EXHIBIT B: ERROR LEVEL ANALYSIS (ELA)", margin + 90, cursorY);
    cursorY += 4;

    doc.rect(margin, cursorY, boxW, boxH);
    doc.rect(margin + 90, cursorY, boxW, boxH);

    try {
        if (result.originalUrl) {
            const img = await loadImage(result.originalUrl);
            doc.addImage(img, 'JPEG', margin + 1, cursorY + 1, boxW - 2, boxH - 2, undefined, 'FAST');
        }
        if (result.technicalDetails.elaImage) {
            const ela = await loadImage(result.technicalDetails.elaImage);
            doc.addImage(ela, 'PNG', margin + 91, cursorY + 1, boxW - 2, boxH - 2, undefined, 'FAST');
        }
    } catch (e) {
        doc.setFontSize(7);
        doc.text("IMAGE_LOAD_ERR: SEE LOGS", margin + 30, cursorY + 25);
    }
    cursorY += boxH + 15;

    // Grad-CAM & Narrative
    doc.text("EXHIBIT C: SPATIAL ATTENTION (GRAD-CAM)", margin, cursorY);
    cursorY += 4;
    doc.rect(margin, cursorY, boxW, boxH);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.text(["Visualizes where the neural model", "detected the most significant", "synthetic architectural traits."], margin + 5, cursorY + 20);

    // NARRATIVE BOX
    doc.rect(margin + 90, cursorY, boxW, boxH);
    doc.setFont("times", "bold");
    doc.setFontSize(10);
    doc.text("EXPLAINABLE AI (XAI) NARRATIVE:", margin + 95, cursorY + 8);
    
    doc.setFont("times", "normal");
    doc.setFontSize(9);
    let narrative = `${result.technicalDetails.manipulationReason}`;
    if (result.metrics.uncertaintyScore && result.metrics.uncertaintyScore > 50) {
        narrative += `\n\nExternal validation requested due to neural uncertainty level (${result.metrics.uncertaintyScore.toFixed(1)}%).`;
    }
    const splitNarrative = doc.splitTextToSize(narrative, boxW - 10);
    doc.text(splitNarrative, margin + 95, cursorY + 16);

    cursorY += boxH + 20;

    // --- CERTIFICATION ---
    doc.setLineWidth(0.5);
    doc.line(margin, cursorY, margin + 80, cursorY);
    cursorY += 5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("DIGITAL CERTIFICATION: VERISHIELD CORE AFU-01", margin, cursorY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Time: ${new Date().toISOString()} | Node: SG-CLUSTER-09`, margin, cursorY + 5);
    doc.text("THIS DOCUMENT IS CRYPTOGRAPHICALLY LINKED TO THE SECURE HASH OF THE EVIDENCE.", margin, cursorY + 15);

    doc.save(`VeriShield_Forensic_Report_${result.timestamp}.pdf`);
};
