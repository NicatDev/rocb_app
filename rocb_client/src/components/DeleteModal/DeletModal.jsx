import styles from "./deletemodal.module.css";
const DeletModal = ({ isOpen, setClose, deleteUser }) => {

    const handleOverlayClick = (e) => {
        if (e.target.className.includes(styles.delete_modal_background)) {
            setClose(); 
            return;
        }
    };
    
  return (
    <div onClick={handleOverlayClick} className={`${styles.delete_modal_background}  ${isOpen?styles.active:""}`}>
      <div className={styles.delete_modal_container}>
        <div className={styles.delete_modal_up_side}>
          <p>Are you sure?</p>
        </div>
        <div className={styles.delete_modal_bottom_side}>
          <button onClick={deleteUser} className={styles.modal_yes_btn}>Yes</button>
          <button onClick={setClose} className={styles.modal_cancel_btn}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default DeletModal;
