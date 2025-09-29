import { Plus, Info, X, Users, Send, RotateCcw, Trash2 } from 'lucide-react';
import React, { useState, useEffect, memo } from 'react';
import { supabase } from '@/lib/supabaseClient';
import toast from 'react-hot-toast';
import Button from '../ui/Button';

const Modal = memo(({ isOpen, onClose, children, title }: {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string;
}) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Backdrop with glassmorphism */}
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" />
            
            {/* Modal Content */}
            <div 
                className="relative w-full max-w-lg bg-secondary rounded-2xl shadow-2xl animate-in zoom-in-95 fade-in duration-200 ease-out"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#0052CC]" />
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                    >
                        <X className="w-4 h-4 text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
});

Modal.displayName = 'Modal';

export default function TeamMembers() {
    const [isOpen, setIsOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isInviting, setIsInviting] = useState(false);
    const [invitedUsers, setInvitedUsers] = useState<any[]>([]);
    const [isManageOpen, setIsManageOpen] = useState(false);

    // Handle escape key press
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                setIsManageOpen(false);
            }
        };

        if (isOpen || isManageOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, isManageOpen]);

    const handleRemoveInvite = async (emailToRemove: string) => {
        try {
            const { error } = await supabase
                .from('invites')
                .delete()
                .eq('invited_email', emailToRemove);

            if (error) {
                console.error('Error deleting invite:', error);
                toast.error('Failed to remove invite');
            } else {
                setInvitedUsers((prev) =>
                    prev.filter((user) => user.invited_email !== emailToRemove)
                );
                toast.success('Invite removed successfully');
            }
        } catch (err) {
            console.error('Error removing invite:', err);
            toast.error('Failed to remove invite');
        }
    };

    const handleResend = async (email: string) => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError || !session) {
            toast.error('Unauthorized. Please login.');
            return;
        }

        try {
            const response = await fetch('/api/invite', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                    invited_email: email,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                toast.success('Invitation resent!');
            } else {
                toast.error(data.error || 'Something went wrong.');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to resend invite.');
        }
    };

    useEffect(() => {
        const fetchInvitedUsers = async () => {
            const {
                data: { session },
                error: sessionError,
            } = await supabase.auth.getSession();

            if (sessionError || !session) {
                console.error('Session fetch error:', sessionError);
                return;
            }

            const userId = session.user.id;

            try {
                const { data, error } = await supabase
                    .from('invites')
                    .select('invited_email')
                    .eq('invited_by_user_id', userId);

                if (error) {
                    console.error('Error fetching invites:', error);
                } else {
                    setInvitedUsers(data);
                }
            } catch (error) {
                console.error('Unexpected error fetching invites:', error);
            }
        };

        fetchInvitedUsers();
    }, []);

    const validateEmail = (email: string) => {
        return /\S+@\S+\.\S+/.test(email);
    };

    const handleInvite = async () => {
        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        setIsInviting(true);
        setError('');

        const {
            data: { session },
            error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session) {
            setError('Unauthorized. Please login.');
            setIsInviting(false);
            return;
        }

        try {
            const response = await fetch('/api/invite', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                    invited_email: email,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setIsOpen(false);
                setEmail('');
                setIsInviting(false);
                setInvitedUsers((prev) => [...prev, { invited_email: email }]);
                toast.success('Invitation sent successfully!');
            } else {
                setError(data.error || 'Something went wrong. Please try again.');
                setIsInviting(false);
            }
        } catch (error) {
            console.error('API Error:', error);
            setError('Failed to send invite. Please try again later.');
            setIsInviting(false);
        }
    };

    return (
        <div className="w-full flex flex-1 flex-col gap-6 justify-start items-start bg-secondary rounded-2xl p-6 shadow-sm border border-gray-100">
            {/* Header Section */}
            <div className='w-full flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4'>
                <div className="flex flex-col">
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#0052CC]" />
                        Team Members
                    </h1>
                    <p className="text-sm text-muted-light mt-1">Manage access for your team.</p>
                </div>
                <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-3'>
                    <Button
                        onClick={() => setIsManageOpen(true)}
                        size="small"
                        variant="outline"
                        className="w-full sm:w-auto text-sm px-4 py-2 flex items-center gap-2 hover:shadow-sm transition-shadow text-black"
                    >
                        <Users className="w-4 h-4" />
                        Manage Team
                    </Button>
                    <Button
                        onClick={() => setIsOpen(true)}
                        size="small"
                        className="w-full sm:w-auto text-sm px-4 py-2 flex items-center gap-2 hover:shadow-sm transition-shadow"
                    >
                        <Plus className="w-4 h-4" />
                        Add Team Member
                    </Button>
                </div>
            </div>

            {/* Divider */}
            <div className='w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent'></div>

            {/* Content Section */}
            <div className="flex flex-col gap-4 w-full">
                {invitedUsers.length > 0 ? (
                    <>
                        <h3 className="font-semibold text-sm text-gray-800 flex items-center gap-2">
                            <span className="w-2 h-2 text-white rounded-full"></span>
                            Invited Team Members ({invitedUsers.length})
                        </h3>
                        <div className='flex flex-wrap gap-3'>
                            {invitedUsers.map((user, index) => (
                                <div
                                    key={index}
                                    className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-full 
                                             bg-secondary border-blue-200 
                                             text-blue-700 hover:shadow-md transition-all duration-200 hover:scale-105"
                                >
                                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                                    {user.invited_email}
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-8">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm text-gray-500">No team members have been invited yet.</p>
                        <p className="text-xs text-gray-400 mt-1">Get started by inviting your first team member!</p>
                    </div>
                )}

                {/* Tip Section */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-800">
                            <span className="font-medium">Pro tip:</span> Invite your legal, compliance, or ops team here to track regulatory changes together and stay ahead of compliance requirements.
                        </div>
                    </div>
                </div>
            </div>

            {/* Invite Modal */}
            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Invite Team Member">
                <div className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Email Address
                        </label>
                        <input
                            type="email"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#0052CC] 
                                     focus:ring-4 focus:ring-blue-100 transition-all duration-200 text-sm"
                            placeholder="colleague@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
                        />
                        {error && (
                            <p className="text-sm text-red-600 mt-2 flex items-center gap-2">
                                <X className="w-4 h-4" />
                                {error}
                            </p>
                        )}
                    </div>

                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                        <div className="flex items-start gap-3">
                            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-blue-800">
                                <p className="font-medium mb-1">Billing Information</p>
                                <p>
                                    Inviting this user will add a paid seat at <span className="font-bold">$195/month</span>. 
                                    They'll have access to your company's alerts, reports, and RegIntelX queries.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl 
                                     hover:bg-gray-200 transition-colors duration-200"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleInvite}
                            disabled={isInviting}
                            className="px-5 py-2.5 text-sm font-medium text-white bg-[#0052CC] rounded-xl 
                                     hover:bg-[#0041a8] disabled:opacity-50 disabled:cursor-not-allowed 
                                     transition-all duration-200 flex items-center gap-2 hover:shadow-lg"
                        >
                            {isInviting ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4" />
                                    Send Invite
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Manage Modal */}
            <Modal isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} title="Manage Team Members">
                <div className="space-y-4">
                    {invitedUsers.length > 0 ? (
                        <div className="space-y-3 max-h-80 overflow-y-auto">
                            {invitedUsers.map((user, index) => (
                                <div 
                                    key={index} 
                                    className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 hover:shadow-sm transition-shadow duration-200"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                                            <span className="text-white text-xs font-medium">
                                                {user.invited_email.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                        <span className="text-sm font-medium text-gray-700">{user.invited_email}</span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleResend(user.invited_email)}
                                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 
                                                     bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                                        >
                                            <RotateCcw className="w-3 h-3" />
                                            Resend
                                        </button>

                                        <button
                                            onClick={() => handleRemoveInvite(user.invited_email)}
                                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 
                                                     bg-red-50 rounded-lg hover:bg-red-100 transition-colors duration-200"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-sm text-gray-500">No invited members found.</p>
                        </div>
                    )}

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                        <button
                            onClick={() => setIsManageOpen(false)}
                            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl 
                                     hover:bg-gray-200 transition-colors duration-200"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}