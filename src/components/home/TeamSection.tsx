'use client';
import Image from'next/image';

export default function TeamSection() {
  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 py-12 sm:py-16 md:py-20 lg:py-24 xl:py-28">
      <div className="flex flex-col lg:flex-row gap-8 sm:gap-10 md:gap-12 lg:gap-16 xl:gap-20 justify-center items-stretch w-full max-w-[1080px] mx-auto">
        {/* Left Content */}
        <div className="flex flex-col gap-3 sm:gap-4 md:gap-5 lg:gap-6 w-full lg:w-1/2 justify-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-3xl xl:text-3xl font-clash font-medium leading-tight sm:leading-tight md:leading-tight lg:leading-tight xl:leading-tight text-left text-white">
            Built By a Team That Understands Both Sides of Regulations
          </h2>
          <p className="text-xs sm:text-sm md:text-base lg:text-lg font-dm font-medium leading-relaxed sm:leading-relaxed md:leading-relaxed lg:leading-relaxed text-left text-white">
            Our team has written legislation and built technology companies - we understand how regulatory processes actually work and create real business challenges for digital companies.
            <br /><br />
            Most companies rely on fragmented Google Alerts and expensive legal counsel - we built the platform executives actually need.
          </p>
        </div>

        {/* Right Image */}
        <div className="w-full lg:w-[48%] flex justify-center lg:justify-end items-center">
          <img
            src="/images/img_right_image.png"
            alt="Team working on regulatory intelligence"
            className="w-full max-w-[300px] sm:max-w-[350px] md:max-w-[400px] lg:max-w-[400px] xl:max-w-[400px] h-auto object-contain"
          />
        </div>
      </div>
    </section>
  )
}