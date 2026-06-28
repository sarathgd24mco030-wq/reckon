export type UserRole = 'Admin' | 'Finance Manager' | 'Accountant' | 'Auditor';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface MarketplaceAgreement {
  id: string;
  marketplaceName: string;
  commissionPct: number;
  discountPct: number;
  gstRate: number;
  tdsRate: number;
  tcsRate: number;
  shippingRate: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface UploadedFile {
  id: string;
  fileName: string;
  fileType: 'Excel' | 'CSV';
  sourceType: 'Client Sales' | 'Marketplace Settlement' | 'Bank Statement';
  uploadDate: string;
  userId: string;
  userName: string;
  status: 'Processing' | 'Mapped' | 'Completed' | 'Failed';
  rowCount: number;
}

export interface ColumnMapping {
  id: string;
  fileId: string;
  originalColumn: string;
  mappedField: string;
  confidenceScore: number;
  confirmedByUser: boolean;
}

export interface ClientTransaction {
  id: string;
  invoiceNo: string;
  orderId: string;
  sku: string;
  productName: string;
  marketplace: string;
  invoiceDate: string;
  grossAmount: number;
  expectedDiscount: number;
  expectedCommission: number;
  expectedGst: number;
  expectedShipping: number;
  expectedReceivable: number;
}

export interface MarketplaceSettlement {
  id: string;
  settlementId: string;
  invoiceNo: string;
  orderId: string;
  marketplace: string;
  settlementDate: string;
  grossAmount: number;
  actualDiscount: number;
  actualCommission: number;
  actualGst: number;
  actualShipping: number;
  actualTds: number;
  actualTcs: number;
  netSettlement: number;
}

export interface BankTransaction {
  id: string;
  transactionId: string;
  bankRef: string;
  settlementId: string;
  creditDate: string;
  creditAmount: number;
  narration: string;
}

export type ReconciliationStatus = 'Matched' | 'Mismatch' | 'Missing' | 'Duplicate';

export interface VarianceDetail {
  fieldName: string;
  expectedValue: number | string;
  actualValue: number | string;
  differenceAmount: number;
  differencePct: number;
}

export interface ReconciliationResult {
  id: string;
  invoiceNo: string;
  orderId: string;
  marketplace: string;
  clientTxId?: string;
  settlementId?: string;
  bankTxId?: string;
  status: ReconciliationStatus;
  invoiceAmount: number;
  varianceAmount: number;
  variancePct: number;
  mismatchFields: string[]; // e.g. ['commission', 'discount']
  aiReason?: string;
  aiSuggestion?: string;
  issueType?: 'Commission Error' | 'Discount Error' | 'Missing Payment' | 'Duplicate' | 'Return Dispute' | 'GST Error' | 'Shipping Error' | 'None';
  disputeLetter?: string;
  emailDraft?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId: string;
  timestamp: string;
  ipAddress: string;
}

export interface DashboardStats {
  totalRecordsProcessed: number;
  matchedCount: number;
  matchedPct: number;
  mismatchedCount: number;
  mismatchedPct: number;
  missingCount: number;
  duplicateCount: number;
  totalExpectedReceivable: number;
  totalActualSettlement: number;
  totalVariance: number;
  recoveryPotential: number;
}
