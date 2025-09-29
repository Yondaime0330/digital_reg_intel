'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Button from '../ui/Button';
import { Input } from '../ui/input';
import { useChat } from "@ai-sdk/react";
// import nomark from 'nomark';
import ReactMarkdown from "react-markdown";
import { supabase } from '../../lib/supabaseClient';
import { User } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import Image from 'next/image';
import "./index.css";

interface SuggestedQuestion {
    id: string;
    text: string;
}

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
    const [user, setUser] = useState<User | null>(null);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [currentSessionTitle, setCurrentSessionTitle] = useState('New Chat');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
    const [newTitle, setNewTitle] = useState('');
    const [isLoadingSession, setIsLoadingSession] = useState<boolean>(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Add a ref to store the current session ID
    const currentSessionIdRef = useRef<string | null>(null);

    // Use useChat hook with streaming enabled
    const {
        messages,
        input,
        handleInputChange,
        handleSubmit,
        isLoading,
        append,
        setMessages,
        stop
    } = useChat({
        api: "https://api.digitalregintel.com/api/v1/assistant",
        maxSteps: 1,
        headers: {
            "Content-Type": "application/json",
        },
        // Handle streaming responses
        onFinish: async (message) => {
            console.log('Streaming finished:', message);
            console.log(currentSessionIdRef.current, user, message.role , message.content, "asdfasdf")
            // Save the AI response to database
            if (currentSessionIdRef.current && user && message.role === 'assistant') {
                try {
                    const { error } = await supabase.from('messages').insert({
                        session_id: currentSessionIdRef.current,
                        user_id: user.id,
                        role: 'ai',
                        content: message.content,
                        tldr: null,
                        metadata: null,
                        created_at: new Date(),
                    });

                    if (error) {
                        console.error('Error saving AI message:', error);
                    }
                } catch (error) {
                    console.error('Error saving AI message:', error);
                }
            }
        },
        // Handle errors during streaming
        onError: (error) => {
            console.error('Streaming error:', error);
        },
        // Add debugging
        onResponse: (response) => {
            console.log('Response received:', response);
        }
    });

    const suggestedQuestions: SuggestedQuestion[] = [
        {
            id: '1',
            text: 'Summarize the latest AI Act updates for a U.S. DeFi company.'
        },
        {
            id: '2',
            text: 'What changed in SEC enforcement last week?'
        },
        {
            id: '3',
            text: 'What does ESMA\'s stablecoin guidance mean for my launch plan?'
        },
        {
            id: '4',
            text: 'Compare the regulatory risk in the U.S. vs EU for token issuers.'
        }
    ];

    // Initialize user and profile
    useEffect(() => {
        const getUser = async () => {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error) {
                setErrorMessage('Failed to authenticate user. Please try again.');
                return;
            }
            if (user) {
                setUser(user);
                const { data: existingProfile } = await supabase
                    .from('profiles')
                    .select('id')
                    .eq('id', user.id)
                    .single();

                if (!existingProfile) {
                    await supabase.from('profiles').insert([{ id: user.id, email: user.email }]);
                }
            }
        };
        getUser();
    }, []);

    // Fetch sessions for the user
    useEffect(() => {
        if (!user) return;

        if (searchParams.get('newChat') == 'true')
            handleNewChat()

        if (searchParams.get('viewAll') == 'true')
            setShowHistory(true);
        else
            setShowHistory(false);
        
        const fetchSessions = async () => {
            const { data, error } = await supabase
                .from('sessions')
                .select('*')
                .eq('user_id', user.id)
                .order('updated_at', { ascending: false });

            if (error) {
                setErrorMessage('Failed to fetch chat sessions. Please try again.');
                return;
            }

            setSessions(data || []);

            // Check for sessionId in URL first, then localStorage
            const sessionIdFromUrl = searchParams.get('sessionId');
            if (sessionIdFromUrl) {
                setIsLoadingSession(true);
                const sessionExists = data?.some((session) => session.id === sessionIdFromUrl);
                if (sessionExists) {
                    setCurrentSessionId(sessionIdFromUrl);
                    currentSessionIdRef.current = sessionIdFromUrl;
                    await loadMessagesForSession(sessionIdFromUrl);
                } else {
                    setErrorMessage('Session not found or you do not have access to it.');
                    // Remove invalid sessionId from URL
                    router.replace('/regintelx');
                }
                setIsLoadingSession(false);
            } else {
                // Check for saved session ID in localStorage as fallback
                const savedSessionId = localStorage.getItem('currentSessionId');
                if (savedSessionId) {
                    const sessionExists = data?.some((session) => session.id === savedSessionId);
                    if (sessionExists) {
                        setCurrentSessionId(savedSessionId);
                        currentSessionIdRef.current = savedSessionId;
                        loadMessagesForSession(savedSessionId);
                    } else {
                        localStorage.removeItem('currentSessionId');
                    }
                }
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

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        console.log("mess", messages)
        scrollToBottom();
    }, [messages]);

    const createNewSession = async (message: string) => {
        if (!user) {
            setErrorMessage('User not authenticated. Please log in.');
            return null;
        }

        const chatId = uuidv4();
        const sessionTitle = message.slice(0, 30) || 'New Chat';
        const currentTime = new Date().toISOString();

        const { data: newSession, error } = await supabase
            .from('sessions')
            .insert({
                id: chatId,
                user_id: user.id,
                title: sessionTitle,
                created_at: currentTime,
                updated_at: currentTime,
            })
            .select()
            .single();

        if (error) {
            setErrorMessage('Failed to create new chat session. Please try again.');
            console.error('Error creating session:', error);
            return null;
        }

        setCurrentSessionId(chatId);
        currentSessionIdRef.current = chatId; // Update the ref
        setCurrentSessionTitle(sessionTitle);
        setSessions((prev) => [newSession, ...prev]);
        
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
                const { error } = await supabase.from('messages').insert({
                    session_id: sessionId,
                    user_id: user.id,
                    role: 'user',
                    content: messageContent,
                    tldr: null,
                    metadata: null,
                    created_at: new Date(),
                });

                if (error) {
                    console.error('Error saving user message:', error);
                }
            } catch (error) {
                console.error('Error saving user message:', error);
            }
        }

        // Use append to send the message programmatically
        await append({
            role: 'user',
            content: messageContent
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
                const { error } = await supabase.from('messages').insert({
                    session_id: sessionId,
                    user_id: user.id,
                    role: 'user',
                    content: messageContent,
                    tldr: null,
                    metadata: null,
                    created_at: new Date(),
                });

                if (error) {
                    console.error('Error saving user message:', error);
                }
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
                    message: { value: messageContent }
                }
            }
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

        const { data: sessionData } = await supabase
            .from('sessions')
            .select('title')
            .eq('id', sessionId)
            .single();

        if (sessionData) {
            setCurrentSessionTitle(sessionData.title);
        }

        const { data, error } = await supabase
            .from('messages')
            .select('id, content, role, metadata, created_at, type, tldr, originalmessage')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: true });

        if (error) {
            setErrorMessage('Failed to load messages for this session. Please try again.');
            console.error('Error loading messages:', error);
            return;
        }
console.log(data, "asdfas dsa")
        // Convert database messages to useChat format and set them directly
        const formattedMessages = (data || []).map((m: any) => ({
            id: m.id.toString(),
            role: m.role,
            content: m.content,
            createdAt: new Date(m.created_at)
        }));

        setMessages(formattedMessages); // Use setMessages from useChat hook
        setShowHero(false);
    };

    const deleteSession = async (sessionId: string) => {
        const { error } = await supabase.from('sessions').delete().eq('id', sessionId);
        if (error) {
            setErrorMessage('Failed to delete session. Please try again.');
            return;
        }
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
        if (sessionId === currentSessionId) {
            setCurrentSessionId(null);
            currentSessionIdRef.current = null; // Clear the ref
            setCurrentSessionTitle('New Chat');
            setShowHero(true);
            localStorage.removeItem('currentSessionId');
            // Remove sessionId from URL
            router.replace('/regintelx', { scroll: false });
        }
    };

    const handleEditTitle = async (sessionId: string) => {
        if (!newTitle.trim()) {
            setErrorMessage('Session title cannot be empty.');
            return;
        }
        const { error } = await supabase
            .from('sessions')
            .update({ title: newTitle })
            .eq('id', sessionId);
        if (error) {
            setErrorMessage('Failed to update session title. Please try again.');
            return;
        }
        setSessions((prev) =>
            prev.map((s) => (s.id === sessionId ? { ...s, title: newTitle } : s))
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
        stop()
        localStorage.removeItem('currentSessionId');
        
        // Remove sessionId from URL
        router.replace('/regintelx', { scroll: false });
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && !isLoading) {
            handleSendMessage();
        }
    };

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
                <div key={message.id} className="flex justify-end mb-4">
                    <div className="bg-blue-500 text-[#ffffff] rounded-2xl rounded-tr-md px-4 py-2 max-w-[80%] text-sm html-content">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                </div>
            );
        }

        // Assistant message with streaming support
        return (
            <div key={message.id} className="flex items-start gap-3 mb-4">
                <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-semibold">AI</span>
                    </div>
                </div>
                <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 max-w-[80%] shadow-sm border">
                    <div className="text-sm text-gray-800 whitespace-pre-line html-content">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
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
        return <>
            {/* Loading Notification */}
            {isLoading && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2">
                        <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-sm text-blue-600 font-medium">RegIntelX is processing your request...</span>
                    </div>
                </div>
            )}

            <section className="flex justify-center items-center w-[100%] gap-[5px] mb-2">
                <div className="flex-1 relative w-full">
                    <Input
                        type="text"
                        value={input}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        placeholder={isLoading ? "Please wait while RegIntelX processes your request..." : "Ask a standalone question about a rule, risk or change..."}
                        disabled={isLoading}
                        name="message" // Add name attribute for form submission
                        className={`w-full  rounded-xl pt-3 pr-[14px] pb-3 pl-[34px] text-xs font-medium leading-xs text-left text-text-muted border-0 focus:outline-none focus:ring-2 focus:ring-primary-background shadow-[14px_27px_45px_#7090b033] ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        leftElement={
                            <img
                                src="/images/brain.png"
                                alt="Input icon"
                                className="w-3 h-4"
                            />
                        }
                    />
                </div>

                <div className="flex items-center gap-[5px]">
                    <Button
                        text={isLoading ? "Processing..." : "Send"}
                        onClick={() => handleSendMessage()}
                        disabled={isLoading}
                        leftImage={isLoading ? {
                            src: "/images/brain.png",
                            width: 13,
                            height: 13
                        } : {
                            src: "/images/plane.png",
                            width: 13,
                            height: 13
                        }}
                        className={`gap-1 md:text-[12px] ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    />
                </div>
            </section>
            <p className="text-[8px] font-medium leading-[11px] text-left text-text-muted">
                Note: Each question is processed separately. For best results, include full context.
            </p>
        </>
    }

    // Show loading screen when loading session from URL
    if (isLoadingSession) {
        return (
            <main className="bg-third w-full flex flex-col justify-center items-center mx-auto px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat h-screen" style={{
                // backgroundImage: "url('/images/img_group_628010_832x1280.png')",
            }}>
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                        <span className="text-white text-lg font-semibold">AI</span>
                    </div>
                    <div className="flex space-x-1">
                        <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"></div>
                        <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <p className="text-white text-sm font-medium">Loading conversation...</p>
                </div>
            </main>
        );
    }

    return (
        <main className={`bg-third w-full flex flex-col justify-between mx-auto px-4 sm:px-6 lg:px-8  bg-cover bg-center bg-no-repeat pt-[70px] lg:pt-[50px] ${!showHero ? 'h-screen' : 'min-h-screen py-[20px] max-w-[650px]'}`} style={{
            // backgroundImage: "url('/images/img_group_628010_832x1280.png')",
        }}>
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
                        <Image src="/images/notifications/alram.png" alt="history" width={26} height={26} />
                    </button>
                </div>
            </div>

            {/* Content Area - Conditional layout */}
            {showHero ? (
                // Original layout for initial state
                <>
                    {/* Hero Section */}
                    <section className="flex flex-col gap-[16px] justify-center items-center w-full mb-8">
                        {/* Avatar */}
                        <div className="flex flex-col items-center">
                            <img
                                src="/images/img_ellipse_6_80x80.png"
                                alt="AI Agent Avatar"
                                className="w-[48px] h-auto object-contain border-[3px] border-blue-500 rounded-[50px]"
                            />
                            <div className='w-[4px] h-[40px] bg-blue-500'></div>
                        </div>

                        <div className='gap-[4px] flex flex-col'>
                            <h1 className="text-lg sm:text-xl md:text-2xl font-semibold font-[24px] text-center text-white max-w-[562px]">
                                RegIntelX — Your AI-powered regulatory intelligence agent
                            </h1>

                            <p className="text-sm sm:text-base font-[16px] text-center text-muted-light">
                                Not a chatbot. Your front line for regulatory clarity.
                            </p>
                        </div>

                        {/* Info Card */}
                        <div className="flex flex-row gap-1 justify-start items-start w-full max-w-[562px] bg-background-main rounded-lg p-2 shadow-sm">
                            <img
                                src="/images/sparkles.png"
                                alt="Sparkles"
                                className="w-[14px] h-[14px]"
                            />
                            <p className="text-xs font-medium leading-[15px] text-left flex-1 text-[#3fb1ea] bg-secondary">
                                Trained on real filings — not scraped blog content — RegIntelX translates evolving rules into structured, actionable insights for founders, executives, and investors navigating global compliance.
                            </p>
                        </div>
                    </section>

                    <div className='flex flex-col'>
                        {/* Suggested Questions Section */}
                        <section className="flex flex-col gap-2 justify-start items-start w-full mb-8 mt-8">
                            <h2 className="text-sm font-semibold leading-base text-left text-muted-light">
                                💡 Try asking:
                            </h2>

                            <div className="flex flex-col gap-2 justify-start items-start w-full">
                                {suggestedQuestions.map((question) => (
                                    <button
                                        key={question.id}
                                        onClick={() => handleQuestionClick(question.text)}
                                        className="flex flex-row gap-2 justify-center items-center w-auto bg-background-main rounded-[14px] pt-[6px] pr-[10px] pb-[6px] pl-3 hover:bg-gray-50 transition-colors"
                                    >
                                        <span className="text-xs font-medium leading-xs text-left text-muted-light">
                                            {question.text}
                                        </span>
                                        <img
                                            src="/images/arrow_right.svg"
                                            alt="Arrow"
                                            className="w-[10px] h-[10px]"
                                        />
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Input Section - Original layout */}
                        {renderFooter()}
                    </div>
                </>
            ) : (
                // Fixed layout for chat mode
                <>
                    {/* Content Area - Scrollable */}
                    <div
                        className="flex-1 overflow-y-auto pb-4"
                        style={{
                            scrollbarWidth: 'none', // Firefox
                            msOverflowStyle: 'none', // IE/Edge
                        }}
                    >
                        {/* Chat Messages */}
                        <div className="space-y-4 py-[20px]">
                            {messages.map(renderMessage)}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>

                    {/* Input Section - Fixed at bottom */}
                    <div className="flex-shrink-0 pt-4 pb-[20px]">
                        {renderFooter()}
                    </div>
                </>
            )}

            {/* History Modal */}
            {showHistory && (
                <div className="fixed inset-0 bg-[#33333340] flex justify-center items-center z-50 pt-10 pl-0 lg:pl-20">
                    <div className="bg-white rounded-xl shadow-xl w-[90%] max-w-xl relative">
                        <div className="flex justify-between items-center p-6">
                            <div className="flex items-center gap-2 text-[16px] font-normal text-[#333333]">
                                <Image src="/images/notifications/alram.png" alt="history" width={22} height={22} />
                                <span>RegIntelX History</span>
                            </div>
                            <button onClick={() => setShowHistory(false)} className="text-[22px] font-normal cursor-pointer text-[#333333]">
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
                                    <div key={dateLabel} className="border-b pb-4" style={{ borderColor: '#D4D4D433' }}>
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
                                                        <button onClick={() => handleEditTitle(s.id)} className="text-blue-500 text-sm">
                                                            Save
                                                        </button>
                                                        <button onClick={() => setEditingSessionId(null)} className="text-gray-500 text-sm">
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
                                                            <button onClick={() => deleteSession(s.id)} className="text-red-500 cursor-pointer text-sm">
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