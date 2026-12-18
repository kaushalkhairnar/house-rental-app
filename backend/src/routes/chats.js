const express = require('express');
const { readDb, updateDb } = require('../data/store');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/chats
router.get('/', optionalAuth, (req, res) => {
  const db = readDb();
  const chats = db.chats.filter((c) => c.userId === req.userId || !c.userId);
  return res.json({ chats });
});

// POST /api/chats/start
router.post('/start', optionalAuth, (req, res) => {
  const { agent, propertyId } = req.body || {};
  if (!agent || !agent.name) {
    return res.status(400).json({ error: 'Agent details are required.' });
  }

  const chat = updateDb((draft) => {
    const existing = draft.chats.find(
      (c) =>
        (c.userId === req.userId || !c.userId) &&
        (c.agentId === agent.id || c.name === agent.name)
    );
    if (existing) return existing;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newThread = {
      id: `chat-${Date.now()}`,
      userId: req.userId,
      agentId: agent.id || `agent-${Date.now()}`,
      name: agent.name,
      role: agent.role || 'Real Estate Agent',
      avatar: agent.avatar || '',
      online: true,
      lastMessage: 'Started a new conversation',
      lastTime: nowLabel,
      unreadCount: 0,
      propertyId,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'agent',
          text: `Hi! I'm ${agent.name}. How can I help you with this property?`,
          time: nowLabel,
          propertyId,
        },
      ],
    };

    draft.chats.unshift(newThread);
    return newThread;
  });

  return res.status(201).json({ chat });
});

// POST /api/chats/:id/messages
router.post('/:id/messages', optionalAuth, (req, res) => {
  const { text } = req.body || {};
  if (!text || !String(text).trim()) {
    return res.status(400).json({ error: 'Message text is required.' });
  }

  const result = updateDb((draft) => {
    const thread = draft.chats.find((c) => c.id === req.params.id);
    if (!thread) return null;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: String(text).trim(),
      time: nowLabel,
    };

    thread.messages.push(newMessage);
    thread.lastMessage = newMessage.text;
    thread.lastTime = nowLabel;
    return { message: newMessage, chat: thread };
  });

  if (!result) {
    return res.status(404).json({ error: 'Chat thread not found.' });
  }

  return res.status(201).json(result);
});

// DELETE /api/chats/:id
router.delete('/:id', optionalAuth, (req, res) => {
  const deleted = updateDb((draft) => {
    const before = draft.chats.length;
    draft.chats = draft.chats.filter((c) => c.id !== req.params.id);
    return draft.chats.length < before;
  });

  if (!deleted) {
    return res.status(404).json({ error: 'Chat thread not found.' });
  }

  return res.json({ deleted: true });
});

module.exports = router;
