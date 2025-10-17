'use client';
import ScrappedDatesCard from './ScrappedDatesCard';
import ScheduleUpdateCard from './ScheduleUpdateCard';

export default function Dashboard() {
    return (
        <section className="w-full flex flex-col  px-6 md:px-8 lg:px-4 gap-[16px] max-w-[1080px] mx-auto  py-[70px] lg:py-[3%]">
            <div className="flex flex-col gap-[4px]">
                <h1 className="leading-[0.95] tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl  font-extrabold text-white">
                    Data Management
                </h1>
            </div>
            <div className="mb-8  mt-8">
                <ScheduleUpdateCard />
            </div>

            {/* Regulatory Activity Section */}
            <div className="mb-8">
                <ScrappedDatesCard daysBack={7} />
            </div>
        </section>
    )
}