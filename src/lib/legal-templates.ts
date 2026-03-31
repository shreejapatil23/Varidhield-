
export const legalTemplates = {
    indiaSection51: {
        title: "Notice under Section 51 of the Copyright Act, 1957",
        body: `To [Recipient],

I am writing to formally notify you that certain material hosted on your platform infringes upon the exclusionary copyright of my client, [Complainant Name]. 

Under Section 51 of the Indian Copyright Act, 1957, copyright in a work shall be deemed to be infringed when any person, without a license granted by the owner of the copyright or the Registrar of Copyrights under this Act or in contravention of the conditions of a license so granted or of any condition imposed by a competent authority under this Act:
(i) does anything, the exclusive right to do which is by this Act conferred upon the owner of the copyright, or
(ii) permits for profit any place to be used for the communication of the work to the public where such communication constitutes an infringement of the copyright in the work.

The infringing content is located at:
[URL]

My client has verified this content using VeriShield forensic analysis (Report ID: [ReportID]), which confirms the unauthorized reproduction/manipulation.

I hereby call upon you to remove or disable access to the infringing material immediately within 36 hours as per the Information Technology (Intermediary Guidelines) Rules. Failure to do so may result in legal action, including claims for damages and injunctive relief.

Sincerely,
[Signature]`,
    },
    dmca: {
        title: "DMCA Takedown Notice",
        body: `To [Designated Agent],

I am writing to notify you that certain material posted on your platform infringes upon the rights of my client, [Complainant Name].

I have a good faith belief that the use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.

The infringing content is located at:
[URL]

I request that you immediately remove or disable access to this material constitutes copyright infringement pursuant to the Digital Millennium Copyright Act (17 U.S.C. § 512(c)).

The information in this notification is accurate, and under penalty of perjury, I am authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.

Sincerely,
[Signature]`,
    }
};

/**
 * Calculates Jaccard Similarity between two sets of pixels or hashes.
 * Used to prove "Substantial Similarity" in court.
 */
export const calculateJaccardIndex = (setA: Set<string>, setB: Set<string>): number => {
    const intersection = new Set(Array.from(setA).filter(x => setB.has(x)));
    const union = new Set([...Array.from(setA), ...Array.from(setB)]);
    return intersection.size / union.size;
};
