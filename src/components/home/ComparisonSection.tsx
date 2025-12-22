'use client';
import { useRouter } from 'next/navigation';

export default function ComparisonSection() {
  const router = useRouter();

  const usRegulations = [
    'FTC Act §5 — unfair or deceptive practices',
    'SEC digital-asset securities rules',
    'Commodity Exchange Act (CFTC)',
    'Bank Secrecy Act / AML (FinCEN)',
    'OFAC sanctions ← personal liability risk',
    'IRS crypto broker reporting'
  ];

  const euRegulations = [
    { name: 'GDPR', note: null },
    { name: 'EU AI Act', note: '← up to €35M fines', isBold: true },
    { name: 'Digital Services Act (DSA)', note: null },
    { name: 'MiCA', note: '← license or block EU users', isBold: true },
    { name: 'Transfer of Funds Regulation (TFR)', note: null },
    { name: 'Anti–Money Laundering Regulation (AMLR)', note: null },
    { name: 'DORA — operational resilience', note: null },
    { name: 'NIS2 — cybersecurity', note: null }
  ];

  const handleScorecardClick = () => {
    router.push("/scorecard/create");
  };

  return (
    <section className="w-full bg-white py-16 px-4">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
            Stop drowning in hundreds of regulations.
          </h2>
        </div>

        {/* Subtitle */}
        <p className="text-base md:text-lg text-gray-700 text-center max-w-3xl mx-auto">
          These are the regulations regulators are actively enforcing against early-stage AI, crypto, and fintech companies — your real risk surface.
        </p>

        {/* Framing line */}
        <p className="text-base md:text-lg text-gray-700 text-center max-w-3xl mx-auto">
          Most companies are exposed to 4–7 of these — which ones depends entirely on your business model and where you operate.
        </p>

        {/* Regulation Lists - Two Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 mt-6 md:mt-8">
          {/* United States Column */}
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">
              United States
            </h3>
            <ul className="space-y-4">
              {usRegulations.map((regulation, index) => (
                <li key={index} className="text-base md:text-lg text-gray-900">
                  {regulation}
                </li>
              ))}
            </ul>
          </div>

          {/* European Union Column */}
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">
              European Union
            </h3>
            <ul className="space-y-4">
              {euRegulations.map((regulation, index) => (
                <li key={index} className="text-base md:text-lg text-gray-900">
                  {regulation.isBold ? (
                    <>
                      <span className="font-bold">{regulation.name}</span>
                      {regulation.note && ` ${regulation.note}`}
                    </>
                  ) : (
                    <>
                      {regulation.name}
                      {regulation.note && ` ${regulation.note}`}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Call-to-Action Button */}
        <div className="flex justify-center pt-10 md:pt-12">
          <button
            onClick={handleScorecardClick}
            className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-8 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
          >
            See which of these actually apply to you → Free Compliance Scorecard (60 seconds)
          </button>
        </div>
      </div>
    </section>
  );
}
