import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

// Helper to execute bash command
const execPromise = (cmd: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                // If it fails but writes to stdout, we might still want to parse it
                if (stdout) resolve(stdout);
                else reject(error);
            } else {
                resolve(stdout);
            }
        });
    });
};

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const buffer = await file.arrayBuffer();
        const nodeBuffer = Buffer.from(buffer);

        // Save to temporary file
        const tempDir = os.tmpdir();
        const tempFilePath = path.join(tempDir, `verishield_upload_${Date.now()}_${file.name}`);
        fs.writeFileSync(tempFilePath, nodeBuffer);

        // Path to the python script
        const scriptPath = path.join(process.cwd(), "c2pa_analyzer.py");
        
        // Execute python script
        const output = await execPromise(`python "${scriptPath}" "${tempFilePath}"`);
        
        let analysisResult;
        try {
            analysisResult = JSON.parse(output.trim());
        } catch (e) {
            console.error("Failed to parse Python script output:", output);
            fs.unlinkSync(tempFilePath);
            return NextResponse.json({ error: "Python script returned invalid JSON" }, { status: 500 });
        }

        // Clean up temp file
        try {
            fs.unlinkSync(tempFilePath);
        } catch (e) {
            console.error("Failed to delete temp file:", e);
        }

        return NextResponse.json({
            success: true,
            c2pa: analysisResult
        });

    } catch (error: any) {
        console.error("API Analyze Error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
