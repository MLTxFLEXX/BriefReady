export interface SampleRequest {
  id: string;
  label: string;
  channel: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "bakery-dm",
    label: "Bakery Website (DM)",
    channel: "WhatsApp / DM",
    text: "Hi! Need a modern website quickly for my bakery, Hearth & Crumb. Must show our daily pastry menu and a custom cake inquiry contact form. Keep it clean and mobile-friendly so local customers can find our hours and address easily.",
  },
  {
    id: "saas-email",
    label: "Clinic SaaS Landing (Email)",
    channel: "Client Email",
    text: "Hey team, we are launching a new payroll tool for small clinics next month and need a simple landing page that converts well. It needs a hero section, pricing table, FAQ, and an interactive demo booking form. We want it to feel trustworthy and fast. Let us know what you need from us to get started ASAP.",
  },
  {
    id: "skincare-redesign",
    label: "Store Redesign (Job Post)",
    channel: "Project Inquiry",
    text: "Looking for someone to redesign our Shopify skincare store before the holiday rush. The current site feels dated and slow. We need better product pages, bundle discounts, and a loyalty rewards section. Budget is around $4,500 if we can wrap up within 3 weeks. Please share your plan.",
  },
];
