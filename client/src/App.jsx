import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Fridge from './pages/Fridge'
import AddFood from './pages/AddFood'
import EditFood from './pages/EditFood'
import ProfileLayout from './pages/profile/ProfileLayout'
import MyProfile from './pages/profile/MyProfile'
import PersonalInfo from './pages/profile/PersonalInfo'
import FoodPreferences from './pages/profile/FoodPreferences'
import Notifications from './pages/profile/Notifications'
import AccountSecurity from './pages/profile/AccountSecurity'
import Recipes from './pages/Recipes'
import NotFound from './pages/NotFound'

function App() {
  return (
    <>
      <Navbar />
      <main style={{ padding: '16px' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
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
      </main>
    </>
  )
}

export default App