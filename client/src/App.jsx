import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { Spinner } from './components/Feedback'
import { useAuth } from './context/auth-context'

// Performance: each page is its own chunk, downloaded only when it is opened
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Fridge = lazy(() => import('./pages/Fridge'))
const AddFood = lazy(() => import('./pages/AddFood'))
const EditFood = lazy(() => import('./pages/EditFood'))
const ProfileLayout = lazy(() => import('./pages/profile/ProfileLayout'))
const MyProfile = lazy(() => import('./pages/profile/MyProfile'))
const PersonalInfo = lazy(() => import('./pages/profile/PersonalInfo'))
const FoodPreferences = lazy(() => import('./pages/profile/FoodPreferences'))
const Notifications = lazy(() => import('./pages/profile/Notifications'))
const AccountSecurity = lazy(() => import('./pages/profile/AccountSecurity'))
const Recipes = lazy(() => import('./pages/Recipes'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Guests see the landing page; logged-in users go straight to their Dashboard
function Home() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing />
}

function App() {
  return (
    <>
      <Navbar />
      <main style={{ padding: '16px' }}>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Everything below needs a logged-in user */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/fridge" element={<Fridge />} />
              <Route path="/foods/new" element={<AddFood />} />
              <Route path="/foods/:id/edit" element={<EditFood />} />
              <Route path="/recipes" element={<Recipes />} />
              <Route path="/profile" element={<ProfileLayout />}>
                <Route index element={<MyProfile />} />
                <Route path="personal" element={<PersonalInfo />} />
                <Route path="preferences" element={<FoodPreferences />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="security" element={<AccountSecurity />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </>
  )
}

export default App
