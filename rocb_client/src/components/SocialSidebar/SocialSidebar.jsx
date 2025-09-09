import { Link } from "react-router-dom"
import style from "./socialsidebar.module.css"

const SocialSidebar = () => {
  return (
    <div className={style.social_container}>
        <h4>Social Media</h4>
        <div>
            <Link to='https://www.instagram.com/rocb_europe/' target="_blank">
                <div className={style.social_media}>
                    <div>
                        <img src="/images/instagram_logo.svg" alt="Instagram Logo" />
                        <div className={style.social_content}>
                            <p>Instagram</p>
                            <p>rocb_europe</p>
                        </div>
                    </div>
                </div>
            </Link>
            <Link to='https://www.linkedin.com/company/rocb-europe/' target="_blank">
                <div className={style.social_media}>
                    <div>
                        <img src="/images/linkedin_logo.svg" alt="LinkedIn Logo" />
                        <div className={style.social_content}>
                            <p>LinkedIn</p>
                            <p>ROCB Europe</p>
                        </div>
                    </div>
                </div>
            </Link>
            <Link to='https://x.com/ROCB_Europe' target="_blank">
                <div className={style.social_media}>
                    <div>
                        <img src="/images/x_logo.svg" alt="X Logo" />
                        <div className={style.social_content}>
                            <p>Twitter</p>
                            <p>rocb_europe</p>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    </div>
  )
}

export default SocialSidebar