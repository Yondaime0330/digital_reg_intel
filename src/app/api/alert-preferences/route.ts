import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";
import { sendEmailViaSMTP } from "@/lib/emailService";

// Helper functions moved outside the main function
const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

const truncateSummary = (text: string, maxLength = 500): string => {
    if (!text) return "Summary coming soon";
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
};

export async function POST(request: NextRequest) {
    const CRON_SECRET = "nsdbhc9783yr823ny4dxr873hrx873x4";
    const isCronRequest = request.headers.get("x-cron-secret") === CRON_SECRET;

    // Parse request body
    const body = await request.json();
    const { data, message } = body;

    if (!Array.isArray(data) || data.length === 0) {
        return NextResponse.json({ error: "Missing or invalid data array" }, { status: 400 });
    }

    // Collect results and errors for all users
    const results: any[] = [];
    const errors: any[] = [];

    for (const pref of data) {
        const {
            user_id: userId,
            risk_level: riskLevel,
            // alert_frequency: alertFrequency,
            preferred_agencies: preferredAgencies = [],
            preferred_jurisdictions: preferredJurisdictions = [],
            preferred_domains: preferredDomains = [],
        } = pref;

        // if (!userId || !riskLevel || !alertFrequency) {
        if (!userId || !riskLevel) {
            console.warn(`Skipping invalid pref for user ${userId}`);
            errors.push({ userId, error: "Missing required fields" });
            continue;
        }

        try {
            // 1. Save Preferences
            const { data: prefs, error: prefError } = await supabase
                .from("alert_preferences")
                .upsert({
                    user_id: userId,
                    risk_level: riskLevel,
                    // alert_frequency: alertFrequency,
                    preferred_agencies: preferredAgencies,
                    preferred_jurisdictions: preferredJurisdictions,
                    preferred_domains: preferredDomains,
                    updated_at: new Date().toISOString(),
                })
                .select();

            if (prefError) throw prefError;

            // 2. Call AI API
            let aiData: any;
            try {
                const aiResponse = await fetch("https://digitalregintel.com/chat/alert-preferences/ans/", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        message: message || "Preferences update",
                        data: [
                            {
                                user_id: userId,
                                risk_level: riskLevel,
                                // alert_frequency: alertFrequency,
                                updated_at: new Date().toISOString(),
                                preferred_agencies: preferredAgencies,
                                preferred_jurisdictions: preferredJurisdictions,
                                preferred_domains: preferredDomains,
                            },
                        ],
                    }),
                });

                const contentType = aiResponse.headers.get("content-type");
                const aiResponseText = await aiResponse.text();

                // Check if response is JSON
                if (contentType && contentType.includes("application/json")) {
                    aiData = JSON.parse(aiResponseText);
                } else {
                    console.error(`AI API returned non-JSON for user ${userId} - Status: ${aiResponse.status}`);
                    results.push({
                        userId,
                        message: "Preferences saved, but AI API did not return JSON",
                        rawResponse: aiResponseText,
                    });
                    continue;
                }

                if (!aiResponse.ok || !aiData || !aiData.user_id || !Array.isArray(aiData.documents)) {
                    console.warn("AI API returned incomplete or invalid data for user", userId, aiData);
                    results.push({
                        userId,
                        message: "Preferences saved, but AI data incomplete or invalid",
                        data: prefs,
                    });
                    continue;
                }
            } catch (err: any) {
                console.error(`AI API request failed for user ${userId}:`, err);
                results.push({
                    userId,
                    message: "Preferences saved, but AI API request failed",
                    error: err.message,
                });
                continue;
            }

            // 3. Save AI results
            const { error: aiSaveError } = await supabase.from("ai_alert_results").insert({
                user_id: aiData.user_id,
                risk_level: aiData.risk_level || riskLevel,
                // alert_frequency: aiData.alert_frequency || alertFrequency,
                regintelx_message: aiData.regintelx_message || "",
                documents: aiData.documents || [],
                final_words: aiData.final_words || "",
                updated_at: aiData.updated_at || new Date().toISOString(),
            });

            if (aiSaveError) throw aiSaveError;

            // 4. Fetch user email
            const { data: userData, error: userError } = await supabase
                .from("profiles")
                .select("email, username")
                .eq("id", userId)
                .single();

            if (userError) {
                console.warn("User email fetch failed for user", userId, userError);
                results.push({
                    userId,
                    message: "Preferences and AI results saved, but user email fetch failed",
                });
                continue;
            }

            const { data: aiResults, error: aiResultsError } = await supabase
                .from("ai_alert_results")
                .select("*")
                .eq("user_id", userId)
                .order("updated_at", { ascending: false })
                .limit(1);

            if (aiResultsError || !aiResults || aiResults.length === 0) {
                console.error("No AI data found for user", userId, aiResultsError);
                results.push({
                    userId,
                    message: "Preferences and AI results saved, but no AI data for email",
                });
                continue;
            }

            const date = new Date();
            const formattedDate = date.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
            });

            const now = new Date();
            const isLegacy = (dateStr: string) => {
                if (!dateStr) return false;
                const date = new Date(dateStr);
                const diffYears = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24 * 365);
                return diffYears > 3;
            };

            const formatIfValid = (dateStr?: string) => {
                if (!dateStr) return null;
                const date = new Date(dateStr);
                return isNaN(date.getTime()) ? null : formatDate(dateStr);
            };

            const filteredDocs = (aiData.documents || [])
                .filter((doc: any, index: number, self: any[]) =>
                    index === self.findIndex(d => d.title === doc.title && d.date_published === doc.date_published)
                )
                .filter((doc: any) => !!(doc.summary || doc.summary_a || doc.what_happened));

            const firstHighlightDoc = filteredDocs.find((doc: any) => doc.highlight);
            const regintelXHighlight = firstHighlightDoc?.highlight || "";
            const highlightTitle = firstHighlightDoc?.title || "";

            const emailHtml = `
  <p>Hi ${userData?.username || "there"},</p>
  <p>
    Here are this week's regulatory updates matched to your preferences for the week of 
    <strong>${formattedDate}</strong>. Even if no new rules apply directly to your filters, 
    we've included a RegIntelX Highlight below to help you stay informed.
  </p>
  ${filteredDocs.length > 0 ? `<h3 style="margin: 24px 0 12px;">Personalized Alerts</h3>` : ""}

  ${filteredDocs.map((doc: any) => {
                const publishedDate = formatIfValid(doc.date_published);
                const effectiveDate = formatIfValid(doc.effective_date);
                const complianceDate = formatIfValid(doc.compliance_deadline);
                const lastUpdate = formatIfValid(doc.change_detected_at || doc.date_updated);

                const recencyLabel = lastUpdate
                    ? `🆕 Updated: ${lastUpdate}`
                    : publishedDate
                        ? `🆕 Published: ${publishedDate}`
                        : "";

                const agencies = Array.isArray(doc.agency)
                    ? doc.agency.join(" • ")
                    : doc.agency || "";

                const legacyLabel = isLegacy(doc.date_published) && !doc.recent_citation
                    ? `🕑 Legacy Rule (Published: ${publishedDate || "N/A"})`
                    : "";

                const cleanSummaryText = (text: string) => {
                    if (!text) return "Summary coming soon";
                    return text
                        .replace(/#+\s*/g, "")
                        .replace(/\*\*(.*?)\*\*/g, "$1")
                        .trim();
                };

                const summaryText = truncateSummary(
                    cleanSummaryText(
                        doc.summary?.match(/\*\*What happened:\*\*\s*([\s\S]*?)(?=\*\*|$)/i)?.[1] ||
                        doc.what_happened ||
                        doc.summary ||
                        doc.summary_a || ""
                    )
                );

                const operatorTakeaway = doc.operator_takeaway
                    ? `<p style="margin: 8px 0;"><strong>Operator Takeaway:</strong> ${doc.operator_takeaway}</p>`
                    : "";

                const dateMeta = [
                    effectiveDate ? `🗓 Effective: ${effectiveDate}` : "",
                    complianceDate ? `📆 Compliance Deadline: ${complianceDate}` : ""
                ].filter(Boolean).join(" • ");

                return `
      <div style="margin-bottom: 24px;">
        <p style="margin: 0; font-weight: bold;">${doc.title}</p>
        ${legacyLabel ? `<p style="margin: 4px 0; color: #aa0000;">${legacyLabel}</p>` : ""}
        ${recencyLabel ? `<p style="margin: 4px 0;"><strong>${recencyLabel}</strong></p>` : ""}
        <p style="margin: 4px 0; color: #555;">
          ${publishedDate ? `🗓 ${publishedDate}` : ""}
          ${agencies ? ` • 🏛  ${agencies}` : ""}
          ${doc.jurisdiction ? " • 🌐 " + doc.jurisdiction : ""}
        </p>
        ${dateMeta ? `<p style="margin: 4px 0; color: #555;">${dateMeta}</p>` : ""}
        ${doc.summary_link
                        ? `<p style="margin: 4px 0;"><a href="${doc.summary_link}" target="_blank">🔗 Read Summary</a></p>`
                        : "<p style=\"margin: 4px 0;\">Summary coming soon</p>"}
        <p style="margin: 4px 0;">${summaryText}</p>
        ${operatorTakeaway}
      </div>
    `;
            }).join("")}

  ${regintelXHighlight && highlightTitle ? `
    <hr style="margin: 32px 0;" />
    <h3 style="margin: 0 0 12px;">📌 RegIntelX Highlight: ${highlightTitle}</h3>
    <div style="font-size: 14px; color: #444; margin-bottom: 16px;">
      ${regintelXHighlight
                        .split("\n")
                        .map((line: string) => {
                            const cleaned = line
                                .replace(/^[-*]?\s*\*\*What happened:\*\*\s*/i, "")
                                .replace(/^[-*]?\s*\*\*Why it matters going forward:\*\*\s*/i, "")
                                .replace(/^[-*]?\s*\*\*Operator Takeaway:\*\*\s*/i, "Operator Takeaway:");
                            if (cleaned.toLowerCase().startsWith("operator takeaway:")) {
                                const [label, ...rest] = cleaned.split(":");
                                return `<p style="margin: 12px 0 4px;"><strong>${label}:</strong>${rest.join(":")}</p>`;
                            }
                            return `<p style="margin: 4px 0;">${cleaned}</p>`;
                        })
                        .join("")}
    </div>
  ` : ""}

  <p style="font-size: 14px;">
    <a href="https://digitalregintel.com/profile">📂 Update Your Preferences</a><br/>
    <a href="mailto:support@digitalregintel.com">📩 Contact Support</a><br/>
    <em>You're receiving this email because you subscribed to regulatory updates from RegIntelX.</em>
  </p>
  <p style="font-size: 12px; color: #999;">Sent: ${formattedDate} • RegIntelX Alert Engine v1.3</p>
`;

            if (isCronRequest && userData?.email) {
                await sendEmailViaSMTP({
                    to: userData.email,
                    subject: `This Week's Digital Regulatory Intel ${formattedDate}`,
                    html: emailHtml,
                });
            }

            results.push({
                userId,
                message: "Preferences and alerts saved successfully.",
                data: aiData,
            });

        } catch (err: any) {
            console.error("[Alert Preferences API] Error for user", userId, err);
            errors.push({ userId, error: err.message });
        }
    }

    return NextResponse.json({
        message: "Processing completed for all users",
        results,
        errors: errors.length > 0 ? errors : undefined,
    }, { status: errors.length > 0 ? 207 : 200 });
}