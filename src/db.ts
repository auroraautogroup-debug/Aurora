import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  addDoc,
} from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "./firebase";
import {
  Vehicle,
  VehicleExpense,
  TestDriveRequest,
  CustomerInquiry,
  VehicleSale,
  Invoice,
  UserProfile,
} from "./types";

// Helper to convert Firestore dates
const nowISO = () => new Date().toISOString();

// ==========================================
// USER PROFILES
// ==========================================
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function getUserProfileByEmail(email: string): Promise<UserProfile | null> {
  const path = "users";
  try {
    const colRef = collection(db, "users");
    const q = query(colRef, where("email", "==", email.trim().toLowerCase()));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data() as UserProfile;
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    await setDoc(doc(db, "users", profile.uid), profile);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const path = "users";
  try {
    const snap = await getDocs(collection(db, "users"));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateUserProfile(
  uid: string,
  data: Partial<UserProfile>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, "users", uid), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteUserProfile(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, "users", uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ==========================================
// VEHICLES
// ==========================================
export async function getVehicles(includePrivate = false): Promise<Vehicle[]> {
  const path = "vehicles";
  try {
    const colRef = collection(db, "vehicles");
    let q;
    if (includePrivate) {
      q = query(colRef, orderBy("createdAt", "desc"));
    } else {
      q = query(
        colRef,
        where("status", "==", "Available For Sale"),
        orderBy("createdAt", "desc")
      );
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id }) as Vehicle);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getVehicle(id: string): Promise<Vehicle | null> {
  const path = `vehicles/${id}`;
  try {
    const snap = await getDoc(doc(db, "vehicles", id));
    if (snap.exists()) {
      return { ...(snap.data() as Record<string, any>), id: snap.id } as Vehicle;
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function addVehicle(
  vehicle: Omit<Vehicle, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const path = "vehicles";
  try {
    const colRef = collection(db, "vehicles");
    const docRef = doc(colRef); // Pre-generate ID
    const newVehicle: Vehicle = {
      ...vehicle,
      id: docRef.id,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    await setDoc(docRef, newVehicle);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateVehicle(
  id: string,
  data: Partial<Vehicle>
): Promise<void> {
  const path = `vehicles/${id}`;
  try {
    await updateDoc(doc(db, "vehicles", id), {
      ...data,
      updatedAt: nowISO(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteVehicle(id: string): Promise<void> {
  const path = `vehicles/${id}`;
  try {
    await deleteDoc(doc(db, "vehicles", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ==========================================
// VEHICLE EXPENSES
// ==========================================
export async function getExpenses(): Promise<VehicleExpense[]> {
  const path = "expenses";
  try {
    const snap = await getDocs(collection(db, "expenses"));
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id }) as VehicleExpense);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addExpense(
  expense: Omit<VehicleExpense, "id" | "createdAt">
): Promise<string> {
  const path = "expenses";
  try {
    const col = collection(db, "expenses");
    const docRef = doc(col);
    const newExpense: VehicleExpense = {
      ...expense,
      id: docRef.id,
      createdAt: nowISO(),
    };
    await setDoc(docRef, newExpense);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteExpense(id: string): Promise<void> {
  const path = `expenses/${id}`;
  try {
    await deleteDoc(doc(db, "expenses", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateExpense(
  id: string,
  data: Partial<VehicleExpense>
): Promise<void> {
  const path = `expenses/${id}`;
  try {
    await updateDoc(doc(db, "expenses", id), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}


// ==========================================
// TEST DRIVES
// ==========================================
export async function getTestDriveRequests(): Promise<TestDriveRequest[]> {
  const path = "testDriveRequests";
  try {
    const q = query(
      collection(db, "testDriveRequests"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id }) as TestDriveRequest);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addTestDriveRequest(
  req: Omit<TestDriveRequest, "id" | "status" | "createdAt" | "updatedAt">
): Promise<string> {
  const path = "testDriveRequests";
  try {
    const col = collection(db, "testDriveRequests");
    const docRef = doc(col);
    const newReq: TestDriveRequest = {
      ...req,
      id: docRef.id,
      status: "Pending",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    await setDoc(docRef, newReq);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateTestDriveRequestStatus(
  id: string,
  status: TestDriveRequest["status"]
): Promise<void> {
  const path = `testDriveRequests/${id}`;
  try {
    await updateDoc(doc(db, "testDriveRequests", id), {
      status,
      updatedAt: nowISO(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteTestDriveRequest(id: string): Promise<void> {
  const path = `testDriveRequests/${id}`;
  try {
    await deleteDoc(doc(db, "testDriveRequests", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ==========================================
// CUSTOMER INQUIRIES
// ==========================================
export async function getCustomerInquiries(): Promise<CustomerInquiry[]> {
  const path = "customerInquiries";
  try {
    const q = query(
      collection(db, "customerInquiries"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id }) as CustomerInquiry);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addCustomerInquiry(
  inquiry: Omit<CustomerInquiry, "id" | "status" | "createdAt">
): Promise<string> {
  const path = "customerInquiries";
  try {
    const col = collection(db, "customerInquiries");
    const docRef = doc(col);
    const newInq: CustomerInquiry = {
      ...inquiry,
      id: docRef.id,
      status: "Pending",
      createdAt: nowISO(),
    };
    await setDoc(docRef, newInq);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateCustomerInquiryStatus(
  id: string,
  status: CustomerInquiry["status"]
): Promise<void> {
  const path = `customerInquiries/${id}`;
  try {
    await updateDoc(doc(db, "customerInquiries", id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCustomerInquiry(id: string): Promise<void> {
  const path = `customerInquiries/${id}`;
  try {
    await deleteDoc(doc(db, "customerInquiries", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateCustomerInquiry(
  id: string,
  data: Partial<CustomerInquiry>
): Promise<void> {
  const path = `customerInquiries/${id}`;
  try {
    await updateDoc(doc(db, "customerInquiries", id), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}


// ==========================================
// SALES RECORDS
// ==========================================
export async function getSales(): Promise<VehicleSale[]> {
  const path = "sales";
  try {
    const snap = await getDocs(collection(db, "sales"));
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id }) as VehicleSale);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addSale(
  sale: Omit<VehicleSale, "id" | "createdAt">
): Promise<string> {
  const path = "sales";
  try {
    // Record sale
    const col = collection(db, "sales");
    const docRef = doc(col);
    const newSale: VehicleSale = {
      ...sale,
      id: docRef.id,
      createdAt: nowISO(),
    };
    await setDoc(docRef, newSale);

    // Also update target vehicle status to "Sold" synchronously
    await updateVehicle(sale.vehicleId, { status: "Sold" });

    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteSale(id: string): Promise<void> {
  const path = `sales/${id}`;
  try {
    await deleteDoc(doc(db, "sales", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateSale(
  id: string,
  data: Partial<VehicleSale>
): Promise<void> {
  const path = `sales/${id}`;
  try {
    await updateDoc(doc(db, "sales", id), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}


// ==========================================
// INVOICES (Printable receipt of selling)
// ==========================================
export async function getInvoices(): Promise<Invoice[]> {
  const path = "invoices";
  try {
    const snap = await getDocs(collection(db, "invoices"));
    return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id }) as Invoice);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addInvoice(
  invoice: Omit<Invoice, "id" | "createdAt">
): Promise<string> {
  const path = "invoices";
  try {
    const col = collection(db, "invoices");
    const docRef = doc(col);
    const newInvoice: Invoice = {
      ...invoice,
      id: docRef.id,
      createdAt: nowISO(),
    };
    await setDoc(docRef, newInvoice);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}
