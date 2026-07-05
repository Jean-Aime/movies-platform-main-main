import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Home } from './pages/Home';
import { Movies } from './pages/Movies';
import { Series } from './pages/Series';
import { MovieDetail } from './pages/MovieDetail';
import { Watch } from './pages/Watch';
import { Search } from './pages/Search';
import { MyList } from './pages/MyList';
import { Profile } from './pages/Profile';
import { InterpreterDetail } from './pages/InterpreterDetail';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { AdminDashboard } from './pages/admin/Dashboard';
import { UploadMovie } from './pages/admin/UploadMovie';
import { ManageMovies } from './pages/admin/ManageMovies';
import { ManageSeries } from './pages/admin/ManageSeries';
import { CreateSeries } from './pages/admin/CreateSeries';
import { ManageAds } from './pages/admin/ManageAds';
import { AdminSettings } from './pages/admin/AdminSettings';
import { ManageInterpreters } from './pages/admin/ManageInterpreters';
import { AboutPage, PrivacyPage, TermsPage, ContactPage, HelpPage, CookiesPage } from './pages/info/InfoPages';
import { useAuth } from './hooks/useAuth';

function App() {
  // Bootstrap profile into Zustand store on auth changes
  useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/series" element={<Series />} />
          <Route path="/search" element={<Search />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/interpreter/:id" element={<InterpreterDetail />} />
          <Route path="/watch/:id" element={<Watch />} />
          <Route path="/my-list" element={<ProtectedRoute><MyList /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/report" element={<ContactPage />} />
          <Route path="/faq" element={<HelpPage />} />
          <Route path="/cookies" element={<CookiesPage />} />
        </Route>
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="upload" element={<UploadMovie />} />
          <Route path="movies" element={<ManageMovies />} />
          <Route path="series" element={<ManageSeries />} />
          <Route path="series/create" element={<CreateSeries />} />
          <Route path="ads" element={<ManageAds />} />
          <Route path="interpreters" element={<ManageInterpreters />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
