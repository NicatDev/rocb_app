import styles from "./NewPostNotification.module.css";

const NewPostNotification = () => {
  return (
    <div className={styles.component}>
      <div className={styles.content}>
        <div className={styles.left_side}>
          <div className={styles.id}>7575</div>
          <div className={styles.post}>
            <div className={styles.post_img}>
              <img src="./images/Image5.png" alt="post_img" />
            </div>
            <div className={styles.post_content}>
              <h5>Development Integration 123</h5>
              <p>
                Select only the device that you need to develop for. In most
                cases limiting the scope of your project would result in better
                final result
              </p>
            </div>
          </div>
        </div>

        <div className={styles.right_side}>
          <div className={styles.time}>
            <h5>Dec 11, 9:28 am</h5>
            <p>samantha ericong</p>
          </div>
          <div className={styles.profile}>
            <img src="./images/profile_photo.svg" alt="profile_photo" />
          </div>
        </div>
      </div>

      <div className={styles.check}>
        <div>
          <img src="/images/green_check.svg" alt="green_check" />
        </div>
        <div>
          <img src="/images/red_x.svg" alt="red_x" />
        </div>
      </div>
    </div>
  );
};

export default NewPostNotification;