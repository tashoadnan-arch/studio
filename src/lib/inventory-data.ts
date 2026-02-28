/**
 * @fileOverview Central repository for the PharmaCorTex 53-item inventory.
 * Synchronized with the clinical Excel data provided, including Marathi localizations.
 */

export interface Medicine {
  id: string;
  name: string;
  name_mr: string;
  pzn: string;
  price: number;
  unit: string;
  description: string;
  description_mr: string;
  category: string;
  category_mr: string;
  imageId: string;
  stock: number;
  expiry: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

export const medicines: Medicine[] = [
  {
    id: "16066",
    name: "Panthenol Spray",
    name_mr: "पँथेनॉल स्प्रे",
    pzn: "04020784",
    price: 16.95,
    unit: "130 g",
    description: "Foam spray for irritated or damaged skin, promotes healing.",
    description_mr: "चिडलेल्या किंवा खराब झालेल्या त्वचेसाठी फोम स्प्रे, बरे होण्यास प्रोत्साहन देते.",
    category: "Skin",
    category_mr: "त्वचा",
    imageId: "medicine-spray",
    stock: 45,
    expiry: "2026-05-12",
    status: "In Stock"
  },
  {
    id: "976308",
    name: "NORSAN Omega-3 Total",
    name_mr: "नॉर्सन ओमेगा-३ टोटल",
    pzn: "13476520",
    price: 27.00,
    unit: "200 ml",
    description: "Liquid Omega-3 fish oil, supports heart, brain and joints.",
    description_mr: "द्रव ओमेगा-३ फिश ऑइल, हृदय, मेंदू आणि सांध्यांना आधार देते.",
    category: "Vitamins",
    category_mr: "व्हिटॅमिन्स",
    imageId: "medicine-syrup",
    stock: 24,
    expiry: "2025-12-10",
    status: "In Stock"
  },
  {
    id: "977179",
    name: "NORSAN Omega-3 Vegan",
    name_mr: "नॉर्सन ओमेगा-३ वेगन",
    pzn: "13476394",
    price: 29.00,
    unit: "100 ml",
    description: "Plant-based Omega-3 from algae, suitable for vegans.",
    description_mr: "शेवाळापासून बनवलेले वनस्पती-आधारित ओमेगा-३, शाकाहारी लोकांसाठी योग्य.",
    category: "Vitamins",
    category_mr: "व्हिटॅमिन्स",
    imageId: "medicine-syrup",
    stock: 15,
    expiry: "2026-02-14",
    status: "In Stock"
  },
  {
    id: "993687",
    name: "NORSAN Omega-3 Kapseln",
    name_mr: "नॉर्सन ओमेगा-३ कॅप्सूल",
    pzn: "13512730",
    price: 29.00,
    unit: "120 st",
    description: "Omega-3 capsules for daily supplementation.",
    description_mr: "दैनंदिन पूरक आहारासाठी ओमेगा-३ कॅप्सूल.",
    category: "Vitamins",
    category_mr: "व्हिटॅमिन्स",
    imageId: "medicine-capsules-yellow",
    stock: 32,
    expiry: "2026-06-20",
    status: "In Stock"
  },
  {
    id: "1225428",
    name: "Vividrin® iso EDO®",
    name_mr: "विविड्रिन आयसो ईडो",
    pzn: "16507327",
    price: 8.28,
    unit: "30x0.5 ml",
    description: "Preservative-free antiallergic eye drops, itching and redness.",
    description_mr: "संरक्षक-मुक्त अँटीएलर्जिक डोळ्यांचे थेंब, खाज सुटणे आणि लालसरपणा कमी करतात.",
    category: "Allergy",
    category_mr: "ऍलर्जी",
    imageId: "medicine-bottle",
    stock: 18,
    expiry: "2025-11-30",
    status: "In Stock"
  },
  {
    id: "202796",
    name: "Aqualibra",
    name_mr: "ॲक्वालिब्रा",
    pzn: "00795287",
    price: 27.82,
    unit: "60 st",
    description: "Herbal medicine to support bladder function.",
    description_mr: "मूत्राशयाच्या कार्यास मदत करण्यासाठी हर्बल औषध.",
    category: "Bladder",
    category_mr: "मूत्राशय",
    imageId: "medicine-tablets-blue",
    stock: 22,
    expiry: "2026-03-15",
    status: "In Stock"
  },
  {
    id: "1103035",
    name: "Vitasprint Pro Energie",
    name_mr: "विटास्प्रिंट प्रो एनर्जी",
    pzn: "14050243",
    price: 15.95,
    unit: "8 st",
    description: "B-vitamins and amino acids to reduce fatigue.",
    description_mr: "थकवा कमी करण्यासाठी बी-व्हिटॅमिन्स आणि एमिनो ॲसिड्स.",
    category: "Energy",
    category_mr: "ऊर्जा",
    imageId: "medicine-capsules-yellow",
    stock: 50,
    expiry: "2025-10-12",
    status: "In Stock"
  },
  {
    id: "1329121",
    name: "Paracetamol 500 mg",
    name_mr: "पॅरासिटामॉल ५०० मिग्रॅ",
    pzn: "18188323",
    price: 2.06,
    unit: "20 st",
    description: "Pain and fever relief medication.",
    description_mr: "वेदना आणि ताप निवारक औषध.",
    category: "Pain",
    category_mr: "वेदना",
    imageId: "medicine-tablets-blue",
    stock: 200,
    expiry: "2027-01-10",
    status: "In Stock"
  },
  {
    id: "1329122",
    name: "Amoxicillin 500mg",
    name_mr: "अमोक्सिसिलिन ५०० मिग्रॅ",
    pzn: "18188324",
    price: 12.50,
    unit: "20 tabs",
    description: "Broad-spectrum antibiotic medication (Prescription required).",
    description_mr: "ब्रॉड-स्पेक्ट्रम अँटीबायोटिक औषध (प्रिस्क्रिप्शन आवश्यक).",
    category: "Antibiotic",
    category_mr: "अँटीबायोटिक",
    imageId: "medicine-tablets-blue",
    stock: 85,
    expiry: "2026-11-15",
    status: "In Stock"
  },
  {
    id: "11334",
    name: "Bepanthen Salbe",
    name_mr: "बेपॅन्थेन साल्बे",
    pzn: "01580241",
    price: 7.69,
    unit: "20 g",
    description: "Ointment for wound healing and dry skin care.",
    description_mr: "जखम भरणे आणि कोरड्या त्वचेच्या देखभालीसाठी मलम.",
    category: "Skin",
    category_mr: "त्वचा",
    imageId: "medicine-pills",
    stock: 120,
    expiry: "2027-04-10",
    status: "In Stock"
  }
];
