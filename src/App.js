import MainPage from './pages/MainPage';
import { LanguageProvider } from './i18n/LanguageContext';

function App() {
  return (
    <LanguageProvider>
      <MainPage />
    </LanguageProvider>
  );
}

export default App;
