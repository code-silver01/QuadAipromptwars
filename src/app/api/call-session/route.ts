import { NextRequest, NextResponse } from "next/server";

export type CallSessionStatus = "idle" | "ringing" | "active" | "ended";

export interface CallSessionState {
  room: string;
  status: CallSessionStatus;
  caller_number: string;
  case_id: string | null;
  line_index: number;
  awaiting_user_reply: boolean;
  last_caller_line: string;
  last_user_reply: string;
  updated_at: number;
}

const sessions = new Map<string, CallSessionState>();

function getOrCreate(room: string): CallSessionState {
  const existing = sessions.get(room);
  if (existing) return existing;
  const fresh: CallSessionState = {
    room,
    status: "idle",
    caller_number: "+919800001001",
    case_id: null,
    line_index: 0,
    awaiting_user_reply: false,
    last_caller_line: "",
    last_user_reply: "",
    updated_at: Date.now(),
  };
  sessions.set(room, fresh);
  return fresh;
}

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get("room")?.trim() || "bolsafe-demo-room";
  return NextResponse.json(getOrCreate(room));
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action: "ring" | "answer" | "caller_line" | "user_reply" | "end" | "reset";
      room?: string;
      caller_number?: string;
      case_id?: string;
      line_index?: number;
      text?: string;
    };

    const room = (body.room || "bolsafe-demo-room").trim();
    const state = getOrCreate(room);

    switch (body.action) {
      case "ring":
        state.status = "ringing";
        state.caller_number = body.caller_number?.trim() || "+919800001001";
        state.case_id = null;
        state.line_index = 0;
        state.awaiting_user_reply = false;
        state.last_caller_line = "";
        state.last_user_reply = "";
        break;

      case "answer":
        state.status = "active";
        if (body.case_id) state.case_id = body.case_id;
        break;

      case "caller_line":
        state.status = "active";
        if (typeof body.line_index === "number") state.line_index = body.line_index;
        if (body.text) state.last_caller_line = body.text;
        state.awaiting_user_reply = true;
        break;

      case "user_reply":
        if (body.text) state.last_user_reply = body.text;
        state.awaiting_user_reply = false;
        break;

      case "end":
        state.status = "ended";
        state.awaiting_user_reply = false;
        break;

      case "reset":
        state.status = "idle";
        state.line_index = 0;
        state.awaiting_user_reply = false;
        state.last_caller_line = "";
        state.last_user_reply = "";
        state.case_id = null;
        break;
    }

    state.updated_at = Date.now();
    sessions.set(room, state);
    return NextResponse.json(state);
  } catch {
    return NextResponse.json(
      { error: "Invalid call-session request." },
      { status: 400 }
    );
  }
}
