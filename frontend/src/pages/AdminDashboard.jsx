import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import apiService from '../services/apiService';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

// Icons
const DashboardIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

// Initial Avatar Component
const InitialAvatar = ({ name, size = "w-8 h-8" }) => {
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join("");
  };

  const getColorFromName = (name) => {
    if (!name) return "bg-gray-500";
    const colors = [
      "bg-blue-500", "bg-green-500", "bg-yellow-500", "bg-red-500",
      "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-teal-500"
    ];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <div className={`${size} rounded-full flex items-center justify-center text-white font-semibold text-sm ${getColorFromName(name)}`}>
      {getInitials(name)}
    </div>
  );
};

const UsersIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
  </svg>
);

const RoomsIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeRooms: 0,
    totalRooms: 0,
    revenue: 0
  });
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const token = localStorage.getItem('supabase.auth.token');
        if (!token) {
          navigate('/auth');
          return;
        }

        // Check if user is admin
        const userData = await apiService.getCurrentUser();
        if (!userData) {
          toast.error('Authentication required.');
          navigate('/auth');
          return;
        }

        // TEMPORARY: Allow access for testing (remove this block after testing)
        if (userData.email === 'piyushku0331@gmail.com') {
          console.log('Admin access granted for testing user');
        } else if (userData.role !== 'admin') {
          toast.error('Access denied. Admin privileges required.');
          navigate('/home');
          return;
        }

        setUser(userData);
        loadDashboardData();
      } catch (error) {
        toast.error('Failed to verify admin access');
        navigate('/auth');
      }
    };

    checkAdminAccess();
  }, [navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load dashboard statistics
      const statsData = await apiService.getAdminStats();
      setStats(statsData);

      // Load recent users and rooms
      const [usersData, roomsData] = await Promise.all([
        apiService.getAllUsers(),
        apiService.getAllRooms()
      ]);

      setUsers(usersData.slice(0, 10)); // Show last 10 users
      setRooms(roomsData.slice(0, 10)); // Show last 10 rooms
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (userId, action) => {
    try {
      switch (action) {
        case 'ban':
          await apiService.banUser(userId);
          toast.success('User banned successfully');
          break;
        case 'unban':
          await apiService.unbanUser(userId);
          toast.success('User unbanned successfully');
          break;
        case 'delete':
          await apiService.deleteUser(userId);
          toast.success('User deleted successfully');
          break;
        default:
          break;
      }
      loadDashboardData(); // Refresh data
    } catch (error) {
      toast.error(`Failed to ${action} user`);
    }
  };

  const handleRoomAction = async (roomId, action) => {
    try {
      switch (action) {
        case 'close':
          await apiService.closeRoom(roomId);
          toast.success('Room closed successfully');
          break;
        case 'delete':
          await apiService.deleteRoom(roomId);
          toast.success('Room deleted successfully');
          break;
        default:
          break;
      }
      loadDashboardData(); // Refresh data
    } catch (error) {
      toast.error(`Failed to ${action} room`);
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { id: 'users', label: 'Users', icon: UsersIcon },
    { id: 'rooms', label: 'Rooms', icon: RoomsIcon },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">
          <div className="absolute top-0 -left-4 w-72 h-72 bg-gradient-to-r from-cinema-purple-bright to-cinema-blue-bright rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-gradient-to-r from-cinema-blue-soft to-cinema-purple-soft rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gradient-to-r from-cinema-purple-vibrant to-cinema-gold rounded-full mix-blend-screen filter blur-xl opacity-40 animate-blob-float animation-delay-4000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-radial from-cinema-purple/20 via-transparent to-transparent rounded-full mix-blend-overlay filter blur-2xl opacity-30 animate-blob-pulse"></div>
        </div>

        <div className="flex items-center justify-center min-h-screen p-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            <Card variant="immersive" size="lg" glow className="text-center space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-cinema-blue/10 rounded-full blur-lg"></div>

              <motion.div
                className="relative z-10 space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <motion.div
                  className="w-20 h-20 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple"
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{
                    rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                    scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  <span className="text-2xl">⚙️</span>
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-display font-bold text-cinema-silver">Loading Admin Dashboard...</h2>
                  <p className="text-cinema-silver/80 text-lg">
                    Setting up your administrative controls
                  </p>
                </div>
              </motion.div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cinema-deep relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-32 h-32 bg-cinema-purple/10 rounded-full blur-xl floating-element"
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.2, 0.8, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-40 right-20 w-24 h-24 bg-cinema-blue/10 rounded-full blur-xl floating-element"
          animate={{
            x: [0, -25, 15, 0],
            y: [0, 25, -15, 0],
            scale: [1, 0.8, 1.3, 1],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black/20 via-transparent to-cinema-purple/10 pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 p-4 flex justify-between items-center bg-gradient-to-r from-cinema-black/80 via-cinema-deep-purple/80 to-cinema-black/80 backdrop-blur-sm border-b border-cinema-silver/10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-3"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/home')}
            className="text-cinema-silver hover:text-cinema-gold"
          >
            <BackIcon />
            <span className="ml-2">Back to Home</span>
          </Button>
          <div className="flex items-center space-x-3">
            <img
              src="/logo.jpg"
              alt="ChillTogether Logo"
              className="w-8 h-8 rounded-lg shadow-neon"
            />
            <div>
              <h1 className="text-lg font-display font-bold text-cinema-silver">
                Admin Dashboard
              </h1>
              <p className="text-xs text-cinema-silver/60">
                Welcome back, {user?.username || 'Admin'}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-4"
        >
          <div className="text-right">
            <p className="text-xs text-cinema-silver/60">Admin Access</p>
            <p className="text-sm font-medium text-cinema-silver">Full Control</p>
          </div>
        </motion.div>
      </header>

      <div className="flex relative z-10">
        {/* Sidebar */}
        <motion.div
          initial={{ x: -250 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-64 bg-gradient-to-b from-cinema-black/90 to-cinema-deep-purple/90 backdrop-blur-xl border-r border-cinema-silver/10 min-h-[calc(100vh-80px)]"
        >
          <div className="p-6">
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-cinema-purple to-cinema-blue text-white shadow-cinema-purple'
                      : 'text-cinema-silver/70 hover:text-cinema-silver hover:bg-cinema-silver/10'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <tab.icon />
                  <span className="font-medium">{tab.label}</span>
                </motion.button>
              ))}
            </nav>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          <AnimatePresence mode="wait">
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-display font-bold text-cinema-silver">Dashboard Overview</h2>
                  <Button
                    variant="primary"
                    onClick={loadDashboardData}
                    className="shadow-neon"
                  >
                    Refresh Data
                  </Button>
                </div>

                {/* Stats Cards */}
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <motion.div variants={itemVariants}>
                    <Card variant="glass" interactive className="text-center p-6">
                      <div className="text-4xl mb-4">👥</div>
                      <h3 className="text-2xl font-bold text-cinema-silver mb-2">{stats.totalUsers.toLocaleString()}</h3>
                      <p className="text-cinema-silver/70">Total Users</p>
                    </Card>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Card variant="glass" interactive className="text-center p-6">
                      <div className="text-4xl mb-4">🎥</div>
                      <h3 className="text-2xl font-bold text-cinema-silver mb-2">{stats.activeRooms}</h3>
                      <p className="text-cinema-silver/70">Active Rooms</p>
                    </Card>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Card variant="glass" interactive className="text-center p-6">
                      <div className="text-4xl mb-4">🏠</div>
                      <h3 className="text-2xl font-bold text-cinema-silver mb-2">{stats.totalRooms.toLocaleString()}</h3>
                      <p className="text-cinema-silver/70">Total Rooms</p>
                    </Card>
                  </motion.div>

                  <motion.div variants={itemVariants}>
                    <Card variant="glass" interactive className="text-center p-6">
                      <div className="text-4xl mb-4">💰</div>
                      <h3 className="text-2xl font-bold text-cinema-silver mb-2">₹{stats.revenue.toLocaleString()}</h3>
                      <p className="text-cinema-silver/70">Monthly Revenue</p>
                    </Card>
                  </motion.div>
                </motion.div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card variant="glass" className="p-6">
                    <h3 className="text-xl font-bold text-cinema-silver mb-4">Recent Users</h3>
                    <div className="space-y-3">
                      {users.map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-3 bg-cinema-silver/5 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <InitialAvatar name={user.name || user.username} />
                            <div>
                              <p className="text-cinema-silver font-medium">{user.username}</p>
                              <p className="text-cinema-silver/60 text-sm">{user.email}</p>
                            </div>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            user.membership === 'premium' ? 'bg-cinema-gold/20 text-cinema-gold' : 'bg-cinema-silver/20 text-cinema-silver'
                          }`}>
                            {user.membership || 'free'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card variant="glass" className="p-6">
                    <h3 className="text-xl font-bold text-cinema-silver mb-4">Active Rooms</h3>
                    <div className="space-y-3">
                      {rooms.map((room) => (
                        <div key={room.id} className="flex items-center justify-between p-3 bg-cinema-silver/5 rounded-lg">
                          <div>
                            <p className="text-cinema-silver font-medium">{room.name}</p>
                            <p className="text-cinema-silver/60 text-sm">{room.participants} participants</p>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRoomAction(room.id, 'close')}
                              className="text-red-400 hover:text-red-300"
                            >
                              Close
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-3xl font-display font-bold text-cinema-silver">User Management</h2>

                <Card variant="glass" className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-cinema-silver">
                      <thead>
                        <tr className="border-b border-cinema-silver/20">
                          <th className="text-left py-3">User</th>
                          <th className="text-left py-3">Email</th>
                          <th className="text-left py-3">Membership</th>
                          <th className="text-left py-3">Status</th>
                          <th className="text-left py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user.id} className="border-b border-cinema-silver/10">
                            <td className="py-3">
                              <div className="flex items-center space-x-3">
                                <InitialAvatar name={user.name || user.username} />
                                <span className="font-medium">{user.username}</span>
                              </div>
                            </td>
                            <td className="py-3">{user.email}</td>
                            <td className="py-3">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                user.membership === 'premium' ? 'bg-cinema-gold/20 text-cinema-gold' : 'bg-cinema-silver/20 text-cinema-silver'
                              }`}>
                                {user.membership || 'free'}
                              </span>
                            </td>
                            <td className="py-3">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                user.status === 'active' ? 'bg-green-500/20 text-green-400' :
                                user.status === 'banned' ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'
                              }`}>
                                {user.status || 'active'}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex space-x-2">
                                {user.status === 'banned' ? (
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handleUserAction(user.id, 'unban')}
                                  >
                                    Unban
                                  </Button>
                                ) : (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleUserAction(user.id, 'ban')}
                                    className="text-red-400 hover:text-red-300"
                                  >
                                    Ban
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleUserAction(user.id, 'delete')}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Rooms Tab */}
            {activeTab === 'rooms' && (
              <motion.div
                key="rooms"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-3xl font-display font-bold text-cinema-silver">Room Management</h2>

                <Card variant="glass" className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-cinema-silver">
                      <thead>
                        <tr className="border-b border-cinema-silver/20">
                          <th className="text-left py-3">Room Name</th>
                          <th className="text-left py-3">Host</th>
                          <th className="text-left py-3">Participants</th>
                          <th className="text-left py-3">Status</th>
                          <th className="text-left py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rooms.map((room) => (
                          <tr key={room.id} className="border-b border-cinema-silver/10">
                            <td className="py-3 font-medium">{room.name}</td>
                            <td className="py-3">{room.host?.username || 'Unknown'}</td>
                            <td className="py-3">{room.participants || 0}</td>
                            <td className="py-3">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                room.status === 'active' ? 'bg-green-500/20 text-green-400' :
                                room.status === 'ended' ? 'bg-gray-500/20 text-gray-400' : 'bg-yellow-500/20 text-yellow-400'
                              }`}>
                                {room.status || 'active'}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex space-x-2">
                                {room.status === 'active' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRoomAction(room.id, 'close')}
                                    className="text-yellow-400 hover:text-yellow-300"
                                  >
                                    Close
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRoomAction(room.id, 'delete')}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <h2 className="text-3xl font-display font-bold text-cinema-silver">System Settings</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card variant="glass" className="p-6">
                    <h3 className="text-xl font-bold text-cinema-silver mb-4">Platform Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-cinema-silver/70 mb-2">Max Room Participants</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver"
                          defaultValue="50"
                        />
                      </div>
                      <div>
                        <label className="block text-cinema-silver/70 mb-2">Max Room Duration (hours)</label>
                        <input
                          type="number"
                          className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver"
                          defaultValue="24"
                        />
                      </div>
                    </div>
                  </Card>

                  <Card variant="glass" className="p-6">
                    <h3 className="text-xl font-bold text-cinema-silver mb-4">Security Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-cinema-silver/70">Enable IP Blocking</span>
                        <input type="checkbox" defaultChecked className="rounded" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-cinema-silver/70">Require Email Verification</span>
                        <input type="checkbox" defaultChecked className="rounded" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-cinema-silver/70">Enable Content Moderation</span>
                        <input type="checkbox" defaultChecked className="rounded" />
                      </div>
                    </div>
                  </Card>
                </div>

                <Card variant="glass" className="p-6">
                  <h3 className="text-xl font-bold text-cinema-silver mb-4">Actions</h3>
                  <div className="flex flex-wrap gap-4">
                    <Button variant="primary" className="shadow-neon">
                      Save Settings
                    </Button>
                    <Button variant="secondary">
                      Export Data
                    </Button>
                    <Button variant="ghost" className="text-red-400 hover:text-red-300">
                      Clear Cache
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;