import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Components
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import BlogList from "./components/BlogList";
import BlogEditor from "./components/BlogEditor";
import WorkList from "./components/WorkList";
import WorkEditor from "./components/WorkEditor";
import InvoiceList from "./components/InvoiceList";
import InvoiceEditor from "./components/InvoiceEditor";
import InvoicePreview from "./components/InvoicePreview";
import SiteContent from "./components/SiteContent";
import Settings from "./components/Settings";
import ServicePages from "./components/ServicePages";
import ServicePageEditor from "./components/ServicePageEditor";
import Traffic from "./components/Traffic";
import Rankings from "./components/Rankings";
import SeoHealth from "./components/SeoHealth";
import Enquiries from "./components/Enquiries";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

// Main App Component
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" />} />
                      <Route path="/dashboard" element={<Dashboard />} />

                      {/* Blog Routes */}
                      <Route path="/blogs" element={<BlogList />} />
                      <Route
                        path="/blogs/create"
                        element={<BlogEditor mode="create" />}
                      />
                      <Route
                        path="/blogs/edit/:id"
                        element={<BlogEditor mode="edit" />}
                      />

                      {/* Work Projects Routes */}
                      <Route path="/works" element={<WorkList />} />
                      <Route
                        path="/works/create"
                        element={<WorkEditor mode="create" />}
                      />
                      <Route
                        path="/works/edit/:id"
                        element={<WorkEditor mode="edit" />}
                      />

                      {/* Invoice Routes */}
                      <Route path="/invoices" element={<InvoiceList />} />
                      <Route
                        path="/invoices/create"
                        element={<InvoiceEditor mode="create" />}
                      />
                      <Route
                        path="/invoices/edit/:id"
                        element={<InvoiceEditor mode="edit" />}
                      />
                      <Route
                        path="/invoices/preview/:id"
                        element={<InvoicePreview />}
                      />

                      <Route path="/content" element={<SiteContent />} />

                      <Route path="/pages" element={<ServicePages />} />
                      <Route path="/pages/create" element={<ServicePageEditor key="new" />} />
                      <Route path="/pages/edit/:slug" element={<ServicePageEditor key="edit" />} />

                      {/* Growth */}
                      <Route path="/traffic" element={<Traffic />} />
                      <Route path="/rankings" element={<Rankings />} />
                      <Route path="/seo" element={<SeoHealth />} />
                      <Route path="/enquiries" element={<Enquiries />} />

                      {/* Settings */}
                      <Route path="/settings" element={<Settings />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;

// function App() {
//   return (
//     <>
//       <h1>This is Admin App, GTFO!!</h1>

//       <p className="read-the-docs">
//         Click on the Vite and React logos to learn more
//       </p>
//     </>
//   );
// }

// export default App;
