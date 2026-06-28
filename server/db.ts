import fs from 'fs';
import path from 'path';
import {
  User,
  MarketplaceAgreement,
  UploadedFile,
  ColumnMapping,
  ClientTransaction,
  MarketplaceSettlement,
  BankTransaction,
  ReconciliationResult,
  AuditLog,
  ReconciliationStatus
} from '../src/types';

const DB_DIR = path.join(process.cwd(), 'src', 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

interface DatabaseSchema {
  users: User[];
  agreements: MarketplaceAgreement[];
  files: UploadedFile[];
  columnMappings: ColumnMapping[];
  clientTransactions: ClientTransaction[];
  settlements: MarketplaceSettlement[];
  bankTransactions: BankTransaction[];
  results: ReconciliationResult[];
  auditLogs: AuditLog[];
}

export class DB {
  private static instance: DatabaseSchema | null = null;

  static get(): DatabaseSchema {
    if (!this.instance) {
      this.load();
    }
    return this.instance!;
  }

  static save(): void {
    if (this.instance) {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.instance, null, 2), 'utf-8');
    }
  }

  static load(): void {
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.instance = JSON.parse(raw);
        return;
      } catch (e) {
        console.error('Failed to parse database file, re-initializing', e);
      }
    }
    this.seed();
  }

  static seed(): void {
    console.log('Seeding database with realistic data...');
    const users: User[] = [
      {
        id: 'user-1',
        name: 'Arjun Mehta',
        email: 'admin@reckoniq.com',
        passwordHash: 'admin123', // Simple password for demo
        role: 'Admin',
        createdAt: '2026-01-01T00:00:00Z'
      },
      {
        id: 'user-2',
        name: 'Priya Sharma',
        email: 'manager@reckoniq.com',
        passwordHash: 'manager123',
        role: 'Finance Manager',
        createdAt: '2026-01-05T00:00:00Z'
      },
      {
        id: 'user-3',
        name: 'Rahul Verma',
        email: 'accountant@reckoniq.com',
        passwordHash: 'accountant123',
        role: 'Accountant',
        createdAt: '2026-01-10T00:00:00Z'
      },
      {
        id: 'user-4',
        name: 'Siddharth Sen',
        email: 'auditor@reckoniq.com',
        passwordHash: 'auditor123',
        role: 'Auditor',
        createdAt: '2026-01-15T00:00:00Z'
      }
    ];

    const agreements: MarketplaceAgreement[] = [
      {
        id: 'agree-1',
        marketplaceName: 'Amazon',
        commissionPct: 15.0,
        discountPct: 4.0,
        gstRate: 18.0,
        tdsRate: 1.0,
        tcsRate: 1.0,
        shippingRate: 60,
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31'
      },
      {
        id: 'agree-2',
        marketplaceName: 'Flipkart',
        commissionPct: 12.0,
        discountPct: 5.0,
        gstRate: 18.0,
        tdsRate: 1.0,
        tcsRate: 1.0,
        shippingRate: 50,
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31'
      },
      {
        id: 'agree-3',
        marketplaceName: 'Meesho',
        commissionPct: 8.0,
        discountPct: 2.0,
        gstRate: 18.0,
        tdsRate: 1.0,
        tcsRate: 1.0,
        shippingRate: 40,
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31'
      },
      {
        id: 'agree-4',
        marketplaceName: 'Myntra',
        commissionPct: 20.0,
        discountPct: 6.0,
        gstRate: 18.0,
        tdsRate: 1.0,
        tcsRate: 1.0,
        shippingRate: 70,
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31'
      },
      {
        id: 'agree-5',
        marketplaceName: 'Jiomart',
        commissionPct: 10.0,
        discountPct: 3.0,
        gstRate: 18.0,
        tdsRate: 1.0,
        tcsRate: 1.0,
        shippingRate: 45,
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31'
      }
    ];

    const files: UploadedFile[] = [
      {
        id: 'file-1',
        fileName: 'client_sales_june2026.csv',
        fileType: 'CSV',
        sourceType: 'Client Sales',
        uploadDate: '2026-06-25T14:30:00Z',
        userId: 'user-2',
        userName: 'Priya Sharma',
        status: 'Completed',
        rowCount: 250
      },
      {
        id: 'file-2',
        fileName: 'marketplace_settlement_june2026.xlsx',
        fileType: 'Excel',
        sourceType: 'Marketplace Settlement',
        uploadDate: '2026-06-25T14:35:00Z',
        userId: 'user-2',
        userName: 'Priya Sharma',
        status: 'Completed',
        rowCount: 247
      },
      {
        id: 'file-3',
        fileName: 'bank_statement_june2026.csv',
        fileType: 'CSV',
        sourceType: 'Bank Statement',
        uploadDate: '2026-06-25T14:40:00Z',
        userId: 'user-2',
        userName: 'Priya Sharma',
        status: 'Completed',
        rowCount: 245
      }
    ];

    const columnMappings: ColumnMapping[] = [
      { id: 'map-1', fileId: 'file-1', originalColumn: 'Invoice No', mappedField: 'invoiceNo', confidenceScore: 0.98, confirmedByUser: true },
      { id: 'map-2', fileId: 'file-1', originalColumn: 'Order ID', mappedField: 'orderId', confidenceScore: 0.99, confirmedByUser: true },
      { id: 'map-3', fileId: 'file-1', originalColumn: 'SKU Code', mappedField: 'sku', confidenceScore: 0.95, confirmedByUser: true },
      { id: 'map-4', fileId: 'file-1', originalColumn: 'Product Title', mappedField: 'productName', confidenceScore: 0.92, confirmedByUser: true },
      { id: 'map-5', fileId: 'file-1', originalColumn: 'Marketplace Portal', mappedField: 'marketplace', confidenceScore: 0.96, confirmedByUser: true },
      { id: 'map-6', fileId: 'file-1', originalColumn: 'Invoice Date', mappedField: 'invoiceDate', confidenceScore: 0.97, confirmedByUser: true },
      { id: 'map-7', fileId: 'file-1', originalColumn: 'Sale Price', mappedField: 'grossAmount', confidenceScore: 0.94, confirmedByUser: true }
    ];

    const clientTransactions: ClientTransaction[] = [];
    const settlements: MarketplaceSettlement[] = [];
    const bankTransactions: BankTransaction[] = [];
    const results: ReconciliationResult[] = [];

    const marketplaces = ['Amazon', 'Flipkart', 'Meesho', 'Myntra', 'Jiomart'];
    const skus = ['SKU-TSHIRT-01', 'SKU-JEANS-02', 'SKU-SHOES-03', 'SKU-HOODIE-04', 'SKU-JACKET-05'];
    const products = ['Classic Crewneck T-Shirt', 'Slim Fit Denim Jeans', 'Active Running Shoes', 'Cosy Pullover Hoodie', 'All-Weather Windbreaker'];

    // Generate 250 records
    // Total 50 per marketplace
    let idx = 0;

    // Define specific counts for mismatches
    const commissionMismatchCount = 15;
    const discountMismatchCount = 10;
    const missingMarketplaceCount = 8;
    const duplicateSettlementCount = 5;
    const gstErrorCount = 7;

    // Tracker counts
    let commCount = 0;
    let discCount = 0;
    let missCount = 0;
    let dupCount = 0;
    let gstCount = 0;

    for (let mIdx = 0; mIdx < marketplaces.length; mIdx++) {
      const marketplace = marketplaces[mIdx];
      const agree = agreements.find(a => a.marketplaceName === marketplace)!;

      for (let i = 1; i <= 50; i++) {
        idx++;
        const invNo = `INV-2026-${1000 + idx}`;
        const ordId = `ORD-${marketplace.toUpperCase().slice(0,3)}-${20000 + idx}`;
        const pIdx = idx % skus.length;
        const sku = skus[pIdx];
        const productName = products[pIdx];
        const date = `2026-06-${String((idx % 25) + 1).padStart(2, '0')}`;

        // Standard gross amounts: 1000, 1500, 2000, 3000, etc.
        const grossAmount = [999, 1499, 1999, 2499, 3499][idx % 5];

        // Agreements Expected
        const expectedDiscount = parseFloat(((grossAmount * agree.discountPct) / 100).toFixed(2));
        const expectedCommission = parseFloat(((grossAmount * agree.commissionPct) / 100).toFixed(2));
        const expectedGst = parseFloat(((expectedCommission * agree.gstRate) / 100).toFixed(2)); // GST on commission service
        const expectedShipping = agree.shippingRate;

        // Formula: Net receivable = Gross - Discount - Commission - GST on commission - Shipping
        const expectedReceivable = parseFloat((grossAmount - expectedDiscount - expectedCommission - expectedGst - expectedShipping).toFixed(2));

        // Create client side invoice
        const clientTx: ClientTransaction = {
          id: `ctx-${idx}`,
          invoiceNo: invNo,
          orderId: ordId,
          sku,
          productName,
          marketplace,
          invoiceDate: date,
          grossAmount,
          expectedDiscount,
          expectedCommission,
          expectedGst,
          expectedShipping,
          expectedReceivable
        };
        clientTransactions.push(clientTx);

        // Determine Match/Mismatch Type
        let status: ReconciliationStatus = 'Matched';
        let actDiscount = expectedDiscount;
        let actCommission = expectedCommission;
        let actGst = expectedGst;
        let actShipping = expectedShipping;
        let actTds = parseFloat(((expectedCommission * agree.tdsRate) / 100).toFixed(2));
        let actTcs = parseFloat(((grossAmount * agree.tcsRate) / 100).toFixed(2));
        
        let customStatus = 'Matched';
        let mismatchFields: string[] = [];
        let aiReason = '';
        let aiSuggestion = '';
        let issueType: ReconciliationResult['issueType'] = 'None';

        if (commCount < commissionMismatchCount && idx % 7 === 1) {
          // Commission error: Marketplace charged more commission
          commCount++;
          status = 'Mismatch';
          issueType = 'Commission Error';
          mismatchFields.push('Commission');
          const overchargePct = agree.commissionPct + 3.0; // charged 3% more
          actCommission = parseFloat(((grossAmount * overchargePct) / 100).toFixed(2));
          actGst = parseFloat(((actCommission * agree.gstRate) / 100).toFixed(2));
          aiReason = `Marketplace charged commission at ${overchargePct}% instead of the agreed contract rate of ${agree.commissionPct}%.`;
          aiSuggestion = `File a dispute claim with ${marketplace} seller support raising an overcharged commission audit. Quote agreement clause 4.2.`;
        } else if (discCount < discountMismatchCount && idx % 7 === 2) {
          // Discount error: Marketplace deducted a higher customer discount or sponsor discount
          discCount++;
          status = 'Mismatch';
          issueType = 'Discount Error';
          mismatchFields.push('Discount');
          // expected discount was e.g. 4%, actual deducted 6% (seller sponsor mistake)
          actDiscount = parseFloat(((grossAmount * (agree.discountPct + 2.0)) / 100).toFixed(2));
          aiReason = `Excessive client-sponsored discount applied. The marketplace deducted ₹${(actDiscount - expectedDiscount).toFixed(2)} extra from your settlement.`;
          aiSuggestion = `Request the marketplace promotion team to reimburse the unapproved sponsored discount. Refer to campaign ticket CAMP-2026-90.`;
        } else if (gstCount < gstErrorCount && idx % 7 === 3) {
          // GST calculation error
          gstCount++;
          status = 'Mismatch';
          issueType = 'GST Error';
          mismatchFields.push('GST');
          actGst = parseFloat((expectedGst * 1.18).toFixed(2)); // 18% over-billing on GST
          aiReason = `GST on platform services calculated incorrectly. Marketplace billed tax at a higher rate.`;
          aiSuggestion = `Cross-verify the monthly tax invoice issued by ${marketplace}. Request a rectified credit note for excess GST under GSTIN regulations.`;
        } else if (missCount < missingMarketplaceCount && idx % 11 === 0) {
          // Missing transaction in marketplace
          missCount++;
          status = 'Missing';
          issueType = 'Missing Payment';
          aiReason = `Invoice exists in Client Sales Ledger, but no settlement record was found from ${marketplace} reports.`;
          aiSuggestion = `Confirm delivery status in ${marketplace} dashboard. If delivered, raise a missing settlement ticket for Order ID ${ordId}.`;
        } else if (dupCount < duplicateSettlementCount && idx % 15 === 0) {
          // Duplicate transaction
          dupCount++;
          status = 'Duplicate';
          issueType = 'Duplicate';
          aiReason = `Multiple identical credit settlements detected for the same Invoice ID in the marketplace report.`;
          aiSuggestion = `Flag for manual check. If duplicate credits occurred, the marketplace may automatically reverse this in the next settlement cycle.`;
        }

        // Settlements & Bank transactions
        const setNo = `SET-IN-${80000 + idx}`;
        const netSettlement = parseFloat((grossAmount - actDiscount - actCommission - actGst - actShipping - actTds - actTcs).toFixed(2));

        if (status !== 'Missing') {
          // Add settlement
          const settlement: MarketplaceSettlement = {
            id: `settle-${idx}`,
            settlementId: setNo,
            invoiceNo: invNo,
            orderId: ordId,
            marketplace,
            settlementDate: date,
            grossAmount,
            actualDiscount: actDiscount,
            actualCommission: actCommission,
            actualGst: actGst,
            actualShipping: actShipping,
            actualTds: actTds,
            actualTcs: actTcs,
            netSettlement
          };
          settlements.push(settlement);

          // Add duplicate settlement row if required
          if (status === 'Duplicate') {
            settlements.push({
              ...settlement,
              id: `settle-dup-${idx}`,
              settlementId: setNo + '-DUP'
            });
          }

          // Bank credit transaction (usually matches netSettlement)
          const bankTxId = `TXN-HDFC-${90000 + idx}`;
          const creditAmount = netSettlement; // match perfectly bank with settlement
          const bankTx: BankTransaction = {
            id: `btx-${idx}`,
            transactionId: bankTxId,
            bankRef: `REF-${99000 + idx}`,
            settlementId: setNo,
            creditDate: date,
            creditAmount,
            narration: `${marketplace} SETTLEMENT CR INNO-${idx}`
          };
          bankTransactions.push(bankTx);

          // If duplicate settlement, duplicate bank credit too
          if (status === 'Duplicate') {
            bankTransactions.push({
              ...bankTx,
              id: `btx-dup-${idx}`,
              transactionId: bankTxId + '-DUP',
              creditAmount
            });
          }
        }

        // Create reconciliation result
        const varianceAmount = status === 'Missing' 
          ? -expectedReceivable 
          : parseFloat((netSettlement - expectedReceivable).toFixed(2));
        
        const variancePct = expectedReceivable === 0 
          ? 0 
          : parseFloat(((varianceAmount / expectedReceivable) * 100).toFixed(2));

        const result: ReconciliationResult = {
          id: `res-${idx}`,
          invoiceNo: invNo,
          orderId: ordId,
          marketplace,
          clientTxId: `ctx-${idx}`,
          settlementId: status !== 'Missing' ? `settle-${idx}` : undefined,
          bankTxId: status !== 'Missing' ? `btx-${idx}` : undefined,
          status,
          invoiceAmount: grossAmount,
          varianceAmount,
          variancePct,
          mismatchFields,
          aiReason: aiReason || 'Calculations match expected parameters of the marketplace agreement.',
          aiSuggestion: aiSuggestion || 'No action required. Transaction fully reconciled.',
          issueType,
          createdAt: new Date().toISOString()
        };

        results.push(result);
      }
    }

    const auditLogs: AuditLog[] = [
      {
        id: 'log-1',
        userId: 'user-2',
        userName: 'Priya Sharma',
        action: 'System Seed',
        entity: 'Database',
        entityId: 'system',
        timestamp: new Date().toISOString(),
        ipAddress: '127.0.0.1'
      }
    ];

    this.instance = {
      users,
      agreements,
      files,
      columnMappings,
      clientTransactions,
      settlements,
      bankTransactions,
      results,
      auditLogs
    };

    this.save();
    console.log(`Seeding complete. Generated ${clientTransactions.length} invoices, ${settlements.length} settlements, ${bankTransactions.length} bank transactions.`);
  }

  // Audit Helper
  static logAction(userId: string, userName: string, action: string, entity: string, entityId: string, ip: string = '127.0.0.1'): void {
    const db = this.get();
    const log: AuditLog = {
      id: `log-${Date.now()}`,
      userId,
      userName,
      action,
      entity,
      entityId,
      timestamp: new Date().toISOString(),
      ipAddress: ip
    };
    db.auditLogs.unshift(log); // newest first
    this.save();
  }
}
