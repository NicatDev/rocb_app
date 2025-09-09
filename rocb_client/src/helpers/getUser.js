import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";

export const getUserFromToken = () => {
    const token = Cookies.get("token");

    if (!token) return;

    const payload = jwtDecode(token);
    return payload;
}
