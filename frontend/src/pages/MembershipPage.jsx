import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

// Back Icon Component
const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

// Check Icon Component
const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

// Crown Icon for Premium
const CrownIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3l14 9-14 9V3z" />
  </svg>
);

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

function MembershipPage() {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'yearly'

  const membershipPlans = [
    {
      id: 'free',
      name: 'Free',
      description: 'Perfect for casual users',
      icon: '🎉',
      monthlyPrice: 0,
      yearlyPrice: 0,
      features: [
        'Basic video calling (720p)',
        'Up to 4 participants',
        '30 minutes per call',
        'Text chat',
        'Screen sharing (basic)',
        'Mobile app access'
      ],
      limitations: [
        'Watermarked recordings',
        'Limited cloud storage',
        'Basic support'
      ],
      popular: false,
      color: 'from-gray-500 to-gray-600'
    },
    {
      id: 'basic',
      name: 'Basic',
      description: 'Great for small teams',
      icon: '🚀',
      monthlyPrice: 299,
      yearlyPrice: 2999,
      features: [
        'HD video calling (1080p)',
        'Up to 10 participants',
        'Unlimited call duration',
        'Advanced text chat',
        'Screen sharing (HD)',
        'Recording (no watermark)',
        '5GB cloud storage',
        'Email support'
      ],
      limitations: [
        'No advanced analytics',
        'Limited integrations'
      ],
      popular: false,
      color: 'from-blue-500 to-blue-600'
    },
    {
      id: 'pro',
      name: 'Professional',
      description: 'For growing businesses',
      icon: '💼',
      monthlyPrice: 699,
      yearlyPrice: 6999,
      features: [
        '4K video calling',
        'Up to 50 participants',
        'Unlimited call duration',
        'Advanced chat features',
        'Screen sharing (4K)',
        'Recording & transcription',
        '50GB cloud storage',
        'Priority support',
        'Meeting analytics',
        'Custom branding',
        'API access'
      ],
      limitations: [
        'Advanced features limited'
      ],
      popular: true,
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'For large organizations',
      icon: '🏢',
      monthlyPrice: 1499,
      yearlyPrice: 14999,
      features: [
        '8K video calling',
        'Up to 500 participants',
        'Unlimited everything',
        'Advanced collaboration tools',
        'Unlimited cloud storage',
        '24/7 premium support',
        'Advanced analytics & reporting',
        'SSO integration',
        'Custom integrations',
        'Dedicated account manager',
        'On-premise deployment option'
      ],
      limitations: [],
      popular: false,
      color: 'from-gold-500 to-yellow-600'
    }
  ];

  const handleSelectPlan = (planId) => {
    setSelectedPlan(planId);
  };

  const handleSubscribe = (plan) => {
    if (plan.id === 'free') {
      toast.success('Welcome to ChillTogether Free!');
      navigate('/auth');
    } else {
      toast.success(`Redirecting to payment for ${plan.name} plan...`);
      // Here you would integrate with a payment gateway like Razorpay, Stripe, etc.
      // For now, we'll just show a success message
      setTimeout(() => {
        navigate('/auth');
      }, 2000);
    }
  };

  const getCurrentPrice = (plan) => {
    return billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
  };

  const getSavings = (plan) => {
    if (billingCycle === 'yearly' && plan.monthlyPrice > 0) {
      const monthlyTotal = plan.monthlyPrice * 12;
      const savings = monthlyTotal - plan.yearlyPrice;
      return Math.round((savings / monthlyTotal) * 100);
    }
    return 0;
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
        <div className="vapor-particle" style={{ top: '25%', left: '15%', width: '50px', height: '50px', animationDelay: '1s' }}></div>
        <div className="vapor-particle" style={{ top: '65%', left: '75%', width: '35px', height: '35px', animationDelay: '3s' }}></div>
        <div className="vapor-particle" style={{ top: '45%', left: '55%', width: '40px', height: '40px', animationDelay: '5s' }}></div>

        <div className="mist-cloud" style={{ top: '20%', left: '25%', width: '100px', height: '70px', animationDelay: '2s' }}></div>
        <div className="mist-cloud" style={{ top: '75%', left: '65%', width: '85px', height: '55px', animationDelay: '4s' }}></div>

        <div className="vapor-stream" style={{ top: '100%', left: '20%', animationDelay: '0.5s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '50%', animationDelay: '2s' }}></div>
        <div className="vapor-stream" style={{ top: '100%', left: '80%', animationDelay: '3.5s' }}></div>

        {/* Bubble Stream Effects */}
        <div className="bubble-stream" style={{ bottom: '0%', left: '12%', width: '10px', height: '10px', animationDelay: '0.5s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '35%', width: '7px', height: '7px', animationDelay: '1.5s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '60%', width: '12px', height: '12px', animationDelay: '2.5s' }}></div>
        <div className="bubble-stream" style={{ bottom: '0%', left: '85%', width: '8px', height: '8px', animationDelay: '1s' }}></div>

        <div className="bubble-float" style={{ bottom: '15%', left: '20%', width: '14px', height: '14px', animationDelay: '1s' }}></div>
        <div className="bubble-float" style={{ bottom: '22%', left: '45%', width: '11px', height: '11px', animationDelay: '2s' }}></div>
        <div className="bubble-float" style={{ bottom: '18%', left: '75%', width: '13px', height: '13px', animationDelay: '0.5s' }}></div>

        <div className="bubble-sparkle" style={{ bottom: '0%', left: '28%', width: '16px', height: '16px', animationDelay: '3.5s' }}></div>
        <div className="bubble-sparkle" style={{ bottom: '0%', left: '72%', width: '14px', height: '14px', animationDelay: '4.5s' }}></div>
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

      <div className="relative z-10 px-6 py-8">
        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Hero Section */}
          <motion.div
            className="text-center mb-12"
            variants={itemVariants}
          >
            <motion.h1
              className="text-4xl md:text-6xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-6"
              variants={itemVariants}
            >
              Choose Your <span className="text-cinema-gold">Membership</span>
            </motion.h1>
            <motion.p
              className="text-xl text-gray-700 dark:text-cinema-silver/80 max-w-3xl mx-auto mb-8"
              variants={itemVariants}
            >
              Unlock the full potential of ChillTogether with our flexible membership plans.
              All prices in Indian Rupees (₹), billed {billingCycle === 'monthly' ? 'monthly' : 'yearly'}.
            </motion.p>

            {/* Billing Toggle */}
            <motion.div
              className="flex justify-center mb-8"
              variants={itemVariants}
            >
              <div className="bg-cinema-silver/10 rounded-full p-1 flex">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 ${
                    billingCycle === 'monthly'
                      ? 'bg-cinema-gold text-cinema-black shadow-lg'
                      : 'text-cinema-silver/70 hover:text-cinema-silver'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('yearly')}
                  className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 relative ${
                    billingCycle === 'yearly'
                      ? 'bg-cinema-gold text-cinema-black shadow-lg'
                      : 'text-cinema-silver/70 hover:text-cinema-silver'
                  }`}
                >
                  Yearly
                  <span className="absolute -top-3 -right-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                    Save 25%
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>

          {/* Membership Plans */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
            variants={containerVariants}
          >
            {membershipPlans.map((plan, index) => (
              <motion.div
                key={plan.id}
                variants={itemVariants}
                custom={index}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Card
                  variant={plan.popular ? "featured" : "glass"}
                  interactive
                  className={`relative h-full ${selectedPlan === plan.id ? 'ring-2 ring-cinema-gold' : ''}`}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-gradient-to-r from-cinema-gold to-yellow-500 text-cinema-black px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                        <CrownIcon />
                        <span className="ml-1">Most Popular</span>
                      </div>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className="text-4xl mb-4">{plan.icon}</div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-cinema-silver mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-gray-600 dark:text-cinema-silver/70 text-sm mb-4">
                      {plan.description}
                    </p>

                    <div className="mb-4">
                      {plan.monthlyPrice === 0 ? (
                        <div className="text-3xl font-bold text-cinema-gold">Free</div>
                      ) : (
                        <div>
                          <div className="text-3xl font-bold text-cinema-gold">
                            ₹{getCurrentPrice(plan).toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-cinema-silver/70">
                            per {billingCycle === 'monthly' ? 'month' : 'year'}
                          </div>
                          {billingCycle === 'yearly' && getSavings(plan) > 0 && (
                            <div className="text-green-500 text-sm font-medium mt-1">
                              Save {getSavings(plan)}%
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-cinema-silver">Features:</h4>
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-sm">
                        <CheckIcon />
                        <span className="text-gray-700 dark:text-cinema-silver/80">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {plan.limitations.length > 0 && (
                    <div className="space-y-2 mb-6">
                      <h4 className="font-semibold text-gray-900 dark:text-cinema-silver text-sm">Limitations:</h4>
                      {plan.limitations.map((limitation, idx) => (
                        <div key={idx} className="text-xs text-gray-500 dark:text-cinema-silver/50">
                          • {limitation}
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    variant={plan.popular ? "glow" : plan.id === 'free' ? "secondary" : "primary"}
                    fullWidth
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSubscribe(plan);
                    }}
                    className={plan.popular ? "shadow-neon" : ""}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {plan.id === 'free' ? 'Get Started Free' : `Choose ${plan.name}`}
                  </Button>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* FAQ Section */}
          <motion.div
            className="max-w-4xl mx-auto"
            variants={containerVariants}
          >
            <motion.div
              className="text-center mb-8"
              variants={itemVariants}
            >
              <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-cinema-silver mb-4">
                Frequently Asked Questions
              </h2>
            </motion.div>

            <motion.div
              className="grid gap-6"
              variants={containerVariants}
            >
              {[
                {
                  question: "Can I change my plan anytime?",
                  answer: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately."
                },
                {
                  question: "Is there a free trial?",
                  answer: "Our Free plan gives you access to basic features. You can upgrade to paid plans anytime."
                },
                {
                  question: "What payment methods do you accept?",
                  answer: "We accept all major credit cards, UPI, net banking, and digital wallets."
                },
                {
                  question: "Can I cancel my subscription?",
                  answer: "Yes, you can cancel your subscription at any time. You'll retain access until the end of your billing period."
                }
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  custom={index}
                >
                  <Card variant="glass" interactive className="p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-cinema-silver mb-2">
                      {faq.question}
                    </h3>
                    <p className="text-gray-700 dark:text-cinema-silver/80 text-sm">
                      {faq.answer}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

export default MembershipPage;