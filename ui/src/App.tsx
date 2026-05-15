import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { FunctionCommEditorPage } from "./pages/FunctionCommEditorPage";
import { HomePage } from "./pages/HomePage";
import { NewFilePage } from "./pages/NewFilePage";

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/new" element={<NewFilePage />} />
        <Route path="/editor/function-comm" element={<FunctionCommEditorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
