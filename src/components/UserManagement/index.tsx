'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { Input } from '../ui/input';
import Button from '../ui/Button';
import { Phone } from 'lucide-react';

import { SubscriptionData } from '@/models/User';
import { getSubscriptionStatus, getSubscriptionDisplayStatus } from '@/lib/subscription-utils';

interface User {
  id: string;
  email: string;
  username: string;
  role: 'admin' | 'user'; // System role
  subscription?: SubscriptionData;
  twofa_enabled: boolean;
  is_suspended: boolean;
  suspended_at?: string;
  suspended_reason?: string;
  profile_image?: string;
  expiration_date?: string;
  created_at: string;
  updated_at: string;
  job_title: string;
  phone_number: string;
  user_role: string; // Job role
  focus_domains: string[];
  jurisdictions: string[];
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export default function UserManagement() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [newRole, setNewRole] = useState<'admin' | 'user'>('user');

  const queryClient = useQueryClient();

  // Handle search on Enter key press or button click
  const handleSearch = () => {
    setSearch(searchInput);
    setCurrentPage(1); // Reset to first page when searching
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchInput('');
    setSearch('');
    setCurrentPage(1);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Fetch users
  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ['users', currentPage, search, roleFilter, statusFilter, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter }),
        ...(statusFilter && { status: statusFilter }),
        sortBy,
        sortOrder
      });

      const response = await fetch(`/api/admin/users?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      return response.json();
    }
  });

  // Suspend user mutation
  const suspendUserMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason: string }) => {
      const response = await fetch(`/api/admin/users/${userId}/suspend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ reason })
      });

      if (!response.ok) {
        throw new Error('Failed to suspend user');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all user-related queries to refresh the table
      queryClient.invalidateQueries({ queryKey: ['users'] });
      // Also refetch the current query to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['users'] });
      setShowSuspendModal(false);
      setSelectedUser(null);
      setSuspendReason('');
    }
  });

  // Unsuspend user mutation
  const unsuspendUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/admin/users/${userId}/suspend`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to unsuspend user');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all user-related queries to refresh the table
      queryClient.invalidateQueries({ queryKey: ['users'] });
      // Also refetch the current query to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['users'] });
    }
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async ({ userId, newPassword, sendEmail }: { userId: string; newPassword?: string; sendEmail: boolean }) => {
      const response = await fetch(`/api/admin/users/${userId}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ newPassword, sendEmail })
      });

      if (!response.ok) {
        throw new Error('Failed to reset password');
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Invalidate all user-related queries to refresh the table
      queryClient.invalidateQueries({ queryKey: ['users'] });
      // Also refetch the current query to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['users'] });
      setShowResetModal(false);
      setSelectedUser(null);
      setNewPassword('');
      setSendEmail(true);

      if (data.newPassword) {
        alert(`New password: ${data.newPassword}`);
      }
    }
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete user');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all user-related queries to refresh the table
      queryClient.invalidateQueries({ queryKey: ['users'] });
      // Also refetch the current query to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['users'] });
      setShowDeleteModal(false);
      setSelectedUser(null);
    }
  });

  // Change user role mutation
  const changeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: 'admin' | 'user' }) => {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ role })
      });

      if (!response.ok) {
        throw new Error('Failed to change user role');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all user-related queries to refresh the table
      queryClient.invalidateQueries({ queryKey: ['users'] });
      // Also refetch the current query to ensure immediate update
      queryClient.refetchQueries({ queryKey: ['users'] });
      setShowRoleModal(false);
      setSelectedUser(null);
      setNewRole('user');
    }
  });

  const handleSuspend = (user: User) => {
    setSelectedUser(user);
    setShowSuspendModal(true);
  };

  const handleUnsuspend = (userId: string) => {
    if (confirm('Are you sure you want to unsuspend this user?')) {
      unsuspendUserMutation.mutate(userId);
    }
  };

  const handleResetPassword = (user: User) => {
    setSelectedUser(user);
    setShowResetModal(true);
  };

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleChangeRole = (user: User) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setShowRoleModal(true);
  };

  const handleSuspendSubmit = () => {
    if (selectedUser && suspendReason) {
      suspendUserMutation.mutate({
        userId: selectedUser.id,
        reason: suspendReason
      });
    }
  };

  const handleResetSubmit = () => {
    if (selectedUser) {
      resetPasswordMutation.mutate({
        userId: selectedUser.id,
        newPassword: newPassword || undefined,
        sendEmail
      });
    }
  };

  const handleDeleteSubmit = () => {
    if (selectedUser) {
      deleteUserMutation.mutate(selectedUser.id);
    }
  };

  const handleRoleSubmit = () => {
    if (selectedUser && newRole !== selectedUser.role) {
      changeRoleMutation.mutate({
        userId: selectedUser.id,
        role: newRole
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getExpirationBadge = (user: User) => {
    const subscriptionStatus = getSubscriptionStatus(user.subscription);
    
    if (subscriptionStatus.isActive) {
      if (subscriptionStatus.daysUntilExpiry && subscriptionStatus.daysUntilExpiry <= 7) {
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-yellow-100 text-yellow-800">
            Expiring Soon ({subscriptionStatus.daysUntilExpiry} days)
          </span>
        );
      } else {
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-green-100 text-green-800">
            Active
          </span>
        );
      }
    } else if (subscriptionStatus.isTrialing) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-blue-100 text-blue-800">
          Trial ({subscriptionStatus.daysUntilTrialExpiry} days)
        </span>
      );
    } else if (subscriptionStatus.isTrialExpired) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-red-100 text-red-800">
          Trial Expired
        </span>
      );
    } else if (subscriptionStatus.isExpired) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-red-100 text-red-800">
          Expired
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-gray-100 text-gray-800">
          No Subscription
        </span>
      );
    }
  };

  const getExpirationDate = (user: User) => {
    if (user.subscription) {
      // For active subscriptions, use current_period_end
      if (user.subscription.current_period_end) {
        return new Date(user.subscription.current_period_end * 1000).toISOString();
      }
      // For trial subscriptions, use trial_end
      if (user.subscription.trial_end) {
        return new Date(user.subscription.trial_end * 1000).toISOString();
      }
    }
    
    // Fallback: calculate trial end date from created_at
    const createdDate = new Date(user.created_at);
    const trialEndDate = new Date(createdDate.getTime() + (14 * 24 * 60 * 60 * 1000)); // 14 days
    return trialEndDate.toISOString();
  };

  const getStatusBadge = (user: User) => {
    if (user.is_suspended) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-red-100 text-red-800">
          Suspended
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-green-100 text-green-800">
        Active
      </span>
    );
  };

  const getPaymentBadge = (user: User) => {
    const status = getSubscriptionDisplayStatus(user.subscription);
    const subscriptionStatus = getSubscriptionStatus(user.subscription);
    
    if (subscriptionStatus.hasValidPayment) {
      if (subscriptionStatus.isTrialing) {
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-blue-100 text-blue-800">
            Trial ({subscriptionStatus.daysUntilTrialExpiry} days)
          </span>
        );
      } else {
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-green-100 text-green-800">
            Active
          </span>
        );
      }
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-red-100 text-red-800">
          {status}
        </span>
      );
    }
  };

  const getRoleBadge = (role: 'admin' | 'user') => {
    return role === 'admin' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-purple-100 text-purple-800">
        Admin
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[14px] font-medium bg-blue-100 text-blue-800">
        User
      </span>
    );
  };

  const getUserAvatar = (user: User) => {
    if (user.profile_image) {
      return (
        <Image
          src={`/api/files/${user.profile_image}`}
          alt={`${user.username || user.email} avatar`}
          width={40}
          height={40}
          className="h-10 w-10 rounded-full object-cover"
          onError={(e) => {
            // Fallback to initials if image fails to load
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            const parent = target.parentElement;
            if (parent) {
              parent.innerHTML = `
                <div class="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                  <span class="text-sm font-medium text-[#FFFFFF]">
                    ${user.username?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
                  </span>
                </div>
              `;
            }
          }}
        />
      );
    }
    
    // Fallback to initials
    return (
      <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
        <span className="text-sm font-medium text-[#FFFFFF]">
          {user.username?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  };

  if (error) {
    return (
      <section className="w-full flex flex-col px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1440px] mx-auto py-[70px] lg:py-[3%]">
        <div className="text-center text-red-600">
          Error loading users: {error.message}
        </div>
      </section>
    );
  }

  const users: User[] = usersData?.users || [];
  const pagination: Pagination = usersData?.pagination;

  return (
    <section className="w-full flex flex-col px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1440px] mx-auto py-[70px] lg:py-[3%]">
      {/* Page Title */}
      <div className="flex flex-col gap-1 md:gap-2">
        <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl font-extrabold">
          User Management
        </h1>
        <p className="text-sm md:text-base text-muted">
          Manage all registered users, their settings, and account status.
        </p>
      </div>

      {/* Main Content Card */}
      <div className="bg-secondary rounded-xl border border-gray-200 overflow-hidden">
        {/* Header with Search and Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 p-4 md:p-6 border-b border-gray-100">
          <div className="flex-1 max-w-md">
            <div className="flex gap-2">
              <Input
                placeholder="Search users..."
                className="w-full text-[14px] pl-10 py-3"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                leftElement={
                  <Image src="/images/scorecard/search.svg" alt="Search" width={16} height={16} />
                }
              />
              <Button
                onClick={handleSearch}
                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 text-[14px] whitespace-nowrap text-[#FFFFFF]"
              >
                Search
              </Button>
              {search && (
                <Button
                  onClick={handleClearSearch}
                  className="px-4 py-2 bg-gray-500 text-white hover:bg-gray-600 text-[14px] whitespace-nowrap text-[#FFFFFF]"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-700 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            {/* <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-700 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select> */}
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order);
              }}
              className="px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-700 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="email-asc">Email A-Z</option>
              <option value="email-desc">Email Z-A</option>
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200 bg-secondary">
              <tr>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  User
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  System Role
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  Job & Details
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  Expiration
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-4 py-3 text-left text-[14px] font-medium uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="transition-colors duration-150">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {getUserAvatar(user)}
                        </div>
                        <div className="ml-4">
                          <div className="text-[16px] font-medium">
                            {user.username || 'No username'}
                          </div>
                          <div className="text-[14px] text-gray-400">{user.email}</div>
                          {user.phone_number && (
                            <div className="flex items-center gap-1 text-[12px] text-gray-500">
                              <Phone size={12} className="text-gray-400" />
                              {user.phone_number}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-[16px]">{user.user_role || 'No job role'}</div>
                      <div className="text-[14px] text-gray-400">{user.job_title || 'No job title'}</div>
                      {user.focus_domains.length > 0 && (
                        <div className="text-[12px] text-gray-500">
                          Focus: {user.focus_domains.slice(0, 2).join(', ')}
                          {user.focus_domains.length > 2 && '...'}
                        </div>
                      )}
                    </td>
                    {/* <td className="px-4 py-4 whitespace-nowrap">
                      {getStatusBadge(user)}
                      {user.is_suspended && user.suspended_reason && (
                        <div className="text-[12px] text-red-400 mt-1">
                          Reason: {user.suspended_reason}
                        </div>
                      )}
                    </td> */}
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getPaymentBadge(user)}
                      {user.twofa_enabled && (
                        <div className="text-[12px] text-blue-400 mt-1">2FA Enabled</div>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {getExpirationBadge(user)}
                      {getExpirationDate(user) && (
                        <div className="text-[12px] text-gray-500 mt-1">
                          {formatDate(getExpirationDate(user)!)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-[16px]">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleChangeRole(user)}
                          className="bg-purple-600 text-[#FFFFFF] hover:bg-purple-700 text-[14px] px-3 py-2"
                        >
                          Change Role
                        </Button>
                        <Button
                          onClick={() => handleResetPassword(user)}
                          className="bg-blue-600 text-[#FFFFFF] hover:bg-blue-700 text-[14px] px-3 py-2"
                        >
                          Reset Password
                        </Button>
                        <Button
                          onClick={() => handleDeleteUser(user)}
                          className="bg-red-600 text-[#FFFFFF] hover:bg-red-700 text-[14px] px-3 py-2"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Image
                          src="/images/scorecard/search_book.svg"
                          alt="No data"
                          width={24}
                          height={24}
                        />
                      </div>
                      <p className="text-sm font-medium">No users found</p>
                      <p className="text-[14px] text-gray-400">
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            </div>
          ) : users.length > 0 ? (
            <div className="p-4 space-y-4">
              {users.map((user) => (
                <div key={user.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      {getUserAvatar(user)}
                      <div>
                        <p className="text-[16px] font-medium">{user.username || 'No username'}</p>
                        <p className="text-[14px] text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    {getStatusBadge(user)}
                  </div>

                  <div className="space-y-2 text-[14px] text-gray-600">
                    <div><span className="font-medium">System Role:</span> {getRoleBadge(user.role)}</div>
                    <div><span className="font-medium">Job Role:</span> {user.user_role || 'No job role'}</div>
                    <div><span className="font-medium">Job:</span> {user.job_title || 'No job title'}</div>
                    {user.phone_number && (
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Phone:</span> {user.phone_number}
                      </div>
                    )}
                    <div><span className="font-medium">Payment:</span> {getPaymentBadge(user)}</div>
                    {user.twofa_enabled && (
                      <div className="text-blue-400">2FA Enabled</div>
                    )}
                    <div><span className="font-medium">Expiration:</span> {getExpirationBadge(user)}</div>
                    {getExpirationDate(user) && (
                      <div className="text-[12px] text-gray-500">
                        {formatDate(getExpirationDate(user)!)}
                      </div>
                    )}
                    <div><span className="font-medium">Joined:</span> {formatDate(user.created_at)}</div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      onClick={() => handleChangeRole(user)}
                      className="flex-1 bg-purple-600 text-[#FFFFFF] hover:bg-purple-700 text-[14px] py-2"
                    >
                      Change Role
                    </Button>
                    <Button
                      onClick={() => handleResetPassword(user)}
                      className="flex-1 bg-blue-600 text-[#FFFFFF] hover:bg-blue-700 text-[14px] py-2"
                    >
                      Reset Password
                    </Button>
                    <Button
                      onClick={() => handleDeleteUser(user)}
                      className="flex-1 bg-red-600 text-[#FFFFFF] hover:bg-red-700 text-[14px] py-2"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                  <Image
                    src="/images/scorecard/search_book.svg"
                    alt="No data"
                    width={32}
                    height={32}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#FFFFFF]">No users found</p>
                  <p className="text-[14px] text-gray-500 mt-1">
                    Try adjusting your search or filters
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 px-4 md:px-6 py-4 border-t border-gray-100 text-[14px] md:text-sm text-muted">
            <div className="flex items-center gap-2 text-[14px]">
              <span>Total Users: {pagination.totalCount}</span>
            </div>
            <div className='text-[14px]'>
              Showing page <span className="font-medium">{pagination.currentPage}</span> of{' '}
              <span className="font-medium">{pagination.totalPages}</span>
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className="px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-[14px]"
              >
                Previous
              </Button>
              <Button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className="px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-[14px]"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Suspend User Modal */}
      {showSuspendModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Suspend User: {selectedUser.username || selectedUser.email}
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for suspension
                </label>
                <textarea
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  placeholder="Enter reason for suspension..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => {
                    setShowSuspendModal(false);
                    setSelectedUser(null);
                    setSuspendReason('');
                  }}
                  className="px-4 py-2 bg-gray-600 text-[#FFFFFF] rounded-md hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSuspendSubmit}
                  disabled={!suspendReason || suspendUserMutation.isPending}
                  className="px-4 py-2 bg-red-600 text-[#FFFFFF] rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {suspendUserMutation.isPending ? 'Suspending...' : 'Suspend User'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Reset Password: {selectedUser.username || selectedUser.email}
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password (leave empty for auto-generated)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password or leave empty for auto-generated"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mb-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Send password via email
                  </span>
                </label>
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => {
                    setShowResetModal(false);
                    setSelectedUser(null);
                    setNewPassword('');
                    setSendEmail(true);
                  }}
                  className="px-4 py-2 bg-gray-600 text-[#FFFFFF] rounded-md hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleResetSubmit}
                  disabled={resetPasswordMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-[#FFFFFF] rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {resetPasswordMutation.isPending ? 'Resetting...' : 'Reset Password'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Delete User: {selectedUser.username || selectedUser.email}
              </h3>
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Are you sure you want to delete this user? This action cannot be undone and will permanently remove all user data.
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedUser(null);
                  }}
                  className="px-4 py-2 bg-gray-600 text-[#FFFFFF] rounded-md hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleDeleteSubmit}
                  disabled={deleteUserMutation.isPending}
                  className="px-4 py-2 bg-red-600 text-[#FFFFFF] rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {deleteUserMutation.isPending ? 'Deleting...' : 'Delete User'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Role Modal */}
      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Change Role: {selectedUser.username || selectedUser.email}
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Role: {getRoleBadge(selectedUser.role)}
                </label>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as 'admin' | 'user')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Changing a user's role will affect their access to admin features. Admin users can access user management and data management pages.
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => {
                    setShowRoleModal(false);
                    setSelectedUser(null);
                    setNewRole('user');
                  }}
                  className="px-4 py-2 bg-gray-600 text-[#FFFFFF] rounded-md hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleRoleSubmit}
                  disabled={changeRoleMutation.isPending || newRole === selectedUser.role}
                  className="px-4 py-2 bg-purple-600 text-[#FFFFFF] rounded-md hover:bg-purple-700 disabled:opacity-50"
                >
                  {changeRoleMutation.isPending ? 'Changing...' : 'Change Role'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}