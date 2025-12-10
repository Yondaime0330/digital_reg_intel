'use client';
import { useRouter } from 'next/navigation';

export default function ComparisonSection() {
  const router = useRouter();

  const usRegulations = [
    'FTC Act §5 - Unfair/Deceptive Practices',
    'SEC Digital-Asset Securities Rules',
    'Commodity Exchange Act (CFTC)',
    'Bank Secrecy Act / AML (FinCEN)',
    'OFAC Sanctions',
    'IRS Crypto Broker Reporting'
  ];

  const euRegulations = [
    { name: 'GDPR', note: null },
    { name: 'EU AI Act', note: '← up to €35M fines', isBold: true },
    { name: 'Digital Services Act (DSA)', note: null },
    { name: 'MiCA', note: '← license or block EU users', isBold: true },
    { name: 'Transfer of Funds Regulation (TFR)', note: null },
    { name: 'Anti-Money Laundering Regulation (AMLR)', note: null },
    { name: 'DORA - Digital Operational Resilience', note: null },
    { name: 'NIS2 - Cybersecurity', note: null }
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
            Stop drowning in 279 regulations.
          </h2>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
            These are the 14 that actually matter in 2025-2026.
          </h2>
        </div>

        {/* Subtitle */}
        <p className="text-base md:text-lg text-gray-700 text-center max-w-3xl mx-auto">
          These are the regulations that repeatedly appear in enforcement actions against early-stage AI, crypto, and fintech companies — your actual risk surface.
        </p>

        {/* Regulation Lists - Two Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
          {/* United States Column */}
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">
              United States (6)
            </h3>
            <ol className="space-y-4">
              {usRegulations.map((regulation, index) => (
                <li key={index} className="text-base md:text-lg text-gray-900">
                  {index + 1}. {regulation}
                </li>
              ))}
            </ol>
          </div>

          {/* European Union Column */}
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">
              European Union (8)
            </h3>
            <ol className="space-y-4" start={7}>
              {euRegulations.map((regulation, index) => (
                <li key={index} className="text-base md:text-lg text-gray-900">
                  {index + 7}.{' '}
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
            </ol>
          </div>
        </div>

        {/* Call-to-Action Button */}
        <div className="flex justify-center pt-8">
          <button
            onClick={handleScorecardClick}
            className="bg-gradient-to-r from-[#295FD8] to-[#3FB1EA] text-[#FFFFFF] font-bold py-4 px-8 rounded-lg text-lg hover:opacity-90 transition-opacity duration-200 shadow-lg"
          >
            See which of these 14 apply to you → Free Compliance Scorecard (60 seconds)
          </button>
        </div>
      </div>
    </section>
  );
}
