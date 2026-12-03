import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import englishWords from 'an-array-of-english-words';
import {registerEnglishWords} from './utils/targetSentences';

registerEnglishWords(englishWords);

createRoot(document.getElementById('root')!).render(<App />);
