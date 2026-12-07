'use client';

import React, { useState, useEffect } from "react";
import { SettingsCard } from "../../components/settings/SettingsCard";
import { 
  CreditCard, Plus, Trash, Download, Tag, ChevronRight, 
  Check, CheckCircle, AlertCircle, X, HelpCircle, Activity, 
  DollarSign, Layers, Building, Clock, Info
} from "lucide-react";
import { useSettings } from "@/lib/settings-context";

interface PaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expMonth: string;
  expYear: string;
  name: string;
  isDefault: boolean;
}

interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: "Paid" | "Pending" | "Failed";
}

interface BillingDetails {
  plan: "Free" | "Pro" | "Enterprise";
  billingCycle: "monthly" | "annually";
  aiCreditsUsed: number;
  aiCreditsLimit: number;
  storageUsedGB: number;
  storageLimitGB: number;
  teamSeatsUsed: number;
  teamSeatsLimit: number;
  billingName: string;
  billingEmail: string;
  companyName: string;
  vatId: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  couponApplied: string | null;
  discountPercentage: number;
}

const defaultBillingDetails: BillingDetails = {
  plan: "Pro",
  billingCycle: "monthly",
  aiCreditsUsed: 740,
  aiCreditsLimit: 1000,
  storageUsedGB: 42,
  storageLimitGB: 100,
  teamSeatsUsed: 3,
  teamSeatsLimit: 5,
  billingName: "John Doe",
  billingEmail: "john@example.com",
  companyName: "Doe Photography Ltd",
  vatId: "US123456789",
  address: "123 Creative Studio Ave, Suite 4B",
  city: "San Francisco",
  postalCode: "94107",
  country: "United States",
  couponApplied: null,
  discountPercentage: 0,
};

const defaultPaymentMethods: PaymentMethod[] = [
  { id: "1", brand: "Visa", last4: "4242", expMonth: "12", expYear: "28", name: "John Doe", isDefault: true },
  { id: "2", brand: "Mastercard", last4: "5555", expMonth: "08", expYear: "27", name: "John Doe Studio", isDefault: false }
];

const defaultInvoices: Invoice[] = [
  { id: "INV-2026-004", date: "2026-07-01", amount: "$29.00", status: "Paid" },
  { id: "INV-2026-003", date: "2026-06-01", amount: "$29.00", status: "Paid" },
  { id: "INV-2026-002", date: "2026-05-01", amount: "$29.00", status: "Paid" },
  { id: "INV-2026-001", date: "2026-04-15", amount: "$10.00", status: "Paid" }
];

export default function BillingSettingsPage() {
  const { user, updatePlan } = useSettings();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"plan" | "payment" | "history" | "info">("plan");
  
  const [billingDetails, setBillingDetails] = useState<BillingDetails>(defaultBillingDetails);

  useEffect(() => {
    const userPlan = user?.plan;
    if (userPlan && userPlan !== billingDetails.plan) {
      setBillingDetails(prev => ({
        ...prev,
        plan: userPlan
      }));
    }
  }, [user?.plan, billingDetails.plan]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(defaultPaymentMethods);
  const [invoices, setInvoices] = useState<Invoice[]>(defaultInvoices);
  
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [upgradeCycle, setUpgradeCycle] = useState<"monthly" | "annually">("monthly");
  
  const [newCardNumber, setNewCardNumber] = useState("");
  const [newCardName, setNewCardName] = useState("");
  const [newCardExpiry, setNewCardExpiry] = useState("");
  const [newCardCvc, setNewCardCvc] = useState("");
  const [detectedBrand, setDetectedBrand] = useState("Card");
  const [cardError, setCardError] = useState("");

  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  useEffect(() => {
    setMounted(true);
    const savedDetails = localStorage.getItem("look_analyzer_billing_details");
    const savedMethods = localStorage.getItem("look_analyzer_billing_methods");
    const savedInvoices = localStorage.getItem("look_analyzer_billing_invoices");
    
    if (savedDetails) {
      try { setBillingDetails(JSON.parse(savedDetails)); } catch(e) {}
    }
    if (savedMethods) {
      try { setPaymentMethods(JSON.parse(savedMethods)); } catch(e) {}
    }
    if (savedInvoices) {
      try { setInvoices(JSON.parse(savedInvoices)); } catch(e) {}
    }
  }, []);

  const saveToStorage = (details: BillingDetails, methods: PaymentMethod[], invs: Invoice[]) => {
    localStorage.setItem("look_analyzer_billing_details", JSON.stringify(details));
    localStorage.setItem("look_analyzer_billing_methods", JSON.stringify(methods));
    localStorage.setItem("look_analyzer_billing_invoices", JSON.stringify(invs));
  };

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getPlanPrice = (plan: "Free" | "Pro" | "Enterprise", cycle: "monthly" | "annually") => {
    let base = 0;
    if (plan === "Pro") base = 29;
    if (plan === "Enterprise") base = 99;
    if (cycle === "annually") {
      base = Math.floor(base * 0.8);
    }
    if (billingDetails.discountPercentage > 0) {
      base = parseFloat((base * (1 - billingDetails.discountPercentage / 100)).toFixed(2));
    }
    return base;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, "");
    let formatted = "";
    for (let i = 0; i < input.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) formatted += " ";
      formatted += input[i];
    }
    setNewCardNumber(formatted);

    const digits = input.slice(0, 4);
    if (digits.startsWith("4")) {
      setDetectedBrand("Visa");
    } else if (digits.match(/^(5[1-5]|2[2-7])+/)) {
      setDetectedBrand("Mastercard");
    } else if (digits.match(/^(34|37)+/)) {
      setDetectedBrand("American Express");
    } else {
      setDetectedBrand("Card");
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, "");
    let formatted = "";
    if (input.length > 0) {
      formatted += input.slice(0, 2);
      if (input.length > 2) {
        formatted += "/" + input.slice(2, 4);
      }
    }
    setNewCardExpiry(formatted);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    setCardError("");

    if (newCardNumber.replace(/\s/g, "").length < 15) {
      setCardError("Card number must be 15 or 16 digits long.");
      return;
    }
    if (newCardExpiry.length < 5) {
      setCardError("Expiry date must be in MM/YY format.");
      return;
    }
    if (newCardCvc.length < 3) {
      setCardError("CVC must be 3 or 4 digits.");
      return;
    }
    if (!newCardName.trim()) {
      setCardError("Please enter the cardholder's name.");
      return;
    }

    const [month, year] = newCardExpiry.split("/");
    const newCard: PaymentMethod = {
      id: Date.now().toString(),
      brand: detectedBrand === "Card" ? "Visa" : detectedBrand,
      last4: newCardNumber.slice(-4),
      expMonth: month,
      expYear: "2" + year,
      name: newCardName,
      isDefault: paymentMethods.length === 0
    };

    const updatedMethods = [...paymentMethods, newCard];
    setPaymentMethods(updatedMethods);
    saveToStorage(billingDetails, updatedMethods, invoices);

    setNewCardNumber("");
    setNewCardExpiry("");
    setNewCardCvc("");
    setNewCardName("");
    setDetectedBrand("Card");
    showToast("Payment card successfully added!");
  };

  const handleDeleteCard = (id: string) => {
    const cardToDelete = paymentMethods.find(c => c.id === id);
    if (cardToDelete?.isDefault && paymentMethods.length > 1) {
      showToast("Cannot delete default card. Set another default card first.", "error");
      return;
    }
    const updatedMethods = paymentMethods.filter(c => c.id !== id);
    setPaymentMethods(updatedMethods);
    saveToStorage(billingDetails, updatedMethods, invoices);
    showToast("Payment method removed.");
  };

  const handleSetDefaultCard = (id: string) => {
    const updatedMethods = paymentMethods.map(c => ({
      ...c,
      isDefault: c.id === id
    }));
    setPaymentMethods(updatedMethods);
    saveToStorage(billingDetails, updatedMethods, invoices);
    showToast("Default payment card updated.");
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");

    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    if (code === "VIBECODE") {
      const updated = {
        ...billingDetails,
        couponApplied: "VIBECODE (50% Off)",
        discountPercentage: 50
      };
      setBillingDetails(updated);
      saveToStorage(updated, paymentMethods, invoices);
      setCouponInput("");
      showToast("50% discount coupon applied successfully!");
    } else if (code === "FREEAI") {
      const updated = {
        ...billingDetails,
        couponApplied: "FREEAI (+100 Credits Limit)",
        aiCreditsLimit: billingDetails.aiCreditsLimit + 100
      };
      setBillingDetails(updated);
      saveToStorage(updated, paymentMethods, invoices);
      setCouponInput("");
      showToast("Extra 100 AI credits added to your plan limit!");
    } else {
      setCouponError("Invalid coupon code. Try 'VIBECODE' or 'FREEAI'.");
    }
  };

  const handleRemoveCoupon = () => {
    const updated = {
      ...billingDetails,
      couponApplied: null,
      discountPercentage: 0
    };
    setBillingDetails(updated);
    saveToStorage(updated, paymentMethods, invoices);
    showToast("Coupon removed.");
  };

  const handleBuyCredits = () => {
    const cost = 10.0;
    const addedCredits = 500;
    
    const newInvoice: Invoice = {
      id: "INV-2026-0" + (invoices.length + 1),
      date: new Date().toISOString().split('T')[0],
      amount: `$${cost.toFixed(2)}`,
      status: "Paid"
    };

    const updatedDetails = {
      ...billingDetails,
      aiCreditsLimit: billingDetails.aiCreditsLimit + addedCredits
    };
    const updatedInvoices = [newInvoice, ...invoices];

    setBillingDetails(updatedDetails);
    setInvoices(updatedInvoices);
    saveToStorage(updatedDetails, paymentMethods, updatedInvoices);
    
    showToast(`Purchased extra ${addedCredits} AI credits successfully!`);
  };

  const handleSelectPlan = (tier: "Free" | "Pro" | "Enterprise") => {
    const price = getPlanPrice(tier, upgradeCycle);
    
    const newInvoice: Invoice = {
      id: "INV-2026-0" + (invoices.length + 1),
      date: new Date().toISOString().split('T')[0],
      amount: price === 0 ? "Free" : `$${price.toFixed(2)}`,
      status: "Paid"
    };

    const updatedDetails = {
      ...billingDetails,
      plan: tier,
      billingCycle: upgradeCycle,
      aiCreditsLimit: tier === "Free" ? 50 : tier === "Pro" ? 1000 : 10000,
      storageLimitGB: tier === "Free" ? 1 : tier === "Pro" ? 100 : 1000,
      teamSeatsLimit: tier === "Free" ? 1 : tier === "Pro" ? 5 : 20
    };
    const updatedInvoices = [newInvoice, ...invoices];

    setBillingDetails(updatedDetails);
    setInvoices(updatedInvoices);
    saveToStorage(updatedDetails, paymentMethods, updatedInvoices);
    
    // Update global settings context
    updatePlan(tier);

    setIsUpgradeOpen(false);
    showToast(`Plan successfully changed to ${tier}!`);
  };

  const handleSaveBillingInfo = (e: React.FormEvent) => {
    e.preventDefault();
    saveToStorage(billingDetails, paymentMethods, invoices);
    showToast("Billing address and details saved.");
  };

  const handleDownloadInvoice = (invoice: Invoice) => {
    setDownloadingInvoiceId(invoice.id);
    
    setTimeout(() => {
      const content = `INVOICE RECEIPT: ${invoice.id}
Date: ${invoice.date}
Amount: ${invoice.amount}
Status: ${invoice.status}
Account: ${billingDetails.billingName}
Company: ${billingDetails.companyName}
Look Analyser Preset Engine Subscription.`;
      
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${invoice.id}_Receipt.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setDownloadingInvoiceId(null);
      showToast(`Invoice ${invoice.id} receipt downloaded.`);
    }, 1200);
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-white/5 rounded" />
        <div className="h-4 w-72 bg-white/5 rounded" />
        <div className="h-[400px] w-full bg-white/5 rounded-lg" />
      </div>
    );
  }

  const creditPercent = Math.min(100, Math.floor((billingDetails.aiCreditsUsed / billingDetails.aiCreditsLimit) * 100));
  const storagePercent = Math.min(100, Math.floor((billingDetails.storageUsedGB / billingDetails.storageLimitGB) * 100));
  const seatPercent = Math.min(100, Math.floor((billingDetails.teamSeatsUsed / billingDetails.teamSeatsLimit) * 100));

  return (
    <div className="space-y-8 pb-12 max-w-5xl text-slate-100 relative">
      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-55 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold transition-all duration-300 transform translate-y-0 scale-100 ${
          toast.type === "success" 
            ? "bg-emerald-950/95 text-emerald-300 border-emerald-500/30" 
            : toast.type === "error"
            ? "bg-rose-950/95 text-rose-300 border-rose-500/30"
            : "bg-cyan-950/95 text-cyan-300 border-cyan-500/30"
        }`}>
          {toast.type === "success" ? (
            <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />
          ) : toast.type === "error" ? (
            <AlertCircle className="h-4.5 w-4.5 text-rose-450" />
          ) : (
            <Info className="h-4.5 w-4.5 text-cyan-400" />
          )}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="text-left">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Billing & Subscriptions</h1>
        <p className="mt-1 text-xs text-gray-400">
          Manage subscription plans, check usage stats, edit payment cards, and review invoice logs.
        </p>
      </div>

      {/* Tab Selectors */}
      <div className="flex border border-white/5 bg-slate-950 p-1 rounded-xl text-xs select-none">
        {[
          { id: "plan", label: "Plan & Usage", icon: Layers },
          { id: "payment", label: "Payment Cards", icon: CreditCard },
          { id: "info", label: "Billing Details", icon: Building },
          { id: "history", label: "Invoice Logs", icon: DollarSign }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold transition duration-200 ${
              activeTab === tab.id
                ? "bg-white/10 text-cyan-400 border border-white/5 shadow-inner"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <tab.icon className="h-4 w-4 shrink-0" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        
        {/* Tab 1: Plan & Usage */}
        {activeTab === "plan" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Subscription Card */}
              <div className="md:col-span-2 bg-gradient-to-br from-indigo-950/80 to-slate-950 border border-indigo-500/20 text-white rounded-3xl shadow-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px] text-left">
                <div className="absolute right-0 top-0 w-44 h-44 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black tracking-widest text-indigo-300 uppercase">
                      CURRENT SUBSCRIPTION
                    </span>
                    <span className="bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {billingDetails.billingCycle} billing
                    </span>
                  </div>

                  <h2 className="text-3xl font-black mt-3 tracking-tight">
                    {billingDetails.plan === "Free" ? "Free Tier" : billingDetails.plan === "Pro" ? "Pro Plan" : "Enterprise Suite"}
                  </h2>
                  <p className="text-gray-400 text-xs mt-1.5 max-w-sm leading-relaxed">
                    {billingDetails.plan === "Free" 
                      ? "Basic photo reverse engineering. Upgrade to unlock complete HSL and tone curve metrics." 
                      : billingDetails.plan === "Pro"
                      ? "Professional RAW reverse-engineering system. Access high accuracy diagnostic curves."
                      : "Complete enterprise dashboard with scale capacity and priority client support."}
                  </p>
                </div>

                <div className="flex items-end justify-between pt-6 border-t border-white/5 mt-4">
                  <div>
                    <span className="text-3xl font-black tracking-tight text-white">
                      ${getPlanPrice(billingDetails.plan, billingDetails.billingCycle)}
                    </span>
                    <span className="text-[10px] text-gray-500 font-bold ml-1">
                      / {billingDetails.billingCycle === "monthly" ? "month" : "year"}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsUpgradeOpen(true)}
                    className="bg-white hover:bg-slate-200 text-slate-950 font-black px-4.5 py-2.5 rounded-xl text-xs transition shadow-lg active:scale-98"
                  >
                    Change Subscription
                  </button>
                </div>
              </div>

              {/* Coupon card & extra purchases */}
              <div className="space-y-6">
                
                {/* Coupon widget */}
                <div className="glass-card rounded-3xl p-5 border border-white/10 shadow-2xl text-left">
                  <h3 className="text-xs font-black uppercase text-white tracking-widest flex items-center gap-1.5">
                    <Tag className="h-4 w-4 text-cyan-400" /> Promo Coupons
                  </h3>
                  
                  {billingDetails.couponApplied ? (
                    <div className="mt-3 bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <span className="block text-[8px] font-black tracking-widest text-emerald-400 uppercase">COUPON ACTIVE</span>
                        <span className="text-xs text-emerald-300 font-bold mt-0.5">{billingDetails.couponApplied}</span>
                      </div>
                      <button onClick={handleRemoveCoupon} className="text-gray-500 hover:text-white transition">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="mt-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Enter promo code"
                          className="flex-grow rounded-xl border border-white/10 bg-slate-950 text-xs px-3 py-2 uppercase placeholder:normal-case focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="bg-white/5 hover:bg-white/10 text-white px-3.5 rounded-xl text-xs font-bold border border-white/10 transition shrink-0"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-[10px] text-red-400 font-medium">{couponError}</p>}
                    </form>
                  )}
                </div>

                {/* Extra Credits Widget */}
                <div className="bg-cyan-950/10 rounded-3xl border border-cyan-500/10 p-5 flex flex-col justify-between text-left">
                  <div>
                    <h4 className="text-xs font-black text-cyan-400 uppercase tracking-widest">Need more AI logs?</h4>
                    <p className="mt-1.5 text-[10.5px] text-gray-400 leading-relaxed">
                      Purchase a pack of <strong>500 extra AI credits</strong> for <strong>$10.00</strong> to reverse-engineer styles without updating tiers.
                    </p>
                  </div>
                  <button
                    onClick={handleBuyCredits}
                    className="mt-4 w-full bg-cyan-500 hover:opacity-95 text-slate-950 font-black py-2.5 rounded-xl text-xs transition shadow-md shadow-cyan-500/10 active:scale-98"
                  >
                    Buy 500 Credits ($10)
                  </button>
                </div>

              </div>
            </div>

            {/* Usage Progress Cards */}
            <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl text-left">
              <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <Activity className="h-5 w-5 text-cyan-400" /> Subscriptions Resource Usage
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* AI credits */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-400">AI Look Diagnostics</span>
                    <span className="text-white font-mono">
                      {billingDetails.aiCreditsUsed} / {billingDetails.aiCreditsLimit}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500" style={{ width: `${creditPercent}%` }} />
                  </div>
                  <span className="text-[10px] text-gray-500 block">{creditPercent}% exhausted this cycle.</span>
                </div>

                {/* Storage */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-400">RAW Library Capacity</span>
                    <span className="text-white font-mono">
                      {billingDetails.storageUsedGB}GB / {billingDetails.storageLimitGB}GB
                    </span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500" style={{ width: `${storagePercent}%` }} />
                  </div>
                  <span className="text-[10px] text-gray-500 block">{storagePercent}% capacity filled.</span>
                </div>

                {/* Team Seats */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-gray-400">Team Seats Allocated</span>
                    <span className="text-white font-mono">
                      {billingDetails.teamSeatsUsed} / {billingDetails.teamSeatsLimit}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${seatPercent}%` }} />
                  </div>
                  <span className="text-[10px] text-gray-500 block">{seatPercent}% active seats assigned.</span>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Payment Cards */}
        {activeTab === "payment" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            
            {/* Left side: Card lists */}
            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase text-white tracking-widest">Saved Credit Cards</h3>
              
              {paymentMethods.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-white/5 rounded-2xl bg-slate-900/10">
                  <CreditCard className="h-10 w-10 text-gray-600 mx-auto" />
                  <p className="mt-2 text-sm text-gray-500 font-semibold">No payment methods configured</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`p-4 border rounded-2xl relative transition duration-300 ${
                        method.isDefault 
                          ? "border-cyan-500 bg-cyan-950/15" 
                          : "border-white/5 bg-slate-900/20"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-12 rounded border flex items-center justify-center text-[9px] font-black uppercase select-none ${
                            method.brand === "Visa" 
                              ? "bg-blue-900/40 border-blue-800 text-white" 
                              : "bg-amber-900/40 border-amber-800 text-white" 
                          }`}>
                            {method.brand}
                          </div>
                          <div>
                            <span className="block text-sm font-semibold text-white">
                              •••• •••• •••• {method.last4}
                            </span>
                            <span className="block text-[10px] text-gray-500 mt-1">
                              Expires: {method.expMonth}/{method.expYear} • {method.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {method.isDefault ? (
                            <span className="text-[9px] font-black text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20">
                              Default
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSetDefaultCard(method.id)}
                              className="text-[9.5px] font-bold text-gray-500 hover:text-cyan-400 hover:underline"
                            >
                              Set Default
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteCard(method.id)}
                            className="p-1.5 text-gray-400 hover:text-red-400 rounded-lg hover:bg-white/5"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Visa Graphic Card Mockup Widget */}
                  {paymentMethods.length > 0 && (
                    <div className="relative mt-8 select-none">
                      <div className="w-full max-w-[340px] aspect-[1.58/1] rounded-2xl bg-gradient-to-br from-cyan-600 via-indigo-600 to-slate-950 text-white p-6 shadow-2xl border border-white/10 flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute right-0 bottom-0 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                        
                        <div className="flex justify-between items-start">
                          <div className="h-7 w-10 bg-amber-400/30 rounded border border-amber-300/20" />
                          <span className="font-extrabold italic text-sm uppercase tracking-wider text-white">
                            {paymentMethods.find(c => c.isDefault)?.brand || paymentMethods[0].brand}
                          </span>
                        </div>
                        
                        <p className="font-mono text-lg font-bold tracking-widest text-center shadow-text">
                          ••••  ••••  ••••  {paymentMethods.find(c => c.isDefault)?.last4 || paymentMethods[0].last4}
                        </p>

                        <div className="flex justify-between items-end text-[9px] font-bold">
                          <div>
                            <span className="text-[7.5px] text-white/40 block font-mono">CARDHOLDER</span>
                            <span className="block uppercase tracking-wide truncate max-w-[150px]">
                              {paymentMethods.find(c => c.isDefault)?.name || paymentMethods[0].name}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[7.5px] text-white/40 block font-mono">EXPIRES</span>
                            <span>
                              {paymentMethods.find(c => c.isDefault)?.expMonth || paymentMethods[0].expMonth}/{paymentMethods.find(c => c.isDefault)?.expYear.slice(-2) || paymentMethods[0].expYear.slice(-2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>

            {/* Right side: Add Card Form */}
            <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl">
              <h3 className="text-xs font-black uppercase text-white tracking-widest mb-6">Add New Card</h3>
              <form onSubmit={handleAddCard} className="space-y-4">
                <div>
                  <label htmlFor="cardholder-name" className="block text-[10px] font-bold text-gray-400 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    id="cardholder-name"
                    value={newCardName}
                    onChange={(e) => setNewCardName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="card-number" className="block text-[10px] font-bold text-gray-400 mb-1">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="card-number"
                      value={newCardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="4000 1234 5678 9010"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                      maxLength={19}
                      required
                    />
                    <span className="absolute right-3 top-3.5 text-[9px] font-black uppercase text-cyan-400">
                      {detectedBrand}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="card-expiry" className="block text-[10px] font-bold text-gray-400 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      id="card-expiry"
                      value={newCardExpiry}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="card-cvc" className="block text-[10px] font-bold text-gray-400 mb-1">
                      CVC / CVV
                    </label>
                    <input
                      type="text"
                      id="card-cvc"
                      value={newCardCvc}
                      onChange={(e) => setNewCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="123"
                      maxLength={4}
                      className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                {cardError && <p className="text-[10px] text-rose-450 font-bold text-left">{cardError}</p>}

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 text-white font-black py-3 rounded-xl text-xs transition shadow-lg active:scale-98"
                >
                  Save Payment Card
                </button>
              </form>
            </div>

          </div>
        )}

        {/* Tab 3: Billing Info Form */}
        {activeTab === "info" && (
          <div className="glass-card rounded-3xl p-6 border border-white/10 shadow-2xl text-left max-w-2xl mx-auto">
            <h3 className="text-xs font-black uppercase text-white tracking-widest mb-6">Corporate Address Details</h3>
            <form onSubmit={handleSaveBillingInfo} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="billing-name" className="block text-[10px] font-bold text-gray-400 mb-1">Billing Name</label>
                  <input
                    type="text"
                    id="billing-name"
                    value={billingDetails.billingName}
                    onChange={(e) => setBillingDetails({ ...billingDetails, billingName: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="billing-email" className="block text-[10px] font-bold text-gray-400 mb-1">Billing Email</label>
                  <input
                    type="email"
                    id="billing-email"
                    value={billingDetails.billingEmail}
                    onChange={(e) => setBillingDetails({ ...billingDetails, billingEmail: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="company-name" className="block text-[10px] font-bold text-gray-400 mb-1">Company Name</label>
                  <input
                    type="text"
                    id="company-name"
                    value={billingDetails.companyName}
                    onChange={(e) => setBillingDetails({ ...billingDetails, companyName: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="vat-id" className="block text-[10px] font-bold text-gray-400 mb-1">VAT / Tax ID</label>
                  <input
                    type="text"
                    id="vat-id"
                    value={billingDetails.vatId}
                    onChange={(e) => setBillingDetails({ ...billingDetails, vatId: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="billing-address" className="block text-[10px] font-bold text-gray-400 mb-1">Address</label>
                <input
                  type="text"
                  id="billing-address"
                  value={billingDetails.address}
                  onChange={(e) => setBillingDetails({ ...billingDetails, address: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label htmlFor="billing-city" className="block text-[10px] font-bold text-gray-400 mb-1">City</label>
                  <input
                    type="text"
                    id="billing-city"
                    value={billingDetails.city}
                    onChange={(e) => setBillingDetails({ ...billingDetails, city: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="billing-zip" className="block text-[10px] font-bold text-gray-400 mb-1">Postal Code</label>
                  <input
                    type="text"
                    id="billing-zip"
                    value={billingDetails.postalCode}
                    onChange={(e) => setBillingDetails({ ...billingDetails, postalCode: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="billing-country" className="block text-[10px] font-bold text-gray-400 mb-1">Country</label>
                  <input
                    type="text"
                    id="billing-country"
                    value={billingDetails.country}
                    onChange={(e) => setBillingDetails({ ...billingDetails, country: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 text-white font-black py-3 rounded-xl text-xs transition shadow-lg active:scale-98 mt-4"
              >
                Save Details
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: Invoice Logs */}
        {activeTab === "history" && (
          <div className="glass-card rounded-3xl border border-white/10 shadow-2xl overflow-hidden text-left">
            <div className="p-6 border-b border-white/5">
              <h3 className="text-xs font-black uppercase text-white tracking-widest">Invoicing & Purchases History</h3>
            </div>
            
            <div className="overflow-x-auto select-none">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/50 text-gray-500 text-[10px] font-black border-b border-white/5 uppercase tracking-wider">
                    <th className="px-6 py-4">Invoice Reference</th>
                    <th className="px-6 py-4">Billing Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="px-6 py-4.5 font-bold text-white font-mono">{inv.id}</td>
                      <td className="px-6 py-4.5">{inv.date}</td>
                      <td className="px-6 py-4.5 font-bold text-white">{inv.amount}</td>
                      <td className="px-6 py-4.5">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                          inv.status === "Paid" 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-right">
                        <button
                          onClick={() => handleDownloadInvoice(inv)}
                          disabled={downloadingInvoiceId === inv.id}
                          className="p-2 text-gray-400 hover:text-cyan-400 hover:bg-white/5 rounded-lg transition"
                        >
                          {downloadingInvoiceId === inv.id ? (
                            <Clock className="h-4 w-4 animate-spin text-cyan-400" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Upgrade Subscription Modal */}
      {isUpgradeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md animate-in fade-in select-none">
          <div className="relative w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-950 p-8 text-slate-100 shadow-2xl text-left max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsUpgradeOpen(false)} 
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-black text-white">Upgrade Subscription Plan</h2>
              <p className="mt-1 text-xs text-gray-400">Unlock priority HSL calculations and Tone Curve extraction.</p>
              
              {/* Cycle Toggle */}
              <div className="inline-flex rounded-xl border border-white/10 p-1 bg-slate-900 mt-4">
                <button
                  onClick={() => setUpgradeCycle("monthly")}
                  className={`px-3.5 py-1.5 text-[10px] font-black rounded-lg transition ${
                    upgradeCycle === "monthly" ? "bg-white/10 text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Monthly billing
                </button>
                <button
                  onClick={() => setUpgradeCycle("annually")}
                  className={`px-3.5 py-1.5 text-[10px] font-black rounded-lg transition ${
                    upgradeCycle === "annually" ? "bg-white/10 text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  Annually (Save 20%)
                </button>
              </div>
            </div>

            {/* Plan options grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {[
                { tier: "Free" as const, price: 0, credits: 50, desc: "Basic diagnostic metrics reverse-engineering." },
                { tier: "Pro" as const, price: 29, credits: 1000, desc: "reverse-engineer unlimited HSL palettes & tone curve points.", highlighted: true },
                { tier: "Enterprise" as const, price: 99, credits: 10000, desc: "Priority computing slots, custom webhooks, and developer SDK keys." }
              ].map((item) => {
                const calculatedPrice = upgradeCycle === "annually" ? Math.floor(item.price * 0.8) : item.price;
                return (
                  <div
                    key={item.tier}
                    className={`rounded-2xl border p-5 flex flex-col justify-between relative ${
                      item.highlighted 
                        ? "border-cyan-500 bg-cyan-950/10 shadow-glow-cyan" 
                        : "border-white/5 bg-slate-900/20"
                    }`}
                  >
                    {item.highlighted && (
                      <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-cyan-500 text-slate-950 px-2.5 py-0.5 rounded-full text-[8.5px] font-black tracking-widest uppercase">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-widest">{item.tier} Plan</h4>
                      <p className="mt-2 text-[10.5px] text-gray-500 leading-normal">{item.desc}</p>
                      
                      <div className="mt-4 flex items-baseline">
                        <span className="text-3xl font-black text-white">${calculatedPrice}</span>
                        <span className="text-[10px] text-gray-500 font-bold ml-1">/ month</span>
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      <div className="flex items-center gap-2 text-[10px] text-gray-300 font-semibold">
                        <Check className="h-4 w-4 text-cyan-400" />
                        <span>{item.credits} AI credits monthly</span>
                      </div>
                      
                      <button
                        onClick={() => handleSelectPlan(item.tier)}
                        disabled={billingDetails.plan === item.tier && billingDetails.billingCycle === upgradeCycle}
                        className={`w-full py-2.5 rounded-xl text-xs font-black transition active:scale-98 ${
                          billingDetails.plan === item.tier && billingDetails.billingCycle === upgradeCycle
                            ? "bg-slate-800 text-gray-500 cursor-default"
                            : item.highlighted
                            ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10"
                            : "bg-white/5 text-white hover:bg-white/10 border border-white/10"
                        }`}
                      >
                        {billingDetails.plan === item.tier && billingDetails.billingCycle === upgradeCycle ? "Active Plan" : `Choose ${item.tier}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
