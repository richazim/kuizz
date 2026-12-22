export const globalQuiz = {
  groups: [
    {
      id: 'abc',
      name: 'Group 1',
      cards: [
        {
          id: 'card1',
          title: 'Card 1',
          chapters: [
            {
              title: 'Chapter 1',
              questions: [
                {
                  question: 'Question 1',
                  answers: [
                    { answer: 'Answer 1', isCorrect: true },
                    { answer: 'Answer 2', isCorrect: false },
                    { answer: 'Answer 3', isCorrect: false },
                  ],
                  why: 'Reason for the answer',
                },
              ],
            },
          ],
        },
        {
          id: 'card2',
          title: 'Card 2',
          chapters: [
            {
              title: 'Chapter 2',
              questions: [
                {
                  question: 'Question 2',
                  answers: [
                    { answer: 'Answer 1', isCorrect: true },
                    { answer: 'Answer 2', isCorrect: false },
                    { answer: 'Answer 3', isCorrect: false },
                  ],
                  why: 'Reason for the answer',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
