import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import styles from "./swiperslider.module.css";

const SwiperSlider = ({ images ,setImages,isUpdate}) => {

  return (
    <Swiper modules={[Navigation]} loop={false} slidesPerView={1} navigation>
      {images?.map((file, index) =><SwiperSlide key={index}>
        <div className={styles.slide_item}>
          {isUpdate||<div onClick={() => setImages(array => array.filter((item, i) => i !== index))} className={styles.delete_icon}><img src="/images/delete_icon.svg" alt="delete_icon" /></div>}
          <img src={isUpdate?`${import.meta.env.VITE_BASE_URL}${file?.url}`:URL.createObjectURL(file)} alt={`Slide ${index + 1}`} />
       
          </div>
        </SwiperSlide>
      )}
    </Swiper>
  );
};

export default SwiperSlider;
