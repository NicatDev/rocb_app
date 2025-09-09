import { useLocation, useNavigate } from "react-router-dom"
import style from "./container.module.css"
import AccountSidebar from "../AccountSidebar/AccountSidebar"
import SocialSidebar from "../SocialSidebar/SocialSidebar"
import { getUserFromToken } from "../../helpers/getUser"
import { useEffect } from "react"

const Container = ({ children }) => {
  const { pathname } = useLocation();
  const token = getUserFromToken();
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) return navigate('/login');
  }, [])

  return (
    <main className={`${style.wrapper} container ${pathname=="/add-post"?"add_post_page_color":""}`}>
      {
        pathname === "/registration" || pathname === "/admin-dashboard" || pathname.startsWith("/post/detail/") || pathname.startsWith("/admin/post/detail/") ? '' : <AccountSidebar />
      }
     
      <div className={style.page_content}>
        {children}
      </div>

      {
        pathname === "/notifications" || pathname === "/add-post" || pathname === "/registration" || pathname === "/admin-dashboard" || pathname.startsWith("/post/detail/") || pathname.startsWith("/admin/post/detail/") ? '' : <SocialSidebar />
      }
    </main>
  )
}

export default Container