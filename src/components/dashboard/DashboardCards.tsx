import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link"
import Button from "../ui/Button";
import { supabase } from "../../lib/supabaseClient";


type DocumentType = {
    title: string;
    summary_link: string;
    summary: string;
};

interface Alert {
    user_id: string;
    id: number;
    risk_level: string;
    regintelx_message: string;
    updated_at: string;
    documents: DocumentType[];
}

interface Session {
    id: string;
    user_id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

type DashboardCardsProps = {
    userId: string | null;
};
type Message = {
    id: string;
    content: string;
    created_at: string;
    role: string;
    metadata?: any;
    type?: string;
    tldr?: string | null;
    originalmessage?: string;
};




export default function DashboardCards({ userId }: DashboardCardsProps) {

    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Fetch latest 3 sessions for the user
    useEffect(() => {
        const fetchSessions = async () => {
            if (!userId) {
                setLoading(false);
                return;
            }

            try {
                const { data, error } = await supabase
                    .from('sessions')
                    .select('*')
                    .eq('user_id', userId)
                    .order('updated_at', { ascending: false })
                    .limit(3);

                if (error) {
                    console.error('Error fetching sessions:', error);
                } else {
                    setSessions(data || []);
                }
            } catch (error) {
                console.error('Error fetching sessions:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSessions();
    }, [userId]);

    const handleSessionClick = (sessionId: string) => {
        // Store the session ID and navigate to RegIntelX
        localStorage.setItem('currentSessionId', sessionId);
        router.push('/regintelx?sessionId=' + sessionId);
    };
console.log(sessions, "asdfasdf")
    return (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-[16px] rounded-[16px] w-full'>
            <div className='flex flex-col flex-1 bg-secondary   rounded-[16px]'>
                <div className="flex items-center justify-between">
                    <div className="w-full flex p-[12px] border-b border-gray-300 dark:border-gray-600">
                        <div className="flex flex-col">
                            <h2 className="text-[16px] font-bold text-black ">Your Saved Questions</h2>
                            <p className="text-[12px] text-muted">Ask RegIntelX a new question at any time.</p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col">
                    {loading ? (
                        <div className="p-[12px] text-center">
                            <p className="text-[14px] text-muted">Loading your sessions...</p>
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="p-[20px] text-center">
                        <p className="text-[#666666] dark:text-gray-400">You have no saved questions yet.</p>
                        {/* <Link
                            href="/regmonitor"
                            className="inline-block bg-[#2A5BD7] text-[#ffffff] rounded-[50px] px-4 py-2  text-sm hover:bg-[#1d49b4] transition mt-2"
                        >
                            View RegMonitor
                        </Link> */}
                    </div>
                    ) : (
                        <div className="flex flex-col">
                            {sessions.map((session) => (
                                <div key={session.id} className="p-[12px] flex flex-col gap-[8px]">
                                    <div className="flex justify-between items-center">
                                        <p className="text-[14px] text-white font-bold break-words line-clamp-3">
                                            {session.title}
                                        </p>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div className="flex flex-col">
                                            <p className="text-[12px] text-muted">Chat session available</p>
                                            <div className="flex items-center text-muted">
                                                <span className="text-muted text-[12px]">
                                                    {new Date(session.updated_at).toLocaleDateString("en-US", {
                                                        year: "numeric",
                                                        month: "long",
                                                        day: "numeric",
                                                    })}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-[5px]">
                                            <Button 
                                                size="small" 
                                                onClick={() => handleSessionClick(session.id)}
                                            >
                                                Continue
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div className="p-[12px] pt-0">
                                <Link href="/regintelx?viewAll=true">
                                    <Button size="small" className='w-full bg-secondary dark:bg-gray-700 text-white border-gray hover:bg-gray-100 dark:hover:bg-gray-600'>
                                        View All Sessions
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className='flex flex-col flex-1 bg-secondary dark:bg-gray-800 rounded-[16px]'>
                <div className="flex items-center justify-between">
                    <div className="w-full flex p-[12px] border-b border-gray-300 dark:border-gray-600">
                        <div className="flex flex-col">
                            <h2 className="text-[16px] font-bold text-white">Recent Regulatory Alerts</h2>
                            <p className="text-[12px] text-muted">These are the most recent rule changes affecting your space.</p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col">
                    <div className="p-[20px] text-center">
                        <p className="text-[#666666] dark:text-gray-400">No regulatory alerts at this time.</p>
                        {/* <Link
                            href="/regmonitor"
                            className="inline-block bg-[#2A5BD7] text-[#ffffff] rounded-[50px] px-4 py-2  text-sm hover:bg-[#1d49b4] transition mt-2"
                        >
                            View RegMonitor
                        </Link> */}
                    </div>
                </div>
            </div>
        </div>
    )
}