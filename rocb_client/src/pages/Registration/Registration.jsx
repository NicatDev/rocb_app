import { useEffect, useState } from "react";
import Dropdown from "../../components/Dropdown/Dropdown";
import PeopleOnsiteItem from "../../components/PeopleOnsiteItem/PeopleOnsiteItem";
import styles from "./registration.module.css";
import { toast } from "react-toastify";
import { isValidEmail } from "../../utils";
import ViewMoreButton from "../../components/ViewMore/ViewMore";
import Cookies from "js-cookie";
import { fetchData } from "../../services";
import debounce from "debounce";
import DeletModal from "../../components/DeleteModal/DeletModal";

const Registration = () => {
  const [rtcOption, setRtcOption] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [userCount, setUserCount] = useState(8);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [isViewMoreLoad, setIsViewMoreLoad] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [token,setToken]=useState(Cookies.get("token"))
  const [currentUserId, setCurrentUserId] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    password: "",
    surname: "",
    email: "",
    roles: "",
    rtc: rtcOption,
  });

  useEffect(() => {
    setUserData((prev) => ({ ...prev, rtc: rtcOption }));
  }, [rtcOption]);
// Register function
  async function userRegister() {
    const data = {
      email: userData.email,
      password: userData.password,
      surname: userData.surname,
      roles: userData.roles,
      rtc: userData.rtc,
      name: userData.name,
    };

    const resData = await fetchData("api/users/register", "POST", data, token);
    if (!resData.error) {
      toast.success(resData.message);
      setUserData({
        name: "",
        password: "",
        surname: "",
        email: "",
        roles: "",
        rtc: "",
      });
      setRtcOption("");
      if (totalUsersCount <= userCount) {
        // allUsers.push(resData?.user);
        setAllUsers(prev => [...prev, resData?.user]);
      }
    } else {
      toast.error(resData.error);
    }
  }
  
//handle Edit button click
  async function handleEdit(userId) {
    const resData = await fetchData( `api/users/getUser/${userId}`, "GET", "", token);
    setUserData({
      name: resData?.name||"",
      password: resData?.password||"",
      surname: resData?.surname||"",
      email: resData?.email||"",
      roles: resData?.roles||"",
      rtc: resData?.rtc||"",
    })
    setRtcOption(resData?.rtc)
    window.scrollTo({ top: 0, behavior: "smooth", });
    setIsEdit(true);
    setCurrentUserId(userId)
  }
  
  //Update user function
  async function updateUser() {
    if (userData?.password?.trim() === "") {
      const resData = await fetchData(`api/users/editUser`, "PATCH", {
      userId:currentUserId,
      name: userData?.name||"",
      surname: userData?.surname||"",
      email: userData?.email||"",
      roles: userData?.roles||"",
      rtc: userData?.rtc||"",
      }, token);
      
      if (!resData.error) {
        toast.success(resData.message);
        setUserData({
          name: "",
          password: "",
          surname: "",
          email: "",
          roles: "",
          rtc: "",
        });
        setRtcOption("")
        setAllUsers(prev => prev.map((user, i) => user?._id === currentUserId ? { ...user, ...resData?.user } : user));
        setIsEdit(false);
      } else {
        toast.error(resData.error);
      }
      
    } else {
      const resData = await fetchData(`api/users/editUser`, "PATCH", {
        userId:currentUserId,
        name: userData?.name||"",
        surname: userData?.surname||"",
        email: userData?.email || "",
        password: userData?.password||"",
        roles: userData?.roles||"",
        rtc: userData?.rtc||"",
      }, token);
      if (!resData.error) {
        toast.success(resData.message);
        setUserData({
          name: "",
          password: "",
          surname: "",
          email: "",
          roles: "",
          rtc: "",
        });
        setRtcOption("")
        setAllUsers(prev => prev.map((user, i) => user?._id === currentUserId ? { ...user, ...resData?.user } : user));
        setIsEdit(false);
      } else {
        toast.error(resData.error);
      }
    }
    
  }
  function cancelEdit() {
    setIsEdit(false)
    setUserData({
      name: "",
      password: "",
      surname: "",
      email: "",
      roles: "",
      rtc: "",
    });
    setRtcOption("")
  }

// Get All users
  async function getAllUsers() {
    const resData = await fetchData(
      "api/users/getAllUsers?count=8",
      "GET",
      "",
      token
    );
    if (!resData.error) {
      setAllUsers(resData.users);
      setTotalUsersCount(resData.count);
      return;
    } else {
      toast.error(resData.error);
      return;
    }
  }

  useEffect(() => {
    getAllUsers();
  }, []);
// Form submit function
  function handleSubmit(e) {
    e.preventDefault();
    if (!isEdit) {
      const allFields = Object.values(userData).every((field) => field.trim() !== "");

      if (!allFields) {
        toast.warning("Please fill the inputs");
      } else {
        if (!isValidEmail(userData.email)) {
          toast.error("Invalid email");
        } else {
          userRegister();
        }
      }
    } else {
      updateUser()
    }
  }
// Search fetch function
  async function searchUser(input) {
    setIsSearching(true);
    const resData = await fetchData(
      `api/users/searchUsers?searchText=${input}&count=8`,
      "GET",
      "",
      token
    );
    if (!resData.error) {
      setAllUsers(resData.users);
      setTotalUsersCount(resData.count);
    } else {
      toast.error(resData.error);
    }
    setUserCount(8);
  }
  // It is necessary to debounce function
  const debouncedSearchUser = debounce((input) => {
    searchUser(input);
  }, 500);

  // Handle search input
  function handleSearch(e) {
    const input = e?.target?.value?.trim();
    setSearchInput(input);
    if (input !== "") {
      debouncedSearchUser(input);
    } else {
      setIsSearching(false);
      getAllUsers();
    }
    setUserCount(8);

    return;
  }
// View more function
  async function viewMore() {
    setIsViewMoreLoad(true);
    const endpoint = isSearching
      ? `api/users/searchUsers?searchText=${searchInput}&count=4&start=${userCount}`
      : `api/users/getAllUsers?count=4&start=${userCount}`;

    const resData = await fetchData(endpoint, "GET", "", token);
    if (resData) {
      setAllUsers((prevUsers) => [...prevUsers, ...resData.users]);
      setUserCount((prev) => prev + 4);
    }
    setIsViewMoreLoad(false);
  }
  // Delete user
  function openDeleteModal(id) {
    setIsDeleteModalOpen(true)
    setCurrentUserId(id)
}
  async function deleteUser(userId) {
    const resData = await fetchData("api/users/removeUser", "DELETE", { userId }, token);
    const updatedUsers = allUsers.filter((user => user._id !== userId));

    if (!resData.error) {
      toast.success(resData?.message);
      setIsDeleteModalOpen(false);
      // getAllUsers()
      setTotalUsersCount(prev=>prev-1)
      setAllUsers(updatedUsers);
      setUserCount(7);
      return
    } else {
      toast.error(resData?.error);
    }
  }

  return (
    <div className={styles.main_page}>
      {/* Register */}
      <div className={styles.registration_page}>
        <div className={styles.register_head}>
          <p>Registration</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className={styles.register_body}>
            <div className={styles.register_body_sections}>
              <div className={styles.register_body_sections_input}>
                <label htmlFor="name">Name</label>
                <input
                  value={userData.name||""}
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  id="name"
                  name="name"
                  type="text"
                />
              </div>
              <div className={styles.register_body_sections_input}>
                <label htmlFor="surname">Surname</label>
                <input
                  value={userData.surname||""}
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  id="surname"
                  name="surname"
                  type="text"
                />
              </div>
            </div>
            <div className={styles.register_body_sections}>
              <div className={styles.register_body_sections_input}>
                <label htmlFor="email">Email</label>
                <input
                  value={userData.email||""}
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  id="email"
                  name="email"
                  type="email"
                />
              </div>
              <div className={styles.register_body_sections_input}>
                <label htmlFor="password">Password</label>
                <input
                  value={userData.password||""}
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  id="password"
                  name="password"
                  type="password"
                />
              </div>
            </div>
            <div className={styles.register_body_sections}>
              <div className={styles.register_body_sections_input}>
                <label htmlFor="roles">Roles</label>
                <input
                  value={userData.roles||""}
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      [e.target.name]: e.target.value,
                    }))
                  }
                  id="roles"
                  name="roles"
                  type="text"
                />
              </div>
              <div className={styles.register_body_sections_input}>
                <label htmlFor="rtc">Regional Training Centers</label>
                <Dropdown
                  placeholder={"Select"}
                  setSelectedOption={setRtcOption}
                  selectedOption={rtcOption}
                />
              </div>
            </div>
          </div>
          <div className={styles.form_button}>
            <button className={styles.create_button}>{isEdit ? "Update" : "Create"}</button>
            {isEdit&&<button onClick={cancelEdit} className={styles.cancel_button}>Cancel</button>}
            
          </div>
        </form>
      </div>

      {/* Delete modal */}

      <DeletModal deleteUser={() => deleteUser(currentUserId)} isOpen={isDeleteModalOpen} setClose={() => setIsDeleteModalOpen(false)} />
      
      {/* People onsite */}

      <div className={styles.bottom_side}>
        <div className={styles.search_input}>
          <input onChange={handleSearch} type="text" placeholder="Search..." />
        </div>
        {allUsers.length == 0 ? <p className={styles.not_fount}>Not Found</p>:""}
        <div className={styles.peopleOnSite}>
          {allUsers?.map((item, index) => (
            <PeopleOnsiteItem
              handleEdit={handleEdit}
              openModanl={() => openDeleteModal(item._id)}
              userId={item?._id}
              key={item._id || index}
              name={item.name}
              surname={item.surname}
              roles={item.roles}
              rtc={item.rtc}
            />
          ))}
        </div>
        <div>
          {totalUsersCount > allUsers.length && (
            <ViewMoreButton
              isViewMoreLoad={isViewMoreLoad}
              onClick={viewMore}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Registration;
