import styles from './onsitepeople.module.css'

const OnsitePeople = () => {
    return (
        <div className={styles.onsite_people_page}>
            <div className={styles.onsite_main}>
                <div className={styles.main_user}>
                    <div className={styles.onsite_user}>
                        <div className={styles.onsite_img}>
                            <img className={styles.img_inner} src="/images/default.webp" alt="" />
                        </div>
                        <h2>Mirhasan Seyidzadah</h2>
                    </div>
                    <div className={styles.onsite_svg} >
                        <img className={styles.svg_inner} src="/images/red_x.svg" alt="" />
                    </div>
                </div>

                <div className={styles.onsite_info}>
                    <div className={styles.onsite_occup}>Depucity Director In ROCB Europe</div>
                    <div className={styles.onsite_locate} >Baku, Azerbaijan</div>
                </div>
            </div>
        </div>
    )
}

export default OnsitePeople