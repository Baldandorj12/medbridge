'use client';

import { useEffect, useState } from 'react';
import type { Question } from '@hospital/shared';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { api } from '../../../lib/api';
import { getConsultationId } from '../../../lib/session';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    const id = getConsultationId();
    if (id) void api.consultations.questions(id).then((data: { questions: Question[] }) => setQuestions(data.questions));
  }, []);

  const submit = async () => {
    const id = getConsultationId();
    if (!id) return;
    await api.consultations.updateAnswers(id, {
      answers: Object.entries(answers).map(([questionId, value]) => ({ questionId, value })),
    });
    location.href = '/intake/processing';
  };

  return (
    <div className="space-y-4 p-5">
      <h1 className="text-2xl font-black text-[#22323A]">Нэмэлт асуулт</h1>
      {questions.map((question) => (
        <Card key={question.id}>
          <p className="font-black">{question.promptMn}</p>
          {question.helpMn ? <p className="mt-1 text-sm text-[#5E6E76]">{question.helpMn}</p> : null}
          <div className="mt-3 grid gap-2">
            {question.options.map((option) => (
              <button
                key={option.value}
                onClick={() => setAnswers((current) => ({ ...current, [question.id]: option.value }))}
                className={`rounded-sm border px-3 py-2 text-left text-sm font-black ${
                  answers[question.id] === option.value ? 'border-[#0D8163] bg-[#E3F5EE]' : 'border-[#E3E6E5]'
                }`}
              >
                {option.labelMn}
              </button>
            ))}
          </div>
        </Card>
      ))}
      <Button onClick={submit}>Үр дүн гаргах</Button>
    </div>
  );
}
