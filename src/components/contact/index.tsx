'use client';

import { useState, useEffect } from "react";
import Image from "next/image";
import Button from "../ui/Button";
import { Input } from "../ui/input";
import Link from "next/link";
import { supabase } from "../../lib/supabaseClient";
import toast from 'react-hot-toast';

type Tab = 'Account' | 'Billing & Payments' | 'Using DigitalRegIntel';

export default function Contact() {

    const [selectedTab, setSelectedTab] = useState<Tab>('Account');
    const [openIndexes, setOpenIndexes] = useState<number[]>([]);

    const [showMessage, setShowMessage] = useState(true);
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [userLoading, setUserLoading] = useState(true);

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        message: '',
        category: '',
    });

    const [errors, setErrors] = useState({
        fullName: '',
        email: '',
        message: '',
        category: '',
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const { data: { user }, error } = await supabase.auth.getUser();

                if (error) {
                    console.error('Error fetching user:', error);
                    return;
                }

                if (user) {
                    // Fetch user profile from profiles table
                    const { data: profile, error: profileError } = await supabase
                        .from('profiles')
                        .select('username, email')
                        .eq('id', user.id)
                        .single();

                    if (profileError) {
                        console.error('Error fetching profile:', profileError);
                        // Fallback to auth user data
                        setForm((prev) => ({
                            ...prev,
                            fullName: user.user_metadata?.full_name || user.user_metadata?.name || '',
                            email: user.email || '',
                        }));
                    } else {
                        // Use profile data
                        setForm((prev) => ({
                            ...prev,
                            fullName: profile.username || '',
                            email: profile.email || user.email || '',
                        }));
                    }
                }
            } catch (error) {
                console.error('Error fetching user:', error);
            } finally {
                setUserLoading(false);
            }
        };

        fetchUser();
    }, []);

    const toggleIndex = (index: number) => {
        setOpenIndexes((prev) =>
            prev.includes(index)
                ? prev.filter((i) => i !== index)
                : [...prev, index]
        );
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        validateField(name, value);
    };

    const validateField = (name: string, value: string) => {
        let errorMessage = '';
        if (name === 'fullName') {
            if (!value) errorMessage = 'Full Name is required';
            else if (value.length < 2) errorMessage = 'Full Name must be at least 2 characters';
        }
        if (name === 'email') {
            const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
            if (!value) errorMessage = 'Email is required';
            else if (!emailRegex.test(value)) errorMessage = 'Please enter a valid email';
        }
        if (name === 'message') {
            if (!value) errorMessage = 'Message is required';
            else if (value.length < 20) errorMessage = 'Message must be at least 20 characters';
        }
        if (name === 'category') {
            if (!value) errorMessage = 'Category is required';
        }
        setErrors(prevErrors => ({
            ...prevErrors,
            [name]: errorMessage,
        }));
    };

    const isFormValid = () => {
        return (
            !errors.fullName &&
            !errors.email &&
            !errors.message &&
            !errors.category &&
            form.fullName &&
            form.email &&
            form.message &&
            form.category
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        setShowMessage(true);
        if (!isFormValid()) return;
        const loadingToast = toast.loading('Sending your message...');

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            if (res.ok) {
                toast.success('Thanks! Your message has been received. We\'ll get back to you within 1 business day.', { id: loadingToast });
                setStatus('success');
                setForm(prev => ({ ...prev, message: '', category: '' }));
            } else {
                toast.error('Failed to send message. Try again.', { id: loadingToast });
                setStatus('error');
            }
        } catch (error) {
            toast.error('Something went wrong. Please try later.', { id: loadingToast });
            setStatus('error');
        }
        setTimeout(() => {
            setShowMessage(false);
        }, 4000);
    };

    return (
        <section className="w-full flex flex-col  px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1080px] mx-auto  py-[70px] lg:py-[20px]">
            {/* Page Title */}
            <div className="flex flex-col gap-[4px]">
                <h1 className="font-semibold text-left text-white text-[20px] sm:text-[24px] lg:text-[28px] leading-[1.2]">
                    Contact Support
                </h1>
                <p className="text-gray-400 text-[13px] sm:text-[14px] leading-[1.6] max-w-[720px]">Have questions or need assistance? Our team is here to help</p>
            </div>

            <div className="w-full flex flex-col md:flex-row gap-[24px]">
                <div className="w-full md:basis-3/5 flex flex-col rounded-[12px] bg-secondary border border-[#D4D4D466] px-[16px] py-[16px] md:px-[20px] md:py-[20px] gap-[16px] shadow-sm">
                    <div className="flex flex-col">
                        <h2 className="text-[16px] font-bold">Contact Us</h2>
                        <p className="text-[12px] text-muted-light">Send us a message and we'll get back to you as soon as possible.</p>
                    </div>

                    <form className="flex flex-col gap-[16px]" onSubmit={handleSubmit} aria-label="Contact form">
                        <div className='flex flex-col gap-[4px]'>
                            <label htmlFor="fullName" className="text-[#999999] text-[10px]">
                                Full name*
                            </label>
                            <Input
                                id="fullName"
                                name="fullName"
                                placeholder="Enter your full name"
                                value={form.fullName}
                                required
                                aria-required="true"
                                autoComplete="name"
                                className="border border-[#D4D4D4] w-full rounded-[8px] text-[#333333] placeholder:text-[#999999] outline-none px-[16px] py-[10px] text-[12px]"
                                onChange={handleChange}
                            />
                            {errors.fullName && <p className="text-red-600 text-sm mt-1">{errors.fullName}</p>}
                        </div>
                        <div className='flex flex-col gap-[4px]'>
                            <label htmlFor="email" className="text-[#999999] text-[10px]">
                                Email Address*
                            </label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Enter your email"
                                value={form.email}
                                readOnly
                                aria-required="true"
                                autoComplete="email"
                                className="border border-[#D4D4D4] w-full rounded-[8px] text-[#333333] placeholder:text-[#999999] outline-none px-[16px] py-[10px] text-[12px]"
                                onChange={handleChange}
                            />
                            {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
                        </div>

                        <div className='flex flex-col gap-[4px]'>
                            <label htmlFor="category" className="text-[#999999] text-[10px]">
                                Category*
                            </label>
                            <select
                                id="category"
                                name="category"
                                required
                                aria-required="true"
                                className="w-full border border-[#D4D4D4] rounded-[8px] text-[#333333] outline-none px-[16px] py-[10px] text-[12px] bg-white"
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option value="" disabled>Select Category</option>
                                <option value="General Question">General Question</option>
                                <option value="Billing">Billing</option>
                                <option value="Feature Request">Feature Request</option>
                                <option value="Bug Report">Bug Report</option>
                                <option value="Regulatory Question">Regulatory Question</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.category && <p className="text-red-600 text-sm mt-1">{errors.category}</p>}
                        </div>

                        <div className='flex flex-col gap-[4px]'>
                            <label htmlFor="message" className="text-[#999999] text-[10px]">
                                Message*
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                placeholder="Write your questions here"
                                value={form.message}
                                required
                                aria-required="true"
                                rows={5}
                                className="border border-[#D4D4D4] w-full rounded-[8px] text-[#333333] placeholder:text-[#999999] outline-none px-[16px] py-[10px] text-[12px] resize-y min-h-[120px]"
                                onChange={handleChange}
                            />
                            {errors.message && <p className="text-red-600 text-sm mt-1">{errors.message}</p>}
                        </div>

                        <Button
                            type="submit"
                            disabled={status === 'loading' || !isFormValid()}
                            className="w-full self-stretch md:self-start px-5 py-2 text-[12px]"
                        >
                            {status === 'loading' ? 'Sending...' : 'Send Message'}
                        </Button>
                    </form>
                    {/* Success/Error Message */}
                    {showMessage && status === 'success' && (
                        <div className="md:col-span-2 text-green-600 text-[14px]">
                            Message sent! We'll respond soon.
                        </div>
                    )}
                    {showMessage && status === 'error' && (
                        <div className="md:col-span-2 text-red-600 text-[14px]">
                            Something went wrong. Try again later.
                        </div>
                    )}
                </div>
                <div className="w-full md:basis-2/5 flex flex-col gap-[24px]">
                    <div className="w-full flex flex-col gap-[16px] rounded-[12px] bg-secondary  border border-[#D4D4D466] px-[16px] py-[16px] md:px-[20px] md:py-[20px] shadow-sm">
                        <div className="flex flex-col">
                            <h2 className="text-[16px] font-bold">Contact Information</h2>
                            <p className="text-[12px] text-muted-light">Send us a message and we'll get back to you as soon as possible.</p>
                        </div>
                        <div className="flex flex-col gap-[4px]">
                            <span className="text-[12px]">Email Support:</span>
                            <Link href={"mailto:support@digitalregintel.com"} target="_blank" className="text-[14px] font-bold text-blue-500 flex items-center gap-[6px]">
                                <Image src={"/images/contact/email.png"} width={14} height={14} alt="Email icon" />
                                support@digitalregintel.com
                            </Link>
                        </div>
                    </div>
                    <div className="w-full flex flex-col rounded-[12px] bg-secondary  border border-[#D4D4D466] px-[16px] py-[16px] md:px-[20px] md:py-[20px] gap-[16px] shadow-sm overflow-x-auto">
                        <div className="flex flex-col">
                            <h2 className="text-[16px] font-bold text-white">Frequently Asked Questions</h2>
                        </div>

                        <div className="flex" role="tablist" aria-label="FAQ categories">
                            <Button
                                onClick={() => {
                                    setSelectedTab("Account");
                                    setOpenIndexes([]); // Reset on tab change
                                }}
                                role="tab"
                                id="tab-account"
                                aria-selected={selectedTab === 'Account'}
                                aria-controls="panel-account"
                                className={`px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tr-[0px] rounded-br-[0px] hover:bg-secondary hover:text-black ${selectedTab === 'Account'
                                    ? 'bg-secondary text-black'
                                    : 'bg-[#f3f7fb] text-[#8494A4]'
                                    }`}
                            >
                                Account
                            </Button>
                            <Button
                                onClick={() => {
                                    setSelectedTab("Billing & Payments");
                                    setOpenIndexes([]); // Reset on tab change
                                }}
                                role="tab"
                                id="tab-billing"
                                aria-selected={selectedTab === 'Billing & Payments'}
                                aria-controls="panel-billing"
                                className={`px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-[0px] hover:bg-secondary hover:text-black ${selectedTab === 'Billing & Payments'
                                    ? 'bg-secondary text-black'
                                    : 'bg-[#f3f7fb] text-[#8494A4]'
                                    }`}
                            >
                                Billing & Payments
                            </Button>
                            <Button
                                onClick={() => {
                                    setSelectedTab("Using DigitalRegIntel");
                                    setOpenIndexes([]); // Reset on tab change
                                }}
                                role="tab"
                                id="tab-using"
                                aria-selected={selectedTab === 'Using DigitalRegIntel'}
                                aria-controls="panel-using"
                                className={`px-4 py-2 cursor-pointer text-[10px] gap-[5px] border-[1px] border-[#E3EAF0] font-normal transition-all rounded-tl-[0px] rounded-bl-[0px] hover:bg-secondary hover:text-black ${selectedTab === 'Using DigitalRegIntel'
                                    ? 'bg-secondary text-black'
                                    : 'bg-[#f3f7fb] text-[#8494A4]'
                                    }`}
                            >
                                Using DigitalRegIntel
                            </Button>
                        </div>

                        <div className="flex flex-col" id={selectedTab === 'Account' ? 'panel-account' : selectedTab === 'Billing & Payments' ? 'panel-billing' : 'panel-using'} role="tabpanel" aria-labelledby={selectedTab === 'Account' ? 'tab-account' : selectedTab === 'Billing & Payments' ? 'tab-billing' : 'tab-using'}>
                            {faqData[selectedTab].map((faq: any, index: number) => (
                                <div key={index} className="px-[16px] py-[12px] border-t border-gray-300">
                                    <button
                                        onClick={() => toggleIndex(index)}
                                        className="w-full text-left text-[15px] sm:text-[16px] font-medium text-[#333333] flex justify-between items-center"
                                        aria-expanded={openIndexes.includes(index)}
                                        aria-controls={`faq-panel-${index}`}
                                        id={`faq-trigger-${index}`}
                                    >
                                        <span className="text-[12px] text-white">{faq.question}</span>
                                        <span className="text-[15px] text-white" aria-hidden>{openIndexes.includes(index) ? '−' : '+'}</span>
                                    </button>
                                    {openIndexes.includes(index) && (
                                        <p id={`faq-panel-${index}`} className="mt-2 text-[12px] text-muted whitespace-pre-line" role="region" aria-labelledby={`faq-trigger-${index}`}>{faq.answer}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

const faqData: Record<Tab, { question: string; answer: string }[]> = {
    Account: [
        {
            question: 'How do I reset my password?',
            answer:
                'You can reset your password from the login page by clicking "Forgot Password" and following the instructions sent to your email.',
        },
        {
            question: 'How do I update my company information?',
            answer:
                'Go to Profile → Company Profile. You can update your company name, website, industry, size, and primary jurisdiction.',
        },
        {
            question: 'Can I invite my team to join DigitalRegIntel?',
            answer:
                'Yes. From the Team Members tab in your profile, you can invite others. Each teammate requires a paid seat and will have access to the same company account.',
        },
    ],
    'Billing & Payments': [
        {
            question: 'How do I update my credit card or billing details?',
            answer:
                'Go to Profile → Subscription & Billing and click “Manage Subscription.” You’ll be redirected to our Stripe billing portal to update your payment method.',
        },
        {
            question: 'Where can I download invoices?',
            answer:
                'In the Billing History section under Subscription & Billing, click “Download PDF” next to any invoice.',
        },
        {
            question: 'What happens if my payment fails or my subscription ends?',
            answer:
                'We’ll notify you by email. If payment isn’t resolved, your account access will pause until it’s reactivated through the billing portal.',
        },
    ],
    'Using DigitalRegIntel': [
        {
            question: 'How do I manage regulatory alerts?',
            answer:
                'In Alert Preferences, you can choose which domains (AI, Crypto, DeFi, etc.), jurisdictions, and regulators to follow. You can also set alert frequency and severity level.',
        },
        {
            question: 'What’s included in my plan?',
            answer: `Your plan includes:
✓ Access to 25+ U.S. & EU regulatory sources
✓ AI-powered RegIntelX summaries and alerts
✓ Weekly email updates
✓ Unlimited AI queries
✓ Compliance dashboard
✓ Saved assessments
See full details under Subscription & Billing.`,
        },
        {
            question: 'Can I speak to someone or get live help?',
            answer:
                'We offer email support during U.S. business hours. Contact us at support@digitalregintel.com. Phone and chat support will be available in Phase II.',
        },
        {
            question: 'Is this legal advice or a substitute for working with a lawyer?',
            answer:
                'No. DigitalRegIntel is not a law firm and does not provide legal advice. All insights and assessments are informational and intended to support strategic and operational planning. Always consult legal counsel before making regulatory decisions.',
        },
    ],
};