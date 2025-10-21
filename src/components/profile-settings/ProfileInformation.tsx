import { useState, useEffect } from 'react';
import Button from 'components/ui/Button';
import toast from 'react-hot-toast';
import { ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import UserAvatar from '../common/UserAvatar';
import { logSettingsActivity } from '@/lib/activity-logger';

const countryCodes = [
  { name: 'India', dial_code: '+91', minLength: 10, maxLength: 10 },
  { name: 'United States', dial_code: '+1', minLength: 10, maxLength: 10 },
  { name: 'United Kingdom', dial_code: '+44', minLength: 10, maxLength: 11 },
  { name: 'Germany', dial_code: '+49', minLength: 5, maxLength: 11 },
  { name: 'UAE', dial_code: '+971', minLength: 9, maxLength: 9 },
  { name: 'Japan', dial_code: '+81', minLength: 9, maxLength: 10 },
  // Add more as needed
];

export default function ProfileInformation() {
  const router = useRouter();

  const [jobTitle, setJobTitle] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [bio, setBio] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('');
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [jurisdictions, setJurisdictions] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const isFormValid = role && focusAreas.length && jurisdictions.length;
  const [countryCode, setCountryCode] = useState('+1');
  const [profileImage, setProfileImage] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/user/metadata?userId=${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          console.error('Profile fetch error');
          return;
        }

        const profile = await response.json();
        if (profile && profile.user_id) {
          setJobTitle(profile.job_title || '');
          setPhoneNumber(profile.phone_number || '');
          setRole(profile.user_role || '');
          setFocusAreas(profile.focus_domains || []);
          setJurisdictions(profile.jurisdictions || []);
        } else {
          console.warn('No profile found or multiple profiles returned for userId:', userId);
        }
      } catch (error) {
        console.error('Unexpected error while fetching profile:', error);
      }
    };

    // Fetch user profile data including profile image
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/user/profile?userId=${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const userData = await response.json();
          setUsername(userData.username || '');
          setEmail(userData.email || '');
          setProfileImage(userData.profile_image || '');
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    if (userId) {
      fetchProfile();
      fetchUserProfile();
    }
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    if (!username || !email || !jobTitle || !phoneNumber || jurisdictions.length === 0) {
      setErrorMessage('Please fill out all required fields and select at least one jurisdiction.');
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          username,
          email, // still read-only
          jobTitle,
          phoneNumber,
          user_role: role, // new field
          focus_domains: focusAreas, // new field (array)
          jurisdictions, // new field (array)
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMessage('Profile updated successfully!');
        toast.success('Profile updated successfully!');
        
        // Log settings activity
        await logSettingsActivity(userId, 'profile information');
      } else {
        setErrorMessage(data?.message || 'Failed to update profile.');
        toast.error(data?.message || 'Something went wrong, please try again.');
      }
    } catch (err) {
      console.error(err);
      setSuccessMessage('Failed to update profile');
      toast.error('Failed to update profile');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  // Handle profile image upload
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error('File too large. Maximum size is 5MB.');
      return;
    }

    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('userId', userId);

      const response = await fetch('/api/upload-profile-image', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setProfileImage(result.fileId);
        toast.success('Profile image updated successfully!');
      } else {
        toast.error(result.error || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingImage(false);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          console.error('No active session');
          router.replace('/auth/login');
          return;
        }

        const user = JSON.parse(storedUser);
        const userId = user.id;
        setUserId(userId);

        // Get profile from localStorage
        const profileData = JSON.parse(localStorage.getItem('user') || '{}');

        if (!profileData) {
          router.replace('/auth/login');
          return;
        }

        setUsername(profileData.username || '');
        setEmail(profileData.email || user.email || '');

        // if (!profileData.has_paid) {
        //     router.replace("/chooseplan");
        //     return;
        // }

        // Fetch additional metadata
        const token = localStorage.getItem('access_token');
        const metaResponse = await fetch(`/api/user/metadata?userId=${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (metaResponse.ok) {
          const metadataData = await metaResponse.json();
          if (metadataData) {
            setJurisdictions(metadataData.jurisdictions || []);
          }
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const getCountryMeta = (code: string) => countryCodes.find((c) => c.dial_code === code);

  const validatePhoneNumber = (value: string, selectedCode: string) => {
    const country = getCountryMeta(selectedCode);

    if (!country) {
      return 'Invalid country selected.';
    }

    if (!/^\d+$/.test(value)) {
      return 'Phone number must contain digits only.';
    }

    if (value.length < country.minLength || value.length > country.maxLength) {
      return `Phone number must be between ${country.minLength} and ${country.maxLength} digits.`;
    }

    return '';
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPhoneNumber(value);
    setError(validatePhoneNumber(value, countryCode));
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    setCountryCode(code);
    setError(validatePhoneNumber(phoneNumber, code));
  };

  // Show loading state while fetching user data
  if (isLoading) {
    return (
      <div className="w-full max-w-full">
        <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Loading profile...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full">
      {/* Main content card */}
      <div className="bg-secondary rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Section */}
        <div className="px-4 sm:px-6 lg:px-8 py-6 border-b border-gray-100">
          <div className="flex flex-col space-y-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              Profile Information
            </h1>
            <p className="text-[14px] text-muted-light leading-relaxed">
              Manage your account profile details.
            </p>
          </div>
        </div>

        {/* Profile Picture */}
        <div className="flex justify-start px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          <div className="relative">
            {profileImage ? (
              <img
                src={`/api/files/${profileImage}`}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                onError={(e) => {
                  // Fallback to UserAvatar if image fails to load
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <UserAvatar name={fullName || username} email={email} size="xl" />
            )}
            <label className="absolute -bottom-2 -right-2 bg-primary-foreground border border-secondary-light rounded-full p-2 hover:bg-secondary-background transition-colors cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isUploadingImage}
                className="hidden"
              />
              {isUploadingImage ? (
                <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
              ) : (
                <img src="/images/img_icon_outline_pencil.svg" alt="" className="w-4 h-4" />
              )}
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Username */}
            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700 flex items-center">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  disabled
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-[16px] text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700 flex items-center">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-[16px] text-gray-600 cursor-not-allowed"
                  disabled
                />
              </div>
            </div>

            {/* Job Title */}
            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700 flex items-center">
                Job Title
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Compliance Officer"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700 flex items-center">
                Phone Number
              </label>
              <div className="flex gap-3">
                <select
                  value={countryCode}
                  onChange={handleCountryChange}
                  className="border border-gray-300 rounded-xl px-3 py-3 text-[16px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 min-w-[140px]"
                >
                  {countryCodes.map((c) => (
                    <option key={c.dial_code} value={c.dial_code}>
                      {c.dial_code} {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  placeholder="Enter phone number"
                  className={`flex-1 border ${
                    error ? 'border-red-300' : 'border-gray-300'
                  } rounded-xl px-4 py-3 text-[16px] focus:outline-none focus:ring-2 ${
                    error ? 'focus:ring-red-500' : 'focus:ring-blue-500'
                  } focus:border-transparent transition-all duration-200`}
                />
              </div>
              {error && (
                <p className="text-red-500 text-xs mt-1 flex items-center">
                  <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                  {error}
                </p>
              )}
            </div>
          </div>

          {/* Professional Information */}
          <div className="space-y-6">
            {/* Role */}
            <div className="space-y-2">
              <label className="text-[14px] font-medium text-gray-700">Your Role</label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="appearance-none w-full border border-gray-300 rounded-xl px-4 py-3 text-[16px] cursor-pointer pr-10 bg-secondary focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                >
                  <option value="" disabled hidden>Select your role</option>
                  <option>Founder / CEO</option>
                  <option>Head of Legal</option>
                  <option>Compliance Officer</option>
                  <option>Head of Product</option>
                  <option>VC / Investor</option>
                  <option>Other</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                </div>
              </div>
              <p className="text-[14px] text-gray-500">Used to personalize your dashboard and alerts</p>
            </div>

            {/* Focus Areas */}
            <div className="space-y-3">
              <label className="text-[14px] font-medium text-gray-700">Focus Areas</label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {[
                  'AI',
                  'Crypto',
                  'DeFi',
                  'Blockchain Infrastructure',
                  'Data Privacy',
                  'Financial Services',
                  'International Compliance',
                ].map((item) => (
                  <label
                    key={item}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-[14px] cursor-pointer transition-all duration-200 hover:scale-105 ${
                      focusAreas.includes(item)
                        ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm'
                        : 'bg-secondary text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      value={item}
                      checked={focusAreas.includes(item)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFocusAreas((prev) =>
                          checked ? [...prev, item] : prev.filter((v) => v !== item)
                        );
                      }}
                      className="hidden"
                    />
                    <span className="text-center">{item}</span>
                  </label>
                ))}
              </div>
              <p className="text-[14px] text-gray-500">
                Select the regulatory domains that matter most to you
              </p>
            </div>

            {/* Jurisdictions */}
            <div className="space-y-3">
              <label className="text-[14px] font-medium text-gray-700 flex items-center">
                Jurisdictions
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {[
                  'U.S. Federal',
                  'EU',
                  // 'SEC',
                  // "ESMA",
                  // "UK",
                  // "Global",
                  // "Other",
                ].map((item) => (
                  <label
                    key={item}
                    className="flex items-center space-x-3 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer transition-all duration-200"
                  >
                    <input
                      type="checkbox"
                      value={item}
                      checked={jurisdictions.includes(item)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setJurisdictions([...jurisdictions, item]);
                        } else {
                          setJurisdictions(jurisdictions.filter((j) => j !== item));
                        }
                      }}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-[14px] text-gray-700">{item}</span>
                  </label>
                ))}
              </div>
              <p className="text-[14px] text-gray-500">
                Select the jurisdictions or regulators relevant to you
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end pt-6 border-t border-gray-100">
            <Button
              text={isSubmitting ? 'Saving...' : 'Save Changes'}
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-[#FFFFFF] font-semibold rounded-xl transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              text_font_size="text-[14px]"
              text_font_weight="font-semibold"
              fill_background_color="bg-blue-600"
              border_border_radius="rounded-xl"
              padding="py-3,px-8"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
