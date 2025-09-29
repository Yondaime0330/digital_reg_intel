'use client';
import Image from 'next/image';

interface ComparisonFeature {
  feature: string
  digitalRegintel: {
    available: boolean
    value: string
  }
  lawFirms: {
    available: boolean
    value: string
  }
  diyResearch: {
    available: boolean
    value: string
  }
}

export default function ComparisonSection() {
  const features: ComparisonFeature[] = [
    {
      feature: 'Cost',
      digitalRegintel: { available: true, value: '$5.46/day ($167/month)' },
      lawFirms: { available: true, value: '$500+/hour' },
      diyResearch: { available: false, value: 'Your time & Mistakes' }
    },
    {
      feature: 'Speed to Intelligence',
      digitalRegintel: { available: true, value: 'Instant Insights' },
      lawFirms: { available: true, value: 'Weeks for Analysis' },
      diyResearch: { available: false, value: 'Days of Manual Research' }
    },
    {
      feature: 'Industry Focus',
      digitalRegintel: { available: true, value: 'AI, Crypto, DeFi Specialized' },
      lawFirms: { available: true, value: 'General Regulatory Practice' },
      diyResearch: { available: false, value: 'Whatever you find' }
    },
    {
      feature: 'Proprietary Regulatory Database',
      digitalRegintel: { available: true, value: 'Proprietary Regulatory Database' },
      lawFirms: { available: false, value: 'Proprietary Regulatory Database' },
      diyResearch: { available: false, value: 'Proprietary Regulatory Database' }
    },
    {
      feature: 'Multi-Jurisdictional Coverage',
      digitalRegintel: { available: true, value: 'Multi-Jurisdictional Coverage' },
      lawFirms: { available: false, value: 'Multi-Jurisdictional Coverage' },
      diyResearch: { available: false, value: 'Multi-Jurisdictional Coverage' }
    },
    {
      feature: 'Real-Time Alerts',
      digitalRegintel: { available: true, value: 'Real-Time Alerts' },
      lawFirms: { available: false, value: 'Real-Time Alerts' },
      diyResearch: { available: false, value: 'Real-Time Alerts' }
    },
    {
      feature: 'AI Powered Risk Scoring',
      digitalRegintel: { available: true, value: 'AI Powered Risk Scoring' },
      lawFirms: { available: false, value: 'AI Powered Risk Scoring' },
      diyResearch: { available: false, value: 'AI Powered Risk Scoring' }
    },
    {
      feature: 'Always Updated',
      digitalRegintel: { available: true, value: 'Always Updated' },
      lawFirms: { available: false, value: 'Always Updated' },
      diyResearch: { available: false, value: 'Always Updated' }
    },
    {
      feature: 'Regulatory Intelligence GPT',
      digitalRegintel: { available: true, value: 'Regulatory Intelligence GPT' },
      lawFirms: { available: false, value: 'Regulatory Intelligence GPT' },
      diyResearch: { available: false, value: 'Regulatory Intelligence GPT' }
    }
  ]

  return (
    <section 
      className="w-full bg-cover bg-center bg-no-repeat bg-[#1b1e20]"
    >
      <div className="w-full relative">
        <div className="absolute w-[100%] h-[100%] bg-[url(/images/home/line-groups.png)] bg-cover bg-no-repeat opacity-[0.15]">

        </div>
        <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 md:px-6 lg:px-8 relative">
          <div className="flex flex-col items-center gap-[30px] sm:gap-[40px] md:gap-[50px] py-[60px] sm:py-[80px] md:py-[100px]">
            {/* Section Title */}
            <h2 className="text-[20px] xs:text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px] xl:text-[56px] leading-[24px] xs:leading-[28px] sm:leading-[40px] md:leading-[48px] lg:leading-[56px] xl:leading-[64px] text-center text-[#ffffff] w-[90%] xs:w-[80%] sm:w-[70%] md:w-[64%]">
              Stop Overpaying for Regulatory Intelligence
            </h2>

            {/* Comparison Table */}
            <div className="w-full overflow-x-auto">
              <div className="flex flex-col lg:flex-row w-full gap-4 lg:gap-0 justify-center">
                {/* Feature Column */}
                <div className="flex flex-col">
                  {/* Header */}
                  <div className="flex items-center justify-start w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border border-solid border-[#333333]  bg-[transparent] rounded-tl-[16px] border-t-[transparent] border-l-[transparent] border-r-[transparent]">
                    <h3 className="text-[12px] xs:text-[14px] sm:text-[16px] md:text-[18px] lg:text-[20px] font-clash font-semibold leading-[14px] xs:leading-[16px] sm:leading-[18px] md:leading-[20px] lg:leading-[22px] xl:leading-[24px] text-left text-[#ffffff]">
                      Feature
                    </h3>
                  </div>

                  {/* Feature List */}
                  {features.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-start w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-l border-r border-b border-solid border-[#333333] ${
                        index === features.length - 1 ? 'rounded-b-[14px]' : ''
                      }`}
                    >
                      <span className="text-[10px] xs:text-[12px] sm:text-[14px] md:text-[15px] lg:text-[16px] font-clash font-medium leading-[12px] xs:leading-[14px] sm:leading-[16px] md:leading-[17px] lg:leading-[18px] xl:leading-[20px] text-left text-muted">
                        {item.feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* DigitalRegIntel Column - Highlighted */}
                <div className="flex flex-col border-2 border-solid rounded-[16px] bg-[#F3F7FB]">
                  {/* Header */}
                  <div className="flex items-center justify-center w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-b border-solid border-[#e2eaf0] rounded-t-[14px]">
                    <h3 className="text-[12px] xs:text-[14px] sm:text-[16px] md:text-[18px] lg:text-[20px] font-clash font-semibold leading-[14px] xs:leading-[16px] sm:leading-[18px] md:leading-[20px] lg:leading-[22px] xl:leading-[24px] text-center text-[#000000]">
                      DigitalRegIntel
                    </h3>
                  </div>

                  {/* Feature List */}
                  {features.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-start w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-b border-solid border-[#e2eaf0] gap-[8px] xs:gap-[10px] sm:gap-[12px] ${
                        index === features.length - 1 ? 'rounded-b-[14px]' : ''
                      }`}
                    >
                      <Image
                        src="/images/img_icon_solid_badge_check.svg"
                        alt="Available"
                        width={16} height={16} className="w-[16px] h-[16px] xs:w-[18px] xs:h-[18px] sm:w-[20px] sm:h-[20px]"
                      />
                      <span className="text-[10px] xs:text-[12px] sm:text-[14px] md:text-[15px] lg:text-[16px] font-clash font-medium leading-[12px] xs:leading-[14px] sm:leading-[16px] md:leading-[17px] lg:leading-[18px] xl:leading-[20px] text-left text-[#000000]">
                        {item.digitalRegintel.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Law Firms Column */}
                <div className="flex flex-col border border-solid border-[#333333] rounded-[16px]">
                  {/* Header */}
                  <div className="flex items-center justify-center w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-b border-solid border-[#333333] rounded-t-[16px]">
                    <h3 className="text-[12px] xs:text-[14px] sm:text-[16px] md:text-[18px] lg:text-[20px] font-clash font-semibold leading-[14px] xs:leading-[16px] sm:leading-[18px] md:leading-[20px] lg:leading-[22px] xl:leading-[24px] text-center text-[#ffffff]">
                      Law Firms
                    </h3>
                  </div>

                  {/* Feature List */}
                  {features.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-start w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-b border-solid border-[#333333] gap-[8px] xs:gap-[10px] sm:gap-[12px] ${
                        index === features.length - 1 ? 'border-[transparent]' : ''
                      }`}
                    >
                      <Image
                        src={item.lawFirms.available ? "/images/img_icon_solid_badge_check.svg" : "/images/img_icon_solid_x_circle.svg"}
                        alt={item.lawFirms.available ? 'Available' : 'Not available'}
                        width={16} height={16} className="w-[16px] h-[16px] xs:w-[18px] xs:h-[18px] sm:w-[20px] sm:h-[20px]"
                      />
                      <span className="text-[10px] xs:text-[12px] sm:text-[14px] md:text-[15px] lg:text-[16px] font-clash font-medium leading-[12px] xs:leading-[14px] sm:leading-[16px] md:leading-[17px] lg:leading-[18px] xl:leading-[20px] text-left text-muted">
                        {item.lawFirms.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* DIY Research Column */}
                <div className="flex flex-col border border-solid border-[#333333] rounded-[16px]">
                  {/* Header */}
                  <div className="flex items-center justify-center w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-b border-solid border-[#333333] rounded-t-[16px]">
                    <h3 className="text-[12px] xs:text-[14px] sm:text-[16px] md:text-[18px] lg:text-[20px] font-clash font-semibold leading-[14px] xs:leading-[16px] sm:leading-[18px] md:leading-[20px] lg:leading-[22px] xl:leading-[24px] text-center text-[#ffffff]">
                      DIY Research
                    </h3>
                  </div>

                  {/* Feature List */}
                  {features.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-start w-full h-[50px] sm:h-[55px] md:h-[60px] px-[8px] xs:px-[12px] sm:px-[16px] border-b border-solid border-[#333333] gap-[8px] xs:gap-[10px] sm:gap-[12px] ${
                        index === features.length - 1 ? 'border-[transparent]' : ''
                      }`}
                    >
                      <Image
                        src="/images/img_icon_solid_x_circle.svg"
                        alt="Not available"
                        width={16} height={16} className="w-[16px] h-[16px] xs:w-[18px] xs:h-[18px] sm:w-[20px] sm:h-[20px]"
                      />
                      <span className="text-[10px] xs:text-[12px] sm:text-[14px] md:text-[15px] lg:text-[16px] font-clash font-medium leading-[12px] xs:leading-[14px] sm:leading-[16px] md:leading-[17px] lg:leading-[18px] xl:leading-[20px] text-left text-muted">
                        {item.diyResearch.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}