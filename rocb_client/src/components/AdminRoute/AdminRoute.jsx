import { Navigate } from "react-router-dom";
import { getUserFromToken } from "../../helpers/getUser";

const AdminRoute = ({ children }) => {
    const payload = getUserFromToken();

    if (!payload) {
        return <Navigate to="/login" replace />;
    }

    if (payload.type !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
