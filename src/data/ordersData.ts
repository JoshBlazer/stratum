export type OrderStatus = 'pending' | 'processing' | 'in_transit' | 'completed' | 'cancelled'
export type OrderType   = 'inbound' | 'outbound'

export interface Order {
  id:          string
  type:        OrderType
  sku:         string
  product:     string
  quantity:    number
  status:      OrderStatus
  origin:      string
  destination: string
  createdAt:   string
  eta:         string
  value:       number
}

export const ordersData: Order[] = [
  { id: "PO-26-0041", type: "inbound",  sku: "STR-AMOX-500",  product: "Amoxicillin 500mg Capsules",  quantity: 50000, status: "in_transit",  origin: "Pfizer UK",    destination: "WH-A",                  createdAt: "2026-04-28", eta: "2026-05-15", value: 9000   },
  { id: "PO-26-0040", type: "inbound",  sku: "STR-METF-500",  product: "Metformin 500mg Tablets",     quantity: 30000, status: "processing",  origin: "Teva Germany", destination: "WH-B",                  createdAt: "2026-04-30", eta: "2026-05-20", value: 2700   },
  { id: "PO-26-0039", type: "inbound",  sku: "STR-PARA-500",  product: "Paracetamol 500mg Tablets",   quantity:100000, status: "completed",   origin: "GSK London",   destination: "WH-B",                  createdAt: "2026-04-18", eta: "2026-04-28", value: 5000   },
  { id: "PO-26-0038", type: "inbound",  sku: "STR-IBUP-400",  product: "Ibuprofen 400mg Tablets",     quantity: 20000, status: "pending",     origin: "Bayer AG",     destination: "WH-B",                  createdAt: "2026-05-02", eta: "2026-05-28", value: 1400   },
  { id: "PO-26-0037", type: "inbound",  sku: "STR-FLUC-150",  product: "Fluconazole 150mg Capsules",  quantity: 10000, status: "pending",     origin: "Pfizer UK",    destination: "WH-B",                  createdAt: "2026-05-03", eta: "2026-05-25", value: 4400   },
  { id: "PO-26-0036", type: "inbound",  sku: "STR-SALB-100",  product: "Salbutamol Inhaler 100mcg",   quantity:  5000, status: "in_transit",  origin: "AstraZeneca",  destination: "WH-A",                  createdAt: "2026-04-29", eta: "2026-05-12", value: 12000  },
  { id: "PO-26-0035", type: "inbound",  sku: "STR-LISIN-10",  product: "Lisinopril 10mg Tablets",     quantity: 15000, status: "processing",  origin: "Teva Germany", destination: "WH-A",                  createdAt: "2026-05-01", eta: "2026-05-22", value: 1800   },
  { id: "DO-26-0028", type: "outbound", sku: "STR-PARA-500",  product: "Paracetamol 500mg Tablets",   quantity: 12000, status: "completed",   origin: "WH-B",         destination: "St. Mary's Hospital",   createdAt: "2026-04-22", eta: "2026-04-30", value: 600    },
  { id: "DO-26-0027", type: "outbound", sku: "STR-AMOX-500",  product: "Amoxicillin 500mg Capsules",  quantity:  5000, status: "in_transit",  origin: "WH-A",         destination: "Royal London Hospital", createdAt: "2026-05-01", eta: "2026-05-08", value: 900    },
  { id: "DO-26-0026", type: "outbound", sku: "STR-METF-500",  product: "Metformin 500mg Tablets",     quantity:  3000, status: "in_transit",  origin: "WH-B",         destination: "NHS Wales",             createdAt: "2026-05-02", eta: "2026-05-10", value: 270    },
  { id: "DO-26-0025", type: "outbound", sku: "STR-ATOR-20",   product: "Atorvastatin 20mg Tablets",   quantity:  8000, status: "pending",     origin: "WH-C",         destination: "Barts Health NHS",      createdAt: "2026-05-04", eta: "2026-05-18", value: 2480   },
  { id: "DO-26-0024", type: "outbound", sku: "STR-CIPR-500",  product: "Ciprofloxacin 500mg Tablets", quantity:  2000, status: "pending",     origin: "WH-C",         destination: "UCLH",                  createdAt: "2026-05-04", eta: "2026-05-20", value: 560    },
  { id: "DO-26-0023", type: "outbound", sku: "STR-OMEP-20",   product: "Omeprazole 20mg Capsules",    quantity:  4000, status: "in_transit",  origin: "WH-A",         destination: "King's College Hospital",createdAt: "2026-04-30", eta: "2026-05-09", value: 880    },
]
