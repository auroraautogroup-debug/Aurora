export interface DealershipInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export const AURORA_DEALERSHIP: DealershipInfo = {
  name: "Aurora Auto Group Corporation",
  address: "95 Hodgson Road, Fredericton, NB, Canada",
  phone: "506-230-9390",
  email: "Aurora.auto.group@gmail.com",
};

export type UserRole = "OWNER" | "EMPLOYEE";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  allowFinancialView?: boolean;
  canAddVehicle?: boolean;
  canEditVehicle?: boolean;
  canRemoveVehicle?: boolean;
  createdAt: string;
}

export type VehicleStatus =
  | "In Stock"
  | "Repairing"
  | "Ready For Sale"
  | "Available For Sale"
  | "Reserved"
  | "Sold"
  | "Hidden";

export interface Vehicle {
  id: string;
  vin: string;
  stockNumber: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  mileage: number;
  exteriorColor: string;
  interiorColor: string;
  engine: string;
  transmission: string;
  fuelType: string;
  drivetrain: string;
  purchaseDate: string;
  purchasePrice: number;
  source: string;
  auctionInfo?: string;
  status: VehicleStatus;
  images: string[];
  mainImage: string;
  internalNotes?: string;
  publicDescription?: string;
  retailPrice?: number;
  auctionFee?: number;
  transportFee?: number;
  handlingFee?: number;
  gasOrEvChargeFee?: number;
  taxRateChoice?: number;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseType =
  | "transportation"
  | "repair"
  | "parts"
  | "inspection"
  | "detailing"
  | "registration"
  | "other";

export interface VehicleExpense {
  id: string;
  vehicleId: string;
  type: ExpenseType;
  amount: number;
  description: string;
  date: string;
  createdAt: string;
}

export type TestDriveStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export interface TestDriveRequest {
  id: string;
  name: string;
  phone: string;
  email: string;
  preferredDate: string;
  preferredTime: string;
  vehicleId: string;
  vehicleName: string;
  message: string;
  status: TestDriveStatus;
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus = "Pending" | "Read" | "Resolved";

export interface CustomerInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  vehicleId?: string;
  vehicleName?: string;
  date: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface VehicleSale {
  id: string;
  vehicleId: string;
  vehicleName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  saleDate: string;
  sellingPrice: number;
  paymentMethod: string;
  notes?: string;
  profit: number;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  saleId: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  vehicleYear: number;
  vehicleMake: string;
  vehicleModel: string;
  vehicleVIN: string;
  salePrice: number;
  taxes: number;
  fees: number;
  total: number;
  paymentMethod: string;
  createdAt: string;

  // Additional billing/invoice PDF form parameters
  customerAddress?: string;
  customerCity?: string;
  customerProvince?: string;
  customerPostalCode?: string;
  vehicleStock?: string;
  vehicleOdometer?: string;
  vehicleColor?: string;
  dealerCode?: string;
  licenseNumber?: string;
  lineItems?: Array<{ description: string; qty: string; unitPrice: string }>;
  customNotes?: string;
  dealerSignDate?: string;
  buyerSignDate?: string;
  licensingFee?: number;
  tradeInAllowance?: number;
  warrantyPrice?: number;
  taxRate?: number;
  isPaid?: boolean;
}
