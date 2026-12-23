import { Preview } from "./ThemePreview";
import { Masthead } from "./components/Library";
import { useAuth } from "./auth";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useMatch,
} from "react-router-dom";
import { WorkoutList } from "./components/WorkoutList";
import { WorkoutSetup } from "./components/WorkoutSetup";
import { ActiveWorkout } from "./components/ActiveWorkout";
import { WorkoutHeatmap } from "./components/WorkoutHeatmap";
import { AuthProvider } from "./AuthContext";
import { PublicWorkoutList } from "./components/PublicWorkoutList";
import { PairTv } from "./components/PairTv";

function AppContent() {
  const playing = useMatch("/workout/:id");
  const { user, loading, login } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-900">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Get in the Gruuve
          </h1>
          <p className="text-gray-600 mb-6">Sign in to manage your workouts</p>
          <button
            onClick={login}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {!playing && <Masthead />}
      <Routes>
        <Route path="/" element={<WorkoutList />} />
        <Route path="/browse" element={<PublicWorkoutList />} />
        <Route path="/create" element={<WorkoutSetup />} />
        <Route path="/edit/:id" element={<WorkoutSetup />} />
        <Route path="/workout/:id" element={<ActiveWorkout />} />
        <Route path="/stats" element={<WorkoutHeatmap />} />
        <Route path="/tv" element={<PairTv />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Preview>
          <AppContent />
        </Preview>
      </AuthProvider>
    </Router>
  );
}

export default App;
