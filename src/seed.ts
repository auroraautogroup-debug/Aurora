import { addVehicle, getVehicles, saveUserProfile, getUserProfile } from "./db";
import { Vehicle } from "./types";

const INITIAL_VEHICLES: Omit<Vehicle, "id" | "createdAt" | "updatedAt">[] = [
  {
    vin: "1HGCP2F8XJA001923",
    stockNumber: "A2601",
    year: 2021,
    make: "Mercedes-Benz",
    model: "C-Class",
    trim: "C 300 4MATIC",
    mileage: 38200,
    exteriorColor: "Obsidian Black Metallic",
    interiorColor: "Cranberry Red Leather",
    engine: "2.0L I4 Turbocharged",
    transmission: "9-Speed Automatic",
    fuelType: "Premium Unleaded",
    drivetrain: "AWD (4MATIC)",
    purchaseDate: "2026-05-10",
    purchasePrice: 28500,
    source: "Adesa Montreal Auto Auction",
    status: "Available For Sale",
    images: [
      "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=800&auto=format&fit=crop",
    ],
    mainImage: "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=800&auto=format&fit=crop",
    internalNotes: "Purchased from lease-return auction. Light bumper scratch repaired. Perfect service records.",
    publicDescription: "Exquisite Mercedes C 300 in pristine condition. Adorned with luxury cranberry red interior, panoramic glass sunroof, active brake assist, and a responsive turbcharged engine. Certified clean title, single-owner NB local trade-in.",
  },
  {
    vin: "5NPE24AF3HH281002",
    stockNumber: "A2602",
    year: 2022,
    make: "Tesla",
    model: "Model Y",
    trim: "Long Range AWD",
    mileage: 24500,
    exteriorColor: "Pearl White Multi-Coat",
    interiorColor: "All Black Premium",
    engine: "Dual Motor Electric",
    transmission: "Single-Speed Automatic",
    fuelType: "Electric",
    drivetrain: "AWD",
    purchaseDate: "2026-05-15",
    purchasePrice: 34000,
    source: "Manheim Toronto",
    status: "Available For Sale",
    images: [
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=800&auto=format&fit=crop",
    ],
    mainImage: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=800&auto=format&fit=crop",
    internalNotes: "Excellent condition battery pack, state of health: 96%. Full self driving compute enabled but not paid.",
    publicDescription: "Eco-friendly, modern elegance. Extremely efficient Tesla Model Y Long Range. Offers Autopilot suite, luxurious panoramic glass roof, fast charging support, and breathtaking acceleration. Ideal family cruiser.",
  },
  {
    vin: "1FA6P8CF4H5120399",
    stockNumber: "A2603",
    year: 2019,
    make: "Ford",
    model: "Mustang",
    trim: "GT Premium Fastback",
    mileage: 49000,
    exteriorColor: "Oxford White",
    interiorColor: "Midnight Black Leather",
    engine: "5.0L V8",
    transmission: "6-Speed Manual",
    fuelType: "Regular",
    drivetrain: "RWD",
    purchaseDate: "2026-04-12",
    purchasePrice: 24000,
    source: "Local Trade-in (Fredericton)",
    status: "Available For Sale",
    images: [
      "https://images.unsplash.com/photo-1611245366401-447b85dc02ff?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=800&auto=format&fit=crop",
    ],
    mainImage: "https://images.unsplash.com/photo-1611245366401-447b85dc02ff?q=80&w=800&auto=format&fit=crop",
    internalNotes: "Previous owner added performance Roush exhaust. Inspected and certified sound drivetrain.",
    publicDescription: "Pure american raw muscle. Ford Mustang GT Premium featuring the legendary Coyote V8 paired with a crisp 6-speed manual gearbox. Loaded with digital gauge display, customized driving modes, and active mechanical sound selection.",
  },
  {
    vin: "4T1BF1FK7JU048221",
    stockNumber: "A2604",
    year: 2020,
    make: "Toyota",
    model: "Camry",
    trim: "SE Sport",
    mileage: 62000,
    exteriorColor: "Celestial Silver Metallic",
    interiorColor: "Black SofTex Sport",
    engine: "2.5L 4-Cylinder",
    transmission: "8-Speed Shiftable Automatic",
    fuelType: "Regular",
    drivetrain: "FWD",
    purchaseDate: "2026-05-18",
    purchasePrice: 16500,
    source: "Local Trade-in (Oromocto)",
    status: "Available For Sale",
    images: [
      "https://images.unsplash.com/photo-1621007947382-cc347941150e?q=80&w=800&auto=format&fit=crop",
    ],
    mainImage: "https://images.unsplash.com/photo-1621007947382-cc347941150e?q=80&w=800&auto=format&fit=crop",
    internalNotes: "Standard reconditioning including full synthetic oil swap, dynamic front brake shoes, and detailing.",
    publicDescription: "The absolute gold standard of bulletproof reliability. This Camry SE combines sporty styling cues, customized body trim, and unparalleled fuel consumption rates. Outfitted with safety sense lane centering features.",
  },
  {
    vin: "SALWR2V4XLA482901",
    stockNumber: "A2605",
    year: 2018,
    make: "Land Rover",
    model: "Range Rover Velar",
    trim: "R-Dynamic S",
    mileage: 78000,
    exteriorColor: "Silicon Silver Premium",
    interiorColor: "Ebony Perforated Leather",
    engine: "3.0L V6 Supercharged",
    transmission: "8-Speed Shiftable Automatic",
    fuelType: "Premium Unleaded",
    drivetrain: "AWD",
    purchaseDate: "2026-06-01",
    purchasePrice: 22000,
    source: "Adesa Auction Halifax",
    status: "Repairing", // Private status
    images: [
      "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
    ],
    mainImage: "https://images.unsplash.com/photo-1508974239320-0a029497e820?q=80&w=800&auto=format&fit=crop",
    internalNotes: "Air suspension compressor being replaced under safety warranty. Do not display publicly until completed.",
    publicDescription: "A masterful luxury cruiser fusing futuristic styling with outstanding all-terrain capability. Features deployable door handles, high-definition dual touchscreens, and supercharged touring mechanics.",
  }
];

export async function seedDatabase() {
  try {
    const existingVehicles = await getVehicles(true);
    if (existingVehicles && existingVehicles.length > 0) {
      console.log("Database already has vehicles. Skipping seed.");
      return;
    }
    console.log("Seeding initial inventory...");
    for (const v of INITIAL_VEHICLES) {
      await addVehicle(v);
    }
    console.log("Seed complete.");
  } catch (err) {
    console.error("Error seeding database: ", err);
  }
}

// In standard preview mode, user doesn't have an auth record on boot
// We will set up mock demo logins inside the login form to allow easy testing.
export async function createDemoProfiles(uid: string, email: string, role: "OWNER" | "EMPLOYEE", name: string) {
  try {
    const existing = await getUserProfile(uid);
    if (!existing) {
      await saveUserProfile({
        uid,
        email,
        displayName: name,
        role,
        allowFinancialView: true,
        createdAt: new Date().toISOString(),
      });
      console.log(`Demo profile created for ${email}`);
    }
  } catch (err) {
    console.warn("Could not create demo profile: ", err);
  }
}
