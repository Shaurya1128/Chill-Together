import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import Button from './Button';
import Card from './Card';

// Icons
const PrivacyIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const UsersIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
  </svg>
);

const MediaIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const ChatIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
  </svg>
);

const AppearanceIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
  </svg>
);

const TimeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const AdvancedIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const RoomSettingsModal = ({ isOpen, onClose, onSave, initialSettings = {} }) => {
  const [activeTab, setActiveTab] = useState('privacy');
  const [settings, setSettings] = useState({
    // Privacy Settings
    isPublic: true,
    password: '',
    requireApproval: false,
    allowGuests: true,

    // Participant Settings
    maxParticipants: 10,
    waitingRoom: false,
    allowLateJoin: true,

    // Media Settings
    defaultVideoOn: true,
    defaultAudioOn: true,
    allowScreenShare: true,
    allowRecording: false,
    hdQuality: true,

    // Chat Settings
    chatEnabled: true,
    fileSharing: true,
    messageModeration: false,
    allowEmojis: true,

    // Appearance Settings
    roomName: '',
    roomDescription: '',
    welcomeMessage: 'Welcome to our ChillTogether room!',
    backgroundTheme: 'default',
    customLogo: '',

    // Time Settings
    durationLimit: 0, // 0 = unlimited
    autoEndWhenEmpty: false,
    scheduledStart: null,
    scheduledEnd: null,

    // Advanced Settings
    breakoutRooms: false,
    pollsEnabled: false,
    whiteboardEnabled: false,
    handRaising: true,
    muteOnEntry: false,
    ...initialSettings
  });

  const tabs = [
    { id: 'privacy', label: 'Privacy', icon: PrivacyIcon },
    { id: 'participants', label: 'Participants', icon: UsersIcon },
    { id: 'media', label: 'Media', icon: MediaIcon },
    { id: 'chat', label: 'Chat', icon: ChatIcon },
    { id: 'appearance', label: 'Appearance', icon: AppearanceIcon },
    { id: 'time', label: 'Time', icon: TimeIcon },
    { id: 'advanced', label: 'Advanced', icon: AdvancedIcon },
  ];

  const handleSave = () => {
    onSave(settings);
    toast.success('Room settings saved successfully!');
    onClose();
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const themes = [
    { id: 'default', name: 'Default', color: 'from-cinema-black to-cinema-deep-purple' },
    { id: 'ocean', name: 'Ocean', color: 'from-blue-900 to-blue-600' },
    { id: 'sunset', name: 'Sunset', color: 'from-orange-900 to-pink-600' },
    { id: 'forest', name: 'Forest', color: 'from-green-900 to-green-600' },
    { id: 'purple', name: 'Purple', color: 'from-purple-900 to-purple-600' },
    { id: 'cinema', name: 'Cinema', color: 'from-cinema-purple to-cinema-gold' },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 300,
            duration: 0.3
          }}
          className="w-full max-w-5xl max-h-[95vh] overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <Card variant="glass" className="p-0 overflow-hidden border border-cinema-silver/20 shadow-cinema-purple/10">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-cinema-silver/10">
              <h2 className="text-2xl font-display font-bold text-cinema-silver">
                Room Settings
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-cinema-silver/70 hover:text-cinema-silver"
              >
                ✕
              </Button>
            </div>

            <div className="flex h-[650px]">
              {/* Sidebar */}
              <div className="w-72 border-r border-cinema-silver/20 bg-gradient-to-b from-cinema-black/30 to-cinema-slate/20 backdrop-blur-sm">
                <div className="p-6">
                  <h3 className="text-lg font-bold text-cinema-silver mb-6">Settings</h3>
                  <nav className="space-y-3">
                    {tabs.map((tab) => (
                      <motion.button
                        type="button"
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${
                          activeTab === tab.id
                            ? 'bg-gradient-to-r from-cinema-purple via-cinema-blue to-cinema-purple-bright text-white shadow-lg shadow-cinema-purple/30 border border-cinema-purple/30'
                            : 'text-cinema-silver/80 hover:text-cinema-silver hover:bg-cinema-silver/10 border border-transparent hover:border-cinema-silver/20'
                        }`}
                      >
                        <motion.div
                          className={`p-2 rounded-xl ${
                            activeTab === tab.id
                              ? 'bg-white/20'
                              : 'bg-cinema-silver/10 group-hover:bg-cinema-silver/20'
                          }`}
                          whileHover={{ rotate: 5 }}
                        >
                          <tab.icon />
                        </motion.div>
                        <span className="font-semibold text-left">{tab.label}</span>
                        {activeTab === tab.id && (
                          <motion.div
                            className="ml-auto w-2 h-2 bg-white rounded-full"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 500 }}
                          />
                        )}
                      </motion.button>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-cinema-black/10 to-transparent">
                <AnimatePresence mode="wait">
                  {/* Privacy Tab */}
                  {activeTab === 'privacy' && (
                    <motion.div
                      key="privacy"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Privacy Settings</h3>
                        <div className="space-y-4">
                          <motion.div
                            className="flex items-center justify-between p-4 rounded-xl bg-cinema-silver/5 border border-cinema-silver/10 hover:border-cinema-silver/20 transition-all duration-300"
                            whileHover={{ scale: 1.01 }}
                          >
                            <div>
                              <label className="text-cinema-silver font-semibold text-lg">Public Room</label>
                              <p className="text-cinema-silver/70 text-sm mt-1">Anyone can join without approval</p>
                            </div>
                            <motion.button
                              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 cursor-pointer ${
                                settings.isPublic ? 'bg-cinema-purple shadow-cinema-purple/30' : 'bg-cinema-silver/20'
                              }`}
                              onClick={() => updateSetting('isPublic', !settings.isPublic)}
                              whileTap={{ scale: 0.95 }}
                            >
                              <motion.div
                                className="inline-block h-5 w-5 transform rounded-full bg-white shadow-lg"
                                animate={{ x: settings.isPublic ? 20 : 4 }}
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                              />
                            </motion.button>
                          </motion.div>

                          {!settings.isPublic && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="space-y-4"
                            >
                              <div>
                                <label className="block text-cinema-silver font-medium mb-2">Room Password</label>
                                <input
                                  type="password"
                                  value={settings.password}
                                  onChange={(e) => updateSetting('password', e.target.value)}
                                  placeholder="Enter room password"
                                  className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver placeholder-cinema-silver/40"
                                />
                              </div>

                              <div className="flex items-center justify-between">
                                <div>
                                  <label className="text-cinema-silver font-medium">Require Approval</label>
                                  <p className="text-cinema-silver/60 text-sm">Participants must wait for approval to join</p>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={settings.requireApproval}
                                  onChange={(e) => updateSetting('requireApproval', e.target.checked)}
                                  className="rounded border-cinema-silver/20"
                                />
                              </div>
                            </motion.div>
                          )}

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Allow Guest Access</label>
                              <p className="text-cinema-silver/60 text-sm">Non-registered users can join</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.allowGuests}
                              onChange={(e) => updateSetting('allowGuests', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Participants Tab */}
                  {activeTab === 'participants' && (
                    <motion.div
                      key="participants"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Participant Settings</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-cinema-silver font-medium mb-2">Maximum Participants</label>
                            <select
                              value={settings.maxParticipants}
                              onChange={(e) => updateSetting('maxParticipants', parseInt(e.target.value))}
                              className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver"
                            >
                              <option value={2}>2 participants</option>
                              <option value={5}>5 participants</option>
                              <option value={10}>10 participants</option>
                              <option value={25}>25 participants</option>
                              <option value={50}>50 participants</option>
                              <option value={100}>100 participants</option>
                            </select>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Enable Waiting Room</label>
                              <p className="text-cinema-silver/60 text-sm">Participants wait before joining</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.waitingRoom}
                              onChange={(e) => updateSetting('waitingRoom', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Allow Late Join</label>
                              <p className="text-cinema-silver/60 text-sm">Participants can join after meeting starts</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.allowLateJoin}
                              onChange={(e) => updateSetting('allowLateJoin', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Media Tab */}
                  {activeTab === 'media' && (
                    <motion.div
                      key="media"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Media Settings</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Default Video On</label>
                              <p className="text-cinema-silver/60 text-sm">Cameras enabled by default</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.defaultVideoOn}
                              onChange={(e) => updateSetting('defaultVideoOn', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Default Audio On</label>
                              <p className="text-cinema-silver/60 text-sm">Microphones enabled by default</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.defaultAudioOn}
                              onChange={(e) => updateSetting('defaultAudioOn', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Allow Screen Sharing</label>
                              <p className="text-cinema-silver/60 text-sm">Participants can share their screen</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.allowScreenShare}
                              onChange={(e) => updateSetting('allowScreenShare', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Allow Recording</label>
                              <p className="text-cinema-silver/60 text-sm">Meeting can be recorded</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.allowRecording}
                              onChange={(e) => updateSetting('allowRecording', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">HD Quality (1080p)</label>
                              <p className="text-cinema-silver/60 text-sm">Enable high-definition video</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.hdQuality}
                              onChange={(e) => updateSetting('hdQuality', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Chat Tab */}
                  {activeTab === 'chat' && (
                    <motion.div
                      key="chat"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Chat Settings</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Enable Chat</label>
                              <p className="text-cinema-silver/60 text-sm">Allow text messaging in the room</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.chatEnabled}
                              onChange={(e) => updateSetting('chatEnabled', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          {settings.chatEnabled && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="space-y-4 ml-4"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <label className="text-cinema-silver font-medium">File Sharing</label>
                                  <p className="text-cinema-silver/60 text-sm">Allow sharing files and images</p>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={settings.fileSharing}
                                  onChange={(e) => updateSetting('fileSharing', e.target.checked)}
                                  className="rounded border-cinema-silver/20"
                                />
                              </div>

                              <div className="flex items-center justify-between">
                                <div>
                                  <label className="text-cinema-silver font-medium">Message Moderation</label>
                                  <p className="text-cinema-silver/60 text-sm">Filter inappropriate messages</p>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={settings.messageModeration}
                                  onChange={(e) => updateSetting('messageModeration', e.target.checked)}
                                  className="rounded border-cinema-silver/20"
                                />
                              </div>

                              <div className="flex items-center justify-between">
                                <div>
                                  <label className="text-cinema-silver font-medium">Allow Emojis</label>
                                  <p className="text-cinema-silver/60 text-sm">Enable emoji reactions</p>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={settings.allowEmojis}
                                  onChange={(e) => updateSetting('allowEmojis', e.target.checked)}
                                  className="rounded border-cinema-silver/20"
                                />
                              </div>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Appearance Tab */}
                  {activeTab === 'appearance' && (
                    <motion.div
                      key="appearance"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Room Appearance</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-cinema-silver font-medium mb-2">Room Name</label>
                            <input
                              type="text"
                              value={settings.roomName}
                              onChange={(e) => updateSetting('roomName', e.target.value)}
                              placeholder="Enter room name"
                              className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver placeholder-cinema-silver/40"
                            />
                          </div>

                          <div>
                            <label className="block text-cinema-silver font-medium mb-2">Room Description</label>
                            <textarea
                              value={settings.roomDescription}
                              onChange={(e) => updateSetting('roomDescription', e.target.value)}
                              placeholder="Describe your room"
                              rows={3}
                              className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver placeholder-cinema-silver/40 resize-none"
                            />
                          </div>

                          <div>
                            <label className="block text-cinema-silver font-medium mb-2">Welcome Message</label>
                            <input
                              type="text"
                              value={settings.welcomeMessage}
                              onChange={(e) => updateSetting('welcomeMessage', e.target.value)}
                              placeholder="Welcome message for participants"
                              className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver placeholder-cinema-silver/40"
                            />
                          </div>

                          <div>
                            <label className="block text-cinema-silver font-medium mb-2">Background Theme</label>
                            <div className="grid grid-cols-3 gap-3">
                              {themes.map((theme) => (
                                <button
                                  key={theme.id}
                                  type="button"
                                  onClick={() => updateSetting('backgroundTheme', theme.id)}
                                  className={`p-3 rounded-lg border-2 transition-all ${
                                    settings.backgroundTheme === theme.id
                                      ? 'border-cinema-gold bg-cinema-gold/20'
                                      : 'border-cinema-silver/20 hover:border-cinema-silver/40'
                                  }`}
                                >
                                  <div className={`w-full h-8 rounded bg-gradient-to-r ${theme.color}`} />
                                  <p className="text-xs text-cinema-silver mt-2">{theme.name}</p>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Time Tab */}
                  {activeTab === 'time' && (
                    <motion.div
                      key="time"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Time & Duration Settings</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-cinema-silver font-medium mb-2">Duration Limit (hours)</label>
                            <select
                              value={settings.durationLimit}
                              onChange={(e) => updateSetting('durationLimit', parseInt(e.target.value))}
                              className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver"
                            >
                              <option value={0}>Unlimited</option>
                              <option value={1}>1 hour</option>
                              <option value={2}>2 hours</option>
                              <option value={4}>4 hours</option>
                              <option value={8}>8 hours</option>
                              <option value={24}>24 hours</option>
                            </select>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Auto-end When Empty</label>
                              <p className="text-cinema-silver/60 text-sm">End room when last participant leaves</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.autoEndWhenEmpty}
                              onChange={(e) => updateSetting('autoEndWhenEmpty', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-cinema-silver font-medium mb-2">Scheduled Start</label>
                              <input
                                type="datetime-local"
                                value={settings.scheduledStart || ''}
                                onChange={(e) => updateSetting('scheduledStart', e.target.value)}
                                className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver"
                              />
                            </div>
                            <div>
                              <label className="block text-cinema-silver font-medium mb-2">Scheduled End</label>
                              <input
                                type="datetime-local"
                                value={settings.scheduledEnd || ''}
                                onChange={(e) => updateSetting('scheduledEnd', e.target.value)}
                                className="w-full px-3 py-2 bg-cinema-silver/10 border border-cinema-silver/20 rounded-lg text-cinema-silver"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Advanced Tab */}
                  {activeTab === 'advanced' && (
                    <motion.div
                      key="advanced"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-xl font-bold text-cinema-silver mb-4">Advanced Features</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Breakout Rooms</label>
                              <p className="text-cinema-silver/60 text-sm">Allow creating smaller discussion groups</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.breakoutRooms}
                              onChange={(e) => updateSetting('breakoutRooms', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Polls & Q&A</label>
                              <p className="text-cinema-silver/60 text-sm">Enable interactive polls and questions</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.pollsEnabled}
                              onChange={(e) => updateSetting('pollsEnabled', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Whiteboard</label>
                              <p className="text-cinema-silver/60 text-sm">Collaborative drawing and notes</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.whiteboardEnabled}
                              onChange={(e) => updateSetting('whiteboardEnabled', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Hand Raising</label>
                              <p className="text-cinema-silver/60 text-sm">Participants can raise hands to speak</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.handRaising}
                              onChange={(e) => updateSetting('handRaising', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <label className="text-cinema-silver font-medium">Mute on Entry</label>
                              <p className="text-cinema-silver/60 text-sm">Automatically mute participants when they join</p>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.muteOnEntry}
                              onChange={(e) => updateSetting('muteOnEntry', e.target.checked)}
                              className="rounded border-cinema-silver/20"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer */}
            <motion.div
              className="flex items-center justify-between p-8 border-t border-cinema-silver/20 bg-gradient-to-r from-cinema-black/20 to-transparent"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.div
                className="text-sm text-cinema-silver/60"
                whileHover={{ scale: 1.02 }}
              >
                Changes will be applied immediately
              </motion.div>
              <div className="flex items-center space-x-4">
                <Button
                  variant="secondary"
                  onClick={onClose}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSave}
                  className="shadow-neon px-8 py-3 bg-gradient-to-r from-cinema-purple to-cinema-blue hover:from-cinema-purple-bright hover:to-cinema-blue-bright"
                  whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(124, 58, 237, 0.4)" }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="flex items-center space-x-2">
                    <span>Save Settings</span>
                    <motion.span
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      ✨
                    </motion.span>
                  </span>
                </Button>
              </div>
            </motion.div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default RoomSettingsModal;