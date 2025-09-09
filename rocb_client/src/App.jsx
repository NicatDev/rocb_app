import "./App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Login from "./pages/Login/Login";
import Navbar from "./components/Navbar/Navbar";
import Container from "./components/Container/Container";
import Registration from "./pages/Registration/Registration";
import Home from "./pages/Home/Home";
import Profile from "./pages/Profile/Profile";
import AddPost from "./pages/AddPost/AddPost";
import OnsitePeople from "./pages/OnsitePeople/OnsitePeople";
import PostDetail from "./pages/PostDetail/PostDetail";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Notifications from "./pages/Notifications/Notifications";
import UserProfile from "./pages/UserProfile/Profile";
import { UserProvider } from "./context/Context.jsx";
import AdminCheckDetail from "./pages/AdminCheckDetail/AdminCheckDetail";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import AdminRoute from "./components/AdminRoute/AdminRoute.jsx";
import UpdatePost from "./pages/UpdatePost/UpdatePost.jsx";

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </UserProvider>
  );
}

function AppContent() {
  const location = useLocation();
  const isLoginPage = location.pathname === "/login";

  return (
    <>
      <ToastContainer autoClose={1000} />
      {!isLoginPage ? (
        <>
          <Navbar />
          <Container>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/registration" element={<Registration />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile/my-profile" element={<Profile />} />
              <Route path="/profile/user/:id" element={<UserProfile />} />
              <Route path="/add-post" element={<AddPost />} />
              <Route path="/people-onsite" element={<OnsitePeople />} />
              <Route path="/post/detail/:postId" element={<PostDetail />} />
              <Route path="/admin/post/detail/:postId" element={<AdminRoute><AdminCheckDetail /></AdminRoute>} />
              <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/post/update-post/:postId" element={<UpdatePost/>} />
            </Routes>
          </Container>
        </>
      ) : (
        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>
      )}
    </>
  );
}

export default App;
