"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, MessageCircle, ChevronRight, XCircle, Loader2, Send, X } from "lucide-react";
import { whatsappGateTaskList, majorStates } from "../data/whatsappGate";
import type { LanguageQuestion, LanguageTask } from "../data/whatsappGate";
import { getCommunityInvite } from "../actions/community";

interface JoinGateProps {
  onStatusChange?: (isSubmitted: boolean) => void;
}

const QUESTIONS_PER_ATTEMPT = 3;

function shuffleQuestions(questions: LanguageQuestion[]) {
  const shuffled = [...questions];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function pickRandomQuestions(
  questions: LanguageQuestion[],
  previousQuestions: LanguageQuestion[] = []
) {
  const previousIds = new Set(previousQuestions.map((question) => question.id));
  const freshQuestions = questions.filter((question) => !previousIds.has(question.id));
  const candidateQuestions =
    freshQuestions.length >= QUESTIONS_PER_ATTEMPT ? freshQuestions : questions;

  return shuffleQuestions(candidateQuestions).slice(
    0,
    Math.min(QUESTIONS_PER_ATTEMPT, candidateQuestions.length)
  );
}

export default function JoinGate({ onStatusChange }: JoinGateProps) {
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<LanguageTask | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<LanguageQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultPopup, setResultPopup] = useState<"success" | "failure" | null>(null);
  const [telegramLink, setTelegramLink] = useState<string | null>(null);

  useEffect(() => {
    const fetchTelegramLink = async () => {
      const res = await getCommunityInvite("Global");
      if ("link" in res) {
        setTelegramLink(res.link || "https://t.me/keralacoderscafe");
      }
    };
    fetchTelegramLink();
  }, []);

  const startTask = (task: LanguageTask) => {
    setSelectedTask(task);
    setActiveQuestions(pickRandomQuestions(task.questions));
    setAnswers({});
    setError(null);
  };

  const handleOptionSelect = (questionId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleTelegramJoin = async (stateName: string) => {
    setIsSubmitting(true);
    const res = await getCommunityInvite(stateName);
    if ("link" in res) {
      setInviteLink(res.link || null);
      onStatusChange?.(true);
    }
    setIsSubmitting(false);
  };

  const handleSubmit = async () => {
    if (!selectedTask || !selectedState) return;

    setIsSubmitting(true);
    const res = await getCommunityInvite(selectedState, selectedTask.key, answers);

    if ("link" in res) {
      setInviteLink(res.link || null);
      onStatusChange?.(true);
      setResultPopup("success");
    } else if ("error" in res) {
      setError(res.error || "Verification failed. Try this new set.");
      setAnswers({});
      setActiveQuestions(pickRandomQuestions(selectedTask.questions, activeQuestions));
      setResultPopup("failure");
    }
    setIsSubmitting(false);
  };

  const handleTryAgain = () => {
    setResultPopup(null);
    setError(null);
  };

  const reset = () => {
    setSelectedState(null);
    setSelectedTask(null);
    setActiveQuestions([]);
    setAnswers({});
    onStatusChange?.(false);
    setInviteLink(null);
    setError(null);
    setResultPopup(null);
  };

  // ─── STEP 0: Select State ───
  if (!selectedState) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 font-black uppercase tracking-tight hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back Home
        </Link>

        <div className="border-4 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="mb-6 border-3 border-black bg-kcc-green p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="inline-block border-2 border-black bg-black px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              Technical WhatsApp Community
            </span>
            <p className="mt-2 text-sm font-bold text-black">
              Complete a few simple tech questions to join our Technical WhatsApp Community — solve them to unlock your invite!
            </p>
          </div>

          <h1 className="text-4xl font-black uppercase tracking-tight text-black leading-none">
            Where are you from?
          </h1>
          <p className="mt-4 text-lg font-bold text-black/70">
            We operate location-based chapters to keep the community local and relevant.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {majorStates.map((state) => (
              <button
                key={state}
                onClick={() => setSelectedState(state)}
                className="group border-3 border-black bg-white p-6 text-left transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:bg-kcc-gold hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                <span className="text-xl font-black uppercase text-black group-hover:underline">
                  {state}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─── STEP 0.5: Global Community (Telegram) ───
  if (selectedState !== "Kerala") {
    return (
      <div className="mx-auto max-w-xl px-6 py-20">
        <div className="border-4 border-black bg-kcc-green p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
              <Send className="h-10 w-10 text-black translate-x-[-2px]" />
            </div>
            <h2 className="text-3xl font-black uppercase text-black leading-tight">Join our global community</h2>
            <p className="mt-4 text-lg font-bold text-black/80">
              Our WhatsApp groups are currently exclusive to Kerala residents. However, everyone is welcome in our global Telegram!
            </p>

            {inviteLink ? (
              <Link
                href={inviteLink}
                target="_blank"
                rel="noopener"
                className="mt-8 inline-flex h-16 w-full items-center justify-center gap-3 border-3 border-black bg-black px-8 text-lg font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,136,204,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,136,204,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                <Send className="h-5 w-5" />
                Join on Telegram
              </Link>
            ) : (
              <button
                onClick={() => handleTelegramJoin(selectedState)}
                disabled={isSubmitting}
                className="mt-8 inline-flex h-16 w-full items-center justify-center gap-3 border-3 border-black bg-black px-8 text-lg font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,136,204,1)] transition-all enabled:hover:translate-x-[-2px] enabled:hover:translate-y-[-2px]"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Send className="h-5 w-5" />}
                Get Telegram Link
              </button>
            )}

            <button onClick={reset} className="mt-6 text-sm font-black uppercase tracking-wider text-black/60 hover:text-black hover:underline">
              Changed my mind (Go back)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── STEP 1: Select Language ───
  if (!selectedTask) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <button onClick={reset} className="mb-8 inline-flex items-center gap-2 font-black uppercase tracking-tight hover:underline">
          <ArrowLeft className="h-4 w-4" /> Change Location
        </button>

        <div className="border-4 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h1 className="text-4xl font-black uppercase tracking-tight text-black leading-none">
            Welcome, Keralite!
          </h1>
          <p className="mt-4 text-lg font-bold text-black/70">
            Pick your language to solve a small challenge and unlock our Kerala-only WhatsApp group.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {whatsappGateTaskList.map((task) => (
              <button
                key={task.key}
                onClick={() => startTask(task)}
                className="group flex flex-col border-3 border-black bg-white p-5 text-left transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:bg-kcc-gold hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                <span className="mb-2 inline-block self-start border-2 border-black bg-kcc-green px-2 py-0.5 text-[0.65rem] font-black uppercase tracking-widest text-black">
                  {task.badge}
                </span>
                <span className="text-xl font-black uppercase text-black group-hover:underline">
                  {task.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 border-t-2 border-dashed border-black/10 pt-6 text-center">
            <p className="font-bold text-black/60 text-sm">
              Not from Kerala, or prefer Telegram?
            </p>
            <Link
              href={telegramLink || "https://t.me/keralacoderscafe"}
              target="_blank"
              rel="noopener"
              className="mt-3 inline-flex items-center gap-2 border-2 border-black bg-[#22A7F0] text-white px-5 py-2 text-xs font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <Send className="h-4 w-4" />
              Join KCC Telegram 🚀
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── STEP 2: Answer Questions ───
  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <button
        onClick={() => {
          setSelectedTask(null);
          setActiveQuestions([]);
          setAnswers({});
          setError(null);
        }}
        className="mb-8 inline-flex items-center gap-2 font-black uppercase tracking-tight hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Change Language
      </button>

      <div className="border-4 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="mb-8 border-b-2 border-black pb-6">
          <span className="inline-block border-2 border-black bg-kcc-accent px-3 py-1 text-xs font-black uppercase tracking-widest text-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            {selectedTask.label} Challenge
          </span>
          <h1 className="mt-4 text-3xl font-black uppercase tracking-tight text-black leading-none">
            {selectedTask.title}
          </h1>
          <p className="mt-3 font-bold text-black/60 italic">
            Hint: {selectedTask.hint}
          </p>
          {error && (
            <p className="mt-4 border-2 border-red-500 bg-red-50 px-4 py-3 text-sm font-black uppercase text-red-700">
              Here are three new random questions.
            </p>
          )}
        </div>

        <div className="space-y-10">
          {activeQuestions.map((q, idx) => (
            <div key={q.id}>
              <h3 className="flex gap-3 text-xl font-black text-black">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-black bg-kcc-gold text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  {idx + 1}
                </span>
                {q.prompt}
              </h3>
              <div className="mt-5 grid gap-3">
                {q.options.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleOptionSelect(q.id, option)}
                    className={`border-3 p-4 text-left font-bold transition-all ${answers[q.id] === option
                        ? "border-black bg-kcc-green shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-1px] translate-y-[-1px]"
                        : "border-black/10 bg-white hover:border-black/30"
                      }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < activeQuestions.length || isSubmitting}
          className="mt-12 inline-flex h-16 w-full items-center justify-center gap-3 border-3 border-black bg-black px-8 text-xl font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] transition-all enabled:shadow-[6px_6px_0px_0px_rgba(0,229,255,1)] enabled:hover:translate-x-[-2px] enabled:hover:translate-y-[-2px] enabled:hover:shadow-[8px_8px_0px_0px_rgba(0,229,255,1)] disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="animate-spin" /> : "Check Answers"} <ChevronRight className="h-5 w-5 stroke-[4]" />
        </button>
      </div>

      {resultPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-5">
          <div
            className={`relative w-full max-w-xl max-h-[90vh] overflow-y-auto border-4 border-black p-6 sm:p-8 text-center shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] ${
              resultPopup === "success" ? "bg-kcc-green" : "bg-white"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-result-title"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-4 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
              {resultPopup === "success" ? (
                <CheckCircle2 className="h-10 w-10 text-black" />
              ) : (
                <XCircle className="h-10 w-10 text-red-500" />
              )}
            </div>

            {resultPopup === "success" ? (
              <>
                <h2 id="join-result-title" className="text-3xl font-black uppercase text-black leading-tight">
                  Verification Successful!
                </h2>
                <p className="mt-3 text-base sm:text-lg font-bold text-black/80">
                  You&apos;re in! Join our verified Kerala WhatsApp community below.
                </p>

                <div className="mt-5 space-y-4 text-left">
                  <div className="border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <p className="mb-2 text-xs font-black uppercase tracking-wider text-black/60">
                      Official Main Technical Group
                    </p>
                    <ul className="mb-4 space-y-1.5 text-xs sm:text-sm font-bold text-black">
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Direct message an admin after requesting to get approved</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>24 hours active developer group</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Ask any tech doubts anytime</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Present your projects for free</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Learn &amp; connect with experienced developers</span>
                      </li>
                    </ul>
                    <Link
                      href="https://chat.whatsapp.com/CjaNEo1v7CJ9iNwgONeZeL?s=cl&p=a&iam=2"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-14 w-full items-center justify-center gap-3 border-3 border-black bg-black px-6 text-sm sm:text-base font-black uppercase text-white shadow-[5px_5px_0px_0px_rgba(37,211,102,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_0px_rgba(37,211,102,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <MessageCircle className="h-5 w-5 shrink-0 stroke-[3]" />
                      Official Main Technical Group
                    </Link>
                  </div>

                  <div className="border-3 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <p className="mb-2 text-xs font-black uppercase tracking-wider text-black/60">
                      Entry Group
                    </p>
                    <ul className="mb-4 space-y-1.5 text-xs sm:text-sm font-bold text-black">
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Join directly without admin approval</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Entry group — wait here to be added to the main group</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>No issue if you are not active</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-black" />
                        <span>Regular tech updates shared</span>
                      </li>
                    </ul>
                    <Link
                      href={inviteLink || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-13 w-full items-center justify-center gap-3 border-3 border-black bg-kcc-gold px-6 text-sm sm:text-base font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
                    >
                      <MessageCircle className="h-5 w-5 shrink-0 stroke-[2.5]" />
                      Join Entry Group
                    </Link>
                  </div>

                  <div className="border-3 border-black bg-kcc-paper p-3.5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <p className="mb-1 text-xs font-black uppercase tracking-wider text-black/60">
                      Additional &amp; Promotions
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-black">
                      Promotions on our WhatsApp channel, website, and project pins are available — contact an admin for more details.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3">

                  <div className="flex items-center my-2">
                    <div className="flex-grow border-t-2 border-black/15" />
                    <span className="mx-3 text-xs font-black uppercase text-black/50">AND / OR</span>
                    <div className="flex-grow border-t-2 border-black/15" />
                  </div>

                  <Link
                    href={telegramLink || "https://t.me/keralacoderscafe"}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex h-14 w-full items-center justify-center gap-3 border-3 border-black bg-white px-8 text-base font-black uppercase text-[#22A7F0] shadow-[4px_4px_0px_0px_rgba(0,136,204,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,136,204,1)] transition-all"
                  >
                    <Send className="h-5 w-5" />
                    Join Telegram Channel
                  </Link>

                  <div className="mt-4 text-center">
                    <Link href="/" className="inline-flex items-center gap-2 text-sm font-black uppercase text-black/60 hover:text-black hover:underline transition-colors">
                      <ArrowLeft className="h-4 w-4" /> Back to Home
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h2 id="join-result-title" className="text-3xl font-black uppercase text-black">
                  Not quite right...
                </h2>
                <p className="mt-4 text-lg font-bold text-black/80">
                  {error || "Verification failed. Please try again to unlock the link!"}
                </p>

                <button
                  onClick={handleTryAgain}
                  className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2 border-3 border-black bg-kcc-gold font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:translate-x-[-1px] hover:translate-y-[-1px]"
                >
                  Try Again
                </button>

                <div className="mt-6 text-center">
                  <Link href="/" className="inline-flex items-center gap-2 text-sm font-black uppercase text-black/60 hover:text-black hover:underline transition-colors">
                    <ArrowLeft className="h-4 w-4" /> Back to Home
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
