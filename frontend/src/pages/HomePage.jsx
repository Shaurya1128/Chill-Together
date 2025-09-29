import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import apiService from '../services/apiService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ThemeToggle from '../components/ui/ThemeToggle';
import CreateRoomModal from '../components/ui/CreateRoomModal';
import JoinRoomModal from '../components/ui/JoinRoomModal';

// Hamburger Menu Icon Component
const HamburgerIcon = ({ isOpen }) => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    {isOpen ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    )}
  </svg>
);

// Icon Components
const VideoIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const ChatIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
  </svg>
);

const ShareIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
  </svg>
);

const LogoutIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

// Social Media Icon Components
const FacebookIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const TwitterIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

// Marquee Component for Testimonials
const TestimonialMarquee = ({ testimonials, direction = 'left' }) => {
  const [isHovered, setIsHovered] = useState(false);

  const marqueeVariants = {
    animate: {
      x: direction === 'left' ? [0, -100 * testimonials.length * 2] : [0, 100 * testimonials.length * 2],
      transition: {
        x: {
          repeat: Infinity,
          repeatType: "loop",
          duration: 25,
          ease: "linear",
        },
      },
    },
    paused: {
      x: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  return (
    <div
      className="overflow-hidden w-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className="flex space-x-8"
        variants={marqueeVariants}
        animate={isHovered ? "paused" : "animate"}
        style={{ width: `${testimonials.length * 100}%` }}
      >
        {[...testimonials, ...testimonials].map((testimonial, index) => (
          <motion.div
            key={`${testimonial.id}-${index}`}
            className="flex-shrink-0 w-80"
            whileHover={{ scale: 1.02, y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <Card variant="glass" interactive className="text-center space-y-6 p-8 relative overflow-hidden h-full">
              {/* Decorative background element */}
              <div className={`absolute top-0 ${index % 2 === 0 ? 'right-0' : 'left-0'} w-20 h-20 ${testimonial.bgColor} rounded-full blur-xl`} />

              <motion.div
                className={`relative w-20 h-20 bg-gradient-to-br ${testimonial.gradient} rounded-full flex items-center justify-center mx-auto shadow-cinema-purple group-hover:shadow-cinema-gold group-hover:scale-110 transition-all duration-500`}
                whileHover={{ rotate: testimonial.rotation }}
                transition={{ duration: 0.8 }}
              >
                <span className="text-3xl font-bold text-white drop-shadow-lg">{testimonial.initial}</span>
              </motion.div>

              <div className="relative z-10 flex flex-col justify-between h-full">
                <motion.div
                  className="mb-6"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-cinema-silver/90 italic text-lg leading-relaxed group-hover:text-cinema-silver transition-colors duration-300">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                </motion.div>

                <div className="flex items-center justify-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <motion.span
                      key={i}
                      className="text-cinema-gold text-lg"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1, duration: 0.3 }}
                    >
                      ⭐
                    </motion.span>
                  ))}
                </div>

                <div>
                  <motion.p
                    className="font-bold text-xl text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300"
                    whileHover={{ scale: 1.05 }}
                  >
                    {testimonial.name}
                  </motion.p>
                  <p className="text-cinema-silver/60 text-sm">{testimonial.role}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};


function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Testimonials data for marquee
  const testimonials = [
    {
      id: 1,
      name: "Alex Rivera",
      role: "Film Student",
      quote: "ChillTogether transformed our study group sessions! The HD quality and real-time chat made discussing movies so much more engaging.",
      initial: "A",
      gradient: "from-cinema-purple-bright via-cinema-blue-bright to-cinema-gold",
      bgColor: "bg-cinema-purple/10",
      rotation: 360
    },
    {
      id: 2,
      name: "Maya Patel",
      role: "UX Designer",
      quote: "The seamless screen sharing and crystal-clear voice chat are perfect for our remote design reviews. Absolutely love it!",
      initial: "M",
      gradient: "from-cinema-blue-bright via-cinema-purple-soft to-cinema-gold",
      bgColor: "bg-cinema-blue/10",
      rotation: -360
    },
    {
      id: 3,
      name: "Jordan Kim",
      role: "Game Developer",
      quote: "As a developer, I appreciate the smooth performance and intuitive interface. ChillTogether is perfect for our gaming sessions!",
      initial: "J",
      gradient: "from-cinema-purple-vibrant via-cinema-gold to-cinema-blue-bright",
      bgColor: "bg-cinema-gold/10",
      rotation: 360
    },
    {
      id: 4,
      name: "Zara Al-Fayed",
      role: "Digital Artist",
      quote: "The video quality is incredible! Perfect for sharing my artwork and getting real-time feedback from fellow artists.",
      initial: "Z",
      gradient: "from-cinema-gold via-cinema-purple-bright to-cinema-blue-soft",
      bgColor: "bg-cinema-purple/10",
      rotation: -360
    },
    {
      id: 5,
      name: "Carlos Mendoza",
      role: "Music Producer",
      quote: "Finally, a platform that handles audio perfectly! The voice chat quality is studio-grade. Great for remote jam sessions!",
      initial: "C",
      gradient: "from-cinema-blue-soft via-cinema-gold to-cinema-purple-vibrant",
      bgColor: "bg-cinema-blue/10",
      rotation: 360
    }
  ];

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('supabase.auth.token');
      if (token) {
        try {
          const userData = await apiService.getCurrentUser();
          setUser(userData);
        } catch (error) {
          localStorage.removeItem('supabase.auth.token');
          setUser(null);
        }
      }
    };
    checkAuth();
  }, []);


  const handleLogout = async () => {
    localStorage.removeItem('supabase.auth.token');
    setUser(null);
    toast.success('👋 Logged out successfully');
  };

  const handleRoomCreated = (room) => {
    navigate(`/room/${room.id}`);
  };

  const handleRoomJoined = (room) => {
    navigate(`/room/${room.id}`);
  };

  const featureVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 30 },
    visible: (i) => ({
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        delay: i * 0.15,
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94] // Custom easing for immersive feel
      }
    })
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">

      <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-cinema-black/20 via-cinema-deep-purple/15 to-cinema-vibrant-blue/20 backdrop-blur-xl border-b border-cinema-silver/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Brand */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center space-x-3"
            >
              <img
                src="/logo.jpg"
                alt="ChillTogether Logo"
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl shadow-neon cursor-pointer"
                onClick={() => navigate('/')}
              />
              <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold italic text-gray-900 dark:text-cinema-silver glow-pulse cursor-pointer" onClick={() => navigate('/')}>
                ChillTogether
              </h1>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              <Button variant="ghost" size="sm" onClick={() => navigate('/membership')}>
                Membership
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/about')}>
                About
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/contact')}>
                Contact
              </Button>
              {user && (
                <>
                  <div className="w-px h-6 bg-cinema-silver/20"></div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    Create Room
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsJoinModalOpen(true)}
                  >
                    Join Room
                  </Button>
                </>
              )}
            </div>

            {/* Right Side Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center space-x-3"
            >
              {!user && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/auth')}
                  className="hidden sm:flex"
                >
                  Sign In
                </Button>
              )}
              <ThemeToggle />

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-cinema-silver hover:text-cinema-gold hover:bg-cinema-silver/10 transition-colors duration-200"
              >
                <HamburgerIcon isOpen={isMobileMenuOpen} />
              </button>

              {/* User Menu (Desktop) */}
              {user && (
                <div className="hidden lg:flex items-center space-x-3 ml-4 pl-4 border-l border-cinema-silver/20">
                  <div className="text-right">
                    <p className="text-xs text-gray-600 dark:text-cinema-silver/70">Welcome back</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-cinema-silver">{user.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span className="ml-2">Logout</span>
                  </Button>
                </div>
              )}
            </motion.div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="lg:hidden border-t border-cinema-silver/10 bg-cinema-black/10 backdrop-blur-xl"
              >
                <div className="px-2 pt-2 pb-3 space-y-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigate('/membership');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start"
                  >
                    👥 Membership
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigate('/about');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start"
                  >
                    About Us
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigate('/contact');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start"
                  >
                    Contact Us
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigate('/feedback');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start"
                  >
                    Feedback
                  </Button>

                  {!user && (
                    <div className="pt-2 border-t border-cinema-silver/10">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          navigate('/auth');
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full"
                      >
                        Sign In
                      </Button>
                    </div>
                  )}

                  {user && (
                    <div className="pt-2 border-t border-cinema-silver/10 space-y-2">
                      <div className="px-3 py-2">
                        <p className="text-xs text-gray-600 dark:text-cinema-silver/70">Welcome back</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-cinema-silver">{user.email}</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setIsCreateModalOpen(true);
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex-1"
                        >
                          Create Room
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setIsJoinModalOpen(true);
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex-1"
                        >
                          Join Room
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          handleLogout();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full justify-start"
                        icon={LogoutIcon}
                      >
                        Logout
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-12 sm:pb-16 pt-20 sm:pt-24">
        {/* Floating decorative elements */}
        <motion.div
          className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-r from-cinema-purple/20 to-cinema-blue/20 rounded-full blur-sm"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-32 right-16 w-16 h-16 bg-gradient-to-r from-cinema-gold/20 to-cinema-purple/20 rounded-full blur-sm"
          animate={{
            y: [0, 15, 0],
            x: [0, -10, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
        <motion.div
          className="absolute bottom-40 left-20 w-12 h-12 bg-gradient-to-r from-cinema-blue/20 to-cinema-gold/20 rounded-full blur-sm"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />

        {/* Hero Section */}
        <motion.div
          className="text-center max-w-4xl w-full mb-12 md:mb-20 px-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <motion.h1
            className="hero-title text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6 leading-tight"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Welcome to <span className="italic text-cinema-gold glow-pulse">ChillTogether</span>
          </motion.h1>

          <motion.p
            className="hero-subtitle text-lg sm:text-xl md:text-2xl text-gray-700 dark:text-cinema-silver/80 mb-6 md:mb-8 max-w-3xl mx-auto leading-relaxed px-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            Connect with friends and family through seamless video calls, screen sharing, and real-time chat.
            Experience the future of virtual hangouts with crystal-clear quality and immersive interactions.
          </motion.p>

          {!user && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              <Button
                variant="glow"
                size="lg"
                onClick={() => navigate('/auth')}
                className="shadow-neon"
              >
                Get Started
              </Button>
            </motion.div>
          )}

          {user && (
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              <p className="text-lg text-cinema-silver/70 mb-4">
                Ready to create your next room?
              </p>
              <p className="text-cinema-silver/60">
                Explore our features below or start a new session with friends
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* Features Section */}
        <motion.div
          className="w-full max-w-6xl mx-auto px-4 sm:px-6 mb-16 md:mb-24"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="text-center mb-8 md:mb-16">
            <motion.h2
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Powerful Features for <span className="text-cinema-gold">Better Connections</span>
            </motion.h2>
            <motion.p
              className="text-base sm:text-lg md:text-xl text-gray-700 dark:text-cinema-silver/80 max-w-3xl mx-auto px-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              Everything you need to create memorable virtual experiences with friends and family
            </motion.p>
          </div>

          <motion.div
            className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-6 md:gap-8 justify-center items-center"
            initial="hidden"
            animate="visible"
          >
          <motion.div
            className="text-center group w-full max-w-xs sm:max-w-sm"
            variants={featureVariants}
            custom={0}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Card variant="feature" interactive className="space-y-3 md:space-y-4 p-4 md:p-6 feature-card">
              <motion.div
                className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple group-hover:shadow-cinema-purple group-hover:scale-110 transition-all duration-300"
                whileHover={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <ShareIcon />
              </motion.div>
              <h3 className="font-semibold text-lg md:text-xl text-gray-900 dark:text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300">Screen Sharing</h3>
              <p className="text-sm md:text-base text-gray-700 dark:text-cinema-silver/80 group-hover:text-cinema-silver/90 transition-colors duration-300">Share your screen with crystal clear quality and smooth performance</p>
            </Card>
          </motion.div>

          <motion.div
            className="text-center group w-full max-w-xs sm:max-w-sm"
            variants={featureVariants}
            custom={1}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Card variant="feature" interactive className="space-y-3 md:space-y-4 min-h-[240px] md:min-h-[280px] flex flex-col p-4 md:p-6 feature-card">
              <motion.div
                className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-cinema-blue-bright to-cinema-purple-soft rounded-2xl flex items-center justify-center mx-auto shadow-cinema-blue group-hover:shadow-cinema-blue group-hover:scale-110 transition-all duration-300"
                whileHover={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <ChatIcon />
              </motion.div>
              <h3 className="font-semibold text-lg md:text-xl text-gray-900 dark:text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300">Real-time Chat</h3>
              <p className="text-sm md:text-base text-gray-700 dark:text-cinema-silver/80 group-hover:text-cinema-silver/90 transition-colors duration-300">Chat with friends while watching together with instant messaging</p>
            </Card>
          </motion.div>

          <motion.div
            className="text-center group w-full max-w-xs sm:max-w-sm"
            variants={featureVariants}
            custom={2}
            whileHover={{ y: -8, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Card variant="feature" interactive className="space-y-3 md:space-y-4 p-4 md:p-6 feature-card">
              <motion.div
                className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-cinema-purple-vibrant to-cinema-gold rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple group-hover:shadow-cinema-purple group-hover:scale-110 transition-all duration-300"
                whileHover={{ rotate: [0, -5, 5, 0] }}
                transition={{ duration: 0.5 }}
              >
                <VideoIcon />
              </motion.div>
              <h3 className="font-semibold text-lg md:text-xl text-gray-900 dark:text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300">Voice & Video</h3>
              <p className="text-sm md:text-base text-gray-700 dark:text-cinema-silver/80 group-hover:text-cinema-silver/90 transition-colors duration-300">Communicate with high-quality voice and video calls</p>
            </Card>
          </motion.div>
          </motion.div>
        </motion.div>

        {/* Section Divider */}
        <div className="w-full max-w-4xl mx-auto px-6 mb-16">
          <div className="flex items-center justify-center">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cinema-silver/20 to-transparent"></div>
            <div className="mx-8 text-cinema-silver/40 text-2xl">✨</div>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cinema-silver/20 to-transparent"></div>
          </div>
        </div>

        {/* Testimonials Section */}
        <motion.div
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 mb-16 md:mb-24"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="text-center mb-8 md:mb-16">
            <motion.h2
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              What Our <span className="text-cinema-gold">Community</span> Says
            </motion.h2>
            <motion.p
              className="text-base sm:text-lg md:text-xl text-gray-700 dark:text-cinema-silver/80 max-w-3xl mx-auto px-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              Real experiences from users who have transformed their virtual hangouts with ChillTogether
            </motion.p>
          </div>

          {/* Two-way Marquee Testimonials */}
          <div className="space-y-8 md:space-y-12 marquee-container">
            {/* Left to Right Marquee */}
            <TestimonialMarquee testimonials={testimonials} direction="left" />

            {/* Right to Left Marquee */}
            <TestimonialMarquee testimonials={testimonials.slice().reverse()} direction="right" />
          </div>
        </motion.div>

        {/* Section Divider */}
        <div className="w-full max-w-4xl mx-auto px-6 mb-16">
          <div className="flex items-center justify-center">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cinema-silver/20 to-transparent"></div>
            <div className="mx-8 text-cinema-silver/40 text-2xl">🚀</div>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cinema-silver/20 to-transparent"></div>
          </div>
        </div>

        {/* Team Section */}
        <motion.div
          className="w-full max-w-7xl mx-auto px-4 sm:px-6 mb-16 md:mb-24"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="text-center mb-8 md:mb-16">
            <motion.h2
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
            >
              Meet the <span className="text-cinema-gold">Creators</span>
            </motion.h2>
            <motion.p
              className="text-base sm:text-lg md:text-xl text-gray-700 dark:text-cinema-silver/80 max-w-3xl mx-auto px-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 }}
            >
              The passionate team behind <span className="italic">ChillTogether</span> working to redefine virtual hangouts
            </motion.p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-6 md:gap-8 justify-center items-center">
            <motion.div
              className="text-center group w-full max-w-xs sm:max-w-sm"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.1, ease: "easeOut" }}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <Card variant="cinema" size="sm" interactive className="mb-4 p-4 md:p-6 text-center">
                <motion.div
                  className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-full flex items-center justify-center mx-auto shadow-cinema-purple group-hover:shadow-cinema-gold group-hover:scale-110 transition-all duration-500 mb-3 md:mb-4"
                  whileHover={{ rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 0.6 }}
                >
                  <span className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">A</span>
                </motion.div>
                <div>
                  <h3 className="font-bold text-lg md:text-xl text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300 mb-1">Anurag</h3>
                  <p className="text-cinema-silver/70 text-xs md:text-sm font-medium mb-2">Lead Developer</p>
                  <p className="text-cinema-silver/60 text-xs leading-relaxed">
                    Full-stack developer passionate about creating immersive user experiences and scalable web applications.
                  </p>
                </div>
              </Card>
            </motion.div>

            <motion.div
              className="text-center group w-full max-w-xs sm:max-w-sm"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2, ease: "easeOut" }}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <Card variant="cinema" size="sm" interactive className="mb-4 p-4 md:p-6 text-center">
                <motion.div
                  className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-cinema-blue-bright to-cinema-purple-soft rounded-full flex items-center justify-center mx-auto shadow-cinema-blue group-hover:shadow-cinema-gold group-hover:scale-110 transition-all duration-500 mb-3 md:mb-4"
                  whileHover={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 0.6 }}
                >
                  <span className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">G</span>
                </motion.div>
                <div>
                  <h3 className="font-bold text-lg md:text-xl text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300 mb-1">Gauransh</h3>
                  <p className="text-cinema-silver/70 text-xs md:text-sm font-medium mb-2">UI/UX Designer</p>
                  <p className="text-cinema-silver/60 text-xs leading-relaxed">
                    Creative designer focused on crafting beautiful and intuitive user interfaces with attention to detail.
                  </p>
                </div>
              </Card>
            </motion.div>

            <motion.div
              className="text-center group w-full max-w-xs sm:max-w-sm"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.3, ease: "easeOut" }}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <Card variant="cinema" size="sm" interactive className="mb-4 p-4 md:p-6 text-center">
                <motion.div
                  className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-cinema-purple-vibrant to-cinema-gold rounded-full flex items-center justify-center mx-auto shadow-cinema-gold group-hover:shadow-cinema-gold group-hover:scale-110 transition-all duration-500 mb-3 md:mb-4"
                  whileHover={{ rotate: [0, -3, 3, 0] }}
                  transition={{ duration: 0.6 }}
                >
                  <span className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">A</span>
                </motion.div>
                <div>
                  <h3 className="font-bold text-lg md:text-xl text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300 mb-1">Abhay</h3>
                  <p className="text-cinema-silver/70 text-xs md:text-sm font-medium mb-2">Database Administrator</p>
                  <p className="text-cinema-silver/60 text-xs leading-relaxed">
                    Database expert ensuring data integrity, performance optimization, and seamless data management solutions.
                  </p>
                </div>
              </Card>
            </motion.div>

            <motion.div
              className="text-center group w-full max-w-xs sm:max-w-sm"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.4, ease: "easeOut" }}
              whileHover={{ scale: 1.05, y: -5 }}
            >
              <Card variant="cinema" size="sm" interactive className="mb-4 p-4 md:p-6 text-center">
                <motion.div
                  className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-cinema-gold to-cinema-purple-bright rounded-full flex items-center justify-center mx-auto shadow-cinema-gold group-hover:shadow-cinema-gold group-hover:scale-110 transition-all duration-500 mb-3 md:mb-4"
                  whileHover={{ rotate: [0, 3, -3, 0] }}
                  transition={{ duration: 0.6 }}
                >
                  <span className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">S</span>
                </motion.div>
                <div>
                  <h3 className="font-bold text-lg md:text-xl text-cinema-silver group-hover:text-cinema-gold transition-colors duration-300 mb-1">Shaurya</h3>
                  <p className="text-cinema-silver/70 text-xs md:text-sm font-medium mb-2">Backend Developer</p>
                  <p className="text-cinema-silver/60 text-xs leading-relaxed">
                    Backend specialist ensuring robust server architecture and seamless API integrations for optimal performance.
                  </p>
                </div>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </main>

      {/* Final Call-to-Action Section */}
      <motion.div
        className="relative z-10 bg-gradient-to-r from-cinema-purple/10 via-cinema-blue/10 to-cinema-gold/10 backdrop-blur-sm border-y border-cinema-silver/10 py-8 md:py-16"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6">
          <motion.h2
            className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4 md:mb-6"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Ready to Transform Your Virtual Hangouts?
          </motion.h2>
          <motion.p
            className="text-base sm:text-lg text-gray-700 dark:text-cinema-silver/80 mb-6 md:mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            Join thousands of users who have already discovered the future of online social experiences
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            viewport={{ once: true }}
          >
            {!user ? (
              <Button
                variant="glow"
                size="lg"
                onClick={() => navigate('/auth')}
                className="shadow-neon"
              >
                Start Your Journey
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/home')}
                className="shadow-neon"
              >
                Explore Features
              </Button>
            )}
          </motion.div>
        </div>
      </motion.div>

      <footer className="relative z-10 bg-gradient-to-br from-cinema-black via-cinema-slate/95 to-cinema-gunmetal/90 backdrop-blur-xl border-t border-cinema-silver/10 py-8 md:py-16 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-30">
          <motion.div
            className="absolute top-10 left-10 w-32 h-32 bg-cinema-purple/20 rounded-full blur-xl"
            animate={{
              x: [0, 20, -10, 0],
              y: [0, -15, 10, 0],
              scale: [1, 1.1, 0.9, 1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute bottom-10 right-10 w-24 h-24 bg-cinema-blue/15 rounded-full blur-xl"
            animate={{
              x: [0, -15, 20, 0],
              y: [0, 20, -15, 0],
              scale: [1, 0.8, 1.2, 1],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mb-8 md:mb-12">
            <div className="md:col-span-2">
              <motion.div
                className="flex items-center space-x-3 md:space-x-4 mb-4 md:mb-6"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <img
                  src="/logo.jpg"
                  alt="ChillTogether Logo"
                  className="w-10 h-10 md:w-12 md:h-12 rounded-2xl shadow-cinema-purple"
                />
                <div>
                  <h3 className="text-xl md:text-3xl font-display font-bold italic text-cinema-silver glow-pulse">ChillTogether</h3>
                  <p className="text-cinema-silver/60 text-xs md:text-sm">Virtual Hangouts Redefined</p>
                </div>
              </motion.div>
              <p className="text-cinema-silver/80 mb-4 md:mb-6 text-sm md:text-lg leading-relaxed">
                Connect with friends and family through seamless video calls, screen sharing, and real-time chat.
                Experience the future of virtual hangouts with crystal-clear quality and immersive interactions.
              </p>
              <div className="flex space-x-3 md:space-x-4">
                <motion.a
                  href="https://facebook.com/chilltogether"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-cinema-purple/20 hover:bg-cinema-purple/40 rounded-lg flex items-center justify-center transition-colors duration-300"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FacebookIcon />
                </motion.a>
                <motion.a
                  href="https://twitter.com/chilltogether"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-cinema-blue/20 hover:bg-cinema-blue/40 rounded-lg flex items-center justify-center transition-colors duration-300"
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <TwitterIcon />
                </motion.a>
                <motion.a
                  href="https://instagram.com/chilltogether"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-cinema-gold/20 hover:bg-cinema-gold/40 rounded-lg flex items-center justify-center transition-colors duration-300"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <InstagramIcon />
                </motion.a>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-cinema-silver mb-6 text-lg">Features</h4>
              <ul className="space-y-3">
                <li>
                  <motion.a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-purple rounded-full"></span>
                    <span>HD Video Calls</span>
                  </motion.a>
                </li>
                <li>
                  <motion.a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-blue rounded-full"></span>
                    <span>Screen Sharing</span>
                  </motion.a>
                </li>
                <li>
                  <motion.a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-gold rounded-full"></span>
                    <span>Real-time Chat</span>
                  </motion.a>
                </li>
                <li>
                  <motion.a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-purple rounded-full"></span>
                    <span>Voice & Video</span>
                  </motion.a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-cinema-silver mb-6 text-lg">Quick Links</h4>
              <ul className="space-y-3">
                <li>
                  <motion.button
                    onClick={() => navigate('/about')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-blue rounded-full"></span>
                    <span>About Us</span>
                  </motion.button>
                </li>
                <li>
                  <motion.button
                    onClick={() => navigate('/contact')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-purple rounded-full"></span>
                    <span>Contact Us</span>
                  </motion.button>
                </li>
                <li>
                  <motion.button
                    onClick={() => navigate('/feedback')}
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-gold rounded-full"></span>
                    <span>Feedback</span>
                  </motion.button>
                </li>
                <li>
                  <motion.a
                    href="#"
                    className="text-cinema-silver/70 hover:text-cinema-gold transition-colors duration-300 flex items-center space-x-2"
                    whileHover={{ x: 5 }}
                  >
                    <span className="w-1.5 h-1.5 bg-cinema-blue rounded-full"></span>
                    <span>Help Center</span>
                  </motion.a>
                </li>
              </ul>
            </div>
          </div>

          <motion.div
            className="border-t border-cinema-silver/10 pt-6 md:pt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-cinema-silver/60 text-xs md:text-sm">
                © 2025 <span className="italic">ChillTogether</span>. Made with ❤️ by 6 Inch Boyz
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-xs md:text-sm text-cinema-silver/50">
                <span>🌍 Global Community</span>
                <span>⭐ 4.9/5 Rating</span>
                <span>🚀 Always Improving</span>
              </div>
            </div>
          </motion.div>
        </div>
      </footer>

      {/* Modals */}
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onRoomCreated={handleRoomCreated}
      />

      <JoinRoomModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onRoomJoined={handleRoomJoined}
      />

    </div>
  );
}

export default HomePage;
