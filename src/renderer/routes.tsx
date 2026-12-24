import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

import { GroupsScreen } from './screens/groups/groups'
import GroupLayout from './layouts/GroupLayout'
import CardsScreen from './screens/cards/cards'
import ChaptersScreen from './screens/chapters/chapters'
import Quiz from './screens/CardDetails/Quiz'
import { AboutScreen } from './screens/about/about'

export function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Car la fenêtre "main" démarre sur #/main */}
        <Route element={<Navigate replace to="/" />} path="/main" />

        <Route element={<GroupLayout />} path="/">
          <Route element={<GroupsScreen />} index />

          <Route element={<CardsScreen />} path="/groups/:id/cards" />

          <Route
            element={<ChaptersScreen />}
            path="/groups/:groupId/cards/:cardId/chapters"
          />

          <Route
            element={<Quiz />}
            path="/groups/:groupId/cards/:cardId/chapters/:chapterId"
          />

          <Route
            element={<Quiz />}
            path="/groups/:groupId/cards/:cardId/chapters/:chapterId/:chapterIdMax"
          />

          <Route element={<div>Not Found</div>} path="*" />
        </Route>

        <Route element={<AboutScreen />} path="/about" />
      </Routes>
    </Router>
  )
}
