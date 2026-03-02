import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminUpload from "./pages/AdminUpload";
import StudentView from "./pages/StudentView";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin-upload" element={<AdminUpload />} />
        <Route path="/student" element={<StudentView />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
