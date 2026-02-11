import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SurveyPage from './pages/SurveyPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/survey" element={<SurveyPage />} />
        <Route path="*" element={<Navigate to="/survey" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
