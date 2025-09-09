import { fetchData } from "../../services";
import style from "./accountsidebar.module.css";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import Cookies from "js-cookie";
import { useContext, useEffect, useState } from "react";
import { Context } from "../../context/Context";


const AccountSidebar = () => {
  const [userData, setUserData] = useState({});
  const [token,setToken]=useState(Cookies.get("token"))
  const { user, setUser } = useContext(Context);

  async function getMe() {
    const resData = await fetchData("api/users/me", "GET", "", token);
    
    if (!resData.error) {
      setUserData(resData?.user);
    } else {
      toast.error(resData?.error);
    }
  }
  useEffect(() => {
    getMe();
  }, []);

  useEffect(() => {
    setUserData(prev => ({ ...prev, profileImg: user.profileImg }));
  }, [user]);
  
  return (
    <>
      <div className={style.sidebar_container}>
        <div className={style.sidebar_logo}>
          <Link to={"/"}>
            <img src="/images/login_logo.png" alt="Navbar Text Logo" />
          </Link>
        </div>
        <div className={style.personal_info}>
          <div>
            <Link to="/profile/my-profile">
              <img
                src={
                  userData?.profileImg
                    ? `${import.meta.env.VITE_BASE_URL}${userData?.profileImg}`
                    : "/images/default.webp"
                }
                alt="profile_photo"
              />
            </Link>
          </div>
          <Link to="/profile/my-profile">
            <h3>{`${userData?.name?? "***"} ${userData?.surname?? "***"}`}</h3>
          </Link>
          <p>{userData?.roles?? "***"}</p>
        </div>
        <div className={style.view}>
          <p>Profile viewers:</p>
          <p>{userData?.profileViewers?? "***"}</p>
        </div>
      </div>
    </>
  );
};

export default AccountSidebar;
