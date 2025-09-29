import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import apiService from '../services/apiService';
import { subscribeToRoomMessages, unsubscribeFromRoomMessages } from '../services/supabaseClient';

import VideoGrid from '../components/room/VideoGrid';
import Chat from '../components/room/Chat';
import Whiteboard from '../components/room/Whiteboard';
import Polls from '../components/room/Polls';
import RoomControls from '../components/room/RoomControls';
import RoomSettingsModal from '../components/ui/RoomSettingsModal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

import { useMediaQuery } from '../hooks/useCommon';

// eslint-disable-next-line react/display-name
const BackIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ConnectionStatusIcon = ({ status }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'connecting':
        return (
          <motion.div
            className="w-3 h-3 bg-yellow-400 rounded-full"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        );
      case 'connected':
        return (
          <motion.div
            className="w-3 h-3 bg-green-400 rounded-full"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        );
      case 'error':
        return <div className="w-3 h-3 bg-red-400 rounded-full" />;
      default:
        return <div className="w-3 h-3 bg-gray-400 rounded-full" />;
    }
  };

  return getStatusIcon();
};

function RoomPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 768px)');

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(!isMobile);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [permissionErrors, setPermissionErrors] = useState([]);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showRoomWelcome, setShowRoomWelcome] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showPolls, setShowPolls] = useState(false);

  // Room Settings State
  const [roomSettings, setRoomSettings] = useState({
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

    // Time Settings
    durationLimit: 0,
    autoEndWhenEmpty: false,
    scheduledStart: null,
    scheduledEnd: null,

    // Advanced Settings
    breakoutRooms: false,
    pollsEnabled: false,
    whiteboardEnabled: false,
    handRaising: true,
    muteOnEntry: false,
  });

  const localStreamRef = useRef(null);
  const peersRef = useRef([]);
  const socketRef = useRef(null);
  const screenStreamRef = useRef(null);
  const messageSubscriptionRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    let isInitialized = false;

    const initializeRoom = async () => {
      try {
        if (!isMounted || isInitialized) return;

        setLoading(true);

        const token = localStorage.getItem('supabase.auth.token');
        if (!token) {
          navigate('/auth');
          return;
        }

        let userData;
        try {
          userData = await apiService.getCurrentUser();
          if (!isMounted) return;
          setUser(userData);
        } catch (error) {
          localStorage.removeItem('supabase.auth.token');
          navigate('/auth');
          return;
        }

        let roomData;
        try {
          roomData = await apiService.getRoom(roomId);
          if (!isMounted) return;
        } catch (error) {
          toast.error('Failed to load room');
          return;
        }

        if (!roomData || !roomData.success) {
          toast.error('Room not found');
          navigate('/');
          return;
        }

        if (!isMounted) return;
        setRoom(roomData.room);

        // Load room settings from backend if available
        try {
          // For now, settings are stored in room_settings table, but we'll load defaults
          // In future, we can add an API endpoint to fetch room settings
          console.log('Room settings loaded with defaults');
        } catch (error) {
          console.warn('Failed to load room settings:', error);
        }

        const setupMediaStream = async () => {
          if (!isMounted) return;

          const getMediaErrorMessage = (error) => {
            switch (error.name) {
              case 'NotAllowedError':
                return 'Camera/microphone access denied. Please allow permissions and refresh.';
              case 'NotFoundError':
                return 'No camera or microphone found.';
              case 'NotSupportedError':
                return 'Browser does not support media access.';
              case 'OverconstrainedError':
                return 'Camera/microphone constraints not supported.';
              default:
                return 'Failed to access camera/microphone.';
            }
          };
          try {
            const constraints = {
              video: {
                width: { ideal: 1920, min: 1280 }, // 1080p ideal, 720p minimum
                height: { ideal: 1080, min: 720 },
                frameRate: { ideal: 30, min: 24 }, // 30fps ideal, 24fps minimum
                facingMode: 'user', // Use front camera by default
                aspectRatio: 16/9, // 16:9 aspect ratio
              },
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
                sampleRate: 48000, // High-quality audio sampling
                channelCount: 2 // Stereo audio
              }
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (!isMounted) {
              stream.getTracks().forEach(track => track.stop());
              return;
            }

            localStreamRef.current = stream;

            // Apply default media settings
            if (!roomSettings.defaultAudioOn) {
              const audioTrack = stream.getAudioTracks()[0];
              if (audioTrack) {
                audioTrack.enabled = false;
                setIsAudioEnabled(false);
              }
            }

            if (!roomSettings.defaultVideoOn) {
              const videoTrack = stream.getVideoTracks()[0];
              if (videoTrack) {
                videoTrack.enabled = false;
                setIsVideoEnabled(false);
              }
            }

            // Apply HD quality settings
            if (roomSettings.hdQuality) {
              const videoTrack = stream.getVideoTracks()[0];
              if (videoTrack) {
                const constraints = {
                  width: { ideal: 1920, min: 1280 },
                  height: { ideal: 1080, min: 720 },
                  frameRate: { ideal: 30, min: 24 }
                };
                videoTrack.applyConstraints(constraints).catch(err =>
                  console.warn('Could not apply HD constraints:', err)
                );
              }
            }

            setParticipants(prev => [
              ...prev.filter(p => !p.isLocal),
              {
                id: 'local',
                user: userData,
                stream: stream,
                isLocal: true,
                isMuted: !roomSettings.defaultAudioOn,
                isVideoOff: !roomSettings.defaultVideoOn,
                isScreenShare: false
              }
            ]);
          } catch (error) {
            const errorMsg = getMediaErrorMessage(error);
            setPermissionErrors(prev => [...prev, errorMsg]);
            toast.error(errorMsg);
          }
        };

        const loadMessages = async () => {
          if (!isMounted) return;
          try {
            const data = await apiService.getRoomMessages(roomId);
            if (data.success && data.messages) {
              // Transform messages to include user data
              const messagesWithUsers = data.messages.map(msg => ({
                id: msg.id,
                content: msg.content,
                user: msg.user || {
                  id: msg.sender_id,
                  name: 'User',
                  email: 'user@example.com'
                },
                created_at: msg.timestamp
              }));
              setMessages(messagesWithUsers);
            }
          } catch (error) {
            console.warn('Failed to load messages:', error);
            setMessages([]);
          }
        };

        const initializeWebSocket = async () => {
          if (!isMounted) return;
          setConnectionStatus('connected');
        };

        await setupMediaStream();
        await initializeWebSocket();
        await loadMessages();

        if (!isMounted) return;
        setConnectionStatus('connected');
        isInitialized = true;

        // Show room welcome message if configured
        if (roomSettings.welcomeMessage && roomSettings.welcomeMessage.trim()) {
          setShowRoomWelcome(true);
          setTimeout(() => setShowRoomWelcome(false), 5000); // Hide after 5 seconds
        }

        toast.success('🎉 Successfully joined the room!');
      } catch (error) {
        if (isMounted) {
          setConnectionStatus('error');
          toast.error('Failed to join room');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeRoom();

    return () => {
      isMounted = false;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (socketRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        socketRef.current.disconnect();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
      peersRef.current.forEach(peer => {
        if (peer.peer) peer.peer.destroy();
      });
    };
  }, [roomId, navigate, roomSettings.defaultAudioOn, roomSettings.defaultVideoOn, roomSettings.hdQuality, roomSettings.welcomeMessage]);

  useEffect(() => {
    if (isMobile) {
      setShowChat(false);
    }
  }, [isMobile]);

  // Subscribe to realtime messages
  useEffect(() => {
    if (roomId) {
      const handleNewMessage = async (newMessage) => {
        // Don't show own messages from realtime (they are added optimistically)
        if (user && newMessage.sender_id === user.id) return;

        try {
          // Try to fetch user data for the sender
          let senderUser = {
            id: newMessage.sender_id,
            name: 'User',
            email: 'user@example.com'
          };

          // If we have a valid user session, try to get user data
          if (user && user.id !== newMessage.sender_id) {
            try {
              // For now, use generic data, but in future we could fetch user data
              senderUser = {
                id: newMessage.sender_id,
                name: 'Participant',
                email: 'participant@example.com'
              };
            } catch (error) {
              console.warn('Failed to fetch sender user data:', error);
            }
          }

          const messageWithUser = {
            id: newMessage.id,
            content: newMessage.content,
            user: senderUser,
            created_at: newMessage.timestamp
          };

          setMessages(prev => {
            const exists = prev.some(msg => msg.id === newMessage.id);
            if (!exists) {
              return [...prev, messageWithUser];
            }
            return prev;
          });
        } catch (error) {
          console.error('Error processing realtime message:', error);
        }
      };

      messageSubscriptionRef.current = subscribeToRoomMessages(roomId, handleNewMessage);

      return () => {
        if (messageSubscriptionRef.current) {
          unsubscribeFromRoomMessages(messageSubscriptionRef.current);
          messageSubscriptionRef.current = null;
        }
      };
    }
  }, [roomId, user]);






  const handleToggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);

        setParticipants(prev =>
          prev.map(p => p.isLocal ? { ...p, isMuted: !audioTrack.enabled } : p)
        );
        
        toast.success(audioTrack.enabled ? '🎤 Microphone on' : '🔇 Microphone off');
      }
    }
  }, []);

  const handleToggleVideo = useCallback(async () => {
    try {
      console.log('Toggling video, current state:', isVideoEnabled);
      const newVideoEnabled = !isVideoEnabled;

      if (newVideoEnabled) {
        // Turn camera ON
        console.log('Turning camera ON');

        // Check if we already have a stream
        if (!localStreamRef.current) {
          console.error('No local stream available');
          toast.error('Camera not available. Please refresh the page.');
          return;
        }

        const videoTrack = localStreamRef.current.getVideoTracks()[0];
        if (videoTrack) {
          // Enable existing video track
          console.log('Enabling existing video track');
          videoTrack.enabled = true;
        } else {
          // Get new video stream
          console.log('Getting new video stream');
          const constraints = {
            video: {
              width: { ideal: 1920, min: 1280 },
              height: { ideal: 1080, min: 720 },
              frameRate: { ideal: 30, min: 24 },
              facingMode: 'user',
              aspectRatio: 16/9,
            }
          };

          const videoStream = await navigator.mediaDevices.getUserMedia(constraints);
          const newVideoTrack = videoStream.getVideoTracks()[0];

          // Create new stream with existing audio tracks and new video track
          console.log('Creating new stream with video track');
          const newStream = new MediaStream();

          // Add existing audio tracks
          const existingAudioTracks = localStreamRef.current.getAudioTracks();
          existingAudioTracks.forEach(track => newStream.addTrack(track));

          // Add new video track
          newStream.addTrack(newVideoTrack);

          // Replace the local stream
          localStreamRef.current = newStream;

          // Update participants with new stream
          setParticipants(prev =>
            prev.map(p => p.isLocal ? { ...p, stream: newStream } : p)
          );

          // Stop the temporary stream but keep the track
          videoStream.getTracks().forEach(track => {
            if (track !== newVideoTrack) {
              track.stop();
            }
          });
        }
      } else {
        // Turn camera OFF
        console.log('Turning camera OFF');
        if (localStreamRef.current) {
          const videoTrack = localStreamRef.current.getVideoTracks()[0];
          if (videoTrack) {
            videoTrack.enabled = false;
          } else {
            console.log('No video track to disable');
          }
        } else {
          console.log('No local stream to modify');
        }
      }

      // Update state immediately to prevent UI lag
      console.log('Updating state to:', newVideoEnabled);
      setIsVideoEnabled(newVideoEnabled);
      setParticipants(prev =>
        prev.map(p => p.isLocal ? { ...p, isVideoOff: !newVideoEnabled } : p)
      );

      toast.success(newVideoEnabled ? '📹 Camera on' : '📹 Camera off');
    } catch (error) {
      console.error('Camera toggle error:', error);
      toast.error(`Failed to toggle camera: ${error.message}`);
      // Don't change state on error to prevent inconsistent UI state
    }
  }, [isVideoEnabled]);

  const handleToggleScreenShare = useCallback(async () => {
    try {
      // Check if screen sharing is allowed by room settings
      if (!roomSettings.allowScreenShare) {
        toast.error('Screen sharing is disabled for this room');
        return;
      }

      if (isScreenSharing) {
        if (screenStreamRef.current) {
          screenStreamRef.current.getTracks().forEach(track => track.stop());
          screenStreamRef.current = null;
        }
        setIsScreenSharing(false);
        toast.success('🛑 Screen sharing stopped');
      } else {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });

        screenStreamRef.current = screenStream;
        setIsScreenSharing(true);

        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          screenStreamRef.current = null;
          toast('Screen sharing ended');
        };

        toast.success('🖥️ Screen sharing started');
      }
    } catch (error) {
      if (error.name === 'NotAllowedError') {
        toast.error('Screen sharing permission denied. Please allow access in your browser settings.');
      } else {
        toast.error('Failed to toggle screen sharing');
      }
    }
  }, [isScreenSharing, roomSettings.allowScreenShare]);

  const handleSendMessage = useCallback(async (messageContent) => {
    try {
      // Check if chat is enabled
      if (!roomSettings.chatEnabled) {
        toast.error('Chat is disabled for this room');
        return;
      }

      // Validate message content before sending
      if (!messageContent || messageContent.trim().length === 0) {
        toast.error('Message cannot be empty');
        return;
      }

      if (messageContent.length > 2000) {
        toast.error('Message is too long (max 2000 characters)');
        return;
      }

      // Check for emojis if not allowed
      if (!roomSettings.allowEmojis && /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(messageContent)) {
        toast.error('Emojis are not allowed in this room');
        return;
      }

      // Add optimistic message immediately
      const optimisticMessage = {
        id: `temp-${Date.now()}`,
        content: messageContent.trim(),
        user: user || { id: 'guest', name: 'You', email: 'guest@example.com' },
        created_at: new Date().toISOString(),
        isOptimistic: true
      };
      setMessages(prev => [...prev, optimisticMessage]);

      const result = await apiService.sendMessage(roomId, messageContent);

      if (result && !result.error) {
        // Replace optimistic message with real message
        setMessages(prev => prev.map(msg =>
          msg.id === optimisticMessage.id
            ? { ...msg, id: result.message?.id || msg.id, isOptimistic: false }
            : msg
        ));
      } else {
        // Remove optimistic message on failure
        setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));
        throw new Error(result?.error || 'Failed to send message');
      }

    } catch (error) {
      console.error('Message send error:', error);
      toast.error(error.message || 'Failed to send message');
    }
  }, [roomId, user, roomSettings.chatEnabled, roomSettings.allowEmojis]);

  const handleLeaveRoom = useCallback(() => {
    toast.success('👋 Left the room');
    navigate('/home');
  }, [navigate]);

  const handleShowSettings = useCallback(() => {
    setShowSettingsModal(true);
  }, []);

  const applySettingsChanges = useCallback((newSettings) => {
    console.log('Applying room settings changes:', newSettings);

    // Apply chat settings
    if (!newSettings.chatEnabled) {
      // Disable chat functionality
      setShowChat(false);
      toast('Chat has been disabled for this room');
    } else if (roomSettings.chatEnabled !== newSettings.chatEnabled) {
      // Re-enable chat if it was disabled
      toast('Chat has been enabled for this room');
    }

    // Apply media settings
    if (!newSettings.allowScreenShare && isScreenSharing) {
      // Stop screen sharing if disabled
      handleToggleScreenShare();
      toast.warning('Screen sharing has been disabled');
    }

    // Apply audio setting immediately
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        const desiredAudioEnabled = !!newSettings.defaultAudioOn;
        if (audioTrack.enabled !== desiredAudioEnabled) {
          audioTrack.enabled = desiredAudioEnabled;
          setIsAudioEnabled(desiredAudioEnabled);
          setParticipants(prev =>
            prev.map(p => p.isLocal ? { ...p, isMuted: !desiredAudioEnabled } : p)
          );
          toast(desiredAudioEnabled ? 'Microphone enabled by default' : 'Microphone disabled by default');
        }
      }

      // Apply video setting immediately
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      const desiredVideoEnabled = !!newSettings.defaultVideoOn;
      if (videoTrack) {
        if (videoTrack.enabled !== desiredVideoEnabled) {
          videoTrack.enabled = desiredVideoEnabled;
          setIsVideoEnabled(desiredVideoEnabled);
          setParticipants(prev =>
            prev.map(p => p.isLocal ? { ...p, isVideoOff: !desiredVideoEnabled } : p)
          );
          toast(desiredVideoEnabled ? 'Camera enabled by default' : 'Camera disabled by default');
        }

        // Apply HD constraints if requested
        if (newSettings.hdQuality && roomSettings.hdQuality !== newSettings.hdQuality) {
          const constraints = {
            width: { ideal: 1920, min: 1280 },
            height: { ideal: 1080, min: 720 },
            frameRate: { ideal: 30, min: 24 }
          };
          videoTrack.applyConstraints(constraints).catch(err =>
            console.warn('Could not apply HD constraints:', err)
          );
          toast('HD quality enabled');
        }
      }
    }

    // Apply whiteboard settings
    if (newSettings.whiteboardEnabled !== roomSettings.whiteboardEnabled) {
      setShowWhiteboard(newSettings.whiteboardEnabled);
      toast(newSettings.whiteboardEnabled ? 'Whiteboard enabled' : 'Whiteboard disabled');
    }

    // Apply polls settings
    if (newSettings.pollsEnabled !== roomSettings.pollsEnabled) {
      setShowPolls(newSettings.pollsEnabled);
      toast(newSettings.pollsEnabled ? 'Polls enabled' : 'Polls disabled');
    }

    // Apply appearance settings
    if (newSettings.roomName && newSettings.roomName !== room?.name) {
      // Update room name display
      setRoom(prev => prev ? { ...prev, name: newSettings.roomName } : prev);
      toast.success('Room name updated');
    }

    if (newSettings.welcomeMessage && newSettings.welcomeMessage !== roomSettings.welcomeMessage) {
      // Show welcome message if changed
      setShowRoomWelcome(true);
      setTimeout(() => setShowRoomWelcome(false), 5000);
    }

    // Apply participant limits
    if (participants.length > newSettings.maxParticipants) {
      toast.warning(`Room capacity reduced to ${newSettings.maxParticipants} participants`);
    }

    // Apply mute on entry
    if (newSettings.muteOnEntry && roomSettings.muteOnEntry !== newSettings.muteOnEntry) {
      // Mute all participants
      setParticipants(prev =>
        prev.map(p => ({ ...p, isMuted: true }))
      );
      toast('All participants muted on entry');
    }

    // Apply background theme
    if (newSettings.backgroundTheme && newSettings.backgroundTheme !== roomSettings.backgroundTheme) {
      toast(`Background theme changed to ${newSettings.backgroundTheme}`);
    }
  }, [room, participants.length, isScreenSharing, handleToggleScreenShare, roomSettings]);

  const handleSaveSettings = useCallback((newSettings) => {
    // Update local room settings state
    setRoomSettings(newSettings);

    // Apply immediate settings changes
    applySettingsChanges(newSettings);

    // Save to backend (placeholder for now)
    console.log('Saving room settings:', newSettings);
    toast.success('Room settings updated successfully!');
  }, [applySettingsChanges]);

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">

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
                  <motion.div
                    className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-display font-bold text-cinema-silver">Joining Room...</h2>
                  <p className="text-cinema-silver/80 text-lg">
                    Setting up your camera and microphone
                  </p>
                </div>

                <motion.div
                  className="space-y-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                >
                  <div className="flex items-center justify-center space-x-2 text-sm text-cinema-silver/60">
                    <motion.div
                      className="w-2 h-2 bg-cinema-purple rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-cinema-blue rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-cinema-gold rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>

                  <div className="text-center space-y-2">
                    <p className="text-xs text-cinema-silver/50">Please allow camera and microphone access</p>
                    <p className="text-xs text-cinema-silver/40">This may take a few moments...</p>
                  </div>
                </motion.div>
              </motion.div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue">

        <div className="flex items-center justify-center min-h-screen p-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md"
          >
            <Card variant="immersive" size="lg" glow className="text-center space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-500/5 rounded-full blur-lg"></div>

              <motion.div
                className="relative z-10 space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <motion.div
                  className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto shadow-red-500/50"
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-display font-bold text-cinema-silver">Connection Failed</h2>
                  <p className="text-cinema-silver/80 text-lg">
                    Unable to join the room. Please check your connection and try again.
                  </p>
                </div>

                {permissionErrors.length > 0 && (
                  <motion.div
                    className="text-left space-y-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                  >
                    <h3 className="font-semibold text-red-400 text-lg">Issues Detected:</h3>
                    <ul className="text-sm text-red-300 space-y-2">
                      {permissionErrors.map((error, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="text-red-400 mt-1">•</span>
                          <span>{error}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}

                <div className="space-y-3 pt-4">
                  <Button
                    variant="glow"
                    fullWidth
                    onClick={() => window.location.reload()}
                    className="shadow-neon"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🔄 Try Again
                  </Button>
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => navigate('/')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🏠 Go Home
                  </Button>
                </div>

                <motion.div
                  className="text-center pt-4 border-t border-cinema-silver/10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 0.5 }}
                >
                  <div className="flex items-center justify-center space-x-6 text-xs text-cinema-silver/50">
                    <span className="flex items-center space-x-1">
                      <span>🔧</span>
                      <span>Check Permissions</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span>🌐</span>
                      <span>Stable Connection</span>
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  const getBackgroundClass = () => {
    const themes = {
      default: 'bg-gradient-to-br from-cinema-black via-cinema-deep-purple to-cinema-vibrant-blue',
      ocean: 'bg-gradient-to-br from-blue-900 to-blue-600',
      sunset: 'bg-gradient-to-br from-orange-900 to-pink-600',
      forest: 'bg-gradient-to-br from-green-900 to-green-600',
      purple: 'bg-gradient-to-br from-purple-900 to-purple-600',
      cinema: 'bg-gradient-to-br from-cinema-purple to-cinema-gold'
    };
    return themes[roomSettings.backgroundTheme] || themes.default;
  };

  return (
    <div className={`min-h-screen ${getBackgroundClass()} relative overflow-hidden flex flex-col`}>
      <div className="absolute inset-0 pointer-events-none hidden md:block">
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
        <motion.div
          className="absolute bottom-32 left-1/4 w-20 h-20 bg-cinema-gold/5 rounded-full blur-lg floating-element"
          animate={{
            x: [0, 20, -10, 0],
            y: [0, -20, 10, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
        <motion.div
          className="absolute bottom-20 right-1/3 w-16 h-16 bg-cinema-purple/8 rounded-full blur-lg floating-element"
          animate={{
            x: [0, -15, 25, 0],
            y: [0, 15, -25, 0],
            scale: [1, 0.7, 1.4, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-cinema-black/20 via-transparent to-cinema-purple/10 pointer-events-none" />

      <header className="relative z-20 p-3 md:p-4 flex justify-between items-center bg-gradient-to-r from-cinema-black/80 via-cinema-deep-purple/80 to-cinema-black/80 backdrop-blur-sm border-b border-cinema-silver/10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="text-cinema-silver hover:text-cinema-gold p-1.5 md:p-2 flex-shrink-0"
          >
            <BackIcon />
          </Button>
          <div className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1">
            <img
              src="/logo.jpg"
              alt="ChillTogether Logo"
              className="w-6 h-6 md:w-8 md:h-8 rounded-lg shadow-neon flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h1 className="text-base md:text-lg font-display font-bold text-cinema-silver truncate">
                {room?.name || 'Loading...'}
              </h1>
              <p className="text-xs text-cinema-silver/60 truncate">
                Room ID: {roomId}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-2 md:space-x-4 flex-shrink-0"
        >
          <div className="flex items-center space-x-1 md:space-x-2 text-xs md:text-sm text-cinema-silver/80">
            <ConnectionStatusIcon status={connectionStatus} />
            <span className="capitalize hidden sm:inline">{connectionStatus}</span>
          </div>
          <div className="flex items-center space-x-1 md:space-x-2 text-xs md:text-sm text-cinema-silver/80">
            <span>👥</span>
            <span className="hidden sm:inline">participant{participants.length !== 1 ? 's' : ''}</span>
            <span className="sm:hidden">{participants.length}</span>
          </div>

          {/* Desktop Chat Button */}
          {!isMobile && (
            <motion.button
              type="button"
              onClick={() => setShowChat(!showChat)}
              className={`relative w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 z-30 ${
                showChat
                  ? 'bg-gradient-to-r from-cinema-purple to-cinema-blue border-cinema-purple shadow-cinema-purple'
                  : 'bg-cinema-black/60 border-cinema-silver/30 hover:border-cinema-purple/50 hover:bg-cinema-purple/20'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={showChat ? 'Hide Chat' : 'Show Chat'}
            >
              <svg className="w-5 h-5 text-cinema-silver" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
              </svg>
              {messages.length > 0 && !showChat && (
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                >
                  {messages.length > 9 ? '9+' : messages.length}
                </motion.div>
              )}
            </motion.button>
          )}
        </motion.div>
      </header>

      <div className="flex-1 flex relative z-10">
        <motion.div
          className={`flex-1 flex flex-col ${(showChat || showWhiteboard || showPolls) ? 'mr-80' : ''} transition-all duration-500`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <VideoGrid
            participants={participants}
            localStream={localStreamRef.current}
            onToggleMute={handleToggleMute}
            onToggleVideo={handleToggleVideo}
          />
        </motion.div>

        <AnimatePresence>
          {(showChat || showWhiteboard || showPolls) && (
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="fixed right-0 top-0 bottom-32 w-80 z-20"
            >
              {showPolls ? (
                <Polls
                  isActive={roomSettings.pollsEnabled}
                  className="h-full"
                />
              ) : showWhiteboard ? (
                <Whiteboard
                  isActive={roomSettings.whiteboardEnabled}
                  className="h-full"
                />
              ) : (
                <Chat
                  messages={messages}
                  currentUser={user}
                  onSendMessage={handleSendMessage}
                  isConnected={connectionStatus === 'connected'}
                  allowFileSharing={roomSettings.fileSharing}
                  allowEmojis={roomSettings.allowEmojis}
                  className="h-full"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <RoomControls
        roomId={roomId}
        roomName={room?.name}
        participantCount={participants.length}
        isMuted={!isAudioEnabled}
        isVideoOff={!isVideoEnabled}
        isScreenSharing={isScreenSharing}
        isChatOpen={showChat}
        isWhiteboardOpen={showWhiteboard}
        isPollsOpen={showPolls}
        onToggleMute={handleToggleMute}
        onToggleVideo={handleToggleVideo}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleChat={() => {
          setShowChat(!showChat);
          if (!showChat && (showWhiteboard || showPolls)) {
            setShowWhiteboard(false);
            setShowPolls(false);
          }
        }}
        onToggleWhiteboard={() => {
          setShowWhiteboard(!showWhiteboard);
          if (!showWhiteboard && (showChat || showPolls)) {
            setShowChat(false);
            setShowPolls(false);
          }
        }}
        onTogglePolls={() => {
          setShowPolls(!showPolls);
          if (!showPolls && (showChat || showWhiteboard)) {
            setShowChat(false);
            setShowWhiteboard(false);
          }
        }}
        onLeaveRoom={handleLeaveRoom}
        onShowSettings={handleShowSettings}
      />

      {isMobile && (
        <motion.button
          type="button"
          className="fixed bottom-24 right-4 w-12 h-12 md:w-14 md:h-14 bg-gradient-to-r from-cinema-purple to-cinema-blue hover:from-cinema-purple-bright hover:to-cinema-blue-bright text-white rounded-full shadow-cinema-purple flex items-center justify-center z-40 border border-cinema-silver/20"
          onClick={() => setShowChat(!showChat)}
          whileHover={{ scale: 1.1, boxShadow: "0 0 25px rgba(124, 58, 237, 0.6)" }}
          whileTap={{ scale: 0.9 }}
          animate={{ boxShadow: ["0 0 15px rgba(124, 58, 237, 0.3)", "0 0 25px rgba(59, 130, 246, 0.3)", "0 0 15px rgba(124, 58, 237, 0.3)"] }}
          transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
        >
          <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a9.863 9.863 0 01-4.255-.949L5 20l1.395-3.72C5.512 15.042 5 13.574 5 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
          </svg>
          {messages.length > 0 && (
            <motion.div
              className="absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center border border-cinema-silver/20"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}
            >
              {messages.length > 9 ? '9+' : messages.length}
            </motion.div>
          )}
        </motion.button>
      )}

      <RoomSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onSave={handleSaveSettings}
        initialSettings={{
          ...roomSettings,
          roomName: room?.name || roomSettings.roomName || '',
        }}
      />

      {/* Room Welcome Message Overlay */}
      <AnimatePresence>
        {showRoomWelcome && roomSettings.welcomeMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowRoomWelcome(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Card variant="immersive" size="lg" glow className="text-center space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-cinema-purple/10 rounded-full blur-xl"></div>
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-cinema-blue/10 rounded-full blur-lg"></div>

                <motion.div
                  className="relative z-10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                >
                  <motion.div
                    className="w-16 h-16 bg-gradient-to-br from-cinema-purple-bright to-cinema-blue-bright rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple mb-4"
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <span className="text-2xl">🎉</span>
                  </motion.div>

                  <h3 className="text-xl font-display font-bold text-cinema-silver mb-3">
                    {roomSettings.welcomeMessage}
                  </h3>

                  {roomSettings.roomDescription && (
                    <p className="text-sm text-cinema-silver/80 leading-relaxed">
                      {roomSettings.roomDescription}
                    </p>
                  )}

                  <motion.button
                    type="button"
                    onClick={() => setShowRoomWelcome(false)}
                    className="mt-4 px-4 py-2 bg-cinema-purple/20 hover:bg-cinema-purple/30 text-cinema-silver rounded-lg transition-colors duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Continue
                  </motion.button>
                </motion.div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default RoomPage;
