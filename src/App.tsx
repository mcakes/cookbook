import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import RecipePage from "./pages/RecipePage";
import MealPlannerPage from "./pages/MealPlannerPage";

// The editor pulls in the markdown editor and YAML tooling; only load it on demand.
const EditorPage = lazy(() => import("./pages/EditorPage"));

function lazyPage(page: React.ReactNode) {
  return <Suspense fallback={<p className="text-muted">Loading…</p>}>{page}</Suspense>;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/recipe/:slug" element={<RecipePage />} />
            <Route path="/new" element={lazyPage(<EditorPage />)} />
            <Route path="/edit/:slug" element={lazyPage(<EditorPage />)} />
            <Route path="/meal-planner" element={<MealPlannerPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
