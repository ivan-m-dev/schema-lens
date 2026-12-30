import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { AppProvider } from './context/AppContext'
import { MyReviewsPage } from './pages/MyReviews/MyReviewsPage'
import { NewReviewPage } from './pages/NewReview/NewReviewPage'
import { NotFoundPage } from './pages/NotFound/NotFoundPage'
import { ReviewPage } from './pages/Review/ReviewPage'
import { SignInPage } from './pages/SignIn/SignInPage'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<SignInPage />} />
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/reviews/new" replace />} />
            <Route path="/reviews" element={<MyReviewsPage />} />
            <Route path="/reviews/new" element={<NewReviewPage />} />
            <Route path="/reviews/:id" element={<ReviewPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
