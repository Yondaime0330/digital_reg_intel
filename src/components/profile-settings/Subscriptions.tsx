import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader, ExternalLink, CreditCard, Calendar, CheckCircle } from 'lucide-react';
import type { Stripe } from 'stripe';
import Button from '../ui/Button';
import toast from 'react-hot-toast';
import { useAuth } from '@/lib/context/User.context';
// Extended Invoice interface to include all necessary properties
interface Invoice {
  id: string;
  object: string;
  account_country: string;
  account_name: string;
  account_tax_ids: any;
  amount_due: number;
  amount_overpaid: number;
  amount_paid: number;
  amount_remaining: number;
  amount_shipping: number;
  application: any;
  attempt_count: number;
  attempted: boolean;
  auto_advance: boolean;
  automatic_tax: any;
  automatically_finalizes_at: any;
  billing_reason: string;
  collection_method: string;
  created: number;
  currency: string;
  custom_fields: any;
  customer: string;
  customer_address: any;
  customer_email: string;
  customer_name: string;
  customer_phone: any;
  customer_shipping: any;
  customer_tax_exempt: string;
  customer_tax_ids: any[];
  default_payment_method: any;
  default_source: any;
  default_tax_rates: any[];
  description: any;
  discounts: any[];
  due_date: any;
  effective_at: number;
  ending_balance: number;
  footer: any;
  from_invoice: any;
  hosted_invoice_url: string;
  invoice_pdf: string;
  issuer: any;
  last_finalization_error: any;
  latest_revision: any;
  lines: any;
  livemode: boolean;
  metadata: any;
  next_payment_attempt: any;
  number: string;
  on_behalf_of: any;
  parent: any;
  payment_settings: any;
  period_end: number;
  period_start: number;
  post_payment_credit_notes_amount: number;
  pre_payment_credit_notes_amount: number;
  receipt_number: string | null;
  rendering: any;
  shipping_cost: any;
  shipping_details: any;
  starting_balance: number;
  statement_descriptor: any;
  status: string;
  status_transitions: any;
  subtotal: number;
  subtotal_excluding_tax: number;
  test_clock: any;
  total: number;
  total_discount_amounts: any[];
  total_excluding_tax: number;
  total_pretax_credit_amounts: any[];
  total_taxes: any[];
  webhooks_delivered_at: number | null;
}

type ExtendedInvoice = Stripe.Invoice & {
  lines: Stripe.ApiList<Stripe.InvoiceLineItem>;
  subscription: Stripe.Subscription;
};

const availablePlans = [
  {
    name: '🌟 Early Adopter Annual',
    description: 'Billed Annually at $1,200 — Save 75%',
    priceId: 'price_1RhXxMKKqEBJoUNhKTczgjR4',
    amount: '$100/month',
    sub: '/month ($3.35/day)',
  },
  {
    name: 'Standard Annual',
    description: 'Billed Annually at $3,600 — Save 25%',
    priceId: 'price_1RhXzbKKqEBJoUNhzRbD0UXG',
    amount: '$300/month',
    sub: '/month',
  },
  {
    name: '🌟 Early Adopter Monthly',
    description: 'Billed Monthly — Save 50%',
    priceId: 'price_1RhY06KKqEBJoUNheB83P4yS',
    amount: '$200/month',
    sub: '/month',
  },
  {
    name: 'Standard Monthly',
    description: 'Billed Monthly',
    priceId: 'price_1RhY0ZKKqEBJoUNhsSdtWjjK',
    amount: '$400/month',
    sub: '/month',
  },
];

interface SubscriptionBillingProps {
  userId: string | null;
}

export default function Subscription() {
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [email, setEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [cancellationMessage, setCancellationMessage] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(availablePlans[0].priceId);
  const router = useRouter();
  const { refreshUserProfile } = useAuth();
  const currencySymbols: { [key: string]: string } = {
    USD: '$',
  };

  useEffect(() => {
    refreshUserProfile()
    const fetchUserData = async () => {
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const error = !user;

      if (error || !user) {
        console.error('User fetch error');
        toast.error('User not logged in or fetch failed');
        setIsLoading(false);
        return;
      }

      // Set the userId from Supabase auth
      setUserId(user.id);

      const profileData = user;

      if (profileData?.email) {
        setEmail(profileData.email);
      } else if (user.email) {
        setEmail(user.email);
      } else {
        toast.error('Could not determine email');
        setIsLoading(false);
      }

      // Load subscription from localStorage (no API call)
      if (user?.subscription) {
        const sub = user.subscription;
        // Normalize internal subscription shape to what the UI expects
        const normalized = {
          id: sub.id,
          status: sub.status,
          planName: sub.plan_name || sub.planName,
          amount: typeof sub.amount === 'number' ? (sub.amount >= 1000 ? sub.amount / 100 : sub.amount) : 0,
          currency: (sub.currency || 'USD').toString().toUpperCase(),
          interval: sub.interval || 'month',
          current_period_end: sub.current_period_end,
          current_period_start: sub.current_period_start,
          trial_start: sub.trial_start,
          trial_end: sub.trial_end,
          card_last4: sub.card_last4,
          card_brand: sub.card_brand,
          card_exp_month: sub.card_exp_month,
          card_exp_year: sub.card_exp_year,
        };
        setSubscriptionData(normalized);
      }
      setInvoices([]);
      setIsLoading(false);
    };

    fetchUserData();
  }, []);

  // Keep subscription state in sync with localStorage updates
  useEffect(() => {
    const handleStorage = () => {
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      if (user?.subscription) {
        const sub = user.subscription;
        const normalized = {
          id: sub.id,
          status: sub.status,
          planName: sub.plan_name || sub.planName,
          amount: typeof sub.amount === 'number' ? (sub.amount >= 1000 ? sub.amount / 100 : sub.amount) : 0,
          currency: (sub.currency || 'USD').toString().toUpperCase(),
          interval: sub.interval || 'month',
          current_period_end: sub.current_period_end,
          current_period_start: sub.current_period_start,
          trial_start: sub.trial_start,
          trial_end: sub.trial_end,
          card_last4: sub.card_last4,
          card_brand: sub.card_brand,
          card_exp_month: sub.card_exp_month,
          card_exp_year: sub.card_exp_year,
        };
        setSubscriptionData(normalized);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  if (isLoading) {
    return (
      <div className="w-full max-w-full">
        <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-muted-light">Loading ...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleUpgrade = async (plan: string) => {
    if (!email || !userId) {
      toast.error('User details missing');
      return;
    }

    try {
      const response = await fetch('/api/upgrade-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: plan, // dynamic!
          userId: userId,
          email: email,
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('No URL returned from Stripe');
      }
    } catch (error) {
      toast.error('Upgrade failed');
    }
  };

  const handleCancel = async () => {
    try {
      const response = await fetch('/api/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: subscriptionData?.id,
          userId: userId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert('Your subscription has been canceled');
        setCancellationMessage('Your subscription has been canceled.');
        // Update localStorage to reflect canceled status
        const storedUser = localStorage.getItem('user');
        const user = storedUser ? JSON.parse(storedUser) : null;
        if (user) {
          const updatedSubscription = { ...(user.subscription || {}), status: 'canceled' };
          const updatedUser = { ...user, subscription: updatedSubscription };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          setSubscriptionData(updatedSubscription);
        } else {
          setSubscriptionData(null);
        }
        refreshUserProfile()
        // Optional: clear any local/session state related to subscription
        // router.push('/chooseplan'); // Redirect user
      } else {
        setCancellationMessage('Failed to cancel the subscription.');
      }
    } catch (error) {
      console.error('Error canceling subscription:', error);
      setCancellationMessage('An error occurred while canceling.');
    }
  };

  return (
    <div className="w-full flex flex-1 flex-col gap-4 justify-center items-center bg-secondary rounded-[12px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      {/* Header Section */}
      <div className="w-full mb-8">
        <div className="flex flex-col space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Subscription & Billing</h1>
          <p className="text-[14px] text-muted-light">
            Manage your subscription and billing details
          </p>
        </div>
        <div className="mt-6 h-px bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200"></div>
      </div>

      {/* Main Content Grid */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Subscription Card */}
        <div className="bg-fifth border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="p-5 sm:p-6 lg:p-8">
            {subscriptionData && subscriptionData.status !== 'canceled' ? (
              <div className="space-y-5">
                {/* Plan Header */}
                <div className="text-center space-y-3">
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    {/* {subscriptionData.planName || 'No Plan Name'} */}
                    {subscriptionData.interval == "month" ? "Monthly" : "Yearly"}
                  </h2>
                  <div className="space-y-1">
                    <div className="text-2xl sm:text-3xl font-bold text-white">
                      {currencySymbols[subscriptionData.currency] || subscriptionData.currency}
                      {subscriptionData.amount}
                    </div>
                    <div className="text-sm text-muted">/{subscriptionData.interval}</div>
                  </div>
                  <div className="inline-flex items-center px-2.5 py-1 rounded-full text-[16px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Active Plan
                  </div>
                </div>

                {/* Billing Info */}
                <div className="rounded-xl p-4 space-y-2 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Calendar className="w-4 h-4 text-muted" />
                    <span className="text-sm font-medium text-muted">
                      Active until:{' '}
                      {new Date(
                        (subscriptionData.current_period_end || 0) * 1000
                      ).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="text-[16px] text-muted italic">
                    Your plan will auto-renew monthly.
                  </div>
                </div>

                {/* Features */}
                <div className="bg-secondary border border-gray-100 rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-white">Descriptions</h3>
                  <div className="space-y-2 text-[16px] sm:text-sm">
                    <div className="font-medium text-white">
                      Auto-renews monthly — cancel anytime
                    </div>
                    <ul className="space-y-2">
                      {[
                        {
                          title: 'Real-time regulatory updates across 25+ agencies',
                          desc: 'Stay current with AI, crypto, DeFi, and blockchain rules',
                        },
                        {
                          title: 'AI-generated insights & business impact summaries',
                          desc: 'Understand how new rules affect your product, risk, and funding',
                        },
                        {
                          title: 'Compliance dashboard tailored to your company',
                          desc: 'Track gaps and readiness across jurisdictions',
                        },
                        {
                          title: 'Unlimited AI queries via DigitalRegIntel Assistant',
                          desc: 'Ask anything — get instant, executive-ready answers',
                        },
                        {
                          title: 'Single-seat license with full platform access',
                          desc: 'One user. No feature restrictions.',
                        },
                      ].map((feature, index) => (
                        <li key={index} className="space-y-1">
                          <div className="flex items-start gap-2">
                            <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                            <div className="font-medium text-white leading-tight text-[16px]">
                              {feature.title}
                            </div>
                          </div>
                          <div className="text-[14px] text-muted-light ml-5 leading-relaxed">
                            {feature.desc}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* <button
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] px-4 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    onClick={() => handleUpgrade(selectedPlanId)}
                  >
                    <CreditCard className="w-4 h-4" />
                    Upgrade Subscription
                  </button> */}
                  <button
                    className="flex items-center justify-center gap-2 border border-red-300 bg-secondary text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    onClick={handleCancel}
                  >
                    Cancel Subscription
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-red-500/10 rounded-full mb-6 border border-red-500/20">
                  <CreditCard className="w-10 h-10 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">No Active Subscription</h3>
                <p className="text-base text-red-400 mb-8 max-w-md mx-auto">
                  {cancellationMessage || 'No active subscription found.'}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-[#FFFFFF] px-6 py-4 rounded-2xl text-base font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105"
                    onClick={() => handleUpgrade("monthly")}
                  >
                    <CreditCard className="w-5 h-5" />
                    Monthly Plan
                  </button>

                  <button
                    className="inline-flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-[#FFFFFF] px-6 py-4 rounded-2xl text-base font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105"
                    onClick={() => handleUpgrade("yearly")}
                  >
                    <CreditCard className="w-5 h-5" />
                    Yearly Plan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Billing History */}
        <div className="">
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-white">Billing History</h2>
          </div>

          <div className="h-px bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 mb-6"></div>

          <div className="space-y-4">
            {invoices && invoices.length > 0 ? (
              invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="bg-secondary border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-all duration-200"
                >
                  <div className="space-y-3">
                    {/* Plan Name - Large, bold, dark gray */}
                    <div className="text-lg font-bold text-white leading-tight">
                      {subscriptionData?.planName || 'Plan Payment'}
                    </div>

                    {/* Date - Smaller, lighter gray, italicized */}
                    <div className="text-sm text-muted italic">
                      {new Date(invoice.created * 1000).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </div>

                    {/* Amount and Status Row */}
                    <div className="flex items-center justify-between">
                      {/* Amount - Large, bold, dark gray */}
                      <div className="text-xl font-bold text-white">
                        ${(invoice.amount_paid / 100).toFixed(2)}
                      </div>

                      {/* Status and View Invoice Button */}
                      <div className="flex items-center gap-2">
                        {/* Status - Light green rounded button */}
                        <div className="inline-flex items-center px-2.5 py-1 rounded-full text-[16px] font-semibold bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          {invoice.status}
                        </div>

                        {/* View Invoice Button - White rounded button with gray border */}
                        {invoice.hosted_invoice_url && (
                          <button
                            onClick={() => {
                              if (invoice.hosted_invoice_url) {
                                try {
                                  const newWindow = window.open(invoice.hosted_invoice_url, '_blank', 'noopener,noreferrer');
                                  if (!newWindow) {
                                    // Fallback if popup is blocked
                                    window.location.href = invoice.hosted_invoice_url;
                                  }
                                } catch (error) {
                                  console.error('Error opening invoice:', error);
                                  toast.error('Unable to open invoice. Please try again.');
                                }
                              } else {
                                toast.error('Invoice URL not available');
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 bg-secondary text-muted hover:bg-gray-50 rounded-lg text-[16px] font-medium transition-colors duration-200"
                          >
                            <ExternalLink className="w-3 h-3" />
                            View invoice
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-full mb-4">
                  <CreditCard className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-white mb-1">No billing history</h3>
                <p className="text-[16px] text-muted">
                  Your invoices will appear here once you have an active subscription.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
