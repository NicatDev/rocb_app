import React, { useEffect, useRef, useState } from "react";
import styles from "./addpost.module.css";
import { toast } from "react-toastify";
import SwiperSlider from "../../components/SwiperSlider/SwiperSlider";
import { fetchData } from "../../services";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";

const AddPost = () => {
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
  function handleTextarea(e) {
    setTextareaContent(e.target.value);

    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "250px";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  function triggerMedia() {
    mediaInput.current.click();
  }

  function triggerDoc() {
    docInput.current.click();
  }

  function handleMediaFileChange(e) {
    const files = e.target.files;
    const filesArray = Object.values(files);

    if (filesArray.every((file) => file.type.startsWith("image/"))) {
      if (filesArray.every((file) => file.size >= 5 * 1024 * 1024)) {
        toast.warning("Please choose photo smaller than 5 mb!");
        return;
      } else {
        mediaInput.current.accept = "image/*";
        if (filesArray.length + selectedPhotos.length > 5) {
          toast.warning("Please select only 5 images!");
        } else {
          setTypeOfFiles((prev) => ({ ...prev, image: true }));
          setSelectedPhotos((prev) => [...prev, ...filesArray]);
        }
      }
    } else if (filesArray.every((file) => file.type.startsWith("video/"))) {
      if (filesArray.every((file) => file.size >= 50 * 1024 * 1024)) {
        toast.warning("Please choose video smaller than 50 mb!");
        return;
      } else {
        mediaInput.current.accept = "video/*";
        if (filesArray.length + selectedVideos.length > 1) {
          toast.warning("Please select only 1 video!");
        } else {
          setTypeOfFiles((prev) => ({ ...prev, video: true }));
          setSelectedVideos([...filesArray]);
        }
      }
    } else {
      toast.warning("Please select only images or videos, not both!");
    }
  }


  function handleDocFileChange(e) {
    const files = e.target.files;
    const filesArray = Object.values(files);
    if (filesArray.every((file) => file.size >= 5 * 1024 * 1024)) {
      toast.warning("Please choose document smaller than 5 mb!");
      return;
    } else {
      if (selectedDocs.length + filesArray.length > 1) {
        toast.warning("Please select only 1 document!");
      } else {
        setTypeOfFiles((prev) => ({ ...prev, doc: true }));
        setSelectedDocs([...filesArray]);
      }
    }
  }

  useEffect(() => {
    if (
      selectedDocs.length === 0 &&
      selectedPhotos.length === 0 &&
      selectedVideos.length === 0
    ) {
      mediaInput.current.accept = "image/*,video/*";
      setTypeOfFiles({ image: false, video: false, doc: false });
      mediaInput.current.value = "";
      docInput.current.value = "";
    }
  }, [selectedDocs, selectedPhotos, selectedVideos]);

  async function addPost() {
    setIsLoading(true);
    const formData = new FormData();
    formData.append("title", textareaContent);
    if (selectedPhotos.length > 0) {
      selectedPhotos.forEach((file) => {
        formData.append("images", file);
      });
    } else if (selectedDocs.length > 0) {
      formData.append("docs", selectedDocs[0])
    } else if (selectedVideos.length > 0) {
      formData.append("video", selectedVideos[0]);
    }

    const resData = await fetchData("api/posts/uploadPost", "POST", formData, token, false);
    if (!resData.error) {
      toast.success(resData.message);
      setSelectedDocs([]);
      setSelectedPhotos([]);
      setSelectedVideos([]);
      setTextareaContent([]);
      mediaInput.current.value = "";
      docInput.current.value = "";
      setTimeout(() => navigate('/profile/my-profile'), 1000)
    } else {
      toast.error(resData.error);
    }

    setIsLoading(false);

  }

  function sendPost(e) {
    e.preventDefault();
    if (textareaContent?.trim() === "") {
      toast.warning("Please fill the input!")
      return
    } else {
      addPost();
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
                    setImages={setSelectedPhotos}
                    images={selectedPhotos}
                  />
                </div>
              )}
              {typeOfFiles.video && (
                <div className={styles.add_post_video}>
                  {selectedVideos.map((file, index) => (
                    <React.Fragment key={"video" + index} >
                      <div

                        onClick={() =>
                          setSelectedVideos((array) =>
                            array.filter((item, i) => i !== index)
                          )
                        }
                        className={styles.delete_icon}
                      >
                        <img src="/images/delete_icon.svg" alt="delete_icon" />
                      </div>
                      <video
                        controls
                        src={URL.createObjectURL(file)}
                      ></video>
                    </React.Fragment>
                  ))}
                </div>
              )}
              {typeOfFiles.doc && (
                <div className={styles.add_post_document}>
                  {selectedDocs.map((file, index) => {
                    return selectedDocs[index].type === "application/pdf" ? (
                      <div key={"pdf" + index + 1}>
                        <div
                          onClick={() =>
                            setSelectedDocs((array) =>
                              array.filter((item, i) => i !== index)
                            )
                          }
                          className={styles.delete_icon}
                        >
                          <img
                            src="/images/delete_icon.svg"
                            alt="delete_icon"
                          />
                        </div>
                        <a
                          href={URL.createObjectURL(file)}
                          download={file.name}
                        >
                          <div className={styles.add_post_docx}>
                            <div>
                              <img src="/images/pdf.png" alt="docx" />
                            </div>
                            <p>{file.name}</p>
                          </div>
                        </a>
                      </div>
                    ) : (
                      <div key={"doc" + index + 1}>
                        <div
                          onClick={() =>
                            setSelectedDocs((array) =>
                              array.filter((item, i) => i !== index)
                            )
                          }
                          className={styles.delete_icon}
                        >
                          <img
                            src="/images/delete_icon.svg"
                            alt="delete_icon"
                          />
                        </div>
                        <a
                          href={URL.createObjectURL(file)}
                          download={file.name}
                        >
                          <div className={styles.add_post_docx}>
                            <div>
                              <img src="/images/docx.png" alt="docx" />
                            </div>
                            <p>{file.name}</p>
                          </div>{" "}
                        </a>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          <div className={styles.add_post_bottom_area}>
            <div className={styles.add_post_media_buttons}>
              <div
                onClick={triggerMedia}
                className={`${styles.add_post_button}  ${typeOfFiles.doc ? styles.disable_button : ""
                  }`}
              >
                <div>
                  <img src="/images/camera_icon.svg" alt="camera_icon" />
                </div>
                <div>
                  <p>Add Photo,Video</p>
                </div>
                <input
                  multiple
                  onChange={handleMediaFileChange}
                  ref={mediaInput}
                  accept="image/*,video/*"
                  type="file"
                />
              </div>

              <div
                onClick={triggerDoc}
                className={`${styles.add_post_button}  ${typeOfFiles.image || typeOfFiles.video
                  ? styles.disable_button
                  : ""
                  }`}
              >
                <div>
                  <img src="/images/document_icon.svg" alt="document_icon" />
                </div>
                <div>
                  <p>Add PDF, DOC</p>
                </div>
                <input
                  ref={docInput}
                  onChange={handleDocFileChange}
                  accept=".pdf,.doc,.docx"
                  type="file"
                />
              </div>
            </div>
            <button type="submit" disabled={isLoading} className={styles.add_post_button}>
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPost;
