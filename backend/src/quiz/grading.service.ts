import { Injectable } from "@nestjs/common";

interface GradedAnswer {
  questionId: string;
  userAnswer: any;
  correctAnswer: any;
  isCorrect: boolean;
  points: number;
  pointsEarned: number;
}

interface GradeResult {
  score: number;
  gradedAnswers: GradedAnswer[];
  totalPoints: number;
  earnedPoints: number;
}

@Injectable()
export class GradingService {
  grade(questions: any[], answers: any[]): GradeResult {
    let totalPoints = 0;
    let earnedPoints = 0;
    const gradedAnswers: GradedAnswer[] = [];

    for (const question of questions) {
      totalPoints += question.points;
      const userAnswer = answers.find((a: any) => a.questionId === question.id);
      const correctAnswer = question.correctAnswer;

      let isCorrect = false;
      switch (question.type) {
        case "MCQ":
        case "TRUE_FALSE":
          isCorrect = userAnswer?.answer === correctAnswer;
          break;
        case "MULTIPLE_ANSWER": {
          const userSet = new Set(userAnswer?.answer || []);
          const correctSet = new Set(correctAnswer || []);
          isCorrect =
            userSet.size === correctSet.size &&
            [...userSet].every((v) => correctSet.has(v));
          break;
        }
        case "SHORT_ANSWER":
          isCorrect = this.fuzzyMatch(userAnswer?.answer, correctAnswer);
          break;
        case "CODING":
          // Coding questions handled separately via test cases
          isCorrect = userAnswer?.passed !== undefined ? userAnswer.passed : false;
          break;
      }

      const pointsEarned = isCorrect ? question.points : 0;
      earnedPoints += pointsEarned;

      gradedAnswers.push({
        questionId: question.id,
        userAnswer: userAnswer?.answer,
        correctAnswer: isCorrect ? undefined : correctAnswer, // Only reveal if wrong
        isCorrect,
        points: question.points,
        pointsEarned,
      });
    }

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    return { score, gradedAnswers, totalPoints, earnedPoints };
  }

  private fuzzyMatch(userAnswer: string, correctAnswer: string): boolean {
    if (!userAnswer || !correctAnswer) return false;
    const normalize = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
    return normalize(userAnswer) === normalize(correctAnswer);
  }
}
