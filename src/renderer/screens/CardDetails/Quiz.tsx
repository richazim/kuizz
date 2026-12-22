import { useEffect, useMemo, useState } from 'react'
import QAndAEdition from 'renderer/components/QAndAEdition'
import QAndAPlayer from 'renderer/components/QAndAPlayer'
import { useCardChapterQuestions } from 'renderer/hooks/useCardChaptersQuestions'
import { removeQuSize0, resetCorrect, useChForPlayer } from 'renderer/store/zustand/useChForPlayer'
import { ChapterWithQuestions } from 'shared/types/quiz'

export default function Quiz() {
  const [chapterStep, setChapterStep] = useState(1)
  const init = useChForPlayer(s => s.init);

  const {
    isValid,
    isLoaded,
    card,
    selectedChapters,
    // chapter,
    playParam,
  } = useCardChapterQuestions()

  useEffect(() => {
    const ch2 = removeQuSize0(selectedChapters);
    init(ch2)
  }, [selectedChapters])


  const incrementChapterStep = () => {
    if (chapterStep < selectedChapters.length) {
      setChapterStep(prev => prev + 1)
    }
  }

  const decrementChapterStep = () => {
    if (chapterStep > 1) {
      setChapterStep(prev => prev - 1)
    }
  }

  if (!isValid)
    return <div className="text-white">Erreur : identifiants invalides.</div>
  if (!isLoaded) return <div className="text-white">Chargement…</div>
  if (!card)
    return <div className="text-white">Erreur : carte introuvable.</div>
  if (selectedChapters.length === 0)
    return <div className="text-white">Chapitre(s) non trouvé.</div>

  return (
    <div className="text-white">
      <h2>
        {selectedChapters[chapterStep - 1]?.title} ({chapterStep}/{selectedChapters.length})
      </h2>
      <ul>
        {/* {questions.map((q) => (
          <li key={q.id}>
            {q.question}
            <ul>
              {q.answers.map((a) => (
                <li key={a.id}>{a.answer} {a.isCorrect && '✅'}</li>
              ))}
            </ul>
          </li>
        ))} */}

        {!playParam ? (
          <QAndAEdition
            chapterStep={chapterStep}
            chapters={selectedChapters}
            decrementChapterStep={decrementChapterStep}
            incrementChapterStep={incrementChapterStep}
          />
        ) : (
          <QAndAPlayer
            chapterStep={chapterStep}
            selectedChapters={selectedChapters}
            decrementChapterStep={decrementChapterStep}
            incrementChapterStep={incrementChapterStep}
          />
        )}
      </ul>
    </div>
  )
}
