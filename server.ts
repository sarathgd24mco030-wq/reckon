import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { DB } from "./server/db";
import { mapColumnsAI, explainMismatchAI } from "./server/gemini";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: "50mb" }));

  // Initialize DB
  DB.get();

  // --- API ROUTES ---

  // Auth Router
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const db = DB.get();
    const user = db.users.find(u => u.email === email && u.passwordHash === password);
    
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    DB.logAction(user.id, user.name, "Login", "User", user.id);
    res.json({
      token: `demo-jwt-token-for-${user.role}`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  });

  // Marketplace Agreements
  app.get("/api/agreements", (req, res) => {
    const db = DB.get();
    res.json(db.agreements);
  });

  app.post("/api/agreements", (req, res) => {
    const { userId, userName, agreement } = req.body;
    const db = DB.get();
    const existingIdx = db.agreements.findIndex(a => a.id === agreement.id || a.marketplaceName === agreement.marketplaceName);
    
    if (existingIdx >= 0) {
      db.agreements[existingIdx] = { ...db.agreements[existingIdx], ...agreement };
    } else {
      const newAgree = {
        ...agreement,
        id: `agree-${Date.now()}`
      };
      db.agreements.push(newAgree);
    }
    
    DB.save();
    DB.logAction(userId, userName, "Update Agreement", "MarketplaceAgreement", agreement.marketplaceName);
    res.json({ success: true, agreements: db.agreements });
  });

  // Uploaded Files API
  app.get("/api/files", (req, res) => {
    const db = DB.get();
    res.json(db.files);
  });

  // Handle uploaded file metadata and parsed row preview
  app.post("/api/files/upload", (req, res) => {
    const { userId, userName, fileName, fileType, sourceType, rowCount, previewRows } = req.body;
    const db = DB.get();

    const newFile = {
      id: `file-${Date.now()}`,
      fileName,
      fileType,
      sourceType,
      uploadDate: new Date().toISOString(),
      userId,
      userName,
      status: "Processing" as const,
      rowCount
    };

    db.files.unshift(newFile);
    DB.save();

    DB.logAction(userId, userName, "Upload File", "UploadedFile", newFile.id);

    // Return the preview rows (first 10) and columns
    const columns = previewRows && previewRows.length > 0 ? Object.keys(previewRows[0]) : [];
    res.json({
      file: newFile,
      columns,
      preview: previewRows ? previewRows.slice(0, 10) : []
    });
  });

  // Column Mapping AI API
  app.post("/api/files/map", async (req, res) => {
    const { fileId, columns } = req.body;
    const targetFields = [
      "invoiceNo", "orderId", "sku", "productName", "marketplace",
      "invoiceDate", "grossAmount", "expectedDiscount", "expectedCommission",
      "expectedGst", "expectedShipping", "expectedReceivable", "actualDiscount",
      "actualCommission", "actualGst", "actualShipping", "netSettlement",
      "creditAmount"
    ];

    try {
      const mappings = await mapColumnsAI(columns, targetFields);
      res.json({ fileId, mappings });
    } catch (err) {
      res.status(500).json({ error: "AI Mapping failed" });
    }
  });

  // Confirm Column Mapping
  app.post("/api/files/confirm-map", (req, res) => {
    const { userId, userName, fileId, mappings } = req.body;
    const db = DB.get();

    // Store mappings
    mappings.forEach((m: any) => {
      db.columnMappings.push({
        id: `map-${Date.now()}-${Math.random()}`,
        fileId,
        originalColumn: m.originalColumn,
        mappedField: m.mappedField,
        confidenceScore: m.confidenceScore || 1.0,
        confirmedByUser: true
      });
    });

    // Update file status
    const file = db.files.find(f => f.id === fileId);
    if (file) {
      file.status = "Completed";
    }

    DB.save();
    DB.logAction(userId, userName, "Confirm Column Mapping", "ColumnMapping", fileId);
    res.json({ success: true, files: db.files });
  });

  // Dashboard Stats API
  app.get("/api/dashboard", (req, res) => {
    const db = DB.get();
    const results = db.results;

    const totalRecordsProcessed = results.length;
    const matchedCount = results.filter(r => r.status === 'Matched').length;
    const mismatchedCount = results.filter(r => r.status === 'Mismatch').length;
    const missingCount = results.filter(r => r.status === 'Missing').length;
    const duplicateCount = results.filter(r => r.status === 'Duplicate').length;

    const totalExpectedReceivable = db.clientTransactions.reduce((acc, t) => acc + t.expectedReceivable, 0);
    const totalActualSettlement = db.settlements.reduce((acc, t) => acc + t.netSettlement, 0);
    const totalVariance = results.reduce((acc, r) => acc + r.varianceAmount, 0);

    // Recovery Potential: sum of absolute negative variances
    const recoveryPotential = results
      .filter(r => r.status === 'Mismatch' || r.status === 'Missing')
      .reduce((acc, r) => acc + Math.abs(r.varianceAmount), 0);

    // Issue Type counts
    const issueTypes: Record<string, number> = {
      'Commission Error': 0,
      'Discount Error': 0,
      'Missing Payment': 0,
      'Duplicate': 0,
      'Return Dispute': 0,
      'GST Error': 0,
      'Shipping Error': 0
    };

    results.forEach(r => {
      if (r.issueType && r.issueType !== 'None') {
        issueTypes[r.issueType] = (issueTypes[r.issueType] || 0) + 1;
      }
    });

    // Marketplace Variance Data
    const marketplaceStats: Record<string, { expected: number; actual: number; variance: number }> = {};
    db.agreements.forEach(a => {
      marketplaceStats[a.marketplaceName] = { expected: 0, actual: 0, variance: 0 };
    });

    results.forEach(r => {
      const mp = r.marketplace;
      if (!marketplaceStats[mp]) {
        marketplaceStats[mp] = { expected: 0, actual: 0, variance: 0 };
      }
      if (r.status === 'Missing') {
        marketplaceStats[mp].expected += r.invoiceAmount;
        marketplaceStats[mp].variance += r.varianceAmount;
      } else {
        const clientTx = db.clientTransactions.find(ctx => ctx.invoiceNo === r.invoiceNo);
        const settleTx = db.settlements.find(s => s.invoiceNo === r.invoiceNo);
        if (clientTx) {
          marketplaceStats[mp].expected += clientTx.expectedReceivable;
        }
        if (settleTx) {
          marketplaceStats[mp].actual += settleTx.netSettlement;
        }
        marketplaceStats[mp].variance += r.varianceAmount;
      }
    });

    res.json({
      stats: {
        totalRecordsProcessed,
        matchedCount,
        matchedPct: totalRecordsProcessed > 0 ? parseFloat(((matchedCount / totalRecordsProcessed) * 100).toFixed(1)) : 0,
        mismatchedCount,
        mismatchedPct: totalRecordsProcessed > 0 ? parseFloat(((mismatchedCount / totalRecordsProcessed) * 100).toFixed(1)) : 0,
        missingCount,
        duplicateCount,
        totalExpectedReceivable: Math.round(totalExpectedReceivable),
        totalActualSettlement: Math.round(totalActualSettlement),
        totalVariance: Math.round(totalVariance),
        recoveryPotential: Math.round(recoveryPotential)
      },
      issueTypes,
      marketplaceStats: Object.entries(marketplaceStats).map(([name, data]) => ({
        name,
        expected: Math.round(data.expected),
        actual: Math.round(data.actual),
        variance: Math.round(data.variance),
        absVariance: Math.round(Math.abs(data.variance))
      }))
    });
  });

  // Reconciliation Results API
  app.get("/api/reconciliation/results", (req, res) => {
    const db = DB.get();
    let filtered = [...db.results];

    // Simple filters
    const { search, marketplace, status, minAmount, maxAmount } = req.query;

    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(
        r => r.invoiceNo.toLowerCase().includes(q) || r.orderId.toLowerCase().includes(q)
      );
    }

    if (marketplace && marketplace !== "All") {
      filtered = filtered.filter(r => r.marketplace === marketplace);
    }

    if (status && status !== "All") {
      filtered = filtered.filter(r => r.status === status);
    }

    if (minAmount) {
      filtered = filtered.filter(r => r.invoiceAmount >= Number(minAmount));
    }

    if (maxAmount) {
      filtered = filtered.filter(r => r.invoiceAmount <= Number(maxAmount));
    }

    res.json(filtered);
  });

  // AI Explanation of Mismatch Detail API
  app.get("/api/reconciliation/explain/:id", async (req, res) => {
    const { id } = req.params;
    const db = DB.get();
    const result = db.results.find(r => r.id === id);

    if (!result) {
      return res.status(404).json({ error: "Reconciliation record not found" });
    }

    // Get expected and actual parameters
    const clientTx = db.clientTransactions.find(t => t.invoiceNo === result.invoiceNo);
    const settlement = db.settlements.find(s => s.invoiceNo === result.invoiceNo);

    // Collate variance details
    const variances: any[] = [];
    if (clientTx && settlement) {
      if (clientTx.expectedDiscount !== settlement.actualDiscount) {
        variances.push({
          fieldName: "Discount Amount",
          expectedValue: `₹${clientTx.expectedDiscount}`,
          actualValue: `₹${settlement.actualDiscount}`,
          differenceAmount: parseFloat((settlement.actualDiscount - clientTx.expectedDiscount).toFixed(2)),
          differencePct: clientTx.expectedDiscount > 0 ? parseFloat((((settlement.actualDiscount - clientTx.expectedDiscount) / clientTx.expectedDiscount) * 100).toFixed(1)) : 0
        });
      }
      if (clientTx.expectedCommission !== settlement.actualCommission) {
        variances.push({
          fieldName: "Commission Amount",
          expectedValue: `₹${clientTx.expectedCommission}`,
          actualValue: `₹${settlement.actualCommission}`,
          differenceAmount: parseFloat((settlement.actualCommission - clientTx.expectedCommission).toFixed(2)),
          differencePct: clientTx.expectedCommission > 0 ? parseFloat((((settlement.actualCommission - clientTx.expectedCommission) / clientTx.expectedCommission) * 100).toFixed(1)) : 0
        });
      }
      if (clientTx.expectedGst !== settlement.actualGst) {
        variances.push({
          fieldName: "GST on Commission",
          expectedValue: `₹${clientTx.expectedGst}`,
          actualValue: `₹${settlement.actualGst}`,
          differenceAmount: parseFloat((settlement.actualGst - clientTx.expectedGst).toFixed(2)),
          differencePct: clientTx.expectedGst > 0 ? parseFloat((((settlement.actualGst - clientTx.expectedGst) / clientTx.expectedGst) * 100).toFixed(1)) : 0
        });
      }
      if (clientTx.expectedShipping !== settlement.actualShipping) {
        variances.push({
          fieldName: "Shipping Charges",
          expectedValue: `₹${clientTx.expectedShipping}`,
          actualValue: `₹${settlement.actualShipping}`,
          differenceAmount: parseFloat((settlement.actualShipping - clientTx.expectedShipping).toFixed(2)),
          differencePct: clientTx.expectedShipping > 0 ? parseFloat((((settlement.actualShipping - clientTx.expectedShipping) / clientTx.expectedShipping) * 100).toFixed(1)) : 0
        });
      }
    } else if (result.status === 'Missing') {
      variances.push({
        fieldName: "Net Settled Amount",
        expectedValue: `₹${clientTx?.expectedReceivable || 0}`,
        actualValue: "₹0 (Unreported)",
        differenceAmount: -(clientTx?.expectedReceivable || 0),
        differencePct: -100
      });
    }

    try {
      const aiResponse = await explainMismatchAI(
        result.invoiceNo,
        result.marketplace,
        clientTx || { receivable: result.invoiceAmount, orderId: result.orderId },
        settlement || { net_settlement: 0 },
        variances
      );

      // Update db results with latest explanation so it is persisted
      result.aiReason = aiResponse.explanation + "\n\n" + aiResponse.predictedReason;
      result.aiSuggestion = aiResponse.suggestedAction;
      result.issueType = aiResponse.issueType;
      result.disputeLetter = aiResponse.disputeLetter;
      result.emailDraft = aiResponse.emailDraft;

      DB.save();

      res.json({
        result,
        variances,
        aiExplanation: aiResponse
      });
    } catch (err) {
      res.status(500).json({ error: "AI reasoning failed" });
    }
  });

  // Run new reconciliation engine
  app.post("/api/reconciliation/run", (req, res) => {
    const { userId, userName } = req.body;
    const db = DB.get();

    // Simulated action - in real life parses latest mappings and matches rows
    // Here we re-flag matching elements, update timestamps, and write audit log.
    db.results.forEach(r => {
      r.createdAt = new Date().toISOString();
    });

    DB.save();
    DB.logAction(userId, userName, "Trigger Reconciliation Engine", "ReconciliationResult", "all");
    res.json({ success: true, count: db.results.length });
  });

  // Audit Logs API
  app.get("/api/audit-logs", (req, res) => {
    const db = DB.get();
    res.json(db.auditLogs);
  });

  // --- VITE MIDDLEWARE SETUP ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
