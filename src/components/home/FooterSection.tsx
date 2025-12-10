'use client';

export default function FooterSection() {
  return (
    <section className="w-full">
      <div className="bg-[#101828] py-6 px-8">
        <div className="mx-auto text-center">
          <p className=" color-[#FFFFFF] text-base md:text-lg  text-[#939ca9] py-3">
            Built by operators with regulatory and enterprise experience.
          </p>
          <p className="text-base md:text-lg text-[#939ca9]">
            Secure, private, no customer data stored beyond essential account information.
          </p>
          <div className="w-full h-px bg-[#1b2434] my-4"></div>
          <p className="text-base md:text-lg  text-[#939ca9]">
            support@digitalregintel.com • © {new Date().getFullYear()} DigitalRegIntel Inc.
          </p>
        </div>
      </div>
    </section>
  );
}
