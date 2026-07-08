import { Home, Users, Gift, User, ShieldAlert, Menu, Bell, TrendingUp, Wallet, CheckCircle2, Circle, Plus, MessageCircle, ArrowUpRight, ArrowDownLeft, ArrowLeft, History, Award, DollarSign, CreditCard, ChevronRight, Copy, Check, Clock, LogOut, Settings, BellOff, VolumeX, Volume2, X, Zap, Eye, EyeOff } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from './lib/supabase';
import { GigCreationForm, Gig } from './components/GigCreationForm';
import { GigList } from './components/GigList';
import { GigDetails } from './components/GigDetails';
import { SeekerCreationForm, Seeker } from './components/SeekerCreationForm';
import { SeekerList } from './components/SeekerList';
import { SeekerDetails } from './components/SeekerDetails';
import { Chat } from './components/Chat';
import { useFriends } from './hooks/useFriends';
import { User as UserType } from './types';

const provinces = [
  "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", 
  "Mpumalanga", "Northern Cape", "North West", "Western Cape"
];

const locationsByProvince: Record<string, string[]> = {
  "Gauteng": ["Johannesburg", "Pretoria", "Soweto", "Sandton", "Centurion"],
  "Western Cape": ["Cape Town", "Stellenbosch", "Paarl", "George", "Knysna"],
  "KwaZulu-Natal": ["Durban", "Pietermaritzburg", "Umhlanga", "Richards Bay"],
  "Eastern Cape": ["Port Elizabeth", "East London", "Grahamstown", "Mthatha"],
  "Free State": ["Bloemfontein", "Welkom", "Sasolburg"],
  "Limpopo": ["Polokwane", "Tzaneen", "Thohoyandou"],
  "Mpumalanga": ["Nelspruit", "Witbank", "Secunda"],
  "North West": ["Rustenburg", "Potchefstroom", "Klerksdorp"],
  "Northern Cape": ["Kimberley", "Upington", "Kuruman"]
};

export default function App() {
  const [activeTab, setActiveTab] = useState('gigs');
  const [showSplash, setShowSplash] = useState(true);
  const { users, friends, requests, addFriend, acceptRequest, deleteFriend, forceAddFriend } = useFriends();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);
  const [isAdminView, setIsAdminView] = useState(false);
  
  // Authentication & Session States
  const [currentUser, setCurrentUser] = useState<{ email: string; id: string } | null>(() => {
    const saved = localStorage.getItem('gigworker_logged_in_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const user = { email: session.user.email || '', id: session.user.id };
        setCurrentUser(user);
        localStorage.setItem('gigworker_logged_in_user', JSON.stringify(user));
        fetchUserProfile(session.user.id);
      } else {
        setCurrentUser(null);
        localStorage.removeItem('gigworker_logged_in_user');
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showCongratulations, setShowCongratulations] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);

  // Profile Details State
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [surname, setSurname] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);

  React.useEffect(() => {
    // Removed automatic redirection to profile tab
  }, [currentUser, isProfileComplete, activeTab, showCongratulations]);

  // Onboarding Walkthrough Tour State
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  // Settings
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const saved = localStorage.getItem('gigworker_notifications');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('gigworker_sound');
    return saved !== null ? JSON.parse(saved) : true;
  });

  React.useEffect(() => {
    localStorage.setItem('gigworker_notifications', JSON.stringify(notificationsEnabled));
  }, [notificationsEnabled]);

  React.useEffect(() => {
    localStorage.setItem('gigworker_sound', JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  // Dynamic user name based on logged in user
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const userName = currentUser ? currentUser.email.split('@')[0] : 'Guest';
  const userInitials = userName.substring(0, 2).toUpperCase();

  const [chatInitialContact, setChatInitialContact] = useState<UserType | null>(null);
  const [chatInitialMessage, setChatInitialMessage] = useState<string>('');

  const [gigs, setGigs] = useState<Gig[]>([]);
  const [showCreationForm, setShowCreationForm] = useState(false);
  const [showWithdrawWarning, setShowWithdrawWarning] = useState(false);
  const [forceBankDetails, setForceBankDetails] = useState(false);
  const [selectedGig, setSelectedGig] = useState<Gig | null>(null);
  const [isEditingGig, setIsEditingGig] = useState(false);
  
  const deleteGig = (id: string) => {
    setGigs(gigs.filter(g => g.id !== id));
    setSelectedGig(null);
  };

  const updateGig = (updatedGig: Gig) => {
    setGigs(gigs.map(g => g.id === updatedGig.id ? updatedGig : g));
    setSelectedGig(updatedGig);
    setIsEditingGig(false);
  };

  const currentDisplayName = (firstName && surname ? `${firstName} ${surname}` : userName).trim();

  const handleApply = (gigId: string) => {
    if (!isEnabled) {
      addNotification("⚠️ Your account is disabled. Enable it in your Profile to apply for gigs.", "error");
      return;
    }
    const gig = gigs.find(g => g.id === gigId);
    if (!gig) return;

    const isGigOwner = gig.creatorId === currentUser?.id || 
                     gig.creator.toLowerCase() === currentDisplayName.toLowerCase() ||
                     gig.creator.toLowerCase() === userName.toLowerCase();

    if (isGigOwner) {
      addNotification("⚠️ You cannot apply for your own gig!", "error");
      return;
    }

    if (!gig.applicants.includes(currentUser?.id || 'user')) {
      const updatedGig = {
        ...gig,
        applicants: [...gig.applicants, currentUser?.id || 'user']
      };
      setGigs(prev => prev.map(g => g.id === gigId ? updatedGig : g));
      if (selectedGig && selectedGig.id === gigId) {
        setSelectedGig(updatedGig);
      }
    }

    let creatorUser = users.find(u => u.id === gig.creatorId || u.name.toLowerCase() === gig.creator.toLowerCase());
    if (!creatorUser) {
      creatorUser = {
        id: gig.creatorId,
        name: gig.creator,
        avatar: gig.creatorAvatar,
        bio: `Owner of the gig: ${gig.title}`
      };
    }

    forceAddFriend(creatorUser);

    const initialMsg = `Hey ${gig.creator}! I just saw your gig "${gig.title}" in ${gig.location} and would love to apply! Let's chat! 🚀`;
    setChatInitialContact(creatorUser);
    setChatInitialMessage(initialMsg);

    setActiveTab('chat');
    addNotification(`Contacting ${gig.creator} to apply!`, "success");
  };

  const [seekers, setSeekers] = useState<Seeker[]>([]);
  const [showSeekerCreationForm, setShowSeekerCreationForm] = useState(false);
  const [selectedSeeker, setSelectedSeeker] = useState<Seeker | null>(null);
  const [isEditingSeeker, setIsEditingSeeker] = useState(false);

  const deleteSeeker = (id: string) => {
    setSeekers(seekers.filter(s => s.id !== id));
    setSelectedSeeker(null);
  };

  const updateSeeker = (updatedSeeker: Seeker) => {
    setSeekers(seekers.map(s => s.id === updatedSeeker.id ? updatedSeeker : s));
    setSelectedSeeker(updatedSeeker);
    setIsEditingSeeker(false);
  };

  const handleContactSeeker = (seekerId: string) => {
    const seeker = seekers.find(s => s.id === seekerId);
    if (!seeker) return;

    const isSeekerOwner = seeker.creatorId === currentUser?.id || 
                        seeker.creator.toLowerCase() === currentDisplayName.toLowerCase() ||
                        seeker.creator.toLowerCase() === userName.toLowerCase();

    if (isSeekerOwner) {
      addNotification("⚠️ You cannot hire yourself!", "error");
      return;
    }

    if (!seeker.offers.includes(currentUser?.id || 'user')) {
      const updatedSeeker = {
        ...seeker,
        offers: [...seeker.offers, currentUser?.id || 'user']
      };
      setSeekers(prev => prev.map(s => s.id === seekerId ? updatedSeeker : s));
      if (selectedSeeker && selectedSeeker.id === seekerId) {
        setSelectedSeeker(updatedSeeker);
      }
    }

    let creatorUser = users.find(u => u.id === seeker.creatorId || u.name.toLowerCase() === seeker.creator.toLowerCase());
    if (!creatorUser) {
      creatorUser = {
        id: seeker.creatorId,
        name: seeker.creator,
        avatar: seeker.creatorAvatar,
        bio: seeker.title
      };
    }

    forceAddFriend(creatorUser);

    const initialMsg = `Hey ${seeker.creator}! I saw your Seeker Profile "${seeker.title}" in ${seeker.location} and would love to collaborate or offer you a gig! Let's chat! 🎵`;
    setChatInitialContact(creatorUser);
    setChatInitialMessage(initialMsg);

    setActiveTab('chat');
    addNotification(`Contacting ${seeker.creator}!`, "success");
  };
  
  // Mock State for Referral Progress
  const [referredCount, setReferredCount] = useState(0);
  const [hasToppedUp, setHasToppedUp] = useState(false);
  const [selectedPath, setSelectedPath] = useState<'topup' | 'referral' | null>(() => {
    const saved = localStorage.getItem('gigworker_referral_path');
    return saved ? (saved as 'topup' | 'referral') : null;
  });

  React.useEffect(() => {
    if (selectedPath) {
      localStorage.setItem('gigworker_referral_path', selectedPath);
    } else {
      localStorage.removeItem('gigworker_referral_path');
    }
  }, [selectedPath]);
  const [isUploading, setIsUploading] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [personalRef, setPersonalRef] = useState<string | null>(null);
  const [isUnderReview, setIsUnderReview] = useState(false);

  const [withdrawalDoc, setWithdrawalDoc] = useState<File | null>(null);

  // Wallet & Payment State
  const [coinBalance, setCoinBalance] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState<{coins: number, price: string} | null>(null);
  const [walletSubTab, setWalletSubTab] = useState<'topup' | 'withdraw' | 'history'>('topup');
  const [walletTransactions, setWalletTransactions] = useState<any[]>([]);

  // Admin / System State
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [viewingPop, setViewingPop] = useState<any | null>(null);
  const [appProfitRand, setAppProfitRand] = useState(0); 
  const [referralProfit, setReferralProfit] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [bankDetails, setBankDetails] = useState({ bankName: '', accountHolder: '', accountNumber: '', branchCode: '' });
  const [hasBankDetails, setHasBankDetails] = useState(false);
  const [showReferralPopup, setShowReferralPopup] = useState(false);
  const [liveVisits, setLiveVisits] = useState(0);

  const [allProfiles, setAllProfiles] = useState<any[]>([]);

  const fetchAllProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (data && !error) {
        setAllProfiles(data);
      }
    } catch (err) {
      console.error('Error fetching all profiles:', err);
    }
  };

  useEffect(() => {
    if (isAdminView) {
      fetchAllProfiles();
    }
  }, [isAdminView]);

  const [viewingIdDoc, setViewingIdDoc] = useState<string | null>(null);

  // Supabase Auth Effect
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setCurrentUser({ email: session.user.email || '', id: session.user.id });
        fetchUserProfile(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setCurrentUser({ email: session.user.email || '', id: session.user.id });
        fetchUserProfile(session.user.id);
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile doesn't exist, create it
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { error: insertError } = await supabase.from('profiles').insert({
              id: user.id,
              email: user.email,
              coin_balance: 0,
              referral_profit: 0,
              referred_count: 0,
              has_topped_up: false,
              is_under_review: false,
              is_enabled: true,
              is_admin: user.email?.toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase()
            });
            if (!insertError) {
              setCoinBalance(0);
              setReferralProfit(0);
              setReferredCount(0);
              setIsUnderReview(false);
              setIsEnabled(true);
              return;
            } else {
              console.error('Error creating missing profile:', insertError.message);
            }
          }
        } else {
          console.error('Error fetching profile:', error.message);
        }
        return;
      }

      if (data) {
        setCoinBalance(data.coin_balance ?? 2500);
        setReferralProfit(data.referral_profit ?? 0);
        setReferredCount(data.referred_count ?? 0);
        setHasToppedUp(data.has_topped_up ?? false);
        setPersonalRef(data.personal_ref ?? null);
        setIsUnderReview(data.is_under_review ?? false);
        setUserAvatar(data.user_avatar ?? null);
        if (data.bank_details) setBankDetails(data.bank_details);
        setHasBankDetails(data.has_bank_details ?? false);
        setWalletTransactions(data.wallet_transactions ?? []);
        setIsEnabled(data.is_enabled ?? true);
        setShowReferralPopup(data.show_referral_popup ?? false);

        // Load personal details
        setFirstName(data.first_name || '');
        setMiddleName(data.middle_name || '');
        setSurname(data.surname || '');
        setUserAddress(data.address || '');
        setSelectedProvince(data.province || '');
        setSelectedLocation(data.location || '');
        
        const isComplete = !!(data.first_name && data.surname && data.address && data.province && data.location);
        setIsProfileComplete(isComplete);
      }
    } catch (err: any) {
      console.error('Error fetching user profile:', err.message || err);
    }
  };

  const saveUserProfile = async () => {
    if (isProfileUpdating) return;
    
    try {
      setIsProfileUpdating(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsProfileUpdating(false);
        return;
      }

      const profileData = {
        email: user.email,
        first_name: firstName,
        middle_name: middleName,
        surname: surname,
        address: userAddress,
        province: selectedProvince,
        location: selectedLocation,
        coin_balance: coinBalance,
        referral_profit: referralProfit,
        referred_count: referredCount,
        has_topped_up: hasToppedUp,
        personal_ref: personalRef,
        is_under_review: isUnderReview,
        user_avatar: userAvatar,
        bank_details: bankDetails,
        has_bank_details: hasBankDetails,
        wallet_transactions: walletTransactions,
        is_enabled: isEnabled,
        show_referral_popup: showReferralPopup,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('id', user.id);

      if (error) {
        console.error('Error saving profile via update:', error.message, error.details, error.hint);
        // Fallback to upsert if update fails
        const { error: upsertError } = await supabase
          .from('profiles')
          .upsert({ id: user.id, ...profileData });
        if (upsertError) {
          console.error('Error saving profile via upsert fallback:', upsertError.message, upsertError.details);
        }
      }
    } catch (err) {
      console.error('Unexpected error in saveUserProfile:', err);
    } finally {
      setIsProfileUpdating(false);
    }
  };

  // Auto-save effect
  useEffect(() => {
    if (currentUser) {
      const timer = setTimeout(() => {
        saveUserProfile();
      }, 3000); // Increased debounce to 3s to reduce request frequency
      return () => clearTimeout(timer);
    }
  }, [
    firstName,
    surname,
    middleName,
    userAddress,
    selectedProvince,
    selectedLocation,
    coinBalance,
    referralProfit,
    referredCount,
    hasToppedUp,
    personalRef,
    isUnderReview,
    userAvatar,
    bankDetails,
    hasBankDetails,
    walletTransactions,
    isEnabled,
    showReferralPopup
  ]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setLiveVisits(prev => {
        const change = Math.random() > 0.5 ? 1 : -1;
        const next = prev + change;
        return next >= 5 && next <= 25 ? next : prev;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Load user specific data when logged in
  React.useEffect(() => {
    if (currentUser) {
      const saved = localStorage.getItem(`gigworker_user_${currentUser.email}`);
      if (saved) {
        try {
          const data = JSON.parse(saved);
          if (data.gigs) setGigs(data.gigs);
          if (data.seekers) setSeekers(data.seekers);
          if (data.coinBalance !== undefined) setCoinBalance(data.coinBalance);
          if (data.referralProfit !== undefined) setReferralProfit(data.referralProfit);
          if (data.referredCount !== undefined) setReferredCount(data.referredCount);
          if (data.hasToppedUp !== undefined) setHasToppedUp(data.hasToppedUp);
          if (data.personalRef !== undefined) setPersonalRef(data.personalRef);
          if (data.isUnderReview !== undefined) setIsUnderReview(data.isUnderReview);
          if (data.bankDetails) setBankDetails(data.bankDetails);
          if (data.hasBankDetails !== undefined) setHasBankDetails(data.hasBankDetails);
          if (data.selectedPath !== undefined) setSelectedPath(data.selectedPath);
          if (data.walletTransactions) setWalletTransactions(data.walletTransactions);
          if (data.isEnabled !== undefined) setIsEnabled(data.isEnabled);
          if (data.showReferralPopup !== undefined) setShowReferralPopup(data.showReferralPopup);
        } catch (e) {
          console.error("Error loading user data", e);
        }
      } else {
        // New user! Initialize with clean private state
        setCoinBalance(0);
        setReferralProfit(0);
        setReferredCount(0);
        setHasToppedUp(false);
        setPersonalRef(null);
        setIsUnderReview(false);
        setBankDetails({ bankName: '', accountHolder: '', accountNumber: '', branchCode: '' });
        setHasBankDetails(false);
        setWalletTransactions([]);
        setIsEnabled(true);
        setShowReferralPopup(false);
        
        // Ensure new user gets the marketplace data by default, if they don't have their own gigs/seekers saved.
        // We'll leave gigs and seekers as they are initialized on load.
      }
    }
  }, [currentUser]);

  // Sync non-Supabase data with localStorage
  React.useEffect(() => {
    if (currentUser) {
      localStorage.setItem('gigworker_referral_path', selectedPath);
      localStorage.setItem('gigworker_logged_in_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('gigworker_logged_in_user');
    }
  }, [currentUser, selectedPath]);

  const addNotification = (message: string, type: 'success' | 'info' | 'error') => {
    if (!notificationsEnabled) return;
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [{ id, message, type, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...prev]);
    if (soundEnabled) {
      try {
        const audio = new Audio('/notification.mp3');
        audio.play().catch(() => {});
      } catch (e) {}
    }
  };

  const simulateReferral = () => {
    setReferredCount(prev => Math.min(prev + 1, 20));
  };

  const generatePersonalRef = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = 'REF-';
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      addNotification("Please enter both email address and password", "error");
      return;
    }
    if (!acceptTerms) {
      addNotification("You must accept the terms and conditions to register", "error");
      return;
    }

    if (emailInput.toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase() && passwordInput !== 'Admin@777') {
      addNotification("Incorrect secret password for admin registration.", "error");
      return;
    }

    setIsUploading(true);
    const { data, error } = await supabase.auth.signUp({
      email: emailInput.toLowerCase(),
      password: passwordInput,
    });

    if (error) {
      addNotification(error.message, "error");
      setIsUploading(false);
      return;
    }

    if (data.user) {
      // Create initial profile
      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        email: data.user.email,
        coin_balance: 0,
        referral_profit: 0,
        referred_count: 0,
        has_topped_up: false,
        is_under_review: false,
        is_enabled: true,
        is_admin: emailInput.toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase()
      });

      if (profileError) {
        console.error('Error creating profile:', profileError);
      }
    }

    setIsUploading(false);
    // Reset local state
    setCoinBalance(0);
    setReferralProfit(0);
    setReferredCount(0);
    setHasToppedUp(false);
    setPersonalRef(null);
    setIsUnderReview(false);
    setBankDetails({ bankName: '', accountHolder: '', accountNumber: '', branchCode: '' });
    setHasBankDetails(false);
    setWalletTransactions([]);
    setIsEnabled(true);
    setShowReferralPopup(false);
    setAppProfitRand(0);

    // Initial values for profile
    setFirstName('');
    setMiddleName('');
    setSurname('');
    setUserAddress('');
    setSelectedProvince('');
    setSelectedLocation('');
    setIsProfileComplete(false);

    // Redirect to gigs
    setActiveTab('gigs');
    addNotification("Account created! Welcome to the marketplace.", "success");
    addNotification("Note: Please complete your profile details later in the Profile tab.", "info");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      addNotification("Please enter both email address and password", "error");
      return;
    }

    setIsUploading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailInput.toLowerCase(),
      password: passwordInput,
    });

    if (error) {
      if (emailInput.toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase() && (error.message.includes('Invalid login credentials') || error.message.includes('Email not confirmed'))) {
        addNotification("Admin account not found. Please register first with your secret password.", "error");
      } else {
        addNotification(error.message, "error");
      }
      setIsUploading(false);
      return;
    }

    if (data.user) {
      setCurrentUser({ email: data.user.email || '', id: data.user.id });
      addNotification("Logged in successfully! Welcome back.", "success");
      fetchUserProfile(data.user.id);
      setActiveTab('gigs');
    }
    
    setIsUploading(false);
    setEmailInput('');
    setPasswordInput('');
  };

  const handleForgotPassword = async () => {
    if (!emailInput) {
      addNotification("Please enter your email address first.", "info");
      return;
    }
    
    setIsUploading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(emailInput, {
      redirectTo: window.location.origin,
    });

    if (error) {
      addNotification(error.message, "error");
    } else {
      addNotification("Password reset email sent! Check your inbox.", "success");
    }
    setIsUploading(false);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmNewPassword) {
      addNotification("Passwords do not match.", "error");
      return;
    }

    if (newPassword.length < 6) {
      addNotification("Password must be at least 6 characters.", "error");
      return;
    }

    setIsChangingPassword(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      addNotification(error.message, "error");
    } else {
      addNotification("Password updated successfully!", "success");
      setNewPassword('');
      setConfirmNewPassword('');
      setShowPasswordChange(false);
    }
    setIsChangingPassword(false);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !surname || !userAddress || !selectedProvince || !selectedLocation) {
      addNotification("Please fill in all required fields", "error");
      return;
    }

    setIsProfileUpdating(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsProfileUpdating(false);
      return;
    }

    const wasIncomplete = !isProfileComplete;

    const { error } = await supabase.from('profiles').update({
      first_name: firstName,
      middle_name: middleName,
      surname: surname,
      address: userAddress,
      province: selectedProvince,
      location: selectedLocation,
      user_avatar: userAvatar,
    }).eq('id', user.id);

    if (error) {
      addNotification(error.message, "error");
    } else {
      setIsProfileComplete(true);
      if (wasIncomplete) {
        setShowCongratulations(true);
      } else {
        addNotification("Profile and address updated successfully!", "success");
      }
    }
    setIsProfileUpdating(false);
  };

  const submitPaymentRequest = () => {
    if (!proofFile) return;
    
    setIsUploading(true);
    
    // Simulate upload delay
    setTimeout(() => {
      const rawAmount = parseInt(selectedPackage!.price.replace('R', '').replace(',00', ''));
      const newRequest = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'topup',
        userName: userName,
        userAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100",
        amount: selectedPackage!.price,
        amountValue: rawAmount,
        coins: selectedPackage!.coins,
        pop: URL.createObjectURL(proofFile),
        fileName: proofFile.name,
        time: "Just now",
        userEarnings: 0, 
        isReferralStart: selectedPath === 'topup' && !hasToppedUp
      };

      setPendingRequests(prev => [newRequest, ...prev]);
      setIsUnderReview(true);
      setIsUploading(false);
      setProofFile(null);
      addNotification("Your payment is now under review. You will be notified once approved.", "info");
    }, 1500);
  };

  const approveRequest = (req: any) => {
    setPendingRequests(prev => prev.filter(p => p.id !== req.id));
    
    if (req.type === 'withdrawal') {
      // Logic for approving withdrawal
      setWalletTransactions(prev => prev.map(tx => 
        tx.id === req.txId ? { ...tx, status: 'Completed' } : tx
      ));
      addNotification(`Withdrawal of R${req.amountValue.toFixed(2)} Approved! Funds are being released.`, "success");
    } else {
      // Logic for approving topup
      setCoinBalance(prev => prev + req.coins);
      setAppProfitRand(prev => prev + req.amountValue);
      setReferralProfit(prev => prev + (req.amountValue * 0.25)); // 25% referral topup bonus added to referral profit
      
      setWalletTransactions(prev => [
        {
          id: `tx-${Date.now()}`,
          type: 'topup',
          title: `Wallet Top Up (${req.coins}c)`,
          amount: `+${req.coins}c`,
          value: req.amount,
          date: new Date().toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' }),
          status: 'Completed'
        },
        ...prev
      ]);

      if (req.isReferralStart) {
        setHasToppedUp(true);
        if (!personalRef) setPersonalRef(generatePersonalRef());
        if (req.userName === userName) {
          setShowReferralPopup(true);
        }
      }
      addNotification(`Payment Approved! ${req.coins} coins added to your wallet.`, "success");
    }

    setIsUnderReview(false);
    setSelectedPackage(null);
    setViewingPop(null);
  };

  const rejectRequest = (req: any) => {
    setPendingRequests(prev => prev.filter(p => p.id !== req.id));
    if (req.type === 'withdrawal') {
      setReferralProfit(prev => prev + req.amountValue);
      setWalletTransactions(prev => prev.map(tx => 
        tx.id === req.txId ? { ...tx, status: 'Rejected' } : tx
      ));
      addNotification(`Withdrawal of R${req.amountValue.toFixed(2)} rejected. Please check your documents.`, "error");
    } else {
      addNotification(`Payment Rejected. Please ensure your POP is clear and details are correct.`, "error");
    }
    setIsUnderReview(false);
    setViewingPop(null);
  };

  const handleRequestWithdrawal = (amount: number) => {
    if (amount <= 0 || amount > referralProfit) {
      addNotification("Invalid withdrawal amount!", "error");
      return;
    }
    if (!withdrawalDoc) {
      addNotification("Please upload your ID document to proceed with withdrawal.", "error");
      return;
    }

    setIsUploading(true);

    setTimeout(() => {
      const txId = `tx-${Date.now()}`;
      const newRequest = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'withdrawal',
        txId: txId,
        userName: userName,
        userAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100",
        amount: `R${amount.toFixed(2)}`,
        amountValue: amount,
        idDoc: URL.createObjectURL(withdrawalDoc),
        fileName: withdrawalDoc.name,
        time: "Just now",
        bankDetails: bankDetails
      };

      setPendingRequests(prev => [newRequest, ...prev]);
      setReferralProfit(prev => prev - amount);
      setWalletTransactions(prev => [
        {
          id: txId,
          type: 'withdrawal',
          title: 'Referral Earnings Withdrawal',
          amount: `-R${amount.toFixed(2)}`,
          date: new Date().toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' }),
          status: 'Under Review'
        },
        ...prev
      ]);

      setIsUploading(false);
      setWithdrawalDoc(null);
      addNotification(`Withdrawal request submitted! Our team will review your ID document.`, "success");
    }, 1500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const choosePath = (path: 'topup' | 'referral') => {
    setSelectedPath(path);
    if (path === 'topup') {
      setActiveTab('wallet');
      addNotification("You've chosen the Topup path. Please select a package to begin.", "info");
    }
  };

  const coinPackages = [
    { coins: 2000, price: "R20,00" },
    { coins: 4000, price: "R40,00" },
    { coins: 6000, price: "R60,00" },
    { coins: 8000, price: "R80,00" },
    { coins: 10000, price: "R100,00" },
  ];

  if (showCongratulations) {
    return (
      <div className="flex flex-col min-h-screen bg-indigo-600 font-sans text-white items-center justify-center p-6 text-center z-[100] fixed inset-0">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white text-indigo-900 p-8 rounded-3xl max-w-sm w-full shadow-2xl"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold mb-3">Congratulations!</h2>
          <p className="text-gray-600 mb-8 text-sm leading-relaxed">
            {isProfileComplete 
              ? "Your profile has been updated successfully! You're now ready to fully explore the platform and start earning."
              : "Your account has been created successfully. Welcome to TimeGiG!"
            }
            <br /><br />
            Let's head over to the <strong>Referral Program</strong> so you can learn how to start earning immediately by inviting friends!
          </p>
          <button 
            onClick={() => {
              if (!currentUser && emailInput) {
                setCurrentUser({ email: emailInput });
              }
              setShowCongratulations(false);
              setActiveTab('referrals');
              if (!tourStep) setTourStep(1); // Start tour if not started
            }}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg"
          >
            Go to Referral Program
          </button>
        </motion.div>
      </div>
    );
  }

  if (!currentUser) {

    return (
      <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-gray-900 items-center justify-center p-4">
        {/* Notification Area (Global) */}
        <div className="fixed top-4 right-4 z-[110] w-72 pointer-events-none">
          <AnimatePresence>
            {notifications.map((note) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`mb-3 p-4 rounded-xl shadow-lg border pointer-events-auto flex items-start space-x-3 backdrop-blur-md ${
                  note.type === 'success' ? 'bg-green-50/90 border-green-200' : 
                  note.type === 'error' ? 'bg-red-50/90 border-red-200' : 
                  'bg-indigo-50/90 border-indigo-200'
                }`}
              >
                <div className={`mt-0.5 p-1 rounded-full ${
                  note.type === 'success' ? 'bg-green-200 text-green-700' : 
                  note.type === 'error' ? 'bg-red-200 text-red-700' : 
                  'bg-indigo-200 text-indigo-700'
                }`}>
                  {note.type === 'success' ? <CheckCircle2 className="w-3 h-3" /> : <Bell className="w-3 h-3" />}
                </div>
                <div className="flex-1">
                  <p className={`text-[11px] font-medium leading-tight ${
                    note.type === 'success' ? 'text-green-800' : 
                    note.type === 'error' ? 'text-red-800' : 
                    'text-indigo-800'
                  }`}>
                    {note.message}
                  </p>
                  <span className="text-[9px] text-gray-400 mt-1 block">{note.time}</span>
                </div>
                <button 
                  onClick={() => setNotifications(prev => prev.filter(n => n.id !== note.id))}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Menu className="w-3 h-3 rotate-45" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="p-8 text-center bg-indigo-600 text-white">
            <h1 className="text-3xl font-bold tracking-tight mb-2">TimeGiG</h1>
            <p className="text-indigo-200 text-sm">Join the top GiG marketplace</p>
          </div>
          
          <div className="p-6">
            <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
              <button 
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${authTab === 'register' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}
                onClick={() => setAuthTab('register')}
              >
                Register
              </button>
              <button 
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${authTab === 'login' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}
                onClick={() => setAuthTab('login')}
              >
                Login
              </button>
            </div>

            <form onSubmit={authTab === 'register' ? handleRegister : handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                />
                {authTab === 'login' && emailInput.toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase() && (
                  <p className="mt-1 text-[10px] text-indigo-600 font-bold flex items-center">
                    <ShieldAlert className="w-3 h-3 mr-1" />
                    Admin: Remember to register first if you haven't yet!
                  </p>
                )}
                {authTab === 'register' && emailInput.toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase() && (
                  <p className="mt-1 text-[10px] text-indigo-600 font-bold flex items-center">
                    <ShieldAlert className="w-3 h-3 mr-1" />
                    Admin: Use the secret password to register.
                  </p>
                )}
              </div>
              
              <div>
                <div className="flex items-center justify-between ml-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Password</label>
                  {authTab === 'login' && (
                    <button 
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[10px] font-bold text-indigo-600 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authTab === 'register' && (
                <div className="flex items-start space-x-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setAcceptTerms(!acceptTerms)}
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${acceptTerms ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-300 text-transparent'}`}
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <div className="text-xs text-gray-600 leading-relaxed">
                    I accept the <a href="#" className="text-indigo-600 font-bold hover:underline">Terms and Conditions</a> and agree to the 90-day referral campaign policy.
                  </div>
                </div>
              )}

              <button 
                type="submit"
                className="w-full mt-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
              >
                {authTab === 'register' ? 'Save & Register' : 'Login to Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans text-gray-900 overflow-hidden">
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 bg-indigo-600 flex flex-col items-center justify-center z-[9999]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-center"
            >
              <h1 className="text-7xl font-black text-white tracking-tighter italic">TimeGiG</h1>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ delay: 1, duration: 1 }}
                className="text-indigo-100 text-sm font-bold uppercase tracking-[0.3em] mt-4"
              >
                Earn on your own time
              </motion.p>
              
              <div className="mt-12 flex justify-center">
                <div className="relative w-12 h-12">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-indigo-400/30 rounded-full"
                  />
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-white border-t-transparent rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification Area (Global) */}
      <div className="fixed top-20 right-4 z-[110] w-72 pointer-events-none">
        <AnimatePresence>
          {notifications.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`mb-3 p-4 rounded-xl shadow-lg border pointer-events-auto flex items-start space-x-3 backdrop-blur-md ${
                note.type === 'success' ? 'bg-green-50/90 border-green-200' : 
                note.type === 'error' ? 'bg-red-50/90 border-red-200' : 
                'bg-indigo-50/90 border-indigo-200'
              }`}
            >
              <div className={`mt-0.5 p-1 rounded-full ${
                note.type === 'success' ? 'bg-green-200 text-green-700' : 
                note.type === 'error' ? 'bg-red-200 text-red-700' : 
                'bg-indigo-200 text-indigo-700'
              }`}>
                {note.type === 'success' ? <CheckCircle2 className="w-3 h-3" /> : <Bell className="w-3 h-3" />}
              </div>
              <div className="flex-1">
                <p className={`text-[11px] font-medium leading-tight ${
                  note.type === 'success' ? 'text-green-800' : 
                  note.type === 'error' ? 'text-red-800' : 
                  'text-indigo-800'
                }`}>
                  {note.message}
                </p>
                <span className="text-[9px] text-gray-400 mt-1 block">{note.time}</span>
              </div>
              <button 
                onClick={() => setNotifications(prev => prev.filter(n => n.id !== note.id))}
                className="text-gray-400 hover:text-gray-600"
              >
                <Menu className="w-3 h-3 rotate-45" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top Bar */}
      {activeTab !== 'chat' && activeTab !== 'referrals' && (
        <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 shadow-sm shrink-0 sticky top-0 z-40">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-lg tracking-tight text-indigo-600">TimeGiG</span>
          </div>
          <div className="flex items-center space-x-1">
            <button 
              onClick={() => setActiveTab('referrals')}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors relative"
            >
              <Gift className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors relative">
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            {currentUser?.email === (import.meta.env.VITE_ADMIN_EMAIL || '21lucihanomatthews@gmail.com').toLowerCase() && (
              <button 
                onClick={() => setIsAdminView(!isAdminView)}
                className={`flex items-center space-x-1 p-2 rounded-full transition-colors ml-2 ${isAdminView ? 'bg-indigo-600 text-white shadow-md' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span className="text-sm font-medium pr-1 hidden sm:inline">{isAdminView ? 'Close Admin' : 'Admin'}</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Side Menu Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-white/70 backdrop-blur-xl z-[110] shadow-2xl flex flex-col border-r border-white/30"
            >
              <div className="p-6 border-b border-white/20 flex items-center justify-between bg-indigo-600/80 backdrop-blur-md text-white">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white font-bold text-xl overflow-hidden border-2 border-white/30 shadow-inner">
                    {userAvatar ? (
                      <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <img 
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`} 
                        alt="Profile" 
                        className="w-full h-full object-cover bg-indigo-500" 
                      />
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-lg leading-tight">{userName}</div>
                    <div className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full inline-block mt-1 font-black uppercase tracking-widest text-indigo-100">Verified User</div>
                  </div>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="text-white/60 hover:text-white">
                  <Menu className="w-5 h-5 rotate-45" />
                </button>
              </div>

              <div className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 mb-2">Navigation</div>
                <button 
                  onClick={() => { setActiveTab('profile'); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors ${activeTab === 'profile' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <User className="w-5 h-5" />
                  <span className="text-sm font-bold">My Profile</span>
                </button>

                <button 
                  onClick={() => { setActiveTab('referrals'); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-4 px-4 py-3 rounded-xl transition-colors ${activeTab === 'referrals' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <Gift className="w-5 h-5" />
                  <span className="text-sm font-bold">Referral Program</span>
                </button>
                
                <div className="h-px bg-gray-100/30 my-4 mx-4" />
                
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 mb-2">Earnings</div>
                <div className="px-4 py-3 bg-amber-50/50 backdrop-blur-sm rounded-xl border border-amber-100/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-amber-700">Wallet Balance</span>
                    <TrendingUp className="w-3 h-3 text-amber-500" />
                  </div>
                  <div className="text-xl font-bold text-amber-900">{coinBalance}c</div>
                </div>
                <div className="px-4 py-3 bg-emerald-50/50 backdrop-blur-sm rounded-xl border border-emerald-100/30 mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-emerald-700">Referral Earnings</span>
                    <Gift className="w-3 h-3 text-emerald-500" />
                  </div>
                  <div className="text-xl font-bold text-emerald-900">R {referralProfit.toFixed(2)}</div>
                </div>

                <div className="h-px bg-gray-100/30 my-4 mx-4" />

                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 mb-2">Settings</div>
                <div className="px-2 space-y-1">
                  <button 
                    onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                    className="w-full flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    <div className="flex items-center space-x-3 text-gray-600">
                      {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                      <span className="text-xs font-bold">Notifications</span>
                    </div>
                    <div className={`w-8 h-4 rounded-full flex items-center transition-colors ${notificationsEnabled ? 'bg-indigo-500' : 'bg-gray-300'}`}>
                      <div className={`w-3 h-3 rounded-full bg-white shadow-sm transform transition-transform ${notificationsEnabled ? 'translate-x-4' : 'translate-x-1'}`} />
                    </div>
                  </button>
                  <button 
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="w-full flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    <div className="flex items-center space-x-3 text-gray-600">
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      <span className="text-xs font-bold">Sound</span>
                    </div>
                    <div className={`w-8 h-4 rounded-full flex items-center transition-colors ${soundEnabled ? 'bg-indigo-500' : 'bg-gray-300'}`}>
                      <div className={`w-3 h-3 rounded-full bg-white shadow-sm transform transition-transform ${soundEnabled ? 'translate-x-4' : 'translate-x-1'}`} />
                    </div>
                  </button>
                </div>
                
                <div className="h-px bg-gray-100/30 my-4 mx-4" />

                <div className="px-2">
                  <button 
                    onClick={() => {
                      supabase.auth.signOut();
                      setActiveTab('gigs');
                      setIsSidebarOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 p-2 hover:bg-red-50 rounded-xl transition-colors text-gray-600 hover:text-red-600 group"
                  >
                    <LogOut className="w-4 h-4 group-hover:text-red-600" />
                    <span className="text-xs font-bold">Log Out</span>
                  </button>
                </div>
              </div>

              <div className="p-6 border-t border-gray-50 text-center">
                <p className="text-[10px] text-gray-400">© 2026 TimeGiG PLATFORM</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className={`flex flex-col flex-1 pb-20 ${activeTab === 'chat' || activeTab === 'referrals' ? 'overflow-hidden' : 'overflow-y-auto p-4 sm:p-6'}`}>
        <div className={`${activeTab === 'chat' || activeTab === 'referrals' ? 'h-full flex flex-col' : 'max-w-xl mx-auto w-full'}`}>
          <AnimatePresence mode="wait">
            {isAdminView ? (
              <motion.div
                key="admin"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6 pb-20"
              >
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold text-gray-900">Admin Dashboard</h2>
                  <div className="flex space-x-2">
                    <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">{pendingRequests.length} Pending</span>
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">Active Pool</span>
                  </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="text-gray-400 text-[10px] mb-1 font-bold uppercase tracking-wider">App Net Profit</div>
                    <div className="text-xl font-bold text-green-600">R{appProfitRand},00</div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="text-gray-400 text-[10px] mb-1 font-bold uppercase tracking-wider">Referral Revenue</div>
                    <div className="text-xl font-bold text-amber-600">R{referralProfit},00</div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="text-gray-400 text-[10px] mb-1 font-bold uppercase tracking-wider">Active Verified Users</div>
                    <div className="text-xl font-bold text-indigo-600">{allProfiles.filter(p => p.first_name && p.surname).length}</div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="text-gray-400 text-[10px] mb-1 font-bold uppercase tracking-wider">Live Online Visits</div>
                    <div className="text-xl font-bold text-red-500 animate-pulse flex items-center space-x-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      <span>{liveVisits}</span>
                    </div>
                  </div>
                </div>

                {/* Referral Agent Payouts Section */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-indigo-50/30">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-indigo-600" />
                      <h3 className="font-bold text-gray-900 text-sm">Completed Agents (Payouts)</h3>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full uppercase">Friday Processing</span>
                  </div>
                  <div className="divide-y divide-gray-50 max-h-[300px] overflow-y-auto">
                    {allProfiles.filter(p => (p.referred_count > 0 || p.referral_profit > 0)).length > 0 ? 
                      allProfiles.filter(p => (p.referred_count > 0 || p.referral_profit > 0)).map((agent) => (
                      <div key={agent.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden border border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center text-indigo-600 font-bold">
                            {agent.user_avatar ? (
                              <img src={agent.user_avatar} alt={agent.first_name} className="w-full h-full object-cover" />
                            ) : (
                              agent.first_name?.[0] || agent.email?.[0]?.toUpperCase() || 'A'
                            )}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-gray-900">
                              {agent.first_name ? `${agent.first_name} ${agent.surname}` : agent.email.split('@')[0]}
                            </div>
                            <div className="text-[10px] text-gray-500">Base: R{agent.referral_profit || 0} + 25% Bonus</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-indigo-600">R{((agent.referral_profit || 0) * 1.25).toFixed(2)}</div>
                          <div className="text-[9px] font-bold text-green-600 uppercase">Owed</div>
                        </div>
                      </div>
                    )) : (
                      <div className="p-10 text-center text-gray-400 text-xs italic">No active agents with referrals found</div>
                    )}
                  </div>
                </div>

                {/* System Users List */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                    <h3 className="font-bold text-sm text-gray-900">Registered Users ({allProfiles.length})</h3>
                    <button onClick={fetchAllProfiles} className="text-indigo-600 text-[11px] font-bold">Refresh Users</button>
                  </div>
                  <div className="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
                    {allProfiles.length > 0 ? allProfiles.map((profile) => (
                      <div key={profile.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center text-indigo-600 font-bold">
                            {profile.user_avatar ? (
                              <img src={profile.user_avatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              profile.first_name?.[0] || profile.email?.[0]?.toUpperCase() || 'U'
                            )}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-gray-900">
                              {profile.first_name ? `${profile.first_name} ${profile.surname}` : 'Incomplete Profile'}
                            </div>
                            <div className="text-[10px] text-gray-500">{profile.email}</div>
                            <div className="flex items-center space-x-1 mt-1">
                              {profile.has_topped_up ? (
                                <span className="text-[8px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded uppercase">Verified</span>
                              ) : (
                                <span className="text-[8px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase">Unverified</span>
                              )}
                              {profile.is_admin && (
                                <span className="text-[8px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded uppercase">Admin</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-gray-900">R{profile.coin_balance || 0}</div>
                          <div className="text-[9px] text-gray-400">Balance</div>
                        </div>
                      </div>
                    )) : (
                      <div className="p-10 text-center text-gray-400 text-xs">No users registered yet</div>
                    )}
                  </div>
                </div>

                {/* Pending Approvals */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                    <h3 className="font-bold text-sm text-gray-900">Pending Requests</h3>
                    <button className="text-indigo-600 text-[11px] font-bold">Refresh List</button>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {pendingRequests.length > 0 ? pendingRequests.map((item) => (
                      <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-100">
                            {item.userAvatar ? (
                              <img src={item.userAvatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
                                {item.userName[0]}
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <div className="text-xs font-bold text-gray-900">{item.userName}</div>
                              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest ${item.type === 'withdrawal' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                                {item.type || 'topup'}
                              </span>
                            </div>
                            <div className="text-[10px] text-gray-500">{item.time} • {item.amount} {item.coins ? `(${item.coins}c)` : ''}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => rejectRequest(item)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Menu className="w-4 h-4 rotate-45" />
                          </button>
                          <button 
                            onClick={() => setViewingPop(item)}
                            className={`${item.type === 'withdrawal' ? 'bg-rose-600' : 'bg-indigo-600'} text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-sm hover:opacity-90 transition-all`}
                          >
                            {item.type === 'withdrawal' ? 'Review ID' : 'Verify POP'}
                          </button>
                        </div>
                      </div>
                    )) : (
                      <div className="p-12 text-center text-gray-400 text-xs italic">
                        No pending requests to verify.
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin Account Security */}
                <div className="bg-white rounded-2xl p-6 border border-red-100 shadow-sm space-y-4">
                  <div className="flex items-center space-x-2 border-b border-gray-50 pb-3">
                    <ShieldAlert className="w-5 h-5 text-red-600" />
                    <h3 className="font-bold text-gray-900 text-sm">Admin Security Control</h3>
                  </div>
                  <div className="space-y-3">
                    <p className="text-[10px] text-gray-500 bg-gray-50 p-2 rounded-lg border border-gray-100">
                      Manage your administrative login credentials here. We recommend changing your password every 30 days.
                    </p>
                    
                    <button 
                      onClick={() => setShowPasswordChange(!showPasswordChange)}
                      className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all border border-slate-200 shadow-sm"
                    >
                      <div className="flex items-center space-x-2">
                        <Settings className="w-4 h-4 text-gray-600" />
                        <span className="text-xs font-bold text-gray-700">Update Admin Password</span>
                      </div>
                      <Menu className={`w-4 h-4 text-gray-400 transition-transform ${showPasswordChange ? 'rotate-[-90deg]' : 'rotate-90'}`} />
                    </button>

                    <AnimatePresence>
                      {showPasswordChange && (
                        <motion.form 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          onSubmit={handleUpdatePassword}
                          className="overflow-hidden space-y-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100"
                        >
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">New Admin Password</label>
                            <input 
                              type="password"
                              required
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Min. 6 characters"
                              className="w-full mt-1 px-3 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 text-xs shadow-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Confirm New Password</label>
                            <input 
                              type="password"
                              required
                              value={confirmNewPassword}
                              onChange={(e) => setConfirmNewPassword(e.target.value)}
                              placeholder="Repeat password"
                              className="w-full mt-1 px-3 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 text-xs shadow-sm"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={isChangingPassword}
                            className="w-full py-2.5 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors shadow-md disabled:opacity-50"
                          >
                            {isChangingPassword ? "Updating..." : "Confirm Password Change"}
                          </button>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center space-x-3 mb-20">
                  <Bell className="w-5 h-5 text-indigo-600" />
                  <p className="text-[11px] text-indigo-700 leading-relaxed">
                    <strong>Notice:</strong> All R60,00 withdrawal requests for 10-referral milestones are processed every Friday at 12:00 PM.
                  </p>
                </div>

                {/* Full Screen POP Viewer Modal */}
                <AnimatePresence>
                  {viewingPop && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto"
                    >
                      <div className="absolute top-4 right-4 flex space-x-3">
                        <button 
                          onClick={() => setViewingPop(null)}
                          className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white transition-colors"
                        >
                          <Menu className="w-6 h-6 rotate-45" />
                        </button>
                      </div>

                      <div className="w-full max-w-lg space-y-6 my-auto py-8">
                        {/* User Profile Info */}
                        <div className="bg-white rounded-2xl p-4 shadow-2xl flex items-center space-x-4">
                          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-indigo-500 shadow-lg bg-gray-100">
                            {viewingPop.userAvatar ? (
                              <img src={viewingPop.userAvatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-indigo-600 font-bold text-xl uppercase">
                                {viewingPop.userName[0]}
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900">{viewingPop.userName}</h4>
                            <p className="text-xs text-gray-500">Verified Member • South Africa</p>
                            <div className="mt-1 flex space-x-2">
                              <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">{viewingPop.type === 'withdrawal' ? 'WITHDRAWAL' : 'TOPUP'}</span>
                              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">LEGIT</span>
                            </div>
                          </div>
                        </div>

                        {viewingPop.type === 'withdrawal' && viewingPop.bankDetails && (
                          <div className="bg-white rounded-2xl p-5 shadow-2xl border border-rose-100">
                            <h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-3">Destination Bank Account</h4>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <div className="text-[10px] text-gray-400 uppercase font-bold">Bank Name</div>
                                <div className="text-sm font-bold text-slate-800">{viewingPop.bankDetails.bankName}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-[10px] text-gray-400 uppercase font-bold">Holder</div>
                                <div className="text-sm font-bold text-slate-800">{viewingPop.bankDetails.accountHolder}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-gray-400 uppercase font-bold">Account #</div>
                                <div className="text-sm font-bold text-slate-800 font-mono">{viewingPop.bankDetails.accountNumber}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-[10px] text-gray-400 uppercase font-bold">Branch</div>
                                <div className="text-sm font-bold text-slate-800">{viewingPop.bankDetails.branchCode}</div>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
                          <div className="p-4 border-b flex items-center justify-between bg-gray-50">
                            <h4 className="font-bold text-sm">Proof of Payment Documents</h4>
                            <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{viewingPop.amount}</span>
                          </div>
                          <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center relative group">
                            <img 
                              src={viewingPop.type === 'withdrawal' ? viewingPop.idDoc : viewingPop.pop} 
                              alt="Document" 
                              className="w-full h-full object-contain cursor-zoom-in"
                              onClick={() => {
                                const url = viewingPop.type === 'withdrawal' ? viewingPop.idDoc : viewingPop.pop;
                                window.open(url, '_blank');
                              }}
                            />
                          </div>
                          <div className="p-4 bg-white space-y-3">
                            {/* Detailed Earnings Display for Topups */}
                            {viewingPop.type !== 'withdrawal' && (
                              <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100 space-y-2">
                                <div className="flex items-center justify-between text-xs text-indigo-900">
                                  <span className="font-medium">Earnings Admin Owe</span>
                                  <span className="font-bold">R{viewingPop.userEarnings},00</span>
                                </div>
                                <div className="flex items-center justify-between text-xs text-indigo-900">
                                  <span className="font-medium">+ 25% Topup Bonus</span>
                                  <span className="font-bold">R{(viewingPop.amountValue * 0.25).toFixed(2)}</span>
                                </div>
                                <div className="h-px bg-indigo-200 my-1" />
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-indigo-900 font-bold">Total Payout Value</span>
                                  <span className="font-bold text-indigo-600">R{(viewingPop.userEarnings + (viewingPop.amountValue * 0.25)).toFixed(2)}</span>
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between text-xs border-b border-gray-50 pb-2">
                              <span className="text-gray-500">{viewingPop.type === 'withdrawal' ? 'ID File' : 'POP File'}</span>
                              <span className="font-bold truncate max-w-[200px]">{viewingPop.fileName}</span>
                            </div>
                            {viewingPop.type !== 'withdrawal' && (
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-500">Coins to Credit User</span>
                                <span className="font-bold text-indigo-600 text-lg">{viewingPop.coins}c</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pb-12">
                          <button 
                            onClick={() => rejectRequest(viewingPop)}
                            className="bg-white/10 hover:bg-red-500/20 border border-white/20 text-red-400 py-4 rounded-2xl font-bold transition-all flex flex-col items-center justify-center space-y-1"
                          >
                            <X className="w-5 h-5" />
                            <span className="text-xs">{viewingPop.type === 'withdrawal' ? 'Reject ID' : 'Reject POP'}</span>
                          </button>
                          <button 
                            onClick={() => approveRequest(viewingPop)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold transition-all shadow-lg flex flex-col items-center justify-center space-y-1"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="text-xs">{viewingPop.type === 'withdrawal' ? 'Approve & Payout' : 'Approve & Credit'}</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : activeTab === 'wallet' ? (
              <motion.div
                key="wallet"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 pb-24"
              >
                {/* Advanced Card Display */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-900 text-white p-6 shadow-2xl border border-indigo-500/20">
                  {/* Decorative card shine/sphere */}
                  <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest text-indigo-300 uppercase">GigWorker Premium Card</span>
                      <h2 className="text-3xl font-bold tracking-tight mt-1">{coinBalance} <span className="text-lg font-normal text-indigo-300">c</span></h2>
                      <p className="text-[10px] text-indigo-200/60 mt-0.5">Available Coins for Gigs</p>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="bg-indigo-600/30 text-indigo-300 p-2.5 rounded-2xl border border-indigo-500/30 backdrop-blur-sm">
                        <CreditCard className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Card Chips & Numbers */}
                  <div className="flex items-center space-x-3 my-6 relative z-10">
                    <div className="w-8 h-6 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-md opacity-80 flex items-center justify-center">
                      {/* Simulating chip grooves */}
                      <div className="grid grid-cols-3 gap-0.5 w-6 h-4 opacity-50">
                        <div className="border border-slate-900/40"></div>
                        <div className="border border-slate-900/40"></div>
                        <div className="border border-slate-900/40"></div>
                        <div className="border border-slate-900/40"></div>
                        <div className="border border-slate-900/40"></div>
                        <div className="border border-slate-900/40"></div>
                      </div>
                    </div>
                    <div className="text-sm font-mono tracking-widest text-slate-300">
                      ••••  ••••  ••••  {personalRef ? personalRef.replace('REF-', '') : '5042'}
                    </div>
                  </div>

                  <div className="flex justify-between items-end border-t border-white/10 pt-4 relative z-10">
                    <div>
                      <span className="text-[8px] uppercase tracking-wider text-slate-400">Card Holder</span>
                      <p className="text-xs font-mono font-medium tracking-wide">L. MATTHEWS</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[8px] uppercase tracking-wider text-slate-400">Referral Earnings</span>
                      <p className="text-xs font-bold text-emerald-400">R {referralProfit.toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                {/* Sub-navigation Tabs */}
                <div className="bg-gray-100/80 p-1 rounded-2xl flex border border-gray-200/40">
                  <button
                    onClick={() => setWalletSubTab('topup')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${walletSubTab === 'topup' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-950'}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Top Up</span>
                  </button>
                  <button
                    onClick={() => setWalletSubTab('withdraw')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${walletSubTab === 'withdraw' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-950'}`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Withdraw</span>
                  </button>
                  <button
                    onClick={() => setWalletSubTab('history')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${walletSubTab === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-950'}`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>History</span>
                  </button>
                </div>

                {/* Tab content area */}
                <AnimatePresence mode="wait">
                  {walletSubTab === 'topup' && (
                    <motion.div
                      key="topup-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      {/* Active Payment Request / POP Upload */}
                      {(selectedPackage || isUnderReview) && (
                        <div className="space-y-3">
                          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Payment Verification</h3>
                          <div className={`p-5 rounded-2xl border flex flex-col space-y-4 transition-colors ${hasToppedUp ? 'bg-green-50 border-green-100' : 'bg-amber-50/50 border-amber-100/60'}`}>
                            <div className="flex items-center space-x-4">
                              {isUnderReview ? (
                                <div className="bg-indigo-100 p-2.5 rounded-xl border border-indigo-200">
                                  <Bell className="w-5 h-5 text-indigo-600 animate-pulse" />
                                </div>
                              ) : (
                                <div className="bg-amber-100 p-2.5 rounded-xl border border-amber-200">
                                  <Wallet className="w-5 h-5 text-amber-600" />
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="text-sm font-bold text-gray-900">
                                  {isUnderReview ? 'Review in Progress' : selectedPackage ? `Selected: ${selectedPackage.coins}c (${selectedPackage.price})` : 'Order Pending'}
                                </div>
                                <div className="text-[10px] text-gray-500 mt-0.5">
                                  {isUnderReview ? 'Our finance desk is validating your POP.' : 'Transfer exact amount and upload POP below'}
                                </div>
                              </div>
                              {!isUnderReview && selectedPackage && (
                                <button 
                                  onClick={() => setSelectedPackage(null)}
                                  className="text-xs font-bold text-red-500 hover:bg-red-50 px-2 py-1 rounded-lg"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>

                            {!isUnderReview && selectedPackage && (
                              <div className="space-y-4">
                                {/* Bank Details */}
                                <div className="bg-white rounded-xl p-4 border border-amber-200/50 space-y-3 shadow-sm">
                                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                    <h4 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Capitec Bank Transfer</h4>
                                    <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full uppercase">Instant Pay</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-y-2.5 text-xs">
                                    <span className="text-gray-500">Bank</span>
                                    <span className="font-semibold text-right text-slate-800">Capitec Bank</span>
                                    
                                    <span className="text-gray-500">Account Holder</span>
                                    <span className="font-semibold text-right text-slate-800">Matthews</span>
                                    
                                    <span className="text-gray-500">Account Number</span>
                                    <div className="flex items-center justify-end space-x-1.5">
                                      <span className="font-mono font-bold text-right text-slate-800">1334067366</span>
                                      <button 
                                        onClick={() => {
                                          navigator.clipboard.writeText("1334067366");
                                          addNotification("Account number copied!", "success");
                                        }}
                                        className="text-gray-400 hover:text-indigo-600"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                    
                                    <span className="text-gray-500">Branch Code</span>
                                    <span className="font-semibold text-right text-slate-800">470010</span>
                                    
                                    <span className="text-gray-500 font-medium text-indigo-600">Reference</span>
                                    <div className="flex items-center justify-end space-x-1.5">
                                      <span className="font-mono font-bold text-right text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">referral program</span>
                                      <button 
                                        onClick={() => {
                                          navigator.clipboard.writeText("referral program");
                                          addNotification("Reference copied!", "success");
                                        }}
                                        className="text-indigo-400 hover:text-indigo-600"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-amber-300 rounded-2xl cursor-pointer bg-white/50 hover:bg-amber-100/40 hover:border-amber-400 transition-all">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                                      <ArrowUpRight className="w-6 h-6 text-amber-500 mb-1.5 rotate-45" />
                                      <p className="text-xs text-amber-800 font-bold">
                                        {proofFile ? proofFile.name : 'Click to Upload Proof of Payment (POP)'}
                                      </p>
                                      <p className="text-[10px] text-gray-500 mt-1">Accepts PDF, JPG, PNG from Banking App</p>
                                    </div>
                                    <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />
                                  </label>

                                  <button 
                                    onClick={submitPaymentRequest}
                                    disabled={!proofFile || isUploading}
                                    className={`w-full py-3.5 rounded-2xl text-xs font-bold shadow-md transition-all flex items-center justify-center space-x-2 ${proofFile && !isUploading ? 'bg-amber-500 hover:bg-amber-600 text-white active:scale-[0.98]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                  >
                                    {isUploading ? (
                                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                      <span>Submit Verification Request</span>
                                    )}
                                  </button>
                                </div>
                              </div>
                            )}

                            {isUnderReview && (
                              <div className="bg-white/80 border border-indigo-100 p-4 rounded-xl flex items-center space-x-2 justify-center">
                                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                <span className="text-[10px] text-indigo-700 font-medium">
                                  Review queue average time: 5-15 mins. Automatic refresh enabled.
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div className="flex justify-between items-center px-1">
                          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Select Topup Package</h3>
                          <span className="text-[10px] text-indigo-600 font-bold">Best prices guaranteed</span>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                          {coinPackages.map((pkg, idx) => (
                            <button
                              key={pkg.coins}
                              onClick={() => {
                                setSelectedPackage(pkg);
                              }}
                              className={`bg-white p-4 rounded-2xl border-2 flex items-center justify-between transition-all group active:scale-[0.98] shadow-sm relative overflow-hidden ${selectedPackage?.coins === pkg.coins ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-gray-100 hover:border-indigo-200'}`}
                            >
                              {idx === 1 && (
                                <div className="absolute top-0 right-12 px-2 py-0.5 bg-emerald-500 text-[8px] font-bold text-white uppercase rounded-b">
                                  Popular
                                </div>
                              )}
                              {idx === 2 && (
                                <div className="absolute top-0 right-12 px-2 py-0.5 bg-purple-600 text-[8px] font-bold text-white uppercase rounded-b">
                                  Best Value
                                </div>
                              )}
                              <div className="flex items-center space-x-3.5">
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${selectedPackage?.coins === pkg.coins ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-50 text-slate-600 group-hover:bg-amber-50 group-hover:text-amber-600'}`}>
                                  <TrendingUp className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                  <div className="font-bold text-gray-900 text-sm">{pkg.coins} Coins</div>
                                  <div className="text-[10px] text-gray-400">Unlock more gig interactions & features</div>
                                </div>
                              </div>
                              <div className={`text-xs font-bold px-3 py-2 rounded-xl transition-colors ${selectedPackage?.coins === pkg.coins ? 'bg-indigo-600 text-white' : 'text-indigo-600 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white'}`}>
                                {pkg.price}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {walletSubTab === 'withdraw' && (
                    <motion.div
                      key="withdraw-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      {/* Bank Details section */}
                      {!hasBankDetails ? (
                        <div className="bg-amber-50 border border-amber-200/60 rounded-2xl p-5 space-y-4">
                          <div className="flex items-start space-x-3">
                            <div className="bg-amber-100 p-2 rounded-xl text-amber-700 mt-0.5">
                              <ShieldAlert className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-amber-900">Banking Information Required</h4>
                              <p className="text-xs text-amber-700/80 mt-1 leading-relaxed">
                                To request a withdrawal and safely transfer your referral earnings, we require valid Capitec or other South African banking details.
                              </p>
                            </div>
                          </div>
                          
                          <div className="bg-white rounded-xl p-4 border border-amber-200/40 space-y-3">
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider ml-1">Bank Name</label>
                              <input 
                                type="text" 
                                placeholder="e.g. Capitec, FNB, Standard Bank"
                                value={bankDetails.bankName}
                                onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider ml-1">Account Holder</label>
                              <input 
                                type="text" 
                                placeholder="Full name of beneficiary"
                                value={bankDetails.accountHolder}
                                onChange={(e) => setBankDetails({...bankDetails, accountHolder: e.target.value})}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider ml-1">Account Number</label>
                                <input 
                                  type="text" 
                                  placeholder="e.g. 1023456789"
                                  value={bankDetails.accountNumber}
                                  onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider ml-1">Branch Code</label>
                                <input 
                                  type="text" 
                                  placeholder="e.g. 470010"
                                  value={bankDetails.branchCode}
                                  onChange={(e) => setBankDetails({...bankDetails, branchCode: e.target.value})}
                                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                if (bankDetails.bankName && bankDetails.accountHolder && bankDetails.accountNumber) {
                                  setHasBankDetails(true);
                                  addNotification("Bank details saved successfully!", "success");
                                } else {
                                  addNotification("Please fill in all required fields", "error");
                                }
                              }}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-1"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Save Bank Details</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Withdrawal Form */}
                          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Request Payout</h4>
                              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">Drawable Balance</span>
                            </div>

                            <div className="bg-slate-50 rounded-2xl p-4 flex justify-between items-center">
                              <div>
                                <span className="text-[10px] text-gray-400 uppercase">Available Funds</span>
                                <div className="text-2xl font-bold text-slate-800">R {referralProfit.toFixed(2)}</div>
                              </div>
                            </div>

                            {/* ID Document Upload for Withdrawal */}
                            <div className="space-y-3 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                              <div className="flex items-center justify-between">
                                <label className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider">Upload ID Document</label>
                                <span className="text-[9px] text-indigo-500 font-medium">Required for Verification</span>
                              </div>
                              
                              <div className="relative group">
                                <input 
                                  type="file" 
                                  accept="image/*,.pdf"
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) setWithdrawalDoc(e.target.files[0]);
                                  }}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className={`w-full py-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-all ${withdrawalDoc ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-indigo-200 group-hover:border-indigo-400'}`}>
                                  {withdrawalDoc ? (
                                    <>
                                      <CheckCircle2 className="w-5 h-5 text-white mb-1" />
                                      <span className="text-[10px] font-bold text-white truncate max-w-[80%]">{withdrawalDoc.name}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="w-5 h-5 text-indigo-400 mb-1" />
                                      <span className="text-[10px] font-bold text-indigo-400">Click to Select ID (Image/PDF)</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              <p className="text-[9px] text-gray-400 italic">This document will be reviewed by TimeGiG admin before approval.</p>
                            </div>

                            <button 
                              onClick={() => {
                                if (referralProfit > 0) {
                                  handleRequestWithdrawal(referralProfit);
                                } else {
                                  addNotification("No earnings available to withdraw", "error");
                                }
                              }}
                              className={`w-full font-bold text-xs px-4 py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 ${withdrawalDoc && referralProfit > 0 ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                              disabled={!withdrawalDoc || referralProfit <= 0}
                            >
                              <ArrowUpRight className="w-4 h-4" />
                              <span>Withdraw All Funds</span>
                            </button>

                            {/* Custom Withdrawal Request */}
                            {referralProfit > 0 && (
                              <div className="space-y-2 pt-2">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Or Enter Specific Amount (R)</label>
                                <div className="relative">
                                  <span className="absolute left-4 top-3.5 text-slate-500 font-bold text-sm">R</span>
                                  <input 
                                    id="customWithdrawAmount"
                                    type="number" 
                                    max={referralProfit}
                                    min={10}
                                    placeholder="50.00"
                                    className="w-full pl-8 pr-28 py-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-800"
                                  />
                                  <button 
                                    onClick={() => {
                                      const inputEl = document.getElementById('customWithdrawAmount') as HTMLInputElement;
                                      const val = parseFloat(inputEl?.value || '0');
                                      if (val > 0 && val <= referralProfit) {
                                        handleRequestWithdrawal(val);
                                        if (inputEl) inputEl.value = '';
                                      } else {
                                        addNotification("Please enter a valid amount within your balance", "error");
                                      }
                                    }}
                                    disabled={!withdrawalDoc}
                                    className={`absolute right-2 top-2 font-bold text-xs px-3 py-1.5 rounded-lg transition-colors ${withdrawalDoc ? 'bg-slate-800 text-white hover:bg-slate-950' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                  >
                                    Submit
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Saved Bank Details overview */}
                            <div className="border-t border-gray-100 pt-4 mt-2">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Destination Account</span>
                                <button 
                                  onClick={() => setHasBankDetails(false)}
                                  className="text-[10px] font-bold text-indigo-600 hover:underline"
                                >
                                  Modify Account
                                </button>
                              </div>
                              <div className="bg-slate-50/50 rounded-xl p-3 border border-gray-200/40 text-xs flex justify-between items-center">
                                <div className="flex items-center space-x-2.5">
                                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-xs">
                                    {bankDetails.bankName[0]?.toUpperCase() || 'B'}
                                  </div>
                                  <div>
                                    <div className="font-semibold text-slate-800">{bankDetails.bankName}</div>
                                    <div className="text-[10px] text-gray-500">{bankDetails.accountHolder} • ••••{bankDetails.accountNumber.slice(-4)}</div>
                                  </div>
                                </div>
                                <span className="text-[9px] font-bold bg-green-100 text-green-800 px-2 py-0.5 rounded uppercase">Verified</span>
                              </div>
                            </div>
                          </div>

                          {/* Payout Information Notice */}
                          <div className="bg-indigo-50/60 border border-indigo-100/60 rounded-2xl p-4 flex items-start space-x-3">
                            <Award className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                            <div className="text-[11px] text-indigo-700/90 leading-relaxed">
                              <strong>Withdrawal Policy:</strong> Referral milestone payouts and personal wallet cashouts are processed each week on <strong>Friday at 12:00 PM</strong> directly to your designated bank account. There is a processing limit of 24h for review of any pending cashout.
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {walletSubTab === 'history' && (
                    <motion.div
                      key="history-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-3"
                    >
                      <div className="flex justify-between items-center px-1 mb-1">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account Statements</h3>
                        <span className="text-[10px] text-gray-500">{walletTransactions.length} items logged</span>
                      </div>

                      {walletTransactions.length > 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden shadow-sm">
                          {walletTransactions.map((tx) => (
                            <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-slate-50/40 transition-colors">
                              <div className="flex items-center space-x-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tx.type === 'topup' ? 'bg-amber-50 text-amber-600' : tx.type === 'referral' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                  {tx.type === 'topup' ? (
                                    <ArrowDownLeft className="w-4 h-4" />
                                  ) : tx.type === 'referral' ? (
                                    <Gift className="w-4 h-4" />
                                  ) : (
                                    <ArrowUpRight className="w-4 h-4" />
                                  )}
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-slate-800">{tx.title}</div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">{tx.date} • {tx.id.toUpperCase()}</div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className={`text-xs font-bold ${tx.amount.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {tx.amount}
                                </div>
                                <div className="flex items-center justify-end mt-0.5">
                                  <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                                    tx.status === 'Completed' ? 'bg-green-100 text-green-800' : 
                                    tx.status === 'Rejected' ? 'bg-red-100 text-red-800' : 
                                    'bg-amber-100 text-amber-800 animate-pulse'
                                  }`}>
                                    {tx.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-12 text-center text-gray-400 text-xs italic bg-white rounded-2xl border border-gray-100">
                          No transaction statements recorded yet.
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : activeTab === 'referrals' ? (
              <motion.div 
                key="referrals"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full flex flex-col bg-slate-50"
              >
                {/* Referrals Header */}
                <div className="bg-indigo-600 text-white px-4 py-3 flex items-center shadow-sm shrink-0 sticky top-0 z-40">
                  <button 
                    onClick={() => setActiveTab('gigs')}
                    className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors mr-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h1 className="font-bold text-lg">Referral Program</h1>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

                    {/* Inspirational Referral Card */}
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden mb-2">
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center space-x-3">
                          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                            <Award className="w-6 h-6 text-white" />
                          </div>
                          <h3 className="text-xl font-bold tracking-tight">Become a Growth Partner!</h3>
                        </div>
                        <p className="text-sm text-indigo-100 leading-relaxed">
                          Help us build the most vibrant gig marketplace in the country! Share your link with friends and colleagues. 
                          <span className="block mt-2 font-medium text-white">Earn rewards for every successful referral that joins our platform!</span>
                        </p>
                        <div className="grid grid-cols-2 gap-3 pt-2">
                          <div className="bg-white/10 rounded-2xl p-3 border border-white/10 backdrop-blur-sm">
                            <div className="text-[10px] uppercase font-black tracking-widest opacity-60">Cash Reward</div>
                            <div className="text-lg font-black tracking-tight">R25.00</div>
                          </div>
                          <div className="bg-white/10 rounded-2xl p-3 border border-white/10 backdrop-blur-sm">
                            <div className="text-[10px] uppercase font-black tracking-widest opacity-60">Commission</div>
                            <div className="text-lg font-black tracking-tight">Lifetime</div>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            const referralLink = `https://timegig.app/join?ref=${personalRef || userName}`;
                            navigator.clipboard.writeText(referralLink);
                            addNotification("Referral link copied! Share it now to earn rewards.", "success");
                          }}
                          className="w-full py-3 bg-white text-indigo-600 rounded-xl font-bold text-xs shadow-lg hover:bg-indigo-50 transition-all flex items-center justify-center space-x-2"
                        >
                          <Copy className="w-4 h-4" />
                          <span>Copy Referral Link & Invite</span>
                        </button>
                      </div>
                      <Zap className="absolute -right-8 -bottom-8 w-48 h-48 opacity-10 -rotate-12" />
                    </div>

                {!hasBankDetails && (referredCount >= 15 || forceBankDetails) ? (
                  <div className="space-y-6">
                    <div className="bg-amber-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                      <div className="relative z-10">
                        <h2 className="text-xl font-bold mb-2">Wait! Bank Details Required</h2>
                        <p className="text-xs opacity-90 leading-relaxed">
                          To participate in the referral program and receive payouts, you must first provide your banking information. We process all rewards directly to your bank account.
                        </p>
                      </div>
                      <ShieldAlert className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12" />
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3 shadow-sm">
                      <Clock className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <h4 className="text-xs font-bold text-amber-900">Limited 90-Day Campaign Notice</h4>
                        <p className="text-[10px] text-amber-700 leading-relaxed mt-0.5">
                          The referral reward program is a time-limited campaign and will end after 90 days of launch. Register your banking details to start locking in your share before the clock runs out!
                        </p>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                      <h3 className="font-bold text-gray-900 text-sm flex items-center space-x-2">
                        <Wallet className="w-4 h-4 text-indigo-600" />
                        <span>Payout Destination</span>
                      </h3>

                      <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Bank Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Capitec, FNB, Absa"
                            value={bankDetails.bankName}
                            onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Account Holder</label>
                          <input 
                            type="text" 
                            placeholder="Full Name as per Bank"
                            value={bankDetails.accountHolder}
                            onChange={(e) => setBankDetails({...bankDetails, accountHolder: e.target.value})}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Account Number</label>
                            <input 
                              type="text" 
                              placeholder="0000000000"
                              value={bankDetails.accountNumber}
                              onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Branch Code</label>
                            <input 
                              type="text" 
                              placeholder="470010"
                              value={bankDetails.branchCode}
                              onChange={(e) => setBankDetails({...bankDetails, branchCode: e.target.value})}
                              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-3">
                        {forceBankDetails && (
                          <button 
                            type="button"
                            onClick={() => setForceBankDetails(false)}
                            className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-colors text-center text-sm"
                          >
                            Cancel
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            if (bankDetails.bankName && bankDetails.accountHolder && bankDetails.accountNumber) {
                              setHasBankDetails(true);
                              setForceBankDetails(false);
                              addNotification("Bank details saved successfully!", "success");
                            } else {
                              addNotification("Please fill in all required fields", "error");
                            }
                          }}
                          className={`${forceBankDetails ? 'flex-[2]' : 'w-full'} bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center space-x-2`}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Save & Start Earning</span>
                        </button>
                      </div>

                      <p className="text-[10px] text-gray-400 text-center px-4">
                        By saving, you agree that these details will be used for all future payouts. You can change them later in your profile.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Header Card */}
                    <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                      <div className="relative z-10">
                        <h2 className="text-sm font-medium opacity-80 mb-1">Weekly Reward Pool</h2>
                        <div className="text-4xl font-bold mb-4 tracking-tight">R100,00</div>
                        <div className="flex items-center space-x-2 bg-white/10 rounded-full px-3 py-1 text-xs w-fit">
                          <TrendingUp className="w-3 h-3" />
                          <span>Earn 25% extra on first R20 topup</span>
                        </div>
                      </div>
                      <Gift className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12" />
                    </div>

                    {/* Campaign Duration Card */}
                    <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/20 rounded-2xl p-4 shadow-sm flex flex-col space-y-3 relative overflow-hidden bg-white">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                            <Clock className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-xs font-bold text-slate-800">Limited 90-Day Campaign</h3>
                            <p className="text-[10px] text-slate-500">The Referral Program expires soon</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg">
                            78 Days Left
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/40">
                          <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full" style={{ width: '86%' }} />
                        </div>
                        <div className="flex justify-between text-[9px] text-slate-400 font-medium font-mono">
                          <span>Day 1 of 90 (Activated)</span>
                          <span>Day 90 (Ends Oct 5, 2026)</span>
                        </div>
                      </div>
                    </div>

                    {/* Path Selection or Progress */}
                    {!selectedPath ? (
                      <div className="bg-white rounded-2xl p-6 border-2 border-dashed border-indigo-100 bg-indigo-50/20">
                        <h3 className="font-bold text-gray-900 mb-1 text-center">How do you want to start?</h3>
                        <p className="text-[11px] text-gray-500 text-center mb-5">Choose your path to unlock the R100,00 Weekly Reward</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <button 
                            onClick={() => choosePath('topup')}
                            className="flex flex-col items-center p-4 bg-white rounded-xl border border-indigo-100 hover:border-indigo-500 transition-all group shadow-sm"
                          >
                            <Wallet className="w-8 h-8 text-indigo-500 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-gray-900">Topup R20,00</span>
                            <span className="text-[10px] text-gray-500">Instant Access</span>
                          </button>
                          <button 
                            onClick={() => choosePath('referral')}
                            className="flex flex-col items-center p-4 bg-white rounded-xl border border-indigo-100 hover:border-indigo-500 transition-all group shadow-sm"
                          >
                            <Users className="w-8 h-8 text-indigo-500 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-gray-900">Refer 15 Users</span>
                            <span className="text-[10px] text-gray-500">Free Access</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                        {/* Path Indicator */}
                        <div className="absolute top-0 right-0 px-3 py-1 bg-indigo-600 text-[9px] font-bold text-white uppercase rounded-bl-xl tracking-widest">
                          {selectedPath === 'topup' ? 'Topup Path' : 'Referral Path'}
                        </div>

                        <h3 className="font-semibold mb-4 flex items-center justify-between">
                          <span>Program Status</span>
                          <span className="text-xs font-normal text-gray-500">Tier: {referredCount >= 15 ? 'Platinum' : referredCount >= 10 ? 'Gold' : 'Basic'}</span>
                        </h3>
                        
                        <div className="space-y-4">
                          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4">
                            <div className="text-xs font-bold text-indigo-800 mb-2">Your Referral Link</div>
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 bg-white border border-indigo-200 rounded-lg px-3 py-2 text-[10px] font-mono text-gray-600 truncate">
                                https://luciano.app/join?ref={personalRef || currentUser?.email?.split('@')[0]}
                              </div>
                              <button 
                                onClick={() => {
                                  navigator.clipboard.writeText(`https://luciano.app/join?ref=${personalRef || currentUser?.email?.split('@')[0]}`);
                                  addNotification("Referral link copied to clipboard!", "success");
                                }}
                                className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm flex-shrink-0"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          {selectedPath === 'referral' ? (
                            <>
                              {!hasToppedUp && (
                                <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-xl shadow-amber-200/50 mb-6 relative overflow-hidden">
                                  <div className="relative z-10">
                                    <div className="flex items-center space-x-2 mb-2">
                                      <Zap className="w-4 h-4 text-amber-200 fill-amber-200" />
                                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-100">Speed Up Payouts</span>
                                    </div>
                                    <h4 className="text-sm font-black leading-tight mb-2">Top up R20,00 now to unlock faster cashouts!</h4>
                                    <p className="text-[10px] opacity-90 leading-relaxed mb-4 font-medium">
                                      Don't wait for 15 referrals! A small R20 topup increases your earnings potential and lets you withdraw your referral bonuses instantly.
                                    </p>
                                    <button 
                                      onClick={() => {
                                        setActiveTab('wallet');
                                        setWalletSubTab('topup');
                                        addNotification("Recommended: Start with R20,00 Topup Package", "info");
                                      }}
                                      className="w-full bg-white text-orange-600 font-black py-3 rounded-xl text-xs shadow-lg active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
                                    >
                                      <Wallet className="w-4 h-4" />
                                      <span>Upgrade to Premium Earning</span>
                                    </button>
                                  </div>
                                  <TrendingUp className="absolute -right-6 -bottom-6 w-32 h-32 opacity-20 -rotate-12" />
                                </div>
                              )}
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Referrals Progress</span>
                                <span className="font-medium">{referredCount} / 15 users</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-2">
                                <div 
                                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                                  style={{ width: `${(referredCount / 15) * 100}%` }}
                                />
                              </div>
                            </>
                          ) : (
                            <div className="space-y-4">
                              <div className={`p-4 rounded-xl border flex flex-col space-y-4 transition-colors ${hasToppedUp ? 'bg-green-50 border-green-100' : 'bg-amber-50 border-amber-100'}`}>
                                <div className="flex items-center space-x-4">
                                  {hasToppedUp ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <Wallet className="w-6 h-6 text-amber-500" />}
                                  <div className="flex-1">
                                    <div className="text-sm font-bold text-gray-900">
                                      {hasToppedUp ? 'Payment Verified' : 'R20,00 Topup Required'}
                                    </div>
                                    <div className="text-[10px] text-gray-500">
                                      {hasToppedUp ? (
                                        <span className="flex items-center space-x-1">
                                          <span>Reference: </span>
                                          <span className="font-mono font-bold text-indigo-600">{personalRef}</span>
                                        </span>
                                      ) : 'Please go to Wallet to complete topup'}
                                    </div>
                                  </div>
                                  {!hasToppedUp && (
                                    <button 
                                      onClick={() => setActiveTab('wallet')}
                                      className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-sm"
                                    >
                                      Go to Wallet
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <div className="pt-2 border-t border-gray-50 flex items-center justify-between">
                            <span className="text-[10px] text-gray-400">Want to change path?</span>
                            <button 
                              onClick={() => setSelectedPath(null)}
                              className="text-[10px] font-bold text-indigo-600 hover:underline"
                            >
                              Switch
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Reward Tiers */}
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-gray-500 px-1 uppercase tracking-wider">Available Rewards</h3>
                      
                      {/* Tier 1 */}
                      <div className={`bg-white rounded-xl p-4 border flex items-center justify-between transition-all ${referredCount >= 10 ? 'border-indigo-200 bg-indigo-50/30' : 'border-gray-100 opacity-80'}`}>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                            <Wallet className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">Withdraw R60,00</div>
                            <div className="text-xs text-gray-500">Reach 10 referrals (No topup required)</div>
                          </div>
                        </div>
                        <button 

                          onClick={() => {
                            if (!hasBankDetails) {
                              setForceBankDetails(true);
                            } else {
                              setShowWithdrawWarning(true);
                            }
                          }}

                          disabled={referredCount < 10}

                          className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${referredCount >= 10 ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}

                        >

                          Withdraw

                        </button>
                      </div>

                      {/* Tier 2 */}
                      <div className={`bg-white rounded-xl p-4 border flex items-center justify-between transition-all ${hasToppedUp || referredCount >= 15 ? 'border-amber-200 bg-amber-50/30' : 'border-gray-100 opacity-80'}`}>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                            <TrendingUp className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">Earn R100,00 Weekly</div>
                            <div className="text-xs text-gray-500">15 Referrals OR R20 Topup</div>
                          </div>
                        </div>
                        <button 
                          disabled={!hasToppedUp && referredCount < 15}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${hasToppedUp || referredCount >= 15 ? 'bg-amber-500 text-white shadow-sm' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                        >
                          Active
                        </button>
                      </div>
                    </div>
                  </>
                )}
                </div>
              </motion.div>
            ) : activeTab === 'gigs' ? (
              <motion.div
                key="gigs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {isEditingGig && selectedGig ? (
                  <GigCreationForm 
                    initialData={selectedGig}
                    onUpdated={updateGig}
                    onCancel={() => setIsEditingGig(false)}
                    currentUserId={currentUser?.id || ''}
                    currentUserName={firstName && surname ? `${firstName} ${surname}` : userName}
                    currentUserAvatar={userAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser?.id}`}
                  />
                ) : showCreationForm ? (
                  <GigCreationForm 
                    onCreated={(gig) => {
                      setGigs([...gigs, gig]);
                      setShowCreationForm(false);
                      addNotification("Gig created successfully! Congratulations!", "success");
                    }}
                    onCancel={() => setShowCreationForm(false)}
                    currentUserId={currentUser?.id || ''}
                    currentUserName={firstName && surname ? `${firstName} ${surname}` : userName}
                    currentUserAvatar={userAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser?.id}`}
                  />
                ) : (
                  <>
                    <div className="flex justify-between items-center">
                      <h2 className="text-xl font-bold text-gray-900">Casual GiGs</h2>
                      <button 
                        onClick={() => setShowCreationForm(true)}
                        className="bg-indigo-600 text-white p-2 rounded-full shadow-lg"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    <GigList 
                      gigs={gigs} 
                      onApply={handleApply}
                      onSelect={(gig) => setSelectedGig(gig)}
                      currentUserId={currentUser?.id}
                      currentDisplayName={currentDisplayName}
                    />
                  </>
                )}
                <AnimatePresence>
                  {selectedGig && !isEditingGig && (
                    <GigDetails 
                      gig={selectedGig}
                      onClose={() => setSelectedGig(null)}
                      onEdit={() => setIsEditingGig(true)}
                      onDelete={() => deleteGig(selectedGig.id)}
                      isCreator={selectedGig.creatorId === currentUser?.id || 
                                 (selectedGig.creator && currentDisplayName && selectedGig.creator.toLowerCase() === currentDisplayName.toLowerCase()) ||
                                 (selectedGig.creator && userName && selectedGig.creator.toLowerCase() === userName.toLowerCase())}
                      onApply={handleApply}
                    />
                  )}
                </AnimatePresence>
              </motion.div>
            ) : activeTab === 'seekers' ? (
              <motion.div
                key="seekers"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {isEditingSeeker && selectedSeeker ? (
                  <SeekerCreationForm 
                    initialData={selectedSeeker}
                    onUpdated={updateSeeker}
                    onCancel={() => setIsEditingSeeker(false)}
                    currentUserId={currentUser?.id || ''}
                    currentUserName={firstName && surname ? `${firstName} ${surname}` : userName}
                    currentUserAvatar={userAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser?.id}`}
                  />
                ) : showSeekerCreationForm ? (
                  <SeekerCreationForm 
                    onCreated={(seeker) => {
                      setSeekers([...seekers, seeker]);
                      setShowSeekerCreationForm(false);
                      addNotification("Seeker profile posted successfully!", "success");
                    }}
                    onCancel={() => setShowSeekerCreationForm(false)}
                    currentUserId={currentUser?.id || ''}
                    currentUserName={firstName && surname ? `${firstName} ${surname}` : userName}
                    currentUserAvatar={userAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser?.id}`}
                  />
                ) : (
                  <>
                    <div className="flex justify-between items-center">
                      <h2 className="text-xl font-bold text-gray-900">GiG Seekers</h2>
                      <button 
                        onClick={() => setShowSeekerCreationForm(true)}
                        className="bg-emerald-600 text-white p-2 rounded-full shadow-lg"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                    <SeekerList 
                      seekers={seekers} 
                      onContact={handleContactSeeker}
                      onSelect={(seeker) => setSelectedSeeker(seeker)}
                      currentUserId={currentUser?.id}
                      currentDisplayName={currentDisplayName}
                    />
                  </>
                )}
                <AnimatePresence>
                  {selectedSeeker && !isEditingSeeker && (
                    <SeekerDetails 
                      seeker={selectedSeeker}
                      onClose={() => setSelectedSeeker(null)}
                      onEdit={() => setIsEditingSeeker(true)}
                      onDelete={() => deleteSeeker(selectedSeeker.id)}
                      isCreator={selectedSeeker.creatorId === currentUser?.id || 
                                 (selectedSeeker.creator && currentDisplayName && selectedSeeker.creator.toLowerCase() === currentDisplayName.toLowerCase()) ||
                                 (selectedSeeker.creator && userName && selectedSeeker.creator.toLowerCase() === userName.toLowerCase())}
                      onContact={handleContactSeeker}
                    />
                  )}
                </AnimatePresence>
              </motion.div>
            ) : activeTab === 'chat' ? (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full"
              >
                <Chat 
                  onBack={() => setActiveTab('gigs')} 
                  friends={friends} 
                  users={users.filter(u => u.id !== currentUser?.id)} 
                  requests={requests} 
                  addFriend={addFriend} 
                  acceptRequest={acceptRequest} 
                  rejectRequest={rejectRequest} 
                  deleteFriend={deleteFriend}
                  currentUser={{
                    id: currentUser?.id || 'user',
                    name: currentDisplayName,
                    avatar: userAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser?.id || 'user'}`,
                    bio: ''
                  }}
                  initialContact={chatInitialContact}
                  initialMessage={chatInitialMessage}
                  onClearInitialContact={() => {
                    setChatInitialContact(null);
                    setChatInitialMessage('');
                  }}
                  soundEnabled={soundEnabled}
                />
              </motion.div>
            ) : activeTab === 'profile' ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col items-center space-y-4">
                  <div className="relative group">
                    <div className="w-24 h-24 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-bold text-3xl border-2 border-indigo-500 shadow-xl overflow-hidden">
                      {userAvatar ? (
                        <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        userInitials
                      )}
                    </div>
                    <label className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl shadow-lg border border-gray-100 cursor-pointer hover:bg-indigo-50 transition-colors">
                      <Plus className="w-4 h-4 text-indigo-600" />
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setUserAvatar(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900">{firstName ? `${firstName} ${surname}` : userName}</h2>
                    <p className="text-xs text-gray-500">Member since {new Date().toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}</p>
                    <div className="flex justify-center space-x-2 mt-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isProfileComplete ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {isProfileComplete ? 'PROFILE COMPLETE' : 'INCOMPLETE PROFILE'}
                      </span>
                      <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">VERIFIED</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
                  <div className="flex items-center space-x-2 border-b border-gray-50 pb-3">
                    <User className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-gray-900 text-sm">Personal Details</h3>
                  </div>
                  
                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">First Name</label>
                        <input 
                          type="text" 
                          required
                          readOnly={isProfileComplete}
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Your first name"
                          className={`w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isProfileComplete ? 'opacity-70 cursor-not-allowed' : ''}`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Middle Name (Optional)</label>
                        <input 
                          type="text" 
                          readOnly={isProfileComplete}
                          value={middleName}
                          onChange={(e) => setMiddleName(e.target.value)}
                          placeholder="Your middle name"
                          className={`w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isProfileComplete ? 'opacity-70 cursor-not-allowed' : ''}`}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Surname</label>
                      <input 
                        type="text" 
                        required
                        readOnly={isProfileComplete}
                        value={surname}
                        onChange={(e) => setSurname(e.target.value)}
                        placeholder="Your surname"
                        className={`w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isProfileComplete ? 'opacity-70 cursor-not-allowed' : ''}`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Physical Address</label>
                      <input 
                        type="text" 
                        required
                        readOnly={isProfileComplete}
                        value={userAddress}
                        onChange={(e) => setUserAddress(e.target.value)}
                        placeholder="Street, Suburb, City"
                        className={`w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isProfileComplete ? 'opacity-70 cursor-not-allowed' : ''}`}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Province</label>
                        <select 
                          required
                          disabled={isProfileComplete}
                          value={selectedProvince}
                          onChange={(e) => {
                            setSelectedProvince(e.target.value);
                            setSelectedLocation('');
                          }}
                          className={`w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isProfileComplete ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                          <option value="">Select Province</option>
                          {provinces.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Location / City</label>
                        <select 
                          required
                          disabled={isProfileComplete || !selectedProvince}
                          value={selectedLocation}
                          onChange={(e) => setSelectedLocation(e.target.value)}
                          className={`w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all disabled:opacity-50 ${isProfileComplete ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                          <option value="">Select City</option>
                          {selectedProvince && locationsByProvince[selectedProvince]?.map(l => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {!isProfileComplete ? (
                      <button
                        type="submit"
                        disabled={isProfileUpdating}
                        className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        {isProfileUpdating ? "Saving..." : "Submit Profile Details"}
                      </button>
                    ) : (
                      <div className="bg-green-50 text-green-700 p-3 rounded-xl border border-green-100 text-center text-xs font-bold">
                        Profile details locked. Contact support to update.
                      </div>
                    )}
                  </form>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                    <h3 className="font-bold text-gray-900 text-sm">Banking Information</h3>
                    <button 
                      onClick={() => setHasBankDetails(false)}
                      className="text-[10px] font-bold text-indigo-600 hover:underline"
                    >
                      Edit Details
                    </button>
                  </div>

                  {hasBankDetails ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-y-2 text-xs">
                        <span className="text-gray-500">Bank Name</span>
                        <span className="font-bold text-right text-gray-900">{bankDetails.bankName}</span>
                        <span className="text-gray-500">Account Holder</span>
                        <span className="font-bold text-right text-gray-900">{bankDetails.accountHolder}</span>
                        <span className="text-gray-500">Account Number</span>
                        <span className="font-bold text-right text-gray-900">{bankDetails.accountNumber}</span>
                        <span className="text-gray-500">Branch Code</span>
                        <span className="font-bold text-right text-gray-900">{bankDetails.branchCode}</span>
                      </div>
                      <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 flex items-start space-x-3 mt-4">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                        <p className="text-[10px] text-indigo-900 leading-relaxed">
                          Your payouts will be sent to this account. Ensure details are correct to avoid delays.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-xs text-gray-400 mb-3">No bank details provided yet.</p>
                      <button 
                        onClick={() => setActiveTab('referrals')}
                        className="text-xs font-bold text-indigo-600 hover:underline"
                      >
                        Setup Bank Details
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                  <h3 className="font-bold text-gray-900 text-sm border-b border-gray-50 pb-3">Security & Settings</h3>
                  <div className="space-y-2">
                    {/* Enable/Disable Account Toggle */}
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-gray-100 mb-2">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-800">Account Active State</span>
                        <span className="text-[10px] text-gray-500">
                          {isEnabled ? "Your account is active and visible" : "Your account is temporarily disabled"}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          const nextState = !isEnabled;
                          setIsEnabled(nextState);
                          addNotification(
                            nextState 
                              ? "Account enabled successfully! Ready for gigs." 
                              : "Account disabled. Interactive features locked.", 
                            nextState ? "success" : "error"
                          );
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-all ${
                          isEnabled 
                            ? "bg-red-100 text-red-700 hover:bg-red-200" 
                            : "bg-green-100 text-green-700 hover:bg-green-200"
                        }`}
                      >
                        {isEnabled ? "Disable Account" : "Enable Account"}
                      </button>
                    </div>

                    <button 
                      onClick={() => setShowPasswordChange(!showPasswordChange)}
                      className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors"
                    >
                      <span className="text-xs font-medium text-gray-700">Change Password</span>
                      <Menu className={`w-4 h-4 text-gray-400 transition-transform ${showPasswordChange ? 'rotate-[-90deg]' : 'rotate-90'}`} />
                    </button>

                    <AnimatePresence>
                      {showPasswordChange && (
                        <motion.form 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          onSubmit={handleUpdatePassword}
                          className="overflow-hidden px-3 space-y-3"
                        >
                          <div className="pt-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">New Password</label>
                            <input 
                              type="password"
                              required
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Min. 6 characters"
                              className="w-full mt-1 px-3 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Confirm Password</label>
                            <input 
                              type="password"
                              required
                              value={confirmNewPassword}
                              onChange={(e) => setConfirmNewPassword(e.target.value)}
                              placeholder="Repeat password"
                              className="w-full mt-1 px-3 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={isChangingPassword}
                            className="w-full py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
                          >
                            {isChangingPassword ? "Updating..." : "Update Password"}
                          </button>
                        </motion.form>
                      )}
                    </AnimatePresence>
                    <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors">
                      <span className="text-xs font-medium text-gray-700">Two-Factor Auth</span>
                      <span className="text-[10px] font-bold text-red-500">OFF</span>
                    </button>
                    <button 
                      onClick={() => {
                        supabase.auth.signOut();
                        setActiveTab('gigs');
                        addNotification("Logged out successfully.", "info");
                      }}
                      className="w-full flex items-center justify-between p-3 hover:bg-red-50 rounded-xl transition-colors group"
                    >
                      <span className="text-xs font-medium text-gray-700 group-hover:text-red-600">Logout</span>
                      <ShieldAlert className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="network"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 text-center">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-sm">
                    <Users className="w-8 h-8 text-indigo-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Build Your Network</h2>
                  <p className="text-sm text-gray-500 mb-6 px-4">
                    Every friend you invite brings you closer to the R100,00 Weekly Reward pool. Your network is currently {referredCount} users strong.
                  </p>
                  <button 
                    onClick={() => setActiveTab('referrals')}
                    className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-colors"
                  >
                    Invite Friends
                  </button>
                </div>
                
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <h3 className="font-bold text-gray-900 text-sm mb-4">Network Growth</h3>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(referredCount / 15) * 100}%` }}
                      className="h-full bg-indigo-600"
                    />
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Progress</span>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">{referredCount}/15 Referrals</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Menu */}
      {!viewingPop && activeTab !== 'chat' && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
          <div className="flex justify-around items-center px-2 sm:px-6 max-w-md mx-auto h-16">
            <button 
              onClick={() => setActiveTab('gigs')}
              className={`flex flex-col items-center justify-center w-full py-3 space-y-1 ${activeTab === 'gigs' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <Home className="w-6 h-6" />
              <span className="text-[10px] font-medium">GiGs</span>
            </button>
            <button 
              onClick={() => setActiveTab('seekers')}
              className={`flex flex-col items-center justify-center w-full py-3 space-y-1 ${activeTab === 'seekers' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <Users className="w-6 h-6" />
              <span className="text-[10px] font-medium">Seekers</span>
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={`flex flex-col items-center justify-center w-full py-3 space-y-1 ${activeTab === 'chat' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <MessageCircle className="w-6 h-6" />
              <span className="text-[10px] font-medium">Chat</span>
            </button>

            <button 
              onClick={() => setActiveTab('wallet')}
              className={`flex flex-col items-center justify-center w-full py-3 space-y-1 ${activeTab === 'wallet' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <Wallet className="w-6 h-6" />
              <span className="text-[10px] font-medium">Wallet</span>
            </button>
          </div>
        </nav>
      )}
      {/* Onboarding Tour Overlay */}
      <AnimatePresence>
        {tourStep !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl relative overflow-hidden"
            >
              {/* Decorative shapes */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-50 rounded-full blur-2xl" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-50 rounded-full blur-2xl" />
              
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                    {tourStep === 1 && <Gift className="w-5 h-5" />}
                    {tourStep === 2 && <Home className="w-5 h-5" />}
                    {tourStep === 3 && <Users className="w-5 h-5" />}
                    {tourStep === 4 && <Wallet className="w-5 h-5" />}
                    {tourStep === 5 && <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Welcome Tour</div>
                    <h3 className="text-lg font-bold text-slate-800">
                      {tourStep === 1 && "Referral Program"}
                      {tourStep === 2 && "Browse & Apply for GiGs"}
                      {tourStep === 3 && "Connect with Seekers"}
                      {tourStep === 4 && "Manage Your Wallet"}
                      {tourStep === 5 && "Your Profile & Settings"}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {tourStep === 1 && "Start earning immediately! Invite friends to join the app using your unique referral code. You'll earn coins for every friend who signs up and tops up their wallet."}
                  {tourStep === 2 && "Explore available gigs posted by others. If a gig matches your skills, apply directly. You can also create your own gigs if you need something done."}
                  {tourStep === 3 && "Find other professionals looking for work or offering services. You can connect with them, chat, and collaborate on projects."}
                  {tourStep === 4 && "Your financial hub. Top up your coins to interact with premium features, track your referral earnings, and request withdrawals straight to your bank account."}
                  {tourStep === 5 && "Customize your experience. You can temporarily disable your account here if you need a break, meaning your profile will be hidden from new seekers until you return."}
                </p>

                <div className="flex items-center justify-between mt-8">
                  <div className="flex space-x-1.5">
                    {[1, 2, 3, 4, 5].map(step => (
                      <div key={step} className={`w-2 h-2 rounded-full transition-colors ${tourStep === step ? 'bg-indigo-600 w-4' : 'bg-indigo-100'}`} />
                    ))}
                  </div>
                  
                  <div className="flex space-x-3">
                    <button 
                      onClick={() => setTourStep(null)}
                      className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                    >
                      Skip
                    </button>
                    <button 
                      onClick={() => {
                        if (tourStep < 5) {
                          setTourStep(tourStep + 1);
                          // Auto navigate to show the relevant tab
                          const nextTabs = ['gigs', 'seekers', 'wallet', 'profile'] as const;
                          setActiveTab(nextTabs[tourStep - 1] || 'gigs');
                        } else {
                          setTourStep(null);
                          setActiveTab('referrals'); // Return to referrals to start earning
                        }
                      }}
                      className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md"
                    >
                      {tourStep === 5 ? "Finish" : "Next"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Withdraw Warning Modal */}
      <AnimatePresence>
        {showWithdrawWarning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -10 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setShowWithdrawWarning(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4 text-amber-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Wait! Don't miss out!</h3>
              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                If you take the R60,00 withdrawal now, you will lose the chance to get the <strong className="text-indigo-600">25% referral topup bonus</strong> added directly to your referral profit.
              </p>
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-6">
                <div className="text-xs text-indigo-800 font-medium text-center">
                  Encourage your referrals to top up their wallets to unlock this bonus!
                </div>
              </div>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowWithdrawWarning(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowWithdrawWarning(false);
                    handleRequestWithdrawal(60);
                  }}
                  className="flex-1 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-xl transition-colors"
                >
                  Withdraw Anyway
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Referral Link Success Modal */}
      <AnimatePresence>
        {showReferralPopup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-indigo-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: -20 }}
              className="bg-white rounded-[40px] p-8 max-w-sm w-full shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] overflow-hidden relative border border-indigo-100"
            >
              <div className="absolute top-6 right-6">
                <button onClick={() => setShowReferralPopup(false)} className="bg-gray-100 hover:bg-gray-200 p-2 rounded-full text-gray-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 relative">
                  <CheckCircle2 className="w-10 h-10" />
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    transition={{ delay: 0.3 }}
                    className="absolute -top-1 -right-1 w-8 h-8 bg-amber-500 rounded-full border-4 border-white flex items-center justify-center text-white"
                  >
                    <Gift className="w-4 h-4" />
                  </motion.div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-gray-900 tracking-tight">Payment Verified!</h3>
                  <p className="text-sm text-gray-500 font-medium px-4">
                    Your account is now fully active. You've unlocked your personal referral system!
                  </p>
                </div>

                <div className="w-full bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 space-y-4">
                  <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">Your Unique Referral Link</div>
                  <div className="bg-white border border-indigo-200 px-4 py-3 rounded-2xl text-xs font-mono text-indigo-700 break-all select-all flex items-center justify-between">
                    <span className="truncate">timegig.app/join?ref={personalRef || userName}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(`https://timegig.app/join?ref=${personalRef || userName}`);
                        addNotification("Link copied to clipboard!", "success");
                      }}
                      className="ml-2 text-indigo-500 hover:text-indigo-700"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
                    Share this link with friends. When they top up R20, you get a 25% bonus instantly!
                  </p>
                </div>

                <button 
                  onClick={() => setShowReferralPopup(false)}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-indigo-200 active:scale-95"
                >
                  Start Earning Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
