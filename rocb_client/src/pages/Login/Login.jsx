import styles from "./login.module.css"
import Cookies from "js-cookie"
import { useEffect, useState } from "react"
import { fetchData } from "../../services"
import { toast } from "react-toastify"
import { useNavigate } from "react-router-dom"
import { isValidEmail } from "../../utils"
import { getUserFromToken } from "../../helpers/getUser"

const Login = () => {
  const [userData, setUserData] = useState({ email: "", password: "" })
  const token = getUserFromToken();
  const navigate = useNavigate()

  async function userLogin() {
    const resData = await fetchData("api/users/login", "POST", {
      email: userData.email,
      password: userData.password,
    })

    if (resData.token) {
      toast.success(resData.message)

      Cookies.set("token", resData.token, { expires: 90 })
      Cookies.set("role", resData.role, { expires: 90 })
      
      setTimeout(() => {
        navigate("/")
      }, 1000)
    } else {
      toast.error(resData.error)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!userData.email || !userData.password) {
      toast.warning("Please fill the inputs");
    } else {
      if (!isValidEmail(userData.email)) {
        toast.error("Invalid email");
      } else {
        userLogin();
      }
    }
  };

  useEffect(() => {
    if (token) return navigate('/');
  }, [])

  return (
    <div className={styles.login}>
      <div className={styles.left_side}>
        <div className={styles.left_side_container}>
          <div className={styles.left_side_head}>
            <p>Welcome to Platform!</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className={styles.left_side_form}>
              <div className={styles.input_content}>
                <label htmlFor="email">Email</label>
                <input
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  autoComplete="email"
                  placeholder="Email"
                  type="email"
                  name="email"
                  id="email"
                />
              </div>
              <div className={styles.input_content}>
                <label htmlFor="password">Password</label>
                <input
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  autoComplete="new-password"
                  placeholder="Password"
                  type="password"
                  name="password"
                  id="password"
                />
              </div>
              <div className={styles.button_container}>
                <button>Login</button>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className={styles.right_side}>
        <img src="./images/login_logo.png" alt="" />
      </div>
    </div>
  )
}

export default Login
