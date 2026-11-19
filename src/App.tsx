import LandingPage from '@/features/landing/pages/LandingPage'
import AuthModal from "@/features/auth/components/AuthModal";

function App() {
  return <LandingPage AuthModal={AuthModal} />;
}

export default App
