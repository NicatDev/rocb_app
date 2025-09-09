import React, { useEffect, useRef, useState } from "react";
import styles from "./updatepost.module.css";
import { toast } from "react-toastify";
import SwiperSlider from "../../components/SwiperSlider/SwiperSlider";
import { fetchData } from "../../services";
import Cookies from "js-cookie";
import { useNavigate, useParams } from "react-router-dom";

const UpdatePost = () => {
  const{postId}=useParams()
  const mediaInput = useRef(null);
  const docInput = useRef(null);
  const textareaRef = useRef(null);
  const [token, setToken] = useState(Cookies?.get("token"))
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [selectedVideos, setSelectedVideos] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [textareaContent, setTextareaContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [typeOfFiles, setTypeOfFiles] = useState({
    image: false,
    video: false,
    doc: false,
  });
  const navigate = useNavigate();


  async function getPost() {
    const resData = await fetchData(`api/posts/getPost/${postId}`, "GET", "", token);
    if (!resData.error) {
    setTextareaContent(resData?.post?.title)
    if (resData?.post?.images.length > 0) {
      setTypeOfFiles((prev) => ({ ...prev, image: true }));
      setSelectedPhotos([...resData?.post?.images])
    } else if (resData?.post?.docs.length > 0) {
      setTypeOfFiles((prev) => ({ ...prev, doc: true }));
      setSelectedDocs([...resData?.post?.docs])
    }
    else if (resData?.post?.video !== null) {
      setTypeOfFiles((prev) => ({ ...prev, video: true }));
      setSelectedVideos([resData?.post?.video]);
    }
    } else {
      toast.error(resData?.error)
  }
    
  }
  
  
  async function updatePost() {
    setIsLoading(true)
    const resData = await fetchData("api/posts/editPost", "PATCH", { postId, title: textareaContent }, token);
    if (!resData?.error) {
      toast.success(resData?.message)
      setTimeout(() => navigate(`/post/detail/${postId}`), 1000)
    } else {
      toast.error(resData?.error)
    }
    setIsLoading(false)
  }
  useEffect(() => {
getPost()    
  }, [postId])
  

  function handleTextarea(e) {
    setTextareaContent(e.target.value);

    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "250px";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  function sendPost(e) {
    e.preventDefault();
    if (textareaContent?.trim() === "") {
      toast.warning("Please fill the input!")
      return
    } else {
      updatePost()
    }
  }

  return (
    <div className={styles.add_post_page}>
      <div className={styles.add_post_content}>
        <form onSubmit={sendPost}>
          <div className={styles.add_post_text_area}>
            <textarea
              ref={textareaRef}
              value={textareaContent}
              onChange={handleTextarea}
              placeholder="Make notes or smth..."
              name="post"
            ></textarea>
            <div className={styles.add_post_media_area}>
              {typeOfFiles.image && (
                <div className={styles.add_post_media_slider}>
                  {selectedPhotos?.length > 1 && (
                    <div className={styles.image_number}>
                      +{selectedPhotos?.length - 1}
                    </div>
                  )}
                  <SwiperSlider
                    isUpdate
                    setImages={setSelectedPhotos}
                    images={selectedPhotos}
                  />
                </div>
              )}
              {typeOfFiles.video && (
                <div className={styles.add_post_video}>
                  {selectedVideos.map((file, index) => (
                    <React.Fragment key={"video" + index} >
                      <video
                        controls
                        src={`${import.meta.env.VITE_BASE_URL}${file?.url}`||URL.createObjectURL(file)}
                      ></video>
                    </React.Fragment>
                  ))}
                </div>
              )}
              {typeOfFiles.doc && (
                <div className={styles.add_post_document}>
                  {selectedDocs.map((file, index) => {
                    
                    return selectedDocs[index].type === "application/pdf"||file?.fileName.includes(".pdf") ? (
                      <div key={"pdf" + index + 1}>
                        <a
                        >
                          <div className={styles.add_post_docx}>
                            <div>
                              <img src="/images/pdf.png" alt="docx" />
                            </div>
                            <p>{file.name||file.fileName}</p>
                          </div>
                        </a>
                      </div>
                    ) : selectedDocs[index].type === "application/msword" || 
                    selectedDocs[index].type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
                    file?.fileName.includes(".doc") || 
                    file?.fileName.includes(".docx") ?
                     (
                      <div key={"doc" + index + 1}>
                        <a
                        >
                          <div className={styles.add_post_docx}>
                            <div>
                              <img src="/images/docx.png" alt="docx" />
                            </div>
                            <p>{file.name||file.fileName}</p>
                          </div>{" "}
                        </a>
                      </div>
                    ):"";
                  })}
                </div>
              )}
            </div>
          </div>
          <div className={styles.add_post_bottom_area}>

            <button type="submit" disabled={isLoading} className={styles.add_post_button}>
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdatePost;
