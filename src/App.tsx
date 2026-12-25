import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { RegisterPage } from './pages/RegisterPage'
import { LoginPage } from './pages/LoginPage'
import { ShelfPage } from './pages/ShelfPage'
import { AddPlantPage } from './pages/AddPlantPage'
import { PlantPage } from './pages/PlantPage'
import { ChangePicturePage } from './pages/ChangePicturePage'
import { HouseholdsPage } from './pages/HouseholdsPage'
import { JoinPage } from './pages/JoinPage'
import { PlantRoute } from './components/PlantRoute'
import { PlantsLayout } from './components/PlantsLayout'
import { PrivateRoute } from './components/PrivateRoute'

const App = () => {

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/join" element={<JoinPage />} />

        <Route element={<PrivateRoute><PlantsLayout /></PrivateRoute>}>
          <Route path="/dashboard" element={<ShelfPage />} />
          <Route path="/plants/new" element={<AddPlantPage />} />
          <Route path="/plants/:plantId" element={<PlantRoute page={PlantPage} />} />
          <Route path="/plants/:plantId/picture" element={<PlantRoute page={ChangePicturePage} />} />
          <Route path="/households" element={<HouseholdsPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  )
}

export default App
