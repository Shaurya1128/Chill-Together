import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../ui/Button';

const PollOption = ({ option, index, totalVotes, hasVoted, onVote, isSelected }) => {
  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;

  return (
    <motion.div
      className="mb-3"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <motion.button
        onClick={() => !hasVoted && onVote(option.id)}
        disabled={hasVoted}
        className={`w-full p-4 rounded-xl border-2 transition-all duration-300 text-left ${
          hasVoted
            ? isSelected
              ? 'bg-cinema-purple/30 border-cinema-purple shadow-cinema-purple/20'
              : 'bg-cinema-silver/10 border-cinema-silver/20'
            : 'bg-cinema-black/30 border-cinema-silver/20 hover:border-cinema-purple/50 hover:bg-cinema-purple/10'
        }`}
        whileHover={!hasVoted ? { scale: 1.02 } : {}}
        whileTap={!hasVoted ? { scale: 0.98 } : {}}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-cinema-silver font-medium">{option.text}</span>
          {hasVoted && (
            <span className="text-cinema-silver/70 text-sm">
              {option.votes} vote{option.votes !== 1 ? 's' : ''} ({percentage.toFixed(1)}%)
            </span>
          )}
        </div>

        {hasVoted && (
          <motion.div
            className="w-full bg-cinema-silver/20 rounded-full h-2 overflow-hidden"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <motion.div
              className="h-full bg-gradient-to-r from-cinema-purple to-cinema-blue rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ delay: 0.8, duration: 1, ease: "easeOut" }}
            />
          </motion.div>
        )}
      </motion.button>
    </motion.div>
  );
};

const CreatePollModal = ({ isOpen, onClose, onCreatePoll }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = () => {
    if (question.trim() && options.filter(opt => opt.trim()).length >= 2) {
      onCreatePoll({
        question: question.trim(),
        options: options.filter(opt => opt.trim()).map(text => ({ text: text.trim(), votes: 0 })),
        isAnonymous,
        createdAt: new Date().toISOString(),
        totalVotes: 0
      });
      // Reset form
      setQuestion('');
      setOptions(['', '']);
      setIsAnonymous(false);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-md bg-gradient-to-br from-cinema-slate/90 to-cinema-black/90 backdrop-blur-xl border border-cinema-silver/20 rounded-2xl p-6"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-cinema-silver">Create Poll</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-cinema-silver font-medium mb-2">Question</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What's your question?"
              className="w-full px-3 py-2 bg-cinema-black/50 border border-cinema-silver/20 rounded-lg text-cinema-silver placeholder-cinema-silver/50 focus:outline-none focus:ring-2 focus:ring-cinema-purple/50"
            />
          </div>

          <div>
            <label className="block text-cinema-silver font-medium mb-2">Options</label>
            <div className="space-y-2">
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-3 py-2 bg-cinema-black/50 border border-cinema-silver/20 rounded-lg text-cinema-silver placeholder-cinema-silver/50 focus:outline-none focus:ring-2 focus:ring-cinema-purple/50"
                  />
                  {options.length > 2 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveOption(index)}
                      className="text-red-400 hover:text-red-300"
                    >
                      🗑️
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {options.length < 6 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleAddOption}
                className="mt-2"
              >
                + Add Option
              </Button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="anonymous"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-cinema-silver/20"
            />
            <label htmlFor="anonymous" className="text-cinema-silver/70 text-sm">
              Anonymous poll
            </label>
          </div>
        </div>

        <div className="flex space-x-3 mt-6">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!question.trim() || options.filter(opt => opt.trim()).length < 2}
            className="flex-1"
          >
            Create Poll
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Polls = ({ isActive = false, className = '' }) => {
  const [polls, setPolls] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [votedPolls, setVotedPolls] = useState(new Set());

  const handleCreatePoll = (newPoll) => {
    const pollWithId = {
      ...newPoll,
      id: Date.now().toString(),
      options: newPoll.options.map((opt, index) => ({
        ...opt,
        id: `${Date.now()}-${index}`
      }))
    };
    setPolls(prev => [pollWithId, ...prev]);
  };

  const handleVote = (pollId, optionId) => {
    setPolls(prev => prev.map(poll => {
      if (poll.id === pollId) {
        const updatedOptions = poll.options.map(option =>
          option.id === optionId
            ? { ...option, votes: option.votes + 1 }
            : option
        );
        return {
          ...poll,
          options: updatedOptions,
          totalVotes: poll.totalVotes + 1
        };
      }
      return poll;
    }));
    setVotedPolls(prev => new Set([...prev, pollId]));
  };

  if (!isActive) {
    return (
      <motion.div
        className={`flex items-center justify-center h-full bg-gradient-to-br from-cinema-slate/20 to-cinema-black/40 backdrop-blur-xl border border-cinema-silver/10 rounded-2xl ${className}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center space-y-4">
          <motion.div
            className="w-16 h-16 bg-gradient-to-br from-cinema-purple to-cinema-blue rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple"
            whileHover={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.5 }}
          >
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </motion.div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-cinema-silver">Polls</h3>
            <p className="text-cinema-silver/70">Enable polls in room settings to create interactive polls</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`flex flex-col h-full bg-gradient-to-br from-cinema-slate/20 to-cinema-black/40 backdrop-blur-xl border border-cinema-silver/10 rounded-2xl ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <motion.div
        className="flex items-center justify-between p-4 border-b border-cinema-silver/20"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="font-bold text-cinema-silver text-lg">Polls</h3>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2"
        >
          + Create Poll
        </Button>
      </motion.div>

      {/* Polls List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        <AnimatePresence>
          {polls.length === 0 ? (
            <motion.div
              className="text-center py-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-cinema-silver/70 mb-4">📊</div>
              <p className="text-cinema-silver/70">No polls yet. Create your first poll!</p>
            </motion.div>
          ) : (
            polls.map((poll, pollIndex) => (
              <motion.div
                key={poll.id}
                className="bg-cinema-black/20 rounded-xl p-4 border border-cinema-silver/10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: pollIndex * 0.1 }}
              >
                <div className="mb-4">
                  <h4 className="text-cinema-silver font-semibold text-lg mb-2">{poll.question}</h4>
                  <div className="flex items-center space-x-4 text-sm text-cinema-silver/60">
                    <span>{poll.totalVotes} vote{poll.totalVotes !== 1 ? 's' : ''}</span>
                    {poll.isAnonymous && <span>Anonymous</span>}
                  </div>
                </div>

                <div className="space-y-2">
                  {poll.options.map((option, optionIndex) => (
                    <PollOption
                      key={option.id}
                      option={option}
                      index={optionIndex}
                      totalVotes={poll.totalVotes}
                      hasVoted={votedPolls.has(poll.id)}
                      onVote={(optionId) => handleVote(poll.id, optionId)}
                      isSelected={false} // You could track which option was selected
                    />
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Create Poll Modal */}
      <CreatePollModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreatePoll={handleCreatePoll}
      />
    </motion.div>
  );
};

export default Polls;