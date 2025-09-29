import { supabase } from "@/lib/supabaseClient";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            userId,
            jobTitle,
            phoneNumber,
            user_role,
            focus_domains,
            jurisdictions,
        } = body;

        if (!userId) {
            return NextResponse.json({ error: "User ID is required" }, { status: 400 });
        }

        // Check if metadata already exists for user
        const { data: existing, error: fetchErr } = await supabase
            .from("user_metadata")
            .select("id")
            .eq("user_id", userId)
            .single();

        if (fetchErr && fetchErr.code !== "PGRST116") {
            return NextResponse.json({ error: "Failed to check existing metadata" }, { status: 500 });
        }

        let result;
        if (existing) {
            // Update existing metadata
            result = await supabase
                .from("user_metadata")
                .update({
                    job_title: jobTitle,
                    phone_number: phoneNumber,
                    user_role,
                    focus_domains,
                    jurisdictions,
                    updated_at: new Date(),
                })
                .eq("user_id", userId);
        } else {
            // Insert new metadata
            result = await supabase
                .from("user_metadata")
                .insert({
                    user_id: userId,
                    job_title: jobTitle,
                    phone_number: phoneNumber,
                    user_role,
                    focus_domains,
                    jurisdictions,
                });
        }

        if (result.error) {
            return NextResponse.json({ error: result.error.message }, { status: 500 });
        }

        return NextResponse.json({ message: "Metadata saved successfully" }, { status: 200 });
    } catch (err) {
        console.error("API error:", err);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}