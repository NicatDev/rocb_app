import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import styles from "./postitemslider.module.css";

const PostItemSlider = ({ images, video, docs }) => {

    // function normalizeFileName(fileName) {
    //     let decodedName = decodeURIComponent(fileName);
    //     return decodedName;
    // }


    if (video) {
        return (
            <div className={styles.slider_container}>
                <video controls width="100%" height="100%">
                    <source
                        src={`${import.meta.env.VITE_BASE_URL}${video?.url}`}
                        type="video/mp4"
                    />
                </video>
            </div>
        );
    } else if (images?.length > 0) {
        return (
            <div className={styles.slider_container}>
                <Swiper
                    modules={[Navigation]}
                    slidesPerView={1}
                    navigation
                    loop={0}
                    className={styles.swiper_slide}
                >
                    {images.map((image, index) => (
                        <SwiperSlide key={index} className={styles.slide_item}>
                            <img
                                src={`${import.meta.env.VITE_BASE_URL}${image?.url}`}
                                alt={`slide-${index}`}
                            />
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        );
    } else if (docs?.length > 0) {
        return (
            <>
                {docs.map((doc, index) => {
                    const fileExtension = doc?.url?.split('.').pop().toLowerCase();

                    if (fileExtension === "pdf") {
                        return (
                            <div className={styles.slider_container} key={index}>
                                <iframe
                                    src={`${import.meta.env.VITE_BASE_URL}${doc?.url}`}
                                    frameBorder="0"
                                    width="100%"
                                    height="350px"
                                    title={`Document ${index + 1}`}
                                ></iframe>
                            </div>
                        );
                    } else if (fileExtension === "docx" || fileExtension === "doc") {
                        return (
                            <div className={styles.docx_container} key={index}>
                                <a
                                    key={index}
                                    href={`${import.meta.env.VITE_BASE_URL}${doc?.url}`}
                                    download={doc?.fileName}
                                >
                                    <div className={styles.add_post_docx}>
                                        <div>
                                            <img src="/images/docx.png" alt="docx" />
                                        </div>
                                        <p>Document.docx</p>
                                    </div>
                                </a>
                            </div>
                        );
                    }
                    return null;
                })}
            </>
        );
    } else {
        return null;
    }
};

export default PostItemSlider;
