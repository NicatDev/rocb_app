import styles from './prevpost.module.css';
import { Link } from 'react-router-dom'

const PreviousPost = ({ img, title, description, url }) => {
  return (
    <Link style={{ textDecoration: 'none' }} >
      <div className={styles.main}>
        <div className={styles.main_img}>
          <img src={img} alt="" className={styles.main_img_inner} />
        </div>
        <div className={styles.main_content}>
          <div className={styles.main_content_heading}>
            <h2 className={styles.main_content_title}>{title}</h2>
          </div>
          <div className={styles.main_content_p}>
            <p className={styles.main_content_desc}>{description}</p>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default PreviousPost