import styles from "./peopleonsiteitem.module.css";

const PeopleOnsiteItem = ({ name, surname, img, roles, rtc, openModanl,handleEdit,userId}) => {
  return (
    <div className={styles.people_onsite_item}>
      <div className={styles.up_side}>
        <div className={styles.image}>
          <img src={img?`${import.meta.env.VITE_BASE_URL}${img}`:"/images/default.webp"} alt="profile_image" />
        </div>
        <div className={styles.up_side_content}>
          <h3 title={name+" "+surname}>{name+" "+surname}</h3>
          <p title={`${roles} in ${rtc}`}>{`${roles} in ${rtc}`}</p>
        </div>
      </div>
      <div className={styles.bottom_side}>
        <button onClick={()=>handleEdit(userId)} className={styles.edit_btn}>Edit</button>
        <button onClick={openModanl} className={styles.delete_btn}>Delete</button>
      </div>
    </div>
  );
};

export default PeopleOnsiteItem;
