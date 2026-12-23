"use client";

import { markAllRead, setFollow, setGroupMembership } from "@/app/community-actions";
import { useAction } from "./action-form";

export function FollowButton({ kind, target, on, label }: { kind: "activity" | "event"; target: string; on: boolean; label: string }) {
  const { pending, run, message } = useAction();
  return (
    <>
      <button type="button" disabled={pending} aria-pressed={on} onClick={() => run(() => setFollow(kind, target, !on))} className={on ? "btn btn-primary" : "btn btn-outline"}>{on ? `Following ${label}` : `Follow ${label}`}</button>
      {message}
    </>
  );
}

export function JoinButton({ group, joined, name }: { group: string; joined: boolean; name: string }) {
  const { pending, run, message } = useAction();
  return (
    <>
      <button type="button" disabled={pending} onClick={() => run(() => setGroupMembership(group, !joined))} className={joined ? "btn btn-outline" : "btn btn-primary"}>{joined ? "Leave" : "Join"}<span className="sr-only"> {name} group</span></button>
      {message}
    </>
  );
}

export function MarkAllRead() {
  const { pending, run, message } = useAction();
  return <><button type="button" disabled={pending} onClick={() => run(markAllRead)} className="btn btn-outline">Mark all as read</button>{message}</>;
}
