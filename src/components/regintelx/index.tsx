'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Button from '../ui/Button';
import { Input } from '../ui/input';
import { useChat } from '@ai-sdk/react';
// import nomark from 'nomark';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { v4 as uuidv4 } from 'uuid';
import Image from 'next/image';
import { Clock } from 'lucide-react';
import './index.css';
import { logChatActivity, logChatRunActivity, logChatViewActivity } from '@/lib/activity-logger';

interface Message {
  id?: number;
  text: string;
  sender: 'user' | 'ai';
  date: string;
  metadata?: any[];
  tldr?: string;
  type?: string;
  originalmessage?: string;
}

interface Session {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export default function RegIntelXPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [compareToggle, setCompareToggle] = useState<boolean>(false);
  const [showHero, setShowHero] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [currentSessionTitle, setCurrentSessionTitle] = useState('New Chat');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Add a ref to store the current session ID
  const currentSessionIdRef = useRef<string | null>(null);
  
  // Add a ref to track if question has been processed to prevent duplicate calls
  const questionProcessedRef = useRef<boolean>(false);

  // Use useChat hook with streaming enabled
  const { messages, input, handleInputChange, handleSubmit, isLoading, append, setMessages, stop } =
    useChat({
      api: 'https://api.digitalregintel.com/api/v1/assistant',
      maxSteps: 1,
      headers: {
        'Content-Type': 'application/json',
      },
      // Handle streaming responses
      onFinish: async (message) => {
        // Save the AI response to database
        if (currentSessionIdRef.current && user && message.role === 'assistant') {
          try {
            const token = localStorage.getItem('access_token');
            await fetch('/api/chat/messages', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                session_id: currentSessionIdRef.current,
                user_id: user.id,
                role: 'ai',
                content: message.content,
                tldr: null,
                metadata: null,
              }),
            });
          } catch (error) {
            console.error('Error saving AI message:', error);
          }
        }
      },
      // Handle errors during streaming
      onError: (error) => {
      },
      // Add debugging
      onResponse: (response) => {
      },
    });

  // Initialize user and profile
  useEffect(() => {
    const getUser = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // Fetch user profile data including profile image
        try {
          const token = localStorage.getItem('access_token');
          const response = await fetch(`/api/user/profile?userId=${userData.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          if (response.ok) {
            const profileData = await response.json();
            setUserProfile(profileData);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
        }
      } else {
        setErrorMessage('Please log in to use DigitalReg GPT.');
      }
    };
    getUser();
  }, []);

  // Fetch sessions for the user
  useEffect(() => {
    if (!user) return;

    if (searchParams.get('newChat') == 'true') handleNewChat();

    if (searchParams.get('viewAll') == 'true') setShowHistory(true);
    else setShowHistory(false);

    // Handle auto-passing question from dashboard
    const questionParam = searchParams.get('question');
    if (questionParam && !questionProcessedRef.current) {
      // Auto-submit the question when it's passed from dashboard
      questionProcessedRef.current = true; // Mark as processed to prevent duplicate calls
      handleQuestionClick(decodeURIComponent(questionParam));
      return;
    }

    const fetchSessions = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/chat/sessions?userId=${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          setErrorMessage('Failed to fetch chat sessions. Please try again.');
          return;
        }

        const data = await response.json();
        // Map session_id to id for frontend compatibility
        const mappedData = (data || []).map((session: any) => ({
          ...session,
          id: session.session_id || session._id, // Use session_id if available, fallback to _id
        }));
        setSessions(mappedData);

        // Check for sessionId in URL first, then localStorage
        const sessionIdFromUrl = searchParams.get('sessionId');
        if (sessionIdFromUrl) {
          setIsLoadingSession(true);
          // If the sessionId is already the current session, don't re-validate
          // This prevents issues when we just created the session
          if (sessionIdFromUrl === currentSessionIdRef.current) {
            setIsLoadingSession(false);
            return;
          }

          const sessionExists = mappedData?.some((session: any) => session.id === sessionIdFromUrl);
          if (sessionExists) {
            setCurrentSessionId(sessionIdFromUrl);
            currentSessionIdRef.current = sessionIdFromUrl;
            await loadMessagesForSession(sessionIdFromUrl);
          } else {
            setErrorMessage('Session not found or you do not have access to it.');
            router.replace('/regintelx');
          }
          setIsLoadingSession(false);
        } else {
          const savedSessionId = localStorage.getItem('currentSessionId');
          if (savedSessionId) {
            const sessionExists = mappedData?.some((session: any) => session.id === savedSessionId);
            if (sessionExists) {
              setCurrentSessionId(savedSessionId);
              currentSessionIdRef.current = savedSessionId;
              loadMessagesForSession(savedSessionId);
            } else {
              localStorage.removeItem('currentSessionId');
            }
          }
        }
      } catch (error) {
        console.error('Error fetching sessions:', error);
      }
    };

    fetchSessions();
  }, [user, searchParams, router]);

  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem('currentSessionId', currentSessionId);
    } else {
      localStorage.removeItem('currentSessionId');
    }
  }, [currentSessionId]);

  // const scrollToBottom = () => {
  //   messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  // };

  // useEffect(() => {
  //   scrollToBottom();
  // }, [messages]);

  const createNewSession = async (message: string) => {
    if (!user) {
      setErrorMessage('User not authenticated. Please log in.');
      return null;
    }

    const chatId = uuidv4();
    const sessionTitle = message.slice(0, 30) || 'New Chat';

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: chatId,
          user_id: user.id,
          title: sessionTitle,
        }),
      });

      if (!response.ok) {
        setErrorMessage('Failed to create new chat session. Please try again.');
        return null;
      }

      const newSession = await response.json();
      // Map session_id to id for frontend compatibility
      const mappedSession = {
        ...newSession,
        id: newSession.session_id || newSession._id,
      };
      setCurrentSessionId(chatId);
      currentSessionIdRef.current = chatId;
      setCurrentSessionTitle(sessionTitle);
      setSessions((prev: any) => [mappedSession, ...prev]);
      localStorage.setItem('currentSessionId', chatId);
    } catch (error) {
      setErrorMessage('Failed to create new chat session. Please try again.');
      console.error('Error creating session:', error);
      return null;
    }

    // Update URL to include new sessionId
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('sessionId', chatId);
    router.replace(currentUrl.toString(), { scroll: false });

    return chatId;
  };

  const handleQuestionClick = async (question: string) => {
    if (isLoading) return; // Prevent clicking when loading

    // Hide hero section once user starts chatting
    setShowHero(false);

    let sessionId = currentSessionId;

    // Create new session if none exists
    if (!sessionId) {
      sessionId = await createNewSession(question);
      if (!sessionId) return; // Exit if session creation failed
    }

    // Prepare the message with context about compare toggle
    let messageContent = question;
    if (compareToggle) {
      messageContent = `${question} (Please compare laws across different jurisdictions)`;
    }

    // Save user message to database
    if (sessionId && user) {
      try {
        const token = localStorage.getItem('access_token');
        await fetch('/api/chat/messages', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: sessionId,
            user_id: user.id,
            role: 'user',
            content: messageContent,
            tldr: null,
            metadata: null,
          }),
        });

        // Log chat activity
        await logChatActivity(user.id, sessionId, question);
      } catch (error) {
        console.error('Error saving user message:', error);
      }
    }

    // Use append to send the message programmatically
    await append({
      role: 'user',
      content: messageContent,
    });
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend) return;

    // Hide hero section once user starts chatting
    setShowHero(false);

    let sessionId = currentSessionId;

    // Create new session if none exists
    if (!sessionId) {
      sessionId = await createNewSession(textToSend);
      if (!sessionId) return; // Exit if session creation failed
    }

    // Prepare the message with context about compare toggle
    let messageContent = textToSend;
    if (compareToggle) {
      messageContent = `${textToSend} (Please compare laws across different jurisdictions)`;
    }

    // Save user message to database
    if (sessionId && user) {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('/api/chat/messages', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: sessionId,
            user_id: user.id,
            role: 'user',
            content: messageContent,
            tldr: null,
            metadata: null,
          }),
        });

        if (!response.ok) {
          console.error('Error saving user message');
        }

        // Log chat activity
        await logChatActivity(user.id, sessionId, textToSend);
        
        // Log chat run activity
        // await logChatRunActivity(user.id, sessionId, textToSend);
      } catch (error) {
        console.error('Error saving user message:', error);
      }
    }

    // Use handleSubmit instead of manual append
    const formData = new FormData();
    formData.append('message', messageContent);

    // Create a synthetic event for handleSubmit
    const syntheticEvent = {
      preventDefault: () => { },
      currentTarget: {
        elements: {
          message: { value: messageContent },
        },
      },
    } as any;

    handleSubmit(syntheticEvent);
  };

  const loadMessagesForSession = async (sessionId: string) => {
    setErrorMessage(null);
    setCurrentSessionId(sessionId);
    currentSessionIdRef.current = sessionId; // Update the ref

    // Update URL to include sessionId
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set('sessionId', sessionId);
    router.replace(currentUrl.toString(), { scroll: false });

    try {
      const token = localStorage.getItem('access_token');

      // Get session details
      const sessions = await fetch(`/api/chat/sessions?userId=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      // Map session_id to id for consistency
      const mappedSessions = sessions.map((s: any) => ({
        ...s,
        id: s.session_id || s._id,
      }));
      const session = mappedSessions.find((s: any) => s.id === sessionId);
      if (session) {
        setCurrentSessionTitle(session.title);
      }

      // Get messages
      const response = await fetch(`/api/chat/messages?sessionId=${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to load messages');

      const data = await response.json();

      // Convert database messages to useChat format and set them directly
      const formattedMessages = (data || []).map((m: any) => ({
        id: m._id.toString(),
        role: m.role,
        content: m.content,
        createdAt: new Date(m.created_at),
      }));

      setMessages(formattedMessages); // Use setMessages from useChat hook
      setShowHero(false);
      
      // Log chat view activity
      if (user?.id) {
        await logChatViewActivity(user.id, sessionId, data[0].content);
      }
    } catch (error) {
      setErrorMessage('Failed to load messages for this session. Please try again.');
      console.error('Error loading messages:', error);
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`/api/chat/sessions?sessionId=${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        setSessions((prev: any) => prev.filter((s: any) => s.id !== sessionId));
        if (sessionId === currentSessionId) {
          setCurrentSessionId(null);
          currentSessionIdRef.current = null; // Clear the ref
          setCurrentSessionTitle('New Chat');
          setShowHero(true);
          localStorage.removeItem('currentSessionId');
          // Remove sessionId from URL
          router.replace('/regintelx', { scroll: false });
        }
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      setErrorMessage('Failed to delete session. Please try again.');
    }
  };

  const handleEditTitle = async (sessionId: string) => {
    if (!newTitle.trim()) {
      setErrorMessage('Session title cannot be empty.');
      return;
    }
    const token = localStorage.getItem('access_token');
    const response = await fetch('/api/chat/sessions', {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sessionId, title: newTitle }),
    });
    if (!response.ok) {
      setErrorMessage('Failed to update session title. Please try again.');
      return;
    }
    setSessions((prev: any) =>
      prev.map((s: any) => (s.id === sessionId ? { ...s, title: newTitle } : s))
    );
    if (sessionId === currentSessionId) {
      setCurrentSessionTitle(newTitle);
    }
    setEditingSessionId(null);
    setNewTitle('');
  };

  const handleNewChat = () => {
    setCurrentSessionId(null);
    currentSessionIdRef.current = null; // Clear the ref
    setCurrentSessionTitle('New Chat');
    setShowHero(true);
    setErrorMessage(null);
    setMessages([]); // Clear messages using setMessages
    stop();
    localStorage.removeItem('currentSessionId');
    questionProcessedRef.current = false; // Reset question processed flag

    // Remove sessionId from URL
    router.replace('/regintelx', { scroll: false });
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-resize textarea with maxRows support
  useEffect(() => {
    if (textareaRef.current) {
      const maxRows = parseInt(textareaRef.current.getAttribute('data-max-rows') || '10', 10);
      const lineHeight = 24; // Approximate line height in pixels (1.5rem for text-[16px])
      const padding = 48; // Top and bottom padding (pt-6 + pb-6 = 24px + 24px)
      const maxHeight = (maxRows * lineHeight) + padding;
      
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`;
    }
  }, [input]);

  function isSameDay(d1: Date, d2: Date) {
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    );
  }

  function formatDateLabel(dateStr: string) {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return null;
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);
    if (date < sevenDaysAgo) return null;
    const formatted = date.toLocaleDateString('en-GB');
    if (isSameDay(date, today)) return `${formatted} (Today)`;
    if (isSameDay(date, yesterday)) return `${formatted} (Yesterday)`;
    return 'Last 7 days';
  }

  const [groupedSessions, setGroupedSessions] = useState<{ [key: string]: Session[] }>({});
  useEffect(() => {
    const groups: { [key: string]: Session[] } = {};
    const filteredSessions = sessions.filter((session) =>
      session.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    filteredSessions.forEach((session) => {
      const label = formatDateLabel(session.updated_at);
      if (!label) return;
      if (!groups[label]) {
        groups[label] = [];
      }
      groups[label].push(session);
    });
    setGroupedSessions(groups);
  }, [sessions, searchQuery]);

  // Render chat message component with streaming support
  const renderMessage = (message: any) => {
    if (message.role === 'user') {
      return (
        <div key={message.id} className="flex justify-end mb-6">
          <div className="text-[16px] bg-blue-500 text-[#FFFFFF] rounded-2xl rounded-tr-md px-5 py-3 max-w-[85%] leading-relaxed html-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
          </div>
        </div>
      );
    }

    // Assistant message with streaming support
    return (
      <div key={message.id} className="flex items-start gap-3 mb-6">
        <div className="flex-shrink-0">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
            <span className="text-[#FFFFFF] text-[16px] font-semibold">AI</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl rounded-tl-md px-5 py-4 max-w-[85%] shadow-sm border border-gray-100">
          <div className=" text-[16px] leading-relaxed text-gray-800 html-content overflow-x-auto text-justify">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            {/* Show typing indicator for streaming */}
            {isLoading && message.id === messages[messages.length - 1]?.id && (
              <span className="inline-block w-2 h-4 bg-gray-400 animate-pulse ml-1"></span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderFooter = () => {
    return (
      <>
        {/* Loading Notification */}
        {isLoading && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.1s' }}
                ></div>
                <div
                  className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                ></div>
              </div>
              <span className="text-sm text-blue-600 font-medium">
                DigitalReg GPT is processing your request...
              </span>
            </div>
          </div>
        )}

        <section className="flex justify-center items-center w-[100%] mb-4">
          <div className="relative w-full max-w-4xl">
            <div className="relative flex items-center">
              {/* Left icon - Plus or Brain */}
              {/* <div className="absolute left-4 z-10 pointer-events-none">
                <img 
                  src="/images/brain.png" 
                  alt="Input icon" 
                  className="w-5 h-5 opacity-60" 
                />
              </div> */}
              
              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                placeholder={
                  isLoading
                    ? 'Please wait while DigitalReg GPT processes your request...'
                    : 'Ask anything...'
                }
                disabled={isLoading}
                name="message"
                rows={1}
                data-max-rows={10}
                className={`w-full cursor-text rounded-2xl pt-6 pr-16 pb-6 pl-14 font-normal text-left text-gray-700 bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-lg text-[16px] resize-none overflow-y-auto min-h-[120px] hide-scrollbar transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl'}`}
                style={{ minHeight: '120px', maxHeight: '288px' }}
              />
              
              {/* Send button - positioned inside on the right */}
              <button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !input.trim()}
                className={`absolute right-3 bottom-3 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isLoading || !input.trim()
                    ? 'bg-gray-200 cursor-not-allowed opacity-50'
                    : 'bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-md hover:shadow-lg'
                }`}
              >
                {isLoading ? (
                  <img 
                    src="/images/brain.png" 
                    alt="Loading" 
                    className="w-5 h-5 opacity-60"
                  />
                ) : (
                  <svg 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="white" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                )}
              </button>
            </div>
          </div>
        </section>
        <p className="text-[13px] font-normal text-center text-gray-500 mt-2">
          Each question is processed separately. For best results, include full context.
        </p>
      </>
    );
  };

  // Show loading screen when loading session from URL
  if (isLoadingSession) {
    return (
      <main
        className="bg-third w-full flex flex-col justify-center items-center mx-auto px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat h-screen"
        style={
          {
            // backgroundImage: "url('/images/img_group_628010_832x1280.png')",
          }
        }
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
            <span className="text-white text-lg font-semibold">AI</span>
          </div>
          <div className="flex space-x-1">
            <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"></div>
            <div
              className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"
              style={{ animationDelay: '0.1s' }}
            ></div>
            <div
              className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"
              style={{ animationDelay: '0.2s' }}
            ></div>
          </div>
          <p className="text-white text-sm font-medium">Loading conversation...</p>
        </div>
      </main>
    );
  }

  return (
    <main
      className="bg-third w-full h-screen flex flex-col mx-auto px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat pt-[70px] lg:pt-[50px]"
      style={{
        // backgroundImage: "url('/images/img_group_628010_832x1280.png')",
      }}
    >
      {/* Error Message */}
      {errorMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-100 text-red-700 px-4 py-2 rounded-lg shadow-lg z-50">
          {errorMessage}
          <button onClick={() => setErrorMessage(null)} className="ml-2 text-red-900">
            ✕
          </button>
        </div>
      )}

      {/* Header with New Chat and History buttons */}
      <div className="w-full flex items-center justify-between px-6 mx-auto relative py-2">
        <div className="flex items-center gap-4 ml-auto">
          <button
            title="History"
            onClick={() => setShowHistory(true)}
            className="hover:opacity-80 cursor-pointer transition text-xl"
          >
            <Clock size={26} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Content Area - Scrollable */}
      <div
        className="flex-1 overflow-y-auto custom-scrollbar"
        style={{
          scrollbarWidth: 'thin', // Firefox - show thin scrollbar
          scrollbarColor: '#cbd5e1 transparent', // Firefox scrollbar colors
        }}
      >
        <div className="max-w-[1080px] mx-auto px-4 h-full flex flex-col">
          {showHero ? (
            // Hero content with centered input
            <div className="flex flex-col items-center justify-center min-h-full py-8">
              {/* Hero Section */}
              <section className="flex flex-col gap-[16px] justify-center items-center w-full mb-12">
                {/* Avatar */}
                <div className="flex flex-col items-center mb-4">
                  {userProfile?.profile_image ? (
                    <Image
                      src={`/api/files/${userProfile.profile_image}`}
                      alt="User Avatar"
                      width={64}
                      height={64}
                      className="w-[64px] h-[64px] object-cover border-[3px] border-blue-500 rounded-[50px]"
                      onError={(e) => {
                        // Fallback to default avatar if image fails to load
                        const target = e.currentTarget;
                        target.src = "/images/img_ellipse_6_80x80.png";
                      }}
                    />
                  ) : (
                    <div className="w-[64px] h-[64px] bg-blue-500 rounded-[50px] flex items-center justify-center border-[3px] border-blue-500">
                      <span className="font-semibold text-xl text-[#FFFFFF]">
                        {userProfile?.username?.charAt(0)?.toUpperCase() || user?.username?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="gap-[8px] flex flex-col items-center mb-6">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-white max-w-[800px]">
                    DigitalReg GPT
                  </h1>

                  <p className="text-[18px] text-center text-muted-light max-w-[600px]">
                    Your AI-powered regulatory intelligence agent. Not a chatbot. Your front line for regulatory clarity.
                  </p>
                </div>

                {/* Info Card */}
                <div className="flex flex-row gap-2 justify-start items-center w-full max-w-[700px] bg-background-main rounded-lg p-3 shadow-sm mb-8">
                  <Image src="/images/sparkles.png" alt="Sparkles" width={16} height={16} className="w-[16px] h-[16px]" />
                  <p className="font-medium text-left flex-1 text-[#3fb1ea] bg-secondary text-[14px] text-justify">
                    Trained on real filings — not scraped blog content — DigitalReg GPT translates
                    evolving rules into structured, actionable insights for founders, executives,
                    and investors navigating global compliance.
                  </p>
                </div>
              </section>

              {/* Centered Input Box - Claude.ai style */}
              <div className="w-full max-w-4xl mx-auto">
                {renderFooter()}
              </div>
            </div>
          ) : (
            // Chat Messages
            <div className="fade-transition py-6">
              {messages.map(renderMessage)}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Section - Fixed at bottom for chat mode */}
      {!showHero && (
        <div className="flex-shrink-0 pt-6 pb-8 max-w-[1080px] mx-auto w-full px-4">
          {renderFooter()}
        </div>
      )}

      {/* History Modal */}
      {showHistory && (
        <div className="fixed inset-0 bg-[#33333340] flex justify-center items-center z-50 pt-10 pl-0 lg:pl-20">
          <div className="bg-white rounded-xl shadow-xl w-[90%] max-w-xl relative">
            <div className="flex justify-between items-center p-6">
              <div className="flex items-center gap-2 text-[16px] font-normal text-[#333333]">
                <Clock size={26} className="text-gray-600" />
                <span>History</span>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="text-[22px] font-normal cursor-pointer text-[#333333]"
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-4 border-b" style={{ border: '1px solid #3333331A' }}>
              <div className="flex items-center">
                <label htmlFor="search" className="text-sm text-[#333] mr-3">
                  Search:
                </label>
                <input
                  id="search"
                  type="text"
                  className="border rounded-lg px-3 py-1 text-sm text-[#333] placeholder:text-[#999]"
                  style={{ border: '1px solid #3333331A', width: '250px' }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(75vh-145px)] scrollbar-hide">
              {Object.entries(groupedSessions).map(([dateLabel, sessionList]) => {
                if (!sessionList?.length) return null;
                return (
                  <div
                    key={dateLabel}
                    className="border-b pb-4"
                    style={{ borderColor: '#D4D4D433' }}
                  >
                    <p className="text-[14px] text-[#4D4D4D] font-medium mb-3">{dateLabel}</p>
                    {sessionList.map((s) => (
                      <div key={s.id} className="mb-2 p-2 rounded hover:bg-gray-100 transition">
                        {editingSessionId === s.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={newTitle}
                              onChange={(e) => setNewTitle(e.target.value)}
                              className="border rounded-lg px-2 py-1 text-sm"
                              style={{ border: '1px solid #3333331A' }}
                            />
                            <button
                              onClick={() => handleEditTitle(s.id)}
                              className="text-blue-500 text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingSessionId(null)}
                              className="text-gray-500 text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <p
                              className="text-sm font-normal text-[14px] text-[#333333] cursor-pointer"
                              onClick={() => {
                                loadMessagesForSession(s.id);
                                setShowHistory(false);
                              }}
                            >
                              {s.title || 'Untitled Session'}
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setEditingSessionId(s.id);
                                  setNewTitle(s.title);
                                }}
                                className="text-blue-500 cursor-pointer text-sm"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteSession(s.id)}
                                className="text-red-500 cursor-pointer text-sm"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
