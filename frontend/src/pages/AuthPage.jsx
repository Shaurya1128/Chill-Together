import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../services/apiService';
import { toast } from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

// Back Icon Component
const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

// Eye Icon for password visibility
const EyeIcon = ({ show }) => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    {show ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
    )}
  </svg>
);

// Password Strength Indicator Component
const PasswordStrengthIndicator = ({ password }) => {
  const getStrength = (pwd) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[a-z]/.test(pwd)) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };

  const strength = getStrength(password);
  const getStrengthText = () => {
    if (strength === 0) return '';
    if (strength <= 2) return 'Weak';
    if (strength <= 3) return 'Fair';
    if (strength <= 4) return 'Good';
    return 'Strong';
  };

  const getStrengthColor = () => {
    if (strength <= 2) return 'text-red-400';
    if (strength <= 3) return 'text-yellow-400';
    if (strength <= 4) return 'text-blue-400';
    return 'text-green-400';
  };

  const getProgressWidth = () => {
    return `${(strength / 5) * 100}%`;
  };

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex justify-between items-center">
        <span className={`text-sm font-medium ${getStrengthColor()}`}>
          Password Strength: {getStrengthText()}
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <motion.div
          className={`h-2 rounded-full ${strength <= 2 ? 'bg-red-500' : strength <= 3 ? 'bg-yellow-500' : strength <= 4 ? 'bg-blue-500' : 'bg-green-500'}`}
          initial={{ width: 0 }}
          animate={{ width: getProgressWidth() }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="text-xs text-gray-400 space-y-1">
        <div className={`flex items-center space-x-2 ${password.length >= 8 ? 'text-green-400' : 'text-gray-500'}`}>
          <span>{password.length >= 8 ? '✓' : '○'}</span>
          <span>At least 8 characters</span>
        </div>
        <div className={`flex items-center space-x-2 ${/[a-z]/.test(password) && /[A-Z]/.test(password) ? 'text-green-400' : 'text-gray-500'}`}>
          <span>{/[a-z]/.test(password) && /[A-Z]/.test(password) ? '✓' : '○'}</span>
          <span>Upper & lowercase letters</span>
        </div>
        <div className={`flex items-center space-x-2 ${/[0-9]/.test(password) ? 'text-green-400' : 'text-gray-500'}`}>
          <span>{/[0-9]/.test(password) ? '✓' : '○'}</span>
          <span>At least one number</span>
        </div>
        <div className={`flex items-center space-x-2 ${/[^A-Za-z0-9]/.test(password) ? 'text-green-400' : 'text-gray-500'}`}>
          <span>{/[^A-Za-z0-9]/.test(password) ? '✓' : '○'}</span>
          <span>Special character (!@#$%^&*)</span>
        </div>
      </div>
    </div>
  );
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

function AuthPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Auth mode state
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

  // Login state
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loginStep, setLoginStep] = useState('input');

  // Registration state
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerOtp, setRegisterOtp] = useState('');
  const [registerStep, setRegisterStep] = useState('form'); // 'form', 'otp'

  // Common state
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Password validation
  const validatePassword = (pwd) => {
    const minLength = pwd.length >= 8;
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    return minLength && hasLower && hasUpper && hasNumber && hasSpecial;
  };

  // Handle profile picture upload
  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Profile picture must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onload = (e) => setProfilePicturePreview(e.target.result);
      reader.readAsDataURL(file);
      setError('');
    }
  };

  // Login handlers
  const handleRequestOtp = async () => {
    if (!email) {
      setError('Please enter email or username.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Determine if input is email or username
      const isEmail = email.includes('@');
      const emailForOtp = isEmail ? email : '';
      const usernameForOtp = isEmail ? '' : email;

      await apiService.requestOtp(emailForOtp, '', usernameForOtp);
      setLoginStep('otp');
      toast.success('OTP sent successfully!');
    } catch (err) {
      setError(err.message);
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setError('Please enter the OTP.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Determine if input is email or username
      const isEmail = email.includes('@');
      const emailForVerify = isEmail ? email : '';
      const usernameForVerify = isEmail ? '' : email;

      const result = await apiService.verifyOtp(emailForVerify, '', otp, usernameForVerify);

      if (result.access_token) {
        localStorage.setItem('supabase.auth.token', result.access_token);
        toast.success('Successfully logged in!');
        navigate('/home');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      setError(err.message);
      toast.error('Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  // Registration handlers
  const handleRegister = async () => {
    // Validation for all required fields
    if (!registerEmail || !username || !password || !dateOfBirth) {
      setError('Please fill in all required fields (email, username, password, date of birth)');
      return;
    }

    if (!validatePassword(password)) {
      setError('Password does not meet strength requirements');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Age validation (must be 13+)
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    if (age < 13) {
      setError('You must be at least 13 years old to register');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Request OTP for email verification
      await apiService.requestOtp(registerEmail, '');
      setRegisterStep('otp');
      toast.success('OTP sent to your email!');
    } catch (err) {
      setError(err.message);
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyRegisterOtp = async () => {
    if (!registerOtp) {
      setError('Please enter the OTP.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Complete user account creation with all form data
      const userData = {
        email: registerEmail,
        phone: registerPhone,
        username,
        password,
        dateOfBirth,
        profilePicture
      };

      const result = await apiService.register(userData, registerOtp);

      if (result.access_token) {
        localStorage.setItem('supabase.auth.token', result.access_token);
        toast.success('Account created successfully!');
        navigate('/home');
      } else {
        throw new Error('Registration failed');
      }
    } catch (err) {
      setError(err.message);
      toast.error('Registration failed');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-r from-cinema-blue-soft to-cinema-purple-soft rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-cinema-purple-vibrant to-cinema-gold rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-4000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-cinema-purple/20 via-transparent to-transparent rounded-full mix-blend-overlay filter blur-2xl opacity-30 animate-blob-pulse"></div>

        {/* Vaporization Effects */}
        <div className="vapor-particle" style={{ top: '30%', left: '12%', width: '45px', height: '45px', animationDelay: '0.5s' }}></div>
        <div className="vapor-particle" style={{ top: '70%', left: '85%', width: '38px', height: '38px', animationDelay: '2.5s' }}></div>
        <div className="vapor-particle" style={{ top: '50%', left: '70%', width: '42px', height: '42px', animationDelay: '4.5s' }}></div>

        <div className="mist-cloud" style={{ top: '25%', left: '30%', width: '95px', height: '65px', animationDelay: '1.5s' }}></div>
        <div className="mist-cloud" style={{ top: '80%', left: '60%', width: '80px', height: '50px', animationDelay: '3.5s' }}></div>

        <div className="vapor-stream" style={{ top: '100%', left: '25%', animationDelay: '1s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '55%', animationDelay: '2.5s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '90%', animationDelay: '4s' }}></div>

        {/* Bubble Stream Effects */}
        <div className="bubble-stream" style={{ bottom: '0%', left: '15%', width: '9px', height: '9px', animationDelay: '0.8s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '40%', width: '11px', height: '11px', animationDelay: '1.8s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '65%', width: '7px', height: '7px', animationDelay: '2.8s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '85%', width: '13px', height: '13px', animationDelay: '1.2s' }}></div>

        <div className="bubble-float" style={{ bottom: '12%', left: '22%', width: '15px', height: '15px', animationDelay: '1.2s' }}></div>
        <div className="bubble-float" style={{ bottom: '18%', left: '50%', width: '10px', height: '10px', animationDelay: '2.2s' }}></div>
        <div className="bubble-float" style={{ bottom: '14%', left: '78%', width: '12px', height: '12px', animationDelay: '0.8s' }}></div>

        <div className="bubble-sparkle" style={{ bottom: '0%', left: '35%', width: '17px', height: '17px', animationDelay: '3.2s' }}></div>
        <div className="bubble-sparkle" style={{ bottom: '0%', left: '70%', width: '13px', height: '13px', animationDelay: '4.2s' }}></div>
      </div>

      {/* Header */}
      <header className="relative z-10 p-6 flex justify-between items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-3"
        >
          <img
            src="/logo.jpg"
            alt="ChillTogether Logo"
            className="w-10 h-10 rounded-xl shadow-neon"
          />
          <h1 className="text-3xl font-display font-bold italic text-gray-900 dark:text-cinema-silver glow-pulse">
            ChillTogether
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="text-cinema-silver hover:text-cinema-gold"
          >
            <BackIcon />
            <span className="ml-2">Back</span>
          </Button>
        </motion.div>
      </header>

      <div className="flex items-center justify-center min-h-[calc(100vh-120px)] p-6 relative z-10">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md relative z-10"
        >
        <Card variant="immersive" size="lg" glow className="space-y-8 relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-cinema-blue/10 rounded-full blur-lg"></div>

          <motion.div
            className="text-center space-y-4 relative z-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div
              className="w-16 h-16 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple mb-4"
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.5 }}
            >
              <span className="text-2xl">{authMode === 'login' ? '🎉' : '✨'}</span>
            </motion.div>

            <motion.h1
              className="text-3xl font-display font-bold italic text-cinema-silver"
              variants={itemVariants}
            >
              {authMode === 'login' ? 'Welcome Back' : 'Join ChillTogether'}
            </motion.h1>
            <motion.p
              className="text-cinema-silver/80 text-lg"
              variants={itemVariants}
            >
              {authMode === 'login'
                ? (loginStep === 'input' ? 'Sign in to your account' : 'Enter the verification code sent to your device')
                : (registerStep === 'form' ? 'Create your account' : 'Enter the verification code sent to your email')
              }
            </motion.p>
          </motion.div>

          {/* Auth Mode Toggle */}
          <motion.div
            className="flex justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-cinema-silver/10 rounded-full p-1 flex">
              <button
                onClick={() => setAuthMode('login')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  authMode === 'login'
                    ? 'bg-cinema-gold text-cinema-black shadow-lg'
                    : 'text-cinema-silver/70 hover:text-cinema-silver'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setAuthMode('register')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  authMode === 'register'
                    ? 'bg-cinema-gold text-cinema-black shadow-lg'
                    : 'text-cinema-silver/70 hover:text-cinema-silver'
                }`}
              >
                Sign Up
              </button>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {/* Login Form */}
            {authMode === 'login' && loginStep === 'input' && (
              <motion.div
                key="login-input"
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: -20, transition: { duration: 0.3 } }}
              >
                <motion.div variants={itemVariants}>
                  <Input
                    label="Email or Username"
                    type="text"
                    placeholder="Enter your email or username"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full text-center"
                    name="emailOrUsername"
                  />
                </motion.div>
                <motion.div variants={itemVariants}>
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={handleRequestOtp}
                    disabled={loading}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {loading ? 'Sending...' : 'Send Verification Code'}
                  </Button>
                </motion.div>
              </motion.div>
            )}

            {authMode === 'login' && loginStep === 'otp' && (
              <motion.div
                key="login-otp"
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: 20, transition: { duration: 0.3 } }}
              >
                <motion.div variants={itemVariants}>
                  <Input
                    label="Verification Code"
                    type="text"
                    placeholder="Enter 6-digit verification code"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    className="w-full text-center text-lg tracking-widest font-mono"
                    maxLength={6}
                    name="otp"
                  />
                </motion.div>
                <motion.div variants={itemVariants} className="space-y-3">
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={handleVerifyOtp}
                    disabled={loading || otp.length !== 6}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {loading ? 'Verifying...' : 'Verify & Sign In'}
                  </Button>
                  <Button
                    variant="ghost"
                    fullWidth
                    onClick={() => setLoginStep('input')}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    ← Change Contact Info
                  </Button>
                </motion.div>
              </motion.div>
            )}

            {/* Registration Form */}
            {authMode === 'register' && registerStep === 'form' && (
              <motion.div
                key="register-form"
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
              >
                {/* Profile Picture */}
                <motion.div variants={itemVariants} className="text-center">
                  <div className="relative inline-block">
                    <div
                      className="w-20 h-20 bg-gradient-to-br from-cinema-purple to-cinema-blue rounded-full flex items-center justify-center mx-auto cursor-pointer border-2 border-dashed border-cinema-silver/30 hover:border-cinema-gold transition-colors duration-300"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {profilePicturePreview ? (
                        <img
                          src={profilePicturePreview}
                          alt="Profile preview"
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl text-cinema-silver/70">📷</span>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className="hidden"
                    />
                  </div>
                  <p className="text-xs text-cinema-silver/60 mt-2">Click to upload profile picture (optional)</p>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Input
                    label="Email Address *"
                    type="email"
                    placeholder="Enter your email address"
                    value={registerEmail}
                    onChange={e => setRegisterEmail(e.target.value)}
                    className="w-full text-center"
                    name="registerEmail"
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Input
                    label="Username *"
                    type="text"
                    placeholder="Choose a username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full text-center"
                    name="username"
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="Phone number (optional)"
                    value={registerPhone}
                    onChange={e => setRegisterPhone(e.target.value)}
                    className="w-full text-center"
                    name="registerPhone"
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Input
                    label="Date of Birth *"
                    type="date"
                    value={dateOfBirth}
                    onChange={e => setDateOfBirth(e.target.value)}
                    className="w-full text-center"
                    name="dateOfBirth"
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <div className="relative">
                    <Input
                      label="Password *"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full text-center pr-10"
                      name="password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cinema-silver/70 hover:text-cinema-gold transition-colors"
                    >
                      <EyeIcon show={showPassword} />
                    </button>
                  </div>
                  <PasswordStrengthIndicator password={password} />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <div className="relative">
                    <Input
                      label="Confirm Password *"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="w-full text-center pr-10"
                      name="confirmPassword"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cinema-silver/70 hover:text-cinema-gold transition-colors"
                    >
                      <EyeIcon show={showConfirmPassword} />
                    </button>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={handleRegister}
                    disabled={loading}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {loading ? 'Sending OTP...' : 'Send Verification Code'}
                  </Button>
                </motion.div>
              </motion.div>
            )}


            {authMode === 'register' && registerStep === 'otp' && (
              <motion.div
                key="register-otp"
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: 20, transition: { duration: 0.3 } }}
              >
                <motion.div variants={itemVariants}>
                  <Input
                    label="Verification Code"
                    type="text"
                    placeholder="Enter 6-digit verification code"
                    value={registerOtp}
                    onChange={e => setRegisterOtp(e.target.value)}
                    className="w-full text-center text-lg tracking-widest font-mono"
                    maxLength={6}
                    name="registerOtp"
                  />
                </motion.div>
                <motion.div variants={itemVariants} className="space-y-3">
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={handleVerifyRegisterOtp}
                    disabled={loading || registerOtp.length !== 6}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {loading ? 'Creating Account...' : 'Verify & Create Account'}
                  </Button>
                  <Button
                    variant="ghost"
                    fullWidth
                    onClick={() => setRegisterStep('form')}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    ← Back to Registration
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.div
                className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm text-center backdrop-blur-sm"
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-center space-x-2">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            className="text-center space-y-3 pt-4 border-t border-cinema-silver/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
          >
            <div className="text-xs text-cinema-silver/60">
              By continuing, you agree to our{' '}
              <a href="#" className="text-cinema-gold hover:text-cinema-gold/80 underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-cinema-gold hover:text-cinema-gold/80 underline">
                Privacy Policy
              </a>
            </div>
            <div className="flex items-center justify-center space-x-4 text-xs text-cinema-silver/40">
              <span>🔒 Secure</span>
              <span>•</span>
              <span>⚡ Fast</span>
              <span>•</span>
              <span>🛡️ Private</span>
            </div>
          </motion.div>
        </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default AuthPage;
