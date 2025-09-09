import styles from "./chatsidebar.module.css";

const ChatSideBar = () => {
  return (
    <div className={styles.sidebar_container}>
      <div className={styles.sidebar_header}>
        <p>Chats</p>
      </div>
      <div className={styles.sidebar_body}>
        {/* Message item */}
        <div className={styles.sidebar_message_border}>
          <div className={styles.sidebar_message}>
            <div className={styles.sidebar_user_img}>
              <img src="./images/profile_photo.svg" alt="profile_photo" />
            </div>
            <div className={styles.sidebar_user_content}>
              <p className={styles.sidebar_user_name}>Darlene Black</p>
              <p className={styles.sidebar_message_content}>
                Hey, how is your project?
              </p>
            </div>
          </div>
        </div>
        <div className={styles.sidebar_message_border}>
          <div className={styles.sidebar_message}>
            <div className={styles.sidebar_user_img}>
                          <img src="./images/profile_photo.svg" alt="profile_photo" />
                          <div className={styles.active}></div>
            </div>
            <div className={styles.sidebar_user_content}>
              <p className={styles.sidebar_user_name}>Darlene Black</p>
              <p className={styles.sidebar_message_content}>
                Hey, how is your project?
              </p>
            </div>
          </div>
        </div>
        <div className={`${styles.sidebar_message_border} ${styles.on_user}`}> 
        <div className={styles.on_user_sign}></div>

          <div className={styles.sidebar_message}>

            <div className={styles.sidebar_user_img}>
              <img src="./images/profile_photo.svg" alt="profile_photo" />
            </div>
            <div className={styles.sidebar_user_content}>
              <p className={styles.sidebar_user_name}>Darlene Black</p>
              <p className={styles.sidebar_message_content}>
                Hey, how is your project?
              </p>
            </div>
          </div>
        </div>{" "}

      </div>
    </div>
  );
};

export default ChatSideBar;
