import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, CheckCircle2, HelpCircle, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/services/api/axios";
import {
  courseService,
  type SubmitQuizResponse,
} from "@/services/course.service";

interface LessonQuizPanelProps {
  lessonId: string;
  onPassed?: (certificateId?: string) => void;
}

export function LessonQuizPanel({ lessonId, onPassed }: LessonQuizPanelProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<SubmitQuizResponse | null>(null);

  const { data: quiz, isLoading } = useQuery({
    queryKey: ["lesson", "quiz", lessonId],
    queryFn: () => courseService.getLessonQuiz(lessonId),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-6 text-xs text-slate-500">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span>Loading lesson quiz...</span>
      </div>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <div className="border border-border bg-slate-50 p-4 text-xs text-slate-600">
        <p className="font-medium text-slate-900">No quiz attached yet</p>
        <p className="mt-1">
          When your instructor publishes a quiz for this lesson, you can take
          and grade it right here.
        </p>
      </div>
    );
  }

  const allAnswered = quiz.questions.every(
    (_q, idx) => answers[idx] !== undefined
  );

  const handleSubmit = async () => {
    if (!allAnswered) {
      toast.error("Please select an answer for every question.");
      return;
    }

    setSubmitting(true);
    try {
      const orderedAnswers = quiz.questions.map((_, idx) => answers[idx] ?? 0);
      const result = await courseService.submitLessonQuiz(
        lessonId,
        orderedAnswers
      );
      setSubmission(result);

      if (result.passed) {
        toast.success(`Quiz passed (${result.scorePercent}%)!`);
        onPassed?.(result.progress?.certificateId);
      } else {
        toast.warning(
          `Scored ${result.scorePercent}%. Need ${result.passingScorePercent}% to pass.`
        );
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not submit quiz."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="size-4 text-primary" />
          <h3 className="text-sm font-semibold text-slate-900">
            Lesson Assessment
          </h3>
        </div>
        <span className="bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-primary">
          Passing score: {quiz.passingScorePercent}%
        </span>
      </div>

      {quiz.latestAttempt && !submission && (
        <div className="border border-border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
          Last attempt:{" "}
          <span className="font-semibold text-slate-900">
            {quiz.latestAttempt.scorePercent}%
          </span>{" "}
          ({quiz.latestAttempt.passed ? "Passed" : "Not passed"})
        </div>
      )}

      {submission && (
        <div
          className={`flex items-center justify-between gap-3 border p-4 text-xs ${
            submission.passed
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {submission.passed ? (
              <Award className="size-5 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="size-5 shrink-0 text-amber-600" />
            )}
            <div>
              <p className="font-semibold">
                {submission.passed
                  ? "Congratulations! You passed."
                  : "Keep practicing and try again."}
              </p>
              <p className="mt-0.5 text-[11px]">
                Score: {submission.scorePercent}% ({submission.correctCount}/
                {submission.totalQuestions} correct)
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {quiz.questions.map((question, qIdx) => {
          const resultRow = submission?.results.find(
            (r) => r.questionIndex === qIdx
          );
          return (
            <div
              key={`${qIdx}-${question.prompt}`}
              className="border border-border bg-white p-4"
            >
              <p className="text-xs font-semibold text-slate-900">
                {qIdx + 1}. {question.prompt}
              </p>

              <div className="mt-3 space-y-2">
                {question.options.map((option, optIdx) => {
                  const selected = answers[qIdx] === optIdx;
                  const isCorrectOption =
                    resultRow?.correctOptionIndex === optIdx;
                  const isWrongSelected =
                    resultRow && selected && !resultRow.isCorrect;

                  return (
                    <label
                      key={optIdx}
                      className={`flex cursor-pointer items-center justify-between gap-2 border px-3 py-2 text-xs transition-colors ${
                        isCorrectOption
                          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                          : isWrongSelected
                            ? "border-rose-300 bg-rose-50 text-rose-900"
                            : selected
                              ? "border-primary bg-indigo-50 text-primary"
                              : "border-border bg-slate-50/50 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name={`quiz-q-${qIdx}`}
                          checked={selected}
                          onChange={() =>
                            setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                          }
                          className="accent-primary"
                        />
                        <span>{option}</span>
                      </span>

                      {resultRow && isCorrectOption && (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                      )}
                      {resultRow && isWrongSelected && (
                        <XCircle className="size-4 shrink-0 text-rose-600" />
                      )}
                    </label>
                  );
                })}
              </div>

              {resultRow?.explanation && (
                <p className="mt-2.5 border-t border-border/70 pt-2 text-[11px] text-slate-600">
                  {resultRow.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <Button
        type="button"
        disabled={submitting || !allAnswered}
        onClick={handleSubmit}
        className="h-9 rounded-none bg-primary px-5 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
      >
        {submitting ? "Grading..." : "Submit Quiz"}
      </Button>
    </div>
  );
}
