export type WorkerStatus = "Available" | "Reserved" | "Assigned" | "Busy" | "Offline";
export type RequestStatus =
  "New Requests" | "Under Review" | "Offer Sent" | "Accepted" | "Rejected" | "Expired";
export type Service = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  included: string;
  excluded: string;
  requirements: string;
  pricing: "Fixed Price" | "Variable Price";
  price: number;
  active: boolean;
  days: string[];
  hours: string;
  demand: number;
  image: string;
};
export type Worker = {
  id: string;
  name: string;
  category: string;
  skills: string;
  experience: number;
  rating: number;
  jobs: number;
  status: WorkerStatus;
  phone: string;
  area: string;
  initials: string;
};
export type Request = {
  id: string;
  customer: string;
  initials: string;
  category: string;
  subcategory: string;
  serviceId: string;
  problem: string;
  address: string;
  time: string;
  status: RequestStatus;
  requirements: string;
  symptoms: string;
  instructions: string;
};
export type Offer = {
  id: string;
  requestId: string;
  workerId: string;
  price: number;
  notes: string;
  status: "Reserved" | "Pending" | "Accepted" | "Rejected" | "Expired";
  reservedAt: number;
  deadline: number;
  sentAt: number | null;
  history: string[];
};
export type Notice = {
  id: string;
  text: string;
  detail: string;
  type: "request" | "offer" | "verification" | "penalty";
  related: string;
  read: boolean;
  time: string;
};
export type DocumentRecord = {
  id: string;
  name: string;
  type: string;
  status: string;
  ocr: string;
  date: string;
  reason: string;
  extracted: { name: string; cnic: string; address: string };
  files: string[];
};
export type Penalty = {
  id: string;
  type: string;
  description: string;
  requestId: string;
  date: string;
  amount: number;
  status: string;
  explanation: string;
};
export type Profile = {
  name: string;
  owner: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  hours: string;
  image: string;
};
export type State = {
  services: Service[];
  workers: Worker[];
  requests: Request[];
  offers: Offer[];
  notices: Notice[];
  documents: DocumentRecord[];
  penalties: Penalty[];
  profile: Profile;
  online: boolean;
  responseSeconds: number;
  settings: Record<string, boolean>;
  loggedIn: boolean;
};
export const categories = [
  "Plumbing",
  "Electrical",
  "AC Repair",
  "Cleaning",
  "Carpentry",
  "Appliance Repair",
];
export const money = (n: number) => `PKR ${n.toLocaleString("en-PK")}`;
export function initialState(): State {
  const services: Service[] = [
    {
      id: "S-001",
      name: "Leak & Pipe Repair",
      category: "Plumbing",
      subcategory: "Pipe Repair",
      description: "Reliable repairs for leaking pipes, taps, and water fittings.",
      price: 1500,
      pricing: "Fixed Price",
      demand: 86,
    },
    {
      id: "S-002",
      name: "Electrical Repair",
      category: "Electrical",
      subcategory: "Wiring & Switches",
      description: "Safe troubleshooting for wiring, switches, and electrical faults.",
      price: 2000,
      pricing: "Variable Price",
      demand: 72,
    },
    {
      id: "S-003",
      name: "AC Service & Repair",
      category: "AC Repair",
      subcategory: "AC Maintenance",
      description: "Professional cleaning, diagnostics, and air conditioner maintenance.",
      price: 3500,
      pricing: "Variable Price",
      demand: 94,
    },
    {
      id: "S-004",
      name: "Home Deep Cleaning",
      category: "Cleaning",
      subcategory: "Deep Cleaning",
      description: "A thorough refresh for your home, including kitchens and bathrooms.",
      price: 5000,
      pricing: "Fixed Price",
      demand: 64,
    },
    {
      id: "S-005",
      name: "Furniture Repair",
      category: "Carpentry",
      subcategory: "Furniture Repair",
      description: "Expert repairs for doors, cabinets, and wooden furniture.",
      price: 2500,
      pricing: "Variable Price",
      demand: 42,
    },
    {
      id: "S-006",
      name: "Appliance Inspection",
      category: "Appliance Repair",
      subcategory: "Appliance Inspection",
      description: "Diagnostic inspections for washing machines and refrigerators.",
      price: 1800,
      pricing: "Fixed Price",
      demand: 58,
    },
  ].map((s) => ({
    ...s,
    pricing: s.pricing as Service["pricing"],
    included: "Inspection, standard labor, and a basic safety check.",
    excluded: "Replacement parts and additional work outside the agreed scope.",
    requirements: "Access to the work area and a responsible adult present.",
    active: s.id !== "S-005",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    hours: "09:00 – 18:00",
    image: "",
  }));
  return {
    services,
    workers: [
      {
        id: "W-01",
        name: "Muhammad Ali",
        initials: "MA",
        category: "Plumbing",
        skills: "Pipe repair · Tap installation",
        experience: 6,
        rating: 4.9,
        jobs: 124,
        status: "Available",
        phone: "0300-1234567",
        area: "F-10, Islamabad",
      },
      {
        id: "W-02",
        name: "Usman Khan",
        initials: "UK",
        category: "Electrical",
        skills: "Wiring · Electrical troubleshooting",
        experience: 8,
        rating: 4.8,
        jobs: 186,
        status: "Available",
        phone: "0333-2345678",
        area: "G-9, Islamabad",
      },
      {
        id: "W-03",
        name: "Bilal Ahmed",
        initials: "BA",
        category: "AC Repair",
        skills: "AC service · Cooling systems",
        experience: 5,
        rating: 4.9,
        jobs: 98,
        status: "Available",
        phone: "0312-3456789",
        area: "F-11, Islamabad",
      },
      {
        id: "W-04",
        name: "Hassan Raza",
        initials: "HR",
        category: "Cleaning",
        skills: "Deep cleaning · Sanitization",
        experience: 4,
        rating: 4.7,
        jobs: 76,
        status: "Assigned",
        phone: "0301-4567890",
        area: "I-8, Islamabad",
      },
      {
        id: "W-05",
        name: "Imran Shah",
        initials: "IS",
        category: "Plumbing",
        skills: "Pipe repair · Drainage",
        experience: 7,
        rating: 4.8,
        jobs: 153,
        status: "Busy",
        phone: "0345-5678901",
        area: "G-10, Islamabad",
      },
      {
        id: "W-06",
        name: "Faisal Malik",
        initials: "FM",
        category: "Carpentry",
        skills: "Cabinets · Furniture repair",
        experience: 10,
        rating: 4.6,
        jobs: 210,
        status: "Offline",
        phone: "0321-6789012",
        area: "F-8, Islamabad",
      },
      {
        id: "W-07",
        name: "Adeel Farooq",
        initials: "AF",
        category: "Appliance Repair",
        skills: "Refrigerators · Washing machines",
        experience: 5,
        rating: 4.8,
        jobs: 92,
        status: "Available",
        phone: "0302-7890123",
        area: "G-11, Islamabad",
      },
      {
        id: "W-08",
        name: "Sajid Mehmood",
        initials: "SM",
        category: "Cleaning",
        skills: "Home cleaning · Floor care",
        experience: 3,
        rating: 4.7,
        jobs: 63,
        status: "Available",
        phone: "0334-8901234",
        area: "I-8, Islamabad",
      },
    ],
    requests: [
      {
        id: "REQ-1042",
        customer: "Ayesha Khan",
        initials: "AK",
        category: "Plumbing",
        subcategory: "Pipe Repair",
        serviceId: "S-001",
        problem:
          "Kitchen sink pipe is leaking. Water is collecting under the cabinet and the leak gets worse when the tap is running.",
        address: "House 24, Street 6, F-10/2, Islamabad",
        time: "5 min ago",
        status: "New Requests",
        requirements: "Inspect the kitchen sink and repair the leaking connection.",
        symptoms: "Water pooling under sink; dripping at pipe joint.",
        instructions: "Please call when you arrive. Parking is available outside.",
      },
      {
        id: "REQ-1041",
        customer: "Omar Farooq",
        initials: "OF",
        category: "Electrical",
        subcategory: "Wiring & Switches",
        serviceId: "S-002",
        problem: "Living room switches are not working. Need an electrician to check the wiring.",
        address: "House 12, Street 3, G-9/1, Islamabad",
        time: "12 min ago",
        status: "New Requests",
        requirements: "Inspect wiring and replace damaged switches if needed.",
        symptoms: "Two switches unresponsive.",
        instructions: "Main power panel is near the entrance.",
      },
      {
        id: "REQ-1040",
        customer: "Fatima Zahra",
        initials: "FZ",
        category: "AC Repair",
        subcategory: "AC Maintenance",
        serviceId: "S-003",
        problem: "AC is running but not cooling properly. It also makes an unusual noise.",
        address: "Apartment 8, F-11 Markaz, Islamabad",
        time: "24 min ago",
        status: "New Requests",
        requirements: "Diagnose cooling issue and inspect indoor unit.",
        symptoms: "Weak cooling; unusual fan noise.",
        instructions: "One 1.5-ton split AC in the bedroom.",
      },
      {
        id: "REQ-1039",
        customer: "Hamza Malik",
        initials: "HM",
        category: "Cleaning",
        subcategory: "Deep Cleaning",
        serviceId: "S-004",
        problem: "Looking for a complete deep cleaning of a 3-bedroom apartment.",
        address: "Apartment 15, I-8/2, Islamabad",
        time: "38 min ago",
        status: "Under Review",
        requirements: "Three bedrooms, two bathrooms, and a kitchen.",
        symptoms: "",
        instructions: "Cleaning supplies should be brought by the worker.",
      },
      {
        id: "REQ-1038",
        customer: "Sara Ahmed",
        initials: "SA",
        category: "Appliance Repair",
        subcategory: "Appliance Inspection",
        serviceId: "S-006",
        problem: "Washing machine stops during the spin cycle.",
        address: "House 42, G-11/3, Islamabad",
        time: "1 hr ago",
        status: "New Requests",
        requirements: "Inspect a front-loading washing machine.",
        symptoms: "Spin cycle stops; error on display.",
        instructions: "Please inspect before ordering any parts.",
      },
    ],
    offers: [],
    notices: [
      {
        id: "N-1",
        text: "New plumbing request received",
        detail: "Ayesha Khan needs help with a leaking kitchen pipe.",
        type: "request",
        related: "REQ-1042",
        read: false,
        time: "5 min ago",
      },
      {
        id: "N-2",
        text: "New electrical request received",
        detail: "Omar Farooq requested an electrical repair.",
        type: "request",
        related: "REQ-1041",
        read: false,
        time: "12 min ago",
      },
      {
        id: "N-3",
        text: "Utility bill requires manual review",
        detail: "The address could not be clearly extracted.",
        type: "verification",
        related: "D-2",
        read: false,
        time: "1 hr ago",
      },
      {
        id: "N-4",
        text: "CNIC verification completed",
        detail: "Your identity document has been verified in this demo.",
        type: "verification",
        related: "D-1",
        read: true,
        time: "Yesterday",
      },
      {
        id: "N-5",
        text: "Penalty review available",
        detail: "You can submit an explanation for PEN-002.",
        type: "penalty",
        related: "PEN-002",
        read: true,
        time: "Yesterday",
      },
    ],
    documents: [
      {
        id: "D-1",
        name: "National Identity Card",
        type: "CNIC",
        status: "Verified",
        ocr: "Information Matched",
        date: "Dec 02, 2026",
        reason: "",
        extracted: {
          name: "Ahmed Hassan",
          cnic: "61101-1234567-1",
          address: "F-10 Markaz, Islamabad",
        },
        files: ["cnic-front.jpg", "cnic-back.jpg"],
      },
      {
        id: "D-2",
        name: "Utility Bill",
        type: "Utility Bill",
        status: "Manual Review Required",
        ocr: "Low Image Quality",
        date: "Dec 04, 2026",
        reason:
          "The address is unclear. Please upload a sharper copy or wait for administrator review.",
        extracted: {
          name: "Ahmed Hassan",
          cnic: "Not applicable",
          address: "F-10, Islamabad (partial)",
        },
        files: ["utility-bill.pdf"],
      },
      {
        id: "D-3",
        name: "Business Registration",
        type: "Business Registration",
        status: "Not Submitted",
        ocr: "Not processed",
        date: "—",
        reason: "Upload your business registration document.",
        extracted: { name: "", cnic: "", address: "" },
        files: [],
      },
    ],
    penalties: [
      {
        id: "PEN-002",
        type: "Repeated cancellations",
        description:
          "Three confirmed jobs were cancelled within a 7-day period. This record is demonstration data.",
        requestId: "REQ-0986",
        date: "Dec 03, 2026",
        amount: 500,
        status: "Issued",
        explanation: "",
      },
      {
        id: "PEN-001",
        type: "Policy violation",
        description:
          "A customer reported a late arrival without prior notification. The review was resolved after an explanation.",
        requestId: "REQ-0942",
        date: "Nov 21, 2026",
        amount: 0,
        status: "Resolved",
        explanation: "A road closure delayed the worker. The customer was subsequently informed.",
      },
    ],
    profile: {
      name: "Ahmed Services",
      owner: "Ahmed Hassan",
      email: "ahmed@prontogo.example",
      phone: "0300-9876543",
      address: "Shop 12, F-10 Markaz, Islamabad",
      description:
        "Your trusted local partner for home repairs and maintenance. Serving Islamabad with skilled professionals and transparent pricing.",
      hours: "Monday – Saturday, 9:00 AM – 6:00 PM",
      image: "",
    },
    online: true,
    responseSeconds: 60,
    settings: { requests: true, offers: true, documents: true, email: false, phoneVisible: false },
    loggedIn: true,
  };
}
export type Action =
  | { type: "reserve"; requestId: string; workerId: string; now: number }
  | { type: "send"; offerId: string; notes: string; price: number; now: number }
  | { type: "respond"; offerId: string; outcome: "Accepted" | "Rejected"; now: number }
  | { type: "tick"; now: number }
  | { type: "review"; requestId: string }
  | { type: "service"; service: Service }
  | { type: "document"; document: DocumentRecord }
  | { type: "appeal"; id: string; explanation: string }
  | { type: "read"; id: string }
  | { type: "readAll" }
  | { type: "profile"; profile: Profile }
  | { type: "online" }
  | { type: "setting"; key: string; value: boolean }
  | { type: "session"; loggedIn: boolean };
export function eligibleWorkers(state: State, request: Request) {
  return state.workers.filter((w) => w.status === "Available" && w.category === request.category);
}
export function matchedRequests(state: State) {
  return state.requests.filter(
    (r) =>
      r.address.includes("Islamabad") &&
      state.services.some(
        (s) => s.id === r.serviceId && s.category === r.category && s.subcategory === r.subcategory,
      ),
  );
}
function notice(
  state: State,
  text: string,
  detail: string,
  related: string,
  type: Notice["type"] = "offer",
): State {
  return {
    ...state,
    notices: [
      {
        id: `N-${state.notices.length + 1}`,
        text,
        detail,
        related,
        type,
        read: false,
        time: "Just now",
      },
      ...state.notices,
    ],
  };
}
function closeOffer(
  state: State,
  offer: Offer,
  status: "Accepted" | "Rejected" | "Expired",
): State {
  const updated = {
    ...state,
    offers: state.offers.map((o) =>
      o.id === offer.id
        ? {
            ...o,
            status,
            history: [
              ...o.history,
              status === "Accepted"
                ? "Customer accepted. Assignment finalized and worker notified."
                : `${status}. Worker reservation released.`,
            ],
          }
        : o,
    ),
    requests: state.requests.map((r) =>
      r.id === offer.requestId ? { ...r, status: status as RequestStatus } : r,
    ),
    workers: state.workers.map((w) =>
      w.id === offer.workerId
        ? { ...w, status: (status === "Accepted" ? "Assigned" : "Available") as WorkerStatus }
        : w,
    ),
  };
  return notice(
    updated,
    status === "Accepted" ? "Worker assignment finalized" : `Offer ${status.toLowerCase()}`,
    `${offer.requestId} · ${status === "Accepted" ? "Customer confirmed the offer. Worker notified." : "Worker is available for another request."}`,
    offer.id,
  );
}
export function providerReducer(state: State, action: Action): State {
  switch (action.type) {
    case "tick": {
      let next = state;
      for (const offer of state.offers) {
        if (offer.status !== "Reserved" && offer.status !== "Pending") continue;
        if (action.now >= offer.deadline) next = closeOffer(next, offer, "Expired");
        else if (
          offer.status === "Reserved" &&
          offer.deadline - action.now <= 10000 &&
          !next.notices.some(
            (n) => n.related === offer.id && n.text === "Worker reservation about to expire",
          )
        )
          next = notice(
            next,
            "Worker reservation about to expire",
            `${offer.requestId} · Less than 10 seconds remain. Send your offer now.`,
            offer.id,
          );
      }
      return next;
    }
    case "reserve": {
      const clean = providerReducer(state, { type: "tick", now: action.now });
      const req = matchedRequests(clean).find((r) => r.id === action.requestId);
      const worker = clean.workers.find((w) => w.id === action.workerId);
      if (
        !req ||
        !worker ||
        !eligibleWorkers(clean, req).some((w) => w.id === worker.id) ||
        req.status === "Accepted" ||
        clean.offers.some(
          (o) => o.requestId === req.id && (o.status === "Reserved" || o.status === "Pending"),
        )
      )
        return clean;
      const service = clean.services.find((s) => s.id === req.serviceId);
      if (!service?.active) return clean;
      const offer: Offer = {
        id: `OFF-${2001 + clean.offers.length}`,
        requestId: req.id,
        workerId: worker.id,
        price: service.price,
        notes: "",
        status: "Reserved",
        reservedAt: action.now,
        deadline: action.now + 30000,
        sentAt: null,
        history: ["Worker manually selected and reserved. Offer must be sent within 30 seconds."],
      };
      return notice(
        {
          ...clean,
          offers: [...clean.offers, offer],
          workers: clean.workers.map((w) =>
            w.id === worker.id ? { ...w, status: "Reserved" } : w,
          ),
          requests: clean.requests.map((r) =>
            r.id === req.id ? { ...r, status: "Under Review" } : r,
          ),
        },
        "Worker reserved",
        `${worker.name} reserved for ${req.id}. Send the offer within 30 seconds.`,
        offer.id,
      );
    }
    case "send": {
      const clean = providerReducer(state, { type: "tick", now: action.now });
      const offer = clean.offers.find((o) => o.id === action.offerId);
      if (
        !offer ||
        offer.status !== "Reserved" ||
        action.now >= offer.deadline ||
        action.price < 0 ||
        !Number.isFinite(action.price)
      )
        return clean;
      const req = clean.requests.find((r) => r.id === offer.requestId);
      const service = clean.services.find((s) => s.id === req?.serviceId);
      if (!service) return clean;
      const price = service.pricing === "Fixed Price" ? service.price : action.price;
      return notice(
        {
          ...clean,
          offers: clean.offers.map((o) =>
            o.id === offer.id
              ? {
                  ...o,
                  status: "Pending",
                  price,
                  notes: action.notes,
                  sentAt: action.now,
                  deadline: action.now + clean.responseSeconds * 1000,
                  history: [...o.history, "Offer sent. Waiting for customer confirmation."],
                }
              : o,
          ),
          requests: clean.requests.map((r) =>
            r.id === req?.id ? { ...r, status: "Offer Sent" } : r,
          ),
        },
        "Offer successfully sent",
        `${offer.requestId} · Waiting for customer confirmation.`,
        offer.id,
      );
    }
    case "respond": {
      const clean = providerReducer(state, { type: "tick", now: action.now });
      const offer = clean.offers.find((o) => o.id === action.offerId);
      return offer?.status === "Pending" ? closeOffer(clean, offer, action.outcome) : clean;
    }
    case "review":
      return {
        ...state,
        requests: state.requests.map((r) =>
          r.id === action.requestId && r.status === "New Requests"
            ? { ...r, status: "Under Review" }
            : r,
        ),
      };
    case "service":
      return {
        ...state,
        services: state.services.some((s) => s.id === action.service.id)
          ? state.services.map((s) => (s.id === action.service.id ? action.service : s))
          : [...state.services, action.service],
      };
    case "document":
      return notice(
        {
          ...state,
          documents: state.documents.map((d) =>
            d.id === action.document.id ? action.document : d,
          ),
        },
        "Document processing completed",
        `${action.document.name}: ${action.document.status}. Simulated OCR result.`,
        action.document.id,
        "verification",
      );
    case "appeal":
      return action.explanation.trim()
        ? notice(
            {
              ...state,
              penalties: state.penalties.map((p) =>
                p.id === action.id && p.status !== "Resolved"
                  ? { ...p, status: "Appealed", explanation: action.explanation }
                  : p,
              ),
            },
            "Penalty explanation submitted",
            "Your explanation is awaiting administrator review.",
            action.id,
            "penalty",
          )
        : state;
    case "read":
      return {
        ...state,
        notices: state.notices.map((n) => (n.id === action.id ? { ...n, read: true } : n)),
      };
    case "readAll":
      return { ...state, notices: state.notices.map((n) => ({ ...n, read: true })) };
    case "profile":
      return { ...state, profile: action.profile };
    case "online":
      return { ...state, online: !state.online };
    case "setting":
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };
    case "session":
      return { ...state, loggedIn: action.loggedIn };
  }
}
