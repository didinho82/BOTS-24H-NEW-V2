import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import BotDetail from "./pages/BotDetail";
import NewBot from "./pages/NewBot";
import Setup from "./pages/Setup";
import { isSupabaseConfigured } from "./lib/supabase";

export default function App() {
  if (!isSupabaseConfigured) {
    return <Setup />;
  }
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/bots/new" element={<NewBot />} />
        <Route path="/bots/:id" element={<BotDetail />} />
      </Routes>
    </Layout>
  );
}
