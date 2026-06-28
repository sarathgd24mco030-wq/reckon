import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined. Using offline mock AI engine.");
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// AI Intelligent Column Mapping
export async function mapColumnsAI(columns: string[], targetFields: string[]): Promise<Array<{ originalColumn: string; mappedField: string; confidenceScore: number }>> {
  const ai = getAI();
  if (!ai) {
    // Elegant fallback mapping
    return columns.map(col => {
      const clean = col.toLowerCase().replace(/[^a-z0-9]/g, '');
      let mapped = '';
      let confidence = 0.5;

      if (clean.includes('invoiceno') || clean.includes('invoicenumber') || clean === 'invno' || clean === 'invoice') {
        mapped = 'invoiceNo';
        confidence = 0.95;
      } else if (clean.includes('orderid') || clean.includes('order') || clean === 'ordno') {
        mapped = 'orderId';
        confidence = 0.95;
      } else if (clean.includes('sku') || clean.includes('itemcode') || clean.includes('productcode')) {
        mapped = 'sku';
        confidence = 0.90;
      } else if (clean.includes('productname') || clean.includes('product') || clean.includes('title') || clean.includes('desc')) {
        mapped = 'productName';
        confidence = 0.88;
      } else if (clean.includes('marketplace') || clean.includes('portal') || clean.includes('channel')) {
        mapped = 'marketplace';
        confidence = 0.95;
      } else if (clean.includes('date') || clean.includes('invoicedate') || clean.includes('billingdate')) {
        mapped = 'invoiceDate';
        confidence = 0.90;
      } else if (clean.includes('grossamount') || clean.includes('gross') || clean.includes('salesprice') || clean.includes('amount') || clean.includes('sale')) {
        mapped = 'grossAmount';
        confidence = 0.85;
      }

      return {
        originalColumn: col,
        mappedField: mapped,
        confidenceScore: mapped ? confidence : 0.2
      };
    }).filter(m => m.mappedField !== '');
  }

  try {
    const prompt = `You are a professional financial data analyst and column mapping expert.
    Analyze this list of column headers from an e-commerce sales/settlement/bank file:
    ${JSON.stringify(columns)}
    
    We need to map them to these standard internal keys:
    ${JSON.stringify(targetFields)}
    
    Map each column to the most suitable internal key. If a column has no matches, do not map it.
    Provide a confidence score between 0.0 and 1.0 for each mapped column.
    Only return maps that represent valid connections.
    
    Example matches:
    "Invoice ID" -> "invoiceNo"
    "Inv Number" -> "invoiceNo"
    "Order ID" -> "orderId"
    "Portal" -> "marketplace"
    "Sales Price" -> "grossAmount"
    
    Return the result strictly as a JSON array of objects with keys: originalColumn, mappedField, confidenceScore.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalColumn: { type: Type.STRING },
              mappedField: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER }
            },
            required: ["originalColumn", "mappedField", "confidenceScore"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "[]");
    return parsed;
  } catch (error) {
    console.error("Gemini mapping failed, fallback to rules:", error);
    return columns.map(col => {
      const clean = col.toLowerCase().replace(/[^a-z0-9]/g, '');
      let mapped = '';
      if (clean.includes('invoiceno') || clean.includes('invoiceid')) mapped = 'invoiceNo';
      else if (clean.includes('order')) mapped = 'orderId';
      else if (clean.includes('sku')) mapped = 'sku';
      else if (clean.includes('product') || clean.includes('title')) mapped = 'productName';
      else if (clean.includes('gross') || clean.includes('amount')) mapped = 'grossAmount';
      return { originalColumn: col, mappedField: mapped, confidenceScore: mapped ? 0.90 : 0.1 };
    }).filter(m => m.mappedField !== '');
  }
}

// AI Explanation of Mismatch & Dispute Generation
interface MismatchExplanation {
  explanation: string;
  predictedReason: string;
  suggestedAction: string;
  suspiciousDeductionsFlag: boolean;
  emailDraft: string;
  disputeLetter: string;
  issueType: 'Commission Error' | 'Discount Error' | 'Missing Payment' | 'Duplicate' | 'Return Dispute' | 'GST Error' | 'Shipping Error' | 'None';
}

export async function explainMismatchAI(
  invoiceNo: string,
  marketplace: string,
  expected: any,
  actual: any,
  mismatchDetails: any[]
): Promise<MismatchExplanation> {
  const ai = getAI();
  if (!ai) {
    // Generate high-fidelity mockup offline responses
    const firstDetail = mismatchDetails[0] || {};
    const field = firstDetail.fieldName || 'Receivable';
    const diff = firstDetail.differenceAmount || 0;
    
    let issueType: MismatchExplanation['issueType'] = 'Commission Error';
    if (field.toLowerCase().includes('discount')) issueType = 'Discount Error';
    if (field.toLowerCase().includes('gst')) issueType = 'GST Error';
    if (field.toLowerCase().includes('shipping')) issueType = 'Shipping Error';

    const reason = `Marketplace ${marketplace} calculated ${field} differently than defined in commercial agreements. Expected: ${firstDetail.expectedValue}, Actual: ${firstDetail.actualValue}.`;
    const action = `File a variance ticket in ${marketplace} Seller Portal citing over-deductions. Re-upload correct slab details.`;

    return {
      explanation: `We detected a variance in your ${marketplace} account for Invoice ${invoiceNo} on ${field}. Expected receivable was calculated as ${expected.receivable}, but settled as ${actual.net_settlement}. This led to a difference of ₹${Math.abs(diff).toFixed(2)}.`,
      predictedReason: reason,
      suggestedAction: action,
      suspiciousDeductionsFlag: Math.abs(diff) > 100,
      emailDraft: `Subject: Dispute Over-Deduction Invoice: ${invoiceNo}\n\nDear ${marketplace} Finance Team,\n\nWe are writing to flag an incorrect deduction for Invoice ${invoiceNo} (Order: ${expected.orderId}).\nAccording to our commercial contract, the expected ${field} is ${expected.expectedPct}%, whereas you applied ${actual.actualPct}%.\n\nPlease rectify this and process a credit note for ₹${Math.abs(diff).toFixed(2)}.\n\nWarm regards,\nReckonIQ Finance Desk`,
      disputeLetter: `RECKONIQ FINANCE AUDIT RECONCILIATION STATEMENT\nDate: ${new Date().toLocaleDateString()}\nTo: Marketplace Partner Ops (${marketplace})\n\nSubject: COMMERCIAL VARIANCE DISPUTE - INVOICE ${invoiceNo}\n\nThis is an official audit finding. Our automated reconciliation engine has detected a billing variance of ₹${Math.abs(diff).toFixed(2)}: \n- expected ${field}: ${firstDetail.expectedValue}\n- actual ${field}: ${firstDetail.actualValue}\n\nPlease audit this transaction and credit the difference.\n\nAuthorised Signatory,\nAuditing Desk`,
      issueType
    };
  }

  try {
    const prompt = `You are an elite E-Commerce Financial Reconciliation auditor under Indian law.
    Analyze this mismatched transaction for marketplace ${marketplace}, Invoice No: ${invoiceNo}.
    
    Client Expected Parameters:
    ${JSON.stringify(expected, null, 2)}
    
    Marketplace Actual Settlement Parameters:
    ${JSON.stringify(actual, null, 2)}
    
    Detailed Variances Detected:
    ${JSON.stringify(mismatchDetails, null, 2)}
    
    Your task is to:
    1. Explain the mismatch in plain English.
    2. Predict the most likely reason for this mismatch.
    3. Suggest clear corrective action.
    4. Flag if this represents suspicious or unapproved deductions.
    5. Draft an escalation email to the marketplace partner operations.
    6. Generate a formal Audit Dispute Letter on corporate letterhead.
    7. Classify the issue type strictly into one of: 'Commission Error', 'Discount Error', 'Missing Payment', 'Duplicate', 'Return Dispute', 'GST Error', 'Shipping Error', 'None'.
    
    Return the result strictly as a JSON object matching this schema:
    {
      "explanation": "string describing the mismatch simply and clearly",
      "predictedReason": "string predicting the precise commercial contract breakdown cause",
      "suggestedAction": "string outlining actionable steps for the merchant",
      "suspiciousDeductionsFlag": boolean,
      "emailDraft": "string containing formatted subject and body",
      "disputeLetter": "string containing formal letterhead format",
      "issueType": "one of the specified strings"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            predictedReason: { type: Type.STRING },
            suggestedAction: { type: Type.STRING },
            suspiciousDeductionsFlag: { type: Type.BOOLEAN },
            emailDraft: { type: Type.STRING },
            disputeLetter: { type: Type.STRING },
            issueType: {
              type: Type.STRING,
              enum: ['Commission Error', 'Discount Error', 'Missing Payment', 'Duplicate', 'Return Dispute', 'GST Error', 'Shipping Error', 'None']
            }
          },
          required: ["explanation", "predictedReason", "suggestedAction", "suspiciousDeductionsFlag", "emailDraft", "disputeLetter", "issueType"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini mismatch explanation failed:", error);
    // return solid offline data
    return {
      explanation: `System detected a variance on Invoice ${invoiceNo} for ${marketplace}. Expected receivable is different from actual settlement.`,
      predictedReason: `Commercial rate mismatch on platform parameters.`,
      suggestedAction: `Audit agreement terms on the partner platform and raise seller ticket.`,
      suspiciousDeductionsFlag: true,
      emailDraft: `Subject: Commercial Rate Dispute Invoice ${invoiceNo}\n\nDear Support Team,\n\nInvoice ${invoiceNo} has settled with a discrepancy. Please verify and credit back.`,
      disputeLetter: `Dispute Resolution Department,\n\nWe dispute settlement parameters for Invoice ${invoiceNo}.`,
      issueType: 'Commission Error'
    };
  }
}
